/* Character photo album (alpha.7): photos live ONLY in this device's IndexedDB. Nothing here talks to a network.
   Key = "<parent uid>|<child id>|<photo id>": no names, no e-mail, nothing from the login in the key or in the data.
   A photo is a finished JPEG: later outfit changes never touch it. */
(function () {
  var DB = 'qt-photos', ST = 'photo', MAX_PER_CHILD = 60;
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
  function range(uid, cid) { var lo = uid + '|' + (cid ? cid + '|' : ''); return IDBKeyRange.bound(lo, lo + '\uffff'); }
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
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  /* a failed save (full disk, private mode) rejects; nothing half-written is left behind (one transaction) */
  function put(uid, cid, p) {
    if (!p || !p.blob || !p.blob.size) return Promise.reject(new Error('empty photo'));
    var id = newId(), v = { blob: p.blob, mime: p.blob.type || 'image/jpeg', w: p.w | 0, h: p.h | 0, size: p.blob.size, created: Date.now(), schema: 1 };
    return count(uid, cid).then(function (n) { if (n >= MAX_PER_CHILD) { var e = new Error('album full'); e.name = 'AlbumFull'; throw e; } })
      .then(function () { return tx('readwrite', function (s) { s.put(v, uid + '|' + cid + '|' + id); }); }).then(function () { return { id: id, created: v.created, size: v.size }; });
  }
  /* newest first */
  function list(uid, cid) {
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var out = [], c = d.transaction(ST, 'readonly').objectStore(ST).openCursor(range(uid, cid));
        c.onsuccess = function () { var cur = c.result; if (!cur) { out.sort(function (a, b) { return b.created - a.created; }); res(out); return; }
          var v = cur.value; v.id = String(cur.key).split('|')[2]; out.push(v); cur.continue(); };
        c.onerror = function () { rej(c.error); };
      });
    });
  }
  function count(uid, cid) { return open().then(function (d) { return req(d.transaction(ST, 'readonly').objectStore(ST).count(range(uid, cid))); }); }
  function del(uid, cid, id) { return tx('readwrite', function (s) { s.delete(uid + '|' + cid + '|' + id); }); }
  /* all photos of one child (cid) or of a whole parent account (cid null/undefined) */
  function purge(uid, cid) { return tx('readwrite', function (s) { s.delete(range(uid, cid)); }); }
  /* removes photos of profiles that no longer exist (deleted on another device) */
  function purgeExcept(uid, keepIds) {
    var keep = {}; (keepIds || []).forEach(function (i) { keep[i] = 1; });
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(ST, 'readwrite'), s = t.objectStore(ST);
        var c = s.openKeyCursor(range(uid));
        c.onsuccess = function () { var cur = c.result; if (!cur) return; var cid = String(cur.key).split('|')[1]; if (!keep[cid]) s.delete(cur.key); cur.continue(); };
        t.oncomplete = function () { res(); }; t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  function countAll() { return open().then(function (d) { return req(d.transaction(ST, 'readonly').objectStore(ST).count()); }); }
  window.QTPhoto = { supported: supported, put: put, list: list, count: count, del: del, purge: purge, purgeExcept: purgeExcept, countAll: countAll, MAX: MAX_PER_CHILD };
})();
