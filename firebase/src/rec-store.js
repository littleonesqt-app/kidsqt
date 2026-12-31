/* Memory-verse recordings live ONLY in this device's IndexedDB (alpha.5).
   Nothing here talks to a network. Key = "<parent uid>|<child id>|<verse id>": no names, one latest recording per verse. */
(function () {
  var DB = 'qt-recordings', ST = 'rec', MAX_MS = 120000;
  var dbp = null;
  function supported() { try { return !!window.indexedDB; } catch (e) { return false; } }
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var rq;
      try { rq = indexedDB.open(DB, 1); } catch (e) { rej(e); return; }
      rq.onupgradeneeded = function () { var d = rq.result; if (!d.objectStoreNames.contains(ST)) d.createObjectStore(ST); };
      rq.onsuccess = function () { var d = rq.result; d.onversionchange = function () { d.close(); dbp = null; }; res(d); };
      rq.onerror = function () { rej(rq.error || new Error('idb open failed')); };
      rq.onblocked = function () { rej(new Error('idb blocked')); };
    }).catch(function (e) { dbp = null; throw e; });
    return dbp;
  }
  function key(uid, cid, verse) { return uid + '|' + cid + '|' + verse; }
  function tx(mode, fn) {
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(ST, mode), out;
        t.oncomplete = function () { res(out); };       /* resolves only when the data is really committed */
        t.onerror = function () { rej(t.error || new Error('idb tx failed')); };
        t.onabort = function () { rej(t.error || new Error('idb tx aborted')); };
        out = fn(t.objectStore(ST), t);
      });
    });
  }
  function req(r) { return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  /* Replaces the older recording only when the new one is committed (single transaction: all or nothing). */
  function put(uid, cid, verse, rec) {
    if (!rec || !rec.blob || !rec.blob.size) return Promise.reject(new Error('empty recording'));
    var v = { blob: rec.blob, mime: rec.blob.type || rec.mime || 'audio/webm', ms: Math.min(MAX_MS, rec.ms | 0), size: rec.blob.size, created: Date.now(), schema: 1 };
    return tx('readwrite', function (s) { s.put(v, key(uid, cid, verse)); }).then(function () { return { ms: v.ms, size: v.size, created: v.created, mime: v.mime }; });
  }
  function get(uid, cid, verse) {
    return open().then(function (d) { return req(d.transaction(ST, 'readonly').objectStore(ST).get(key(uid, cid, verse))); }).then(function (v) { return v || null; });
  }
  function del(uid, cid, verse) { return tx('readwrite', function (s) { s.delete(key(uid, cid, verse)); }); }
  /* all recordings of one child (cid) or of a whole parent account (cid null/undefined) */
  function purge(uid, cid) {
    var lo = uid + '|' + (cid ? cid + '|' : ''), hi = lo + '\uffff';
    return tx('readwrite', function (s) { s.delete(IDBKeyRange.bound(lo, hi)); });
  }
  /* removes recordings of profiles that no longer exist (deleted on another device) */
  function purgeExcept(uid, keepIds) {
    var keep = {}; (keepIds || []).forEach(function (i) { keep[i] = 1; });
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(ST, 'readwrite'), s = t.objectStore(ST), lo = uid + '|';
        var c = s.openKeyCursor(IDBKeyRange.bound(lo, lo + '\uffff'));
        c.onsuccess = function () { var cur = c.result; if (!cur) return; var cid = String(cur.key).split('|')[1]; if (!keep[cid]) s.delete(cur.key); cur.continue(); };
        t.oncomplete = function () { res(); }; t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  /* test/diagnostic: number of stored recordings (never exposes content) */
  function count() { return open().then(function (d) { return req(d.transaction(ST, 'readonly').objectStore(ST).count()); }); }
  window.QTRec = { supported: supported, put: put, get: get, del: del, purge: purge, purgeExcept: purgeExcept, count: count, MAX_MS: MAX_MS };
})();
