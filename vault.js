/* MoneyMochi: what this device keeps, so the app also works without internet.
 *
 * Everything is encrypted (AES-GCM). The key to it is itself locked with the
 * person's password (PBKDF2). With "keep me signed in", the browser also holds
 * that key in a form that can be used but not read out, until the date in "until".
 * Locking or signing out throws that copy away. */
'use strict';
{
const ROUNDS = 600000, NAME = 'moneymochi';
const enc = new TextEncoder(), dec = new TextDecoder();
let key = null, lock = null, chain = Promise.resolve();

const open = () => new Promise((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function tx(mode, fn) {
  const db = await open();
  try {
    return await new Promise((ok, no) => {
      const t = db.transaction('kv', mode), r = fn(t.objectStore('kv'));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally { db.close(); }
}
const get = k => tx('readonly', s => s.get(k));
const put = all => tx('readwrite', s => { for (const k in all) if (all[k] === null) s.delete(k); else s.put(all[k], k); });

const random = n => crypto.getRandomValues(new Uint8Array(n));
async function wrapKey(password, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const toKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function seal(k, bytes) { const iv = random(12); return { iv, ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, bytes) }; }
const unseal = (k, b) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.iv }, k, b.ct);
const readBox = async () => { const b = await get('box'); return b ? JSON.parse(dec.decode(await unseal(key, b))) : null; };

window.VAULT = {
  /** Who this device belongs to, how many entries wait to be sent, or null. */
  async about() { lock = (await get('lock')) || null; return lock && { name: lock.name, waiting: lock.waiting || 0, until: lock.until || 0 }; },

  /** Opens without a password while "keep me signed in" lasts. */
  async openKept() {
    if (!lock || !(lock.until > Date.now())) return null;
    const k = await get('key');
    if (!k) return null;
    key = k;
    try { return await readBox(); } catch { key = null; return null; }
  },
  /** Returns null if the password is not right. until: keep it open on this device until then. */
  async openWith(password, until) {
    if (!lock) return null;
    let raw;
    try { raw = await unseal(await wrapKey(password, lock.salt), lock.raw); } catch { return null; }
    key = await toKey(raw);
    const box = await readBox();
    lock.until = until || 0;
    await put({ lock, key: until ? key : null });
    return box;
  },
  /** A new lock, with a new key, around what is given. */
  async create(name, password, until, box) {
    const raw = random(32), salt = random(16);
    key = await toKey(raw);
    lock = { name, salt, raw: await seal(await wrapKey(password, salt), raw), until: until || 0, waiting: box.queue.length };
    await put({ lock, key: until ? key : null, box: await seal(key, enc.encode(JSON.stringify(box))) });
  },
  save(box) {
    const text = JSON.stringify(box), n = box.queue.length;
    chain = chain.catch(() => {}).then(async () => {
      if (!key) return;
      const sealed = await seal(key, enc.encode(text));
      if (!key || !lock) return;
      lock.waiting = n;
      await put({ box: sealed, lock });
    });
    return chain;
  },
  async close() { await chain.catch(() => {}); key = null; if (lock) { lock.until = 0; await put({ lock, key: null }); } },
  async wipe() { await chain.catch(() => {}); key = null; lock = null; await put({ lock: null, key: null, box: null }); }
};
}
