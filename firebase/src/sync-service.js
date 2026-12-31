/* Littleones QT — progress sync (alpha.4). UI-free. Exposes window.QTSync.
   Each child's records live in separate small documents (see firestore.rules). The app keeps working from its own device copy;
   this module only moves changes: push(ops) writes them, pull(cursor) reads what changed since last time.
   Merge rules (also in docs/production-v1.0.0/04-alpha4-report.md):
     - finished days, memory-verse days, storybook-finished, stickers, claimed gifts: ADD-ONLY, never removed or changed
     - unlocked items: union, never removed
     - answers, thank-you notes, note mode, drawings/handwriting, storybook page, page-sound: the change with the LATEST time wins, per item
       (a different question/day on another device is always kept; only the very same item can be overwritten)
     - a gift can be claimed once: the first device to write it wins, the other adopts the winner's item(s)
   No Firebase Storage, no listeners, no Functions. Audio is not handled here (it never leaves the device). */
import {
  doc, collection, query, where, getDocsFromServer, runTransaction, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { getDb } from './core.js';

const COLS = ['state', 'days', 'answers', 'notes', 'ink', 'memory', 'gifts'];
const DOW = ['mon', 'tue', 'wed', 'thu', 'fri'];
const pad = (n) => String(n).padStart(2, '0');
const MAX_INK_CHARS = 880000;      /* the rule allows 900000; a Firestore document may hold 1 MiB */
const MAX_TX_DOCS = 40, MAX_TX_BYTES = 1800000, TX_TIMEOUT = 25000;

/* ---- ids: the document id is the calendar date, never anything personal ---- */
const ymdOf = (y, m, d) => `${y}${pad(m)}${pad(d)}`;
function dateKey(k) { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(k); return m ? ymdOf(+m[1], +m[2], +m[3]) : null; }
function noteParts(k) { const m = /^(mem-)?(\d{4})-(\d{1,2})-(\d{1,2})-(mon|tue|wed|thu|fri)$/.exec(k); return m ? { mem: !!m[1], y: +m[2], mo: +m[3], d: +m[4], dow: m[5] } : null; }
function noteId(k) { const p = noteParts(k); if (!p) return null; const dt = new Date(Date.UTC(p.y, p.mo - 1, p.d + DOW.indexOf(p.dow))); return ymdOf(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()); }
function noteKeyOf(id) { /* inverse: yyyymmdd (a weekday) -> 'Y-M-D-dow' where Y-M-D is that week's Monday */
  const y = +id.slice(0, 4), m = +id.slice(4, 6), d = +id.slice(6, 8), dt = new Date(Date.UTC(y, m - 1, d)), w = dt.getUTCDay();
  if (w < 1 || w > 5) return null;
  dt.setUTCDate(dt.getUTCDate() - (w - 1));
  return `${dt.getUTCFullYear()}-${dt.getUTCMonth() + 1}-${dt.getUTCDate()}-${DOW[w - 1]}`;
}
const plainKey = (id) => `${+id.slice(0, 4)}-${+id.slice(4, 6)}-${+id.slice(6, 8)}`;

/* client op path  ->  { col, id, field, kind }  (null = not handled here: the profile mirror owns it) */
function route(p) {
  const i = p.indexOf('.'), f = i < 0 ? p : p.slice(0, i), k = i < 0 ? '' : p.slice(i + 1);
  switch (f) {
    case 'days': { const id = dateKey(k); return id && { col: 'days', id, field: 'done', kind: 'once' }; }
    case 'bible': { const id = dateKey(k); return id && { col: 'days', id, field: 'bible', kind: 'lww' }; }
    case 'bibleDone': { const id = dateKey(k); return id && { col: 'days', id, field: 'bd', kind: 'once' }; }
    case 'claimed': { const id = dateKey(k); return id && { col: 'gifts', id, field: '', kind: 'gift' }; }
    case 'unlocked': return { col: 'state', id: 'main', field: 'unlocked', kind: 'union' };
    case 'flipSound': return { col: 'state', id: 'main', field: 'flip', kind: 'lww' };
    case 'stickers': { const id = noteId(k); const p2 = noteParts(k); return id && { col: p2.mem ? 'memory' : 'notes', id, field: 'stk', kind: 'first' }; }
    case 'notes': { const id = noteId(k); return id && { col: 'notes', id, field: 'tx', kind: 'lww' }; }
    case 'noteMode': { const id = noteId(k); return id && { col: 'notes', id, field: 'md', kind: 'lww' }; }
    case 'memory': { const id = noteId(k); return id && { col: 'memory', id, field: 'done', kind: 'once' }; }
    case 'ink': { const id = noteId(k); return id && { col: 'ink', id: 'n-' + id, field: 'j', kind: 'ink' }; }
    case 'answers': { const m = /^(\d{4}-\d{1,2}-\d{1,2})-(\d{1,2})$/.exec(k); const id = m && dateKey(m[1]); return id && +m[2] <= 15 && { col: 'answers', id, field: 'q' + (+m[2]), kind: 'lww' }; }
    case 'qink': { const m = /^(\d{4}-\d{1,2}-\d{1,2})-(\d{1,2})$/.exec(k); const id = m && dateKey(m[1]); return id && { col: 'ink', id: `q-${id}-${+m[2]}`, field: 'j', kind: 'ink' }; }
    default: return null;
  }
}

function clean(o) { const r = {}; Object.keys(o).forEach((k) => { if (k !== 'u' && o[k] !== undefined) r[k] = o[k]; }); return r; }
function size(o) { try { return JSON.stringify(o).length; } catch (e) { return 0; } }

/* Merge one op into the document content `cur`. Returns {changed, authoritative} where authoritative is the value to show locally
   when the server's copy wins. */
function mergeOp(cur, r, op, t) {
  const f = r.field;
  if (r.kind === 'once') { if (cur[f] === true) return { changed: false }; cur[f] = true; if (r.col === 'days' && f === 'done') cur.dt = t; return { changed: true }; }
  if (r.kind === 'first') { if (cur[f]) return { changed: false, auth: cur[f] }; cur[f] = op.v; return { changed: true }; }
  if (r.kind === 'union') {
    const have = Array.isArray(cur[f]) ? cur[f] : [], add = (Array.isArray(op.v) ? op.v : []).filter((x) => typeof x === 'string' && have.indexOf(x) < 0);
    if (!add.length) return { changed: false };
    cur[f] = have.concat(add).slice(0, 400); return { changed: true };
  }
  if (r.kind === 'lww') {
    const old = cur[f];
    if (old && typeof old.t === 'number' && old.t > t) return { changed: false, auth: old.v, authT: old.t };
    if (old && old.t === t && JSON.stringify(old.v) === JSON.stringify(op.v === undefined ? null : op.v)) return { changed: false };
    cur[f] = { v: op.v === undefined ? null : op.v, t }; return { changed: true };
  }
  if (r.kind === 'ink') {
    if (typeof cur.t === 'number' && cur.t > t) { return { changed: false, auth: safeJson(cur.j), authT: cur.t }; }
    cur.j = JSON.stringify(op.v || []); cur.t = t; return { changed: true };
  }
  return { changed: false };
}
function safeJson(s) { try { return JSON.parse(s); } catch (e) { return []; } }

function fail(e) {
  const code = (e && e.code) || '';
  const err = new Error(code || (e && e.message) || 'error');
  err.key = (code === 'unavailable' || code === 'deadline-exceeded' || (e && e.key === 'network') || /offline|network|timeout|Failed to get document/i.test(String(e && e.message))) ? 'network'
    : (code === 'permission-denied') ? 'denied' : 'unknown';
  throw err;
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ key: 'network', message: 'timeout' }), ms))]);

const QTSync = {
  COLS, route, noteId, noteKeyOf,

  /* Writes the ops. Resolves { auth:[{p,v,t}], drop:[itemIds], rejected:[paths], sent:n }.
     Throws {key:'network'|'denied'|'unknown'} when the server did not confirm: the caller keeps the ops and retries. */
  async push(uid, childId, ops, dev) {
    const db = getDb(), base = ['families', uid, 'children', childId];
    const groups = new Map(), rejected = [], auth = [], drop = [];
    const gifts = [];
    const hasClaim = new Set();
    ops.forEach((o) => { if (o.p.indexOf('claimed.') === 0) hasClaim.add(o.p.slice(8)); });
    for (const op of ops) {
      const r = route(op.p);
      if (!r) continue;                                              /* mirrored through the profile document */
      const t = Math.min(Math.max(1, Math.floor(op.t || Date.now())), Date.now());
      if (r.kind === 'gift') { gifts.push({ r, op, t, key: op.p.slice(8) }); continue; }
      if (r.kind === 'ink' && JSON.stringify(op.v || []).length > MAX_INK_CHARS) { rejected.push(op.p); continue; }  /* too big for one document: stays on this device */
      if (r.kind === 'lww' && r.field === 'md' && op.v !== 'type' && op.v !== 'hand') { continue; }
      if (r.kind === 'once' && op.v !== true) continue;
      if (r.kind === 'union' && !Array.isArray(op.v)) { rejected.push(op.p); continue; }
      const gk = r.col + '/' + r.id;
      if (!groups.has(gk)) groups.set(gk, { r0: r, ops: [] });
      groups.get(gk).ops.push({ r, op, t });
    }
    /* a claimed gift carries its own items; they must not also go through the free "unlocked" list */
    const giftItems = new Set(); gifts.forEach((g) => (g.op.items || []).forEach((x) => giftItems.add(x)));
    if (giftItems.size) groups.forEach((g) => g.ops.forEach((x) => { if (x.r.kind === 'union') x.op = Object.assign({}, x.op, { v: (x.op.v || []).filter((id) => !giftItems.has(id)) }); }));

    const list = [...groups.entries()];
    const chunks = []; let cur = [], bytes = 0;
    for (const e of list) {
      const sz = size(e[1].ops.map((x) => x.op.v));
      if (cur.length && (cur.length >= MAX_TX_DOCS || bytes + sz > MAX_TX_BYTES)) { chunks.push(cur); cur = []; bytes = 0; }
      cur.push(e); bytes += sz;
    }
    if (cur.length) chunks.push(cur);

    const runChunk = (chunk) => withTimeout(runTransaction(db, async (tx) => {
      const refs = chunk.map(([k]) => { const [c, id] = k.split('/'); return doc(db, ...base, c, id); });
      const snaps = [];
      for (const ref of refs) snaps.push(await tx.get(ref));          /* all reads first */
      const out = [];
      chunk.forEach(([k, g], i) => {
        const cur = snaps[i].exists() ? clean(snaps[i].data()) : {};
        let changed = false;
        const localAuth = [];
        g.ops.forEach((x) => {
          const res = mergeOp(cur, x.r, x.op, x.t);
          if (res.changed) changed = true;
          if (res.auth !== undefined) localAuth.push({ p: x.op.p, v: res.auth, t: res.authT });
        });
        out.push({ ref: refs[i], cur, changed, localAuth });
      });
      for (const o of out) if (o.changed) tx.set(o.ref, Object.assign({}, o.cur, { schema: 1, u: serverTimestamp() }));
      return out.map((o) => o.localAuth);
    }), TX_TIMEOUT).then((r) => r.forEach((a) => a.forEach((x) => auth.push(x)))).catch(fail);

    for (const c of chunks) await runChunk(c);

    for (const g of gifts) {
      const id = g.r.id, items = Array.isArray(g.op.items) ? g.op.items.filter((x) => typeof x === 'string').slice(0, 30) : [];
      if (!items.length) { auth.push({ p: g.op.p, v: true }); continue; }  /* nothing to attach (should not happen) */
      await withTimeout(runTransaction(db, async (tx) => {
        const ref = doc(db, ...base, 'gifts', id), s = await tx.get(ref);
        if (s.exists()) {
          const d = s.data();
          if (d.dev === dev) return { mine: true };                    /* our own earlier attempt that did arrive */
          return { items: d.items || [] };
        }
        tx.set(ref, { schema: 1, u: serverTimestamp(), items, at: g.t, dev });
        return { mine: true };
      }), TX_TIMEOUT).then((res) => {
        if (res.items) {                                                /* another device claimed first: adopt its item(s) */
          auth.push({ p: 'giftItems.' + g.key, v: res.items });
          items.forEach((x) => { if (res.items.indexOf(x) < 0) drop.push(x); });
        }
      }).catch(fail);
    }
    return { auth, drop, rejected, sent: ops.length };
  },

  /* Reads what changed since `cursor` ({col: ms}); with no cursor, everything (new device / first sync).
     Resolves { changes:[{p,v,t?}], cursor, docs:n }. One query per collection, one read per changed document. */
  async pull(uid, childId, cursor) {
    const db = getDb(), changes = [], next = Object.assign({}, cursor || {});
    let n = 0;
    try {
      const res = await Promise.all(COLS.map(async (c) => {
        const cref = collection(db, 'families', uid, 'children', childId, c);
        const q = cursor && cursor[c] ? query(cref, where('u', '>', Timestamp.fromMillis(cursor[c]))) : cref;
        return [c, await getDocsFromServer(q)];
      }));
      for (const [c, qs] of res) {
        let max = next[c] || 0;
        qs.docs.forEach((s) => {
          n++; const d = s.data(), u = d.u && d.u.toMillis ? d.u.toMillis() : 0; if (u > max) max = u - (u % 1);
          toChanges(c, s.id, d, changes);
        });
        next[c] = max || next[c] || 1;
      }
    } catch (e) { fail(e); }
    return { changes, cursor: next, docs: n };
  }
};

/* server document -> the same "path / value" changes the app already understands */
function toChanges(col, id, d, out) {
  if (col === 'state') {
    if (Array.isArray(d.unlocked)) out.push({ p: 'unlocked', v: d.unlocked });
    if (d.flip) out.push({ p: 'flipSound', v: d.flip.v, t: d.flip.t });
  } else if (col === 'days') {
    const k = plainKey(id);
    if (d.done) out.push({ p: 'days.' + k, v: true });
    if (d.bible) out.push({ p: 'bible.' + k, v: d.bible.v, t: d.bible.t });
    if (d.bd) out.push({ p: 'bibleDone.' + k, v: true });
  } else if (col === 'answers') {
    for (let i = 0; i <= 15; i++) { const a = d['q' + i]; if (a) out.push({ p: `answers.${plainKey(id)}-${i}`, v: a.v, t: a.t }); }
  } else if (col === 'notes') {
    const k = noteKeyOf(id); if (!k) return;
    if (d.tx) out.push({ p: 'notes.' + k, v: d.tx.v, t: d.tx.t });
    if (d.md) out.push({ p: 'noteMode.' + k, v: d.md.v, t: d.md.t });
    if (d.stk) out.push({ p: 'stickers.' + k, v: d.stk });
  } else if (col === 'ink') {
    const strokes = safeJson(d.j);
    if (id.indexOf('n-') === 0) { const k = noteKeyOf(id.slice(2)); if (k) out.push({ p: 'ink.' + k, v: strokes, t: d.t }); }
    else { const m = /^q-(\d{8})-(\d+)$/.exec(id); if (m) out.push({ p: `qink.${plainKey(m[1])}-${m[2]}`, v: strokes, t: d.t }); }
  } else if (col === 'memory') {
    const k = noteKeyOf(id); if (!k) return;
    if (d.done) out.push({ p: 'memory.' + k, v: true });
    if (d.stk) out.push({ p: 'stickers.mem-' + k, v: d.stk });
  } else if (col === 'gifts') {
    const k = plainKey(id);
    out.push({ p: 'claimed.' + k, v: true });
    out.push({ p: 'giftItems.' + k, v: d.items || [] });
  }
}

window.QTSync = QTSync;
