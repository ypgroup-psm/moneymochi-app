/* MoneyMochi: screens.
 * This file is public. It holds no figures, names or passwords: everything
 * shown comes from the private server after sign-in, and what stays on the
 * device is encrypted (see vault.js). */
'use strict';
{
const { applyChanges, reverse, makeBook, sum, r2, has, ASK, ME, FRIENDS, UNSORTED, COMPANY } = BOOK;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MIN_PASSWORD = 10, ROUNDS = 600000, STAY_DAYS = 30, SHORT_HOURS = 12, BATCH = 50;
const HOW = { bank: 'Bank transfer', card: 'Straight to the card', cash: 'Cash' };

// Icons: Streamline Core (CC BY 4.0), https://www.streamlinehq.com
const ICON = {
  home: '<path d="M13.5 6.94a1 1 0 0 0-.32-.74L7 .5L.82 6.2a1 1 0 0 0-.32.74v5.56a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1zM7 13.5v-4"/>',
  spend: '<path d="M7.202 4.722a1.33 1.33 0 0 0-1.258-.889H4.912a1.19 1.19 0 0 0-.254 2.353l1.571.344a1.334 1.334 0 0 1-.285 2.637h-.888a1.33 1.33 0 0 1-1.258-.89M5.5 3.833V2.5m0 8V9.167"/><path d="M12 .5H2.5a2 2 0 0 0-2 2v11L3 12l2.5 1.5L8 12l2.5 1.5V2a1.5 1.5 0 1 1 3 0v3.5h-3"/>',
  back: '<path d="M.5 9.5h9a4 4 0 1 0 0-8h-3"/><path d="m3.5 6.5l-3 3l3 3"/>',
  cover: '<path d="M2 7a5 5 0 1 1 10 0zm5-5V.5M10 12a1.5 1.5 0 0 1-3 0V7"/>',
  add: '<path d="M7 .5v13M.5 6.96h13"/>',
  moon: '<path d="M8 7a7 7 0 0 1 3.44-6A6.6 6.6 0 0 0 9 .5a6.5 6.5 0 1 0 0 13a6.6 6.6 0 0 0 2.47-.5A7 7 0 0 1 8 7"/>',
  sun: '<circle cx="7" cy="7" r="2.5"/><path d="M7 .5v2m-4.6-.1l1.42 1.42M.5 7h2m-.1 4.6l1.42-1.42M7 13.5v-2m4.6.1l-1.42-1.42M13.5 7h-2m.1-4.6l-1.42 1.42"/>',
  x: '<path d="m13.5.5l-13 13m0-13l13 13"/>',
  acc: '<path d="M12.5 2.25h-11a1 1 0 0 0-1 1v7.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-7.5a1 1 0 0 0-1-1m-12 3.5h13m-4 3.5H11"/>',
  ok: '<path d="M.5 7.5l4 4l9-9"/>',
  cog: '<path d="m5.23 2.25l.43-1.11A1 1 0 0 1 6.59.5h.82a1 1 0 0 1 .93.64l.43 1.11l1.46.84l1.18-.18a1 1 0 0 1 1 .49l.4.7a1 1 0 0 1-.08 1.13l-.73.93v1.68l.75.93a1 1 0 0 1 .08 1.13l-.4.7a1 1 0 0 1-1 .49l-1.18-.18l-1.46.84l-.43 1.11a1 1 0 0 1-.93.64h-.84a1 1 0 0 1-.93-.64l-.43-1.11l-1.46-.84l-1.18.18a1 1 0 0 1-1-.49l-.4-.7a1 1 0 0 1 .08-1.13L2 7.84V6.16l-.75-.93a1 1 0 0 1-.08-1.13l.4-.7a1 1 0 0 1 1-.49l1.18.18zM5 7a2 2 0 1 0 4 0a2 2 0 0 0-4 0"/>',
  menu: '<rect width="13" height="13" x=".5" y=".5" rx="1"/><path d="M4.5.5v13"/>',
  left: '<path d="M13.5 7H.5M4 3.5L.5 7L4 10.5"/>',
  next: '<path d="M5 2.5L9.5 7L5 11.5"/>',
  lock: '<rect x="2" y="6" width="10" height="7.5" rx="1"/><path d="M4 6V3.5a3 3 0 0 1 6 0V6"/>'
};

const SAY = {
  E_FAMILY_KEY: () => 'That family key is not right.',
  E_NO_FAMILY_KEY: () => 'No family key is set yet. Add FAMILY_KEY, at least 12 characters, in the Apps Script project settings.',
  E_WRONG: n => 'That name or password is not right.' + (n ? ' ' + n + (n === '1' ? ' try' : ' tries') + ' left before a short lock.' : ''),
  E_LOCKED: n => 'Locked after too many wrong tries. Try again in ' + n + (n === '1' ? ' minute.' : ' minutes.'),
  E_SETUP_CODE: () => 'That setup code is not right, or it has expired. Run makeSetupCode again to get a new one.',
  E_NAME: () => 'Enter a name of up to 40 letters.',
  E_NAME_TAKEN: () => 'Someone already has that name.',
  E_OLD_PASSWORD: () => 'Your current password is not right.',
  E_SAME_PASSWORD: () => 'Choose a password that differs from the current one.',
  E_LAST_ADMIN: () => 'MoneyMochi needs at least one admin who can sign in.',
  E_REMOVE_ME: () => 'You can’t remove yourself.',
  E_ADMIN_ONLY: () => 'Only an admin can do that.',
  E_LOOK_ONLY: () => 'You can look, but not change anything. An admin can change that under Settings, People.',
  E_NO_SHEET_ID: p => 'The sheet is not connected yet. Add ' + p + ' in the Apps Script project settings.',
  E_NO_TAB: n => 'The sheet has no tab called ' + n + '.',
  E_NO_COLUMN: n => 'The sheet is missing a column: ' + n + '. Nothing was saved, so that nothing lands in the wrong place.',
  E_BUSY: () => 'The server is busy. Try again in a moment.',
  E_OFFLINE: () => 'No connection to the server. Check your internet and try again.',
  E_SERVER: () => 'Something went wrong on the server. Try again, and tell Claude if it keeps happening.',
  E_CHANGED: () => 'This was changed somewhere else first, so your change was not saved. Look at it as it is now, then change it again.',
  E_PAID_BACK: () => 'This purchase is part of a payback. Remove the payback first.',
  E_SHOP_EXISTS: n => n + ' is already on your Shops and people list.',
  E_VALUE: n => 'The sheet does not accept this in “' + n + '”.',
  E_MISSING: n => '“' + n + '” is empty.',
  E_CHANGE: () => 'The server did not understand this change. Tell Claude if it happens again.'
};
const say = e => e.text || (SAY[e.code] || SAY.E_SERVER)(e.info || '');

/* ---------- helpers ---------- */
const root = document.getElementById('app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n, d) => (n < 0 ? '\u2212' : '') + '\u0E3F' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
/** Whole baht, for totals. */
const baht = n => money(Math.round(n) || 0, 0);
/** Adds whole baht, so a total matches the whole amounts shown above it. */
const whole = (...l) => l.reduce((a, n) => a + Math.sign(n) * Math.round(Math.abs(n)), 0);
/** With satang when there are any, for single entries. */
const exact = n => money(r2(n), Number.isInteger(r2(n)) ? 0 : 2);
const short = n => { const a = Math.abs(n), s = n < 0 ? '\u2212' : ''; return a >= 1e6 ? s + (a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? s + Math.round(a / 1000) + 'K' : a >= 1000 ? s + (a / 1000).toFixed(1) + 'K' : s + Math.round(a); };
const day = d => d ? Number(d.slice(8)) + ' ' + MON[Number(d.slice(5, 7)) - 1] : 'No date';
const dayY = d => d ? day(d) + ' ' + d.slice(0, 4) : 'No date';
const monthName = m => MONTH[Number(m.slice(5)) - 1];
const plural = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
const pct = (v, of) => (of > 0 ? Math.max(0, Math.min(100, v / of * 100)) : 0).toFixed(1) + '%';
const today = () => MOCHI.today || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const newKey = () => 'M-' + [...crypto.getRandomValues(new Uint8Array(9))].map(x => x.toString(36).padStart(2, '0')).join('');
const icon = (k, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const arrow = `<span class="arrow">${icon('next', 12)}</span>`;
const store = {
  get(k) { try { return localStorage.getItem('mochi-' + k); } catch { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem('mochi-' + k) : localStorage.setItem('mochi-' + k, v); } catch { /* private mode */ } }
};
/** Amounts as people type them: 1,250 or 1250.50 */
const num = v => { const t = String(v ?? '').replace(/[,\s฿]/g, ''); return t !== '' && /^-?\d*\.?\d*$/.test(t) && isFinite(t) ? r2(Number(t)) : NaN; };

/* ---------- talking to the server ---------- */
const vault = MOCHI.vault || VAULT;
let token = null, family = store.get('family'), me = null;

async function call(action, fields) {
  let r;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 90000);
  try {
    // text/plain keeps this a simple request, which Apps Script can answer.
    const res = await (MOCHI.fetch || fetch)(MOCHI.server, {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: stop.signal,
      body: JSON.stringify({ ...fields, action, token, family })
    });
    r = await res.json();
  } catch { throw { code: 'E_OFFLINE' }; } finally { clearTimeout(timer); }
  if (r.ok) return r.data;
  throw { code: r.error, info: r.info };
}

const toHex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
/** Turns the password into a key on this device, so the password itself is never sent. */
async function derive(password, salt) {
  if (MOCHI.derive) return MOCHI.derive(password, salt);
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bytes = Uint8Array.from(salt.match(/../g), h => parseInt(h, 16));
  return toHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes, iterations: ROUNDS }, base, 256));
}
async function newPass(password) { const salt = toHex(crypto.getRandomValues(new Uint8Array(16))); return { salt, key: await derive(password, salt) }; }

/* ---------- state ---------- */
// D0: the last data from the server. Q: changes it has not confirmed yet. D: both together. B: the sums.
let tokenUntil = 0, D0 = null, Q = [], D = null, B = null, syncedAt = '', until = 0, kept = false;
const start = { page: 'home', tab: '', m: '', g: '', det: '', f: 'all', q: '', n: 60, co: 'all', st: 'open', pc: '', fam: '', pol: '', people: null, edit: null, msg: '', err: '', all: false };
let S = { ...start }, F = null, view = { name: 'loading' }, busy = false, toast = null, toastTimer = 0;
let dark = store.get('dark') === null ? matchMedia('(prefers-color-scheme: dark)').matches : store.get('dark') === '1';
let shut = store.get('shut') === '1';
let sync = { on: false, again: false, state: 'ok', msg: '' };

const set = more => { S = { ...S, ...more }; render(); };
const go = (page, more) => { F = null; set({ ...start, page, people: S.people, ...more }); scrollTo(0, 0); root.querySelector('h1')?.focus({ preventScroll: true }); };
const show = (name, more) => { F = null; S.err = ''; view = { name, ...more }; render(); root.querySelector('form input:not([type=checkbox]),.gate button')?.focus(); };
const canEdit = () => me && me.role !== 'viewer';

function rebuild() { D = applyChanges(D0, Q.filter(c => !c.err)); B = makeBook(D, today()); }
const box = () => ({ token, tokenUntil, me, family, data: D0, queue: Q, syncedAt });
/** Keeps an encrypted copy on this device. Without room for one, the app still works online. */
async function keep() { try { await vault.save(box()); keepFailed = false; } catch { keepFailed = true; } }
let keepFailed = false;

/* ---------- opening, locking, leaving ---------- */
async function begin() {
  if (!MOCHI.server && !MOCHI.fetch) return show('trouble', { msg: 'MoneyMochi isn’t connected to its server yet.', final: true });
  let about = null;
  try {
    about = await vault.about();
    const kept0 = about && await vault.openKept();
    if (kept0) { until = about.until; kept = true; return openBox(kept0); }
  } catch { about = null; }
  if (about) return show('unlock', { who: about.name, waiting: about.waiting });
  if (!family) return show('family');
  show('loading');
  try { show((await call('hello')).needsSetup ? 'setup' : 'signin'); }
  catch (e) { if (e.code === 'E_FAMILY_KEY') return badFamily(); show('trouble', { msg: e.code === 'E_OFFLINE' ? 'The first sign-in on a device needs internet. Connect, then try again.' : say(e) }); }
}
function badFamily() { family = null; store.set('family', null); show('family', { msg: 'The family key was changed. Enter the new one.' }); }

function openBox(b) {
  token = b.token; tokenUntil = b.tokenUntil; me = b.me; D0 = b.data; Q = b.queue; syncedAt = b.syncedAt;
  if (b.family) { family = b.family; store.set('family', family); }
  rebuild();
  view = { name: 'app' };
  render();
  send();
}

/** After a sign-in with the server. waiting: entries made on this device that were not sent yet. */
async function enter(r, password, stay) {
  const mine = Q;
  token = r.token; me = r.me; kept = !!stay;
  until = tokenUntil = Date.now() + (stay ? STAY_DAYS * 24 : SHORT_HOURS) * 3600000;
  if (me.mustChange) { busy = false; return show('firstpass', { stay }); }
  show('loading');
  try {
    const d = await call('data');
    me = d.me; D0 = d.data; Q = mine; syncedAt = new Date().toISOString();
    rebuild();
    try { await vault.create(me.name, password, stay ? until : 0, box()); navigator.storage?.persist?.(); } catch { keepFailed = true; }
    view = { name: 'app' };
    S = { ...start };
    render();
    send();
  } catch (e) { show('trouble', { msg: say(e), retry: () => enter(r, password, stay) }); }
}

/** The server no longer knows this sign-in. What waits to be sent stays, and goes out after the next one. */
async function signedOut(why) {
  token = null;
  if (why === 'E_FAMILY_KEY') { family = null; store.set('family', null); }
  try { await vault.save(box()); await vault.close(); } catch { /* nothing kept */ }
  if (why === 'E_FAMILY_KEY') return show('family', { msg: 'The family key was changed. Enter the new one.', who0: me?.name });
  show('signin', { who0: me?.name, msg: 'Please sign in again.' + (Q.length ? ' ' + plural(Q.length, 'entry', 'entries') + ' will be sent after that.' : '') });
}
async function lockNow() {
  await keep();
  try { await vault.close(); } catch { /* nothing kept */ }
  forget();
  begin();
}
function forget() { token = null; me = null; D0 = D = B = null; Q = []; S = { ...start }; F = null; toast = null; }
async function signOut() {
  try { await call('logout'); } catch { /* the sign-in ends by itself later */ }
  try { await vault.wipe(); } catch { /* nothing kept */ }
  forget();
  begin();
}

/* ---------- saving ---------- */
/** Every change goes the same way: shown at once, kept on the device, then sent. */
function change(parts, msg, undo = true) {
  // Only rows without a number need their contents sent along, to be found again.
  parts = parts.map(({ is, ...p }) => /^r\d+$/.test(p.key) && is ? { ...p, is: { d: is.d, what: is.what, amt: is.amt, no: is.no, kind: is.kind, name: is.name } } : p);
  const c = { id: newKey(), parts, msg, at: new Date().toISOString() }, back = undo && reverse(c, D, newKey);
  Q.push(c);
  rebuild();
  F = null;
  say_(msg, back && (() => change(back, 'Undone', false)));
  render();
  keep().then(() => { if (keepFailed) softRender(); });
  send();
  return c;
}
function say_(msg, undo) {
  clearTimeout(toastTimer);
  toast = { msg, undo };
  toastTimer = setTimeout(() => { toast = null; document.getElementById('toast')?.replaceChildren(); }, 8000);
}

async function send() {
  if (view.name !== 'app') return;
  if (!token) {
    // Opened offline after the sign-in had run out. Ask for it as soon as the server can be reached.
    try { await call('hello'); } catch (e) { sync.state = 'offline'; return softRender(); }
    return token || view.name !== 'app' ? undefined : signedOut('E_SIGNED_OUT');
  }
  if (sync.on) { sync.again = true; return; }
  sync = { on: true, again: false, state: 'busy', msg: '' };
  status();
  const batch = Q.filter(c => !c.err).slice(0, BATCH), mine = token;
  let more = false;
  try {
    const r = batch.length ? await call('save', { changes: batch.map(({ id, parts }) => ({ id, parts })) }) : await call('data');
    if (mine !== token) return;
    const res = new Map((r.results || []).map(x => [x.id, x]));
    Q = Q.filter(c => !res.get(c.id)?.ok);
    Q.forEach(c => { const x = res.get(c.id); if (x) c.err = { code: x.error, info: x.info }; });
    me = r.me; D0 = r.data; syncedAt = new Date().toISOString();
    rebuild();
    sync.state = 'ok';
    more = Q.some(c => !c.err);
    keep();
  } catch (e) {
    if (mine !== token) return;
    if (e.code === 'E_SIGNED_OUT' || e.code === 'E_FAMILY_KEY') { sync.on = false; return signedOut(e.code); }
    if (e.code === 'E_MUST_CHANGE') { sync.on = false; return show('firstpass', { stay: kept }); }
    sync.state = e.code === 'E_OFFLINE' ? 'offline' : 'bad';
    sync.msg = say(e);
  } finally { sync.on = false; }
  softRender();
  if (more || (sync.again && sync.state === 'ok')) send();
}
/** News from the server must not wipe what someone is typing. */
function softRender() {
  const f = document.activeElement;
  if (view.name === 'app' && !F && !S.edit && !root.querySelector('form') && !(f && root.contains(f) && /INPUT|SELECT|TEXTAREA/.test(f.tagName))) render(); else status();
}
function statusHtml() {
  const n = Q.filter(c => !c.err).length;
  const [word, color] = sync.state === 'offline' ? [n ? 'Offline, ' + n + ' waiting' : 'Offline', 'var(--none)'] : sync.state === 'bad' ? ['Not saved yet', 'var(--bad)'] :
    n ? ['Saving', 'var(--a)'] : sync.on ? ['Updating', 'var(--a)'] : ['Up to date', 'var(--fill)'];
  return `<span class="dot" style="background:${color}"></span>${word}`;
}
function status() { const s = document.getElementById('status'); if (s) s.innerHTML = statusHtml(); }

/* ---------- pieces ---------- */
let acts = [];
/** Registers a click and returns the attribute for it. The list is rebuilt on each render. */
const on = fn => `data-on="${acts.push(fn) - 1}"`;
const color = w => w === ME ? 'var(--me)' : w === FRIENDS ? 'var(--f)' : ['var(--a)', 'var(--b)', 'var(--c)'][B.co.indexOf(w)] || 'var(--none)';
const dot = w => `<span class="dot" style="background:${color(w)}"></span>`;
/** "Me" in the sheet is always the owner. Someone else who signs in sees the owner's name. */
const whoName = w => w === ME && me.relation && me.relation !== 'Wife' ? B.lists.owner : w;
const chip = (label, pressed, fn, more = '') => `<button type="button" class="chip" aria-pressed="${!!pressed}" ${on(fn)}>${more}${esc(label)}</button>`;
const btn = (label, fn, cls = 'chip', ic = '') => `<button type="button" class="${cls}" ${on(fn)}>${ic ? icon(ic, 14) : ''}${esc(label)}</button>`;
const card = (body, cls = 'stack', tag = 'section') => `<${tag} class="card ${cls}">${body}</${tag}>`;
const head = (h, sub = '', right = '') => `<div class="between wrap"><div><h2>${esc(h)}</h2>${sub ? `<p class="soft sm">${esc(sub)}</p>` : ''}</div>${right}</div>`;
const strong = (v, cls = '') => `<strong class="num ${cls}">${v}</strong>`;
const line = (a, b, small = '', cls = '') => `<div class="line ${cls}"><span>${a}${small ? `<small>${esc(small)}</small>` : ''}</span>${b}</div>`;
const tapLine = (a, b, small, fn) => `<button type="button" class="line" ${on(fn)}><span>${a}${small ? `<small>${small}</small>` : ''}</span><span class="row">${b}${arrow}</span></button>`;
const bar = (name, v, max, fn, note = '', val = baht(v)) => `<button type="button" class="gb" ${on(fn)}><span>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</span>${strong(val)}<span class="track"><span class="fill" style="width:${pct(v, max)}"></span></span></button>`;
const tick = (yes, label, fn, cls = 'tk', al = '') => `<button type="button" class="${cls}" role="checkbox" aria-checked="${!!yes}" ${al ? `aria-label="${esc(al)}"` : ''} ${on(fn)}><span class="bx">${icon('ok', 12)}</span><span>${label}</span></button>`;
const empty = t => `<p class="soft">${esc(t)}</p>`;
const th = (...c) => `<thead><tr>${c.map(([t, w, k = '']) => `<th scope="col" class="${k}" style="width:${w}%">${t}</th>`).join('')}</tr></thead>`;
const months = () => `<div class="wrap" role="group" aria-label="Month">${B.months.length > 1 ? B.months.map(m => chip(MON[Number(m.slice(5)) - 1], m === (S.m || B.month), () => set({ m, n: 60 }))).join('') : ''}</div>`;
const theMonth = () => S.m || B.month;
const group = (l, key, val) => { const m = new Map(); l.forEach(x => m.set(key(x), r2((m.get(key(x)) || 0) + val(x)))); return [...m].filter(x => x[1]).sort((a, b) => b[1] - a[1]); };
const wait = p => p.row?.wait || p.wait ? ' <span class="tag">Not sent yet</span>' : '';

/* ---------- home ---------- */
function home() {
  const m = B.month, name = monthName(m), spent = B.spent(m), came = B.came(m), extra = B.extra(m);
  const mine = B.pol.filter(p => p.due && !p.done && p.due.startsWith(m) && p.payer === B.lists.owner), toCome = sum(mine, p => p.plan), left = B.budget - spent - toCome;
  const over = r2(came + extra - spent);
  const question = B.budget ? head('How much can you still spend in ' + name + '?') + `<div>${line('Your budget for the month', strong(baht(B.budget)))}${line('<span class="row"><i class="dot" style="background:var(--fill)"></i>Your own spending so far</span>', strong(baht(spent)))}${toCome ? line('<span class="row"><i class="dot" style="background:var(--line2)"></i>Premiums still to come, set aside</span>', strong(baht(toCome))) : ''}${line(`<strong>${left < 0 ? 'Over your budget' : 'Left to spend'}</strong>`, strong(baht(Math.abs(whole(B.budget, -spent, -toCome))), 'big'), '', 'sum')}</div><div class="two" aria-hidden="true"><span style="width:${pct(spent, B.budget)};background:var(--fill)"></span><span style="width:${pct(Math.min(toCome, Math.max(0, B.budget - spent)), B.budget)};background:var(--line2)"></span></div>`
    : head('Did you spend less than came in, in ' + name + '?') + `<div>${line('Money in', strong(baht(came)))}${extra ? line('Invoice differences you keep', strong(baht(extra))) : ''}${line('Your own spending', strong(baht(spent)), 'What you paid for companies is not in it')}${line(`<strong>${over < 0 ? 'Spent more than came in' : 'Left so far'}</strong>`, strong(baht(Math.abs(over)), 'big'), '', 'sum')}</div>`;

  const limits = B.cards.filter(a => a.limit > 0).map(a => { const u = B.onCard(a.name, m), rest = r2(a.limit - u); return card(`<h2>${esc(a.name)} limit</h2><div><div class="mid num${rest < 0 ? ' bad' : ''}">${baht(Math.abs(rest))}</div><span class="soft sm">${rest < 0 ? 'over the limit' : 'left this month'}</span></div><span class="track"><span class="fill" style="width:${pct(u, a.limit)}"></span></span><p class="soft sm">${baht(u)} used of ${baht(a.limit)}</p>`); }).join('');
  const owers = B.others.map(w => [w, B.owes(w)]).filter(x => x[1] > 0), need = B.pur.filter(p => p.todo === 'Waiting for invoice');
  const owed = card(`<div class="between"><h2>Owed to you</h2>${strong(baht(B.owes()))}</div><div>${owers.map(([w, v]) => tapLine(`<span class="row">${dot(w)}${esc(w)}</span>`, `<span class="num">${baht(v)}</span>`, '', () => go('back', { co: w }))).join('') || empty('Everyone has paid you back.')}${need.length ? tapLine(`<strong>${plural(need.length, 'purchase')} ${need.length === 1 ? 'waits' : 'wait'} for an invoice</strong>`, '', '', () => go('back', { st: 'need' })) : ''}</div>`);
  const soon = B.dueSoon(60);
  const coming = card(`<div class="between"><h2>Premiums coming up</h2><span class="soft sm">60 days</span></div><div>${soon.slice(0, 5).map(p => tapLine(esc(p.who + ', ' + p.insurer), `<span class="num">${baht(p.plan)}</span>`, `${p.late ? '<span class="bad">Late, please check</span>' : day(p.due)}, ${esc(p.payer)} pays`, () => go('cover', { pol: p.no }))).join('') || empty('Nothing due in the next 60 days.')}</div>${soon.length > 5 ? btn('See all ' + soon.length, () => go('cover'), 'link sm') : ''}`, 'stack wide');
  const top = group(B.pur.filter(p => p.month === m && p.mine), p => p.group, p => p.mine);
  const where = card(`<div class="between"><h2>Where your money went in ${name}</h2>${btn('See all', () => go('spend'), 'link sm')}</div><div>${top.slice(0, 6).map(([g, v]) => bar(g, v, top[0][1], () => go('spend', { g }))).join('') || empty('No spending of your own yet.')}</div>`, 'stack wide');
  const cash = sum(B.banks, a => B.balance(a)), owe = sum(B.cards, a => B.balance(a));
  const have = card(`<div class="between"><h2>How much money do you have now?</h2>${btn('See all', () => go('acc'), 'link sm')}</div><div>${line('In your bank accounts', strong(baht(cash)))}${line('Still to pay on your cards', strong(baht(owe)))}${line('<strong>After paying the cards</strong>', strong(baht(whole(cash, -owe)), 'mid'), '', 'sum')}</div>`, 'stack wide');
  const recent = B.pur.slice().sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 5);
  return `<div class="page"><div class="lead"><div class="wide" style="display:contents">${card(question, 'stack wide')}</div>${asking()}</div>
<div class="g3">${limits}${owed}${coming}</div><div class="g2">${where}${have}</div>
${card(`<h2>Recent</h2><div>${recent.map(p => tapLine(`<strong>${esc(p.what)}</strong>${wait(p)}`, strong(exact(p.amt)), `<span class="row">${dot(p.who)}${esc(p.who ? whoName(p.who) : 'To answer')}, ${day(p.d)}</span>`, () => editBuy(p))).join('') || empty('Nothing yet.')}</div>`, 'stack slim')}</div>`;
}

const ASKS = { who: 'Who is it for?', part: 'What was your own part?', det: 'What was it?', pol: 'Which policy was this for?' };
/** One question at a time, oldest purchase first. */
function asking() {
  const l = B.pur.filter(p => p.ask).sort((a, b) => (a.d || '').localeCompare(b.d || '')), p = l[0];
  if (!p) return card(`<h2>Nothing to answer</h2>${empty('Every purchase has an owner and a group.')}`);
  let body = '';
  if (canEdit()) {
    if (p.ask === 'who') body = `<div class="wrap">${B.lists.who.map(w => chip(whoName(w), false, () => answer(p, w), dot(w))).join('')}</div>`;
    else if (p.ask === 'pol') {
      const f = B.fits(p.amt, p.d || B.today, p.what)[0];
      body = `${f && f.close ? `<div class="fix" style="display:block"><span class="soft sm">Closest match</span><div><strong>${esc(f.p.who + ', ' + f.p.name)}</strong></div><div class="soft sm">${esc(f.p.insurer)} ${esc(f.p.no)}, due ${day(f.p.due)}, planned ${baht(f.p.plan)}</div><div class="sm"><strong>This is ${against(p.amt, f.p.plan)}.</strong></div></div>` : ''}<div class="wrap">${f && f.close ? btn('Yes, this one', () => change([{ do: 'set', tab: 'pur', key: p.key, ...diff(p.row, { pol: f.p.no, det: insDetail(f.p) }), is: p.row }], p.what + ' saved for ' + f.p.name), 'go') : ''}${btn(f && f.close ? 'Another policy, or split it' : 'Choose the policy', () => openPrem({ from: p }))}</div>`;
    } else body = `<div>${btn(p.ask === 'part' ? 'Fill in your part' : 'Choose a group', () => editBuy(p), 'go')}</div>`;
  }
  return card(`<div class="between"><h2>${ASKS[p.ask]}</h2><span class="soft sm">${l.length} to answer</span></div><div class="between"><div><strong style="font-size:20px;line-height:1.3;display:block">${esc(p.what)}</strong><div class="soft sm">${day(p.d)}, ${esc(p.acct || 'account not chosen')}${p.note ? '. ' + esc(p.note) : ''}</div></div>${strong(exact(p.amt), 'mid')}</div>${body}`);
}
function answer(p, w) {
  const shop = B.shop(p.what), det = p.row.det || (shop && B.groupOf(shop.det) && B.isCo(w) === false ? shop.det : '');
  // Shared costs, and anything without a group, need one more answer.
  if (w === FRIENDS || (w === ME && !det)) return openBuy({ ...p.row, who: w }, p);
  change([{ do: 'set', tab: 'pur', key: p.key, ...diff(p.row, { who: w }), is: p.row }], p.what + (w === ME ? ' is your own spending' : ' is for ' + w));
}
const insDetail = p => B.groups.get('Insurance')?.includes(p.kind) ? p.kind : '';
const against = (a, plan) => Math.abs(a - plan) < 1 ? 'as planned' : baht(Math.abs(a - plan)) + (a > plan ? ' more' : ' less') + ' than planned';
/** Only what really changed goes to the server, with what was there before. */
function diff(old, next) {
  const v = {}, was = {};
  for (const f in next) {
    const a = has(old[f]) ? old[f] : typeof next[f] === 'boolean' ? false : '', b = next[f] ?? '';
    if (a !== b) { v[f] = b; was[f] = a; }
  }
  return { v, was };
}

/* ---------- spending ---------- */
function spend() {
  const tab = S.tab || 'sum', tabs = [['sum', 'Where it went'], ['bud', 'Budgets and card limits'], ['list', 'All purchases'], ['flow', 'Money in and moves']];
  return `<div class="page"><div class="wrap" role="group" aria-label="View">${tabs.map(([k, l]) => chip(l, tab === k, () => go('spend', { tab: k, m: S.m }))).join('')}</div>${tab === 'bud' || B.months.length < 2 ? '' : months()}${{ sum: whereItWent, bud: budgets, list: allBuys, flow }[tab]()}</div>`;
}
function whereItWent() {
  const m = theMonth(), hit = p => p.mine && (!S.g || p.group === S.g) && (!S.det || p.det === S.det);
  const list = B.pur.filter(p => p.month === m && hit(p)), total = sum(list, p => p.mine), name = S.det || S.g;
  const rows = group(list, p => S.g ? p.det : p.group, p => p.mine), per = B.months.map(x => sum(B.pur.filter(p => p.month === x && hit(p)), p => p.mine)), max = Math.max(1, ...per);
  const crumbs = S.g ? `<div class="wrap">${btn('All spending', () => set({ g: '', det: '' }), 'chip', 'left')}${S.det ? btn(S.g, () => set({ det: '' }), 'chip', 'left') : ''}</div>` : '';
  const inside = S.det ? list.sort((a, b) => b.d.localeCompare(a.d)).map(p => tapLine(esc(p.what) + wait(p), strong(exact(p.mine)), `${day(p.d)}, ${esc(p.acct)}`, () => editBuy(p))).join('')
    : rows.map(([k, v]) => bar(k, v, rows[0][1], () => set(S.g ? { det: k } : { g: k, det: '' }), S.g ? plural(list.filter(p => p.det === k).length, 'purchase') : '')).join('');
  const came = B.came(m), extra = B.extra(m), sp = B.spent(m), sav = B.saved(m, 'Savings'), inv = B.saved(m, 'Investment');
  return `<div class="g2">${card(`${crumbs}<div><h2>How much ${name ? 'went to ' + esc(name) : 'did you spend'} in ${monthName(m)}?</h2><div class="big num" style="margin-top:6px">${baht(total)}</div></div><div>${inside || empty('Nothing yet.')}</div>${inside && !S.det ? `<p class="soft sm">${S.g ? 'Choose a kind to see its purchases.' : 'Choose a group to see what is inside.'}</p>` : ''}`)}
<div class="page">${B.months.length > 1 ? card(`<h2>${esc(name || 'All your spending')}, month by month</h2><div class="mbs">${B.months.map((x, i) => `<button type="button" class="mb${x === m ? ' on' : ''}" aria-pressed="${x === m}" aria-label="${monthName(x)}: ${baht(per[i])}" ${on(() => set({ m: x }))}><span class="plot"><span class="num">${short(per[i])}</span><span class="bar" style="height:${(Math.max(0, per[i]) / max * 84).toFixed(1)}%"></span></span><span class="nm">${MON[Number(x.slice(5)) - 1]}</span></button>`).join('')}</div>`) : ''}
${S.g ? '' : card(`<h2>What came in, and where did it go in ${monthName(m)}?</h2><div>${line('Money in', strong(baht(came)))}${extra ? line('Invoice differences you keep', strong(baht(extra))) : ''}${line('Your own spending', strong(baht(sp)), 'What you paid for companies is not in it')}${line('Put into savings', strong(baht(sav)))}${line('Put into investments', strong(baht(inv)))}${line('<strong>Left</strong>', strong(baht(whole(came, extra, -sp, -sav, -inv)), 'mid'), '', 'sum')}</div><p class="soft sm">Savings and investments are still your money, so they never count as spending.</p>`)}</div></div>`;
}
function budgets() {
  const m = B.month, gm = new Map(group(B.pur.filter(p => p.month === m && p.mine), p => p.group, p => p.mine)), rows = B.bud.filter(b => b.g !== 'Total');
  return `${card(head('How is your budget doing in ' + monthName(m) + '?', B.budget ? 'What you plan to spend on each group, whichever card you use.' : 'No amounts yet. Choose one for each group you want to watch.', `<div class="row">${B.budget ? strong(baht(B.budget), 'mid') : ''}${canEdit() ? btn('Change amounts', () => open({ type: 'bud', v: Object.fromEntries(rows.map(b => [b.key, b.amt ?? ''])) })) : ''}</div>`) +
    `<div class="boxes" style="gap:8px 28px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">${rows.map(b => { const v = gm.get(b.g) || 0, rest = r2((b.amt || 0) - v); return `<div>${bar(b.g, v, b.amt || 0, () => go('spend', { g: b.g }), '', baht(v) + (b.amt ? ' of ' + baht(b.amt) : ''))}${b.amt ? `<span class="sm ${rest < 0 ? 'bad' : 'soft'}">${rest < 0 ? baht(-rest) + ' over' : baht(rest) + ' left'}</span>` : ''}</div>`; }).join('')}</div>`)}
${card(head('Card limits', 'The most you want to put on each card in a month. You set it yourself. Company purchases count too.', canEdit() ? btn('Change limits', () => open({ type: 'lim', v: Object.fromEntries(B.cards.map(a => [a.key, a.limit ?? ''])) })) : '') +
    `<div class="boxes">${B.cards.map(a => { const u = B.onCard(a.name, m), rest = r2((a.limit || 0) - u); return `<div class="box"><div class="between"><strong>${esc(a.name)}</strong>${strong(baht(u))}</div>${a.limit ? `<span class="track"><span class="fill" style="width:${pct(u, a.limit)}"></span></span><span class="sm ${rest < 0 ? 'bad' : 'soft'}">${rest < 0 ? baht(-rest) + ' over ' : baht(rest) + ' left of '}${baht(a.limit)}</span>` : '<span class="soft sm">No limit</span>'}</div>`; }).join('')}</div>`)}`;
}
const FILTERS = [['all', 'All', () => true], ['ask', 'To answer', p => p.ask], ['me', 'Mine', p => p.who === ME], ['co', 'Companies', p => p.isCo], ['f', 'Friends and family', p => p.who === FRIENDS]];
function allBuys() {
  return card(`<div class="wrap"><div class="wrap" style="flex:999 1 420px">${FILTERS.map(([k, l]) => chip(l, S.f === k, () => set({ f: k, n: 60 }))).join('')}</div><input class="find" id="q" type="search" aria-label="Search purchases" placeholder="Shop, group, card or note" value="${esc(S.q)}" style="flex:1 1 240px;width:auto"></div><div id="found" class="stack">${foundBuys()}</div>`);
}
function foundBuys() {
  const m = theMonth(), q = S.q.trim().toLowerCase(), f = FILTERS.find(x => x[0] === S.f)[2];
  // A search looks through every month. Purchases from before this year show under January.
  const l = B.pur.filter(p => (q || p.month === m || (m === B.months[0] && p.month < m)) && f(p) && (!q || [p.what, p.group, p.det, p.acct, p.who, p.note, p.fam].join(' ').toLowerCase().includes(q))).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  return `<span class="soft sm" role="status">${plural(l.length, 'purchase')} ${q ? 'found' : 'in ' + monthName(m)}, ${baht(sum(l, p => p.amt))}</span>${l.length ? `<table class="t">${th(['Date', 11, 'hide'], ['Purchase', 30], ['Group', 22, 'hide'], ['Paid with', 17, 'hide'], ['For', 14, 'hide'], ['Amount', 16, 'r'])}<tbody>${l.slice(0, S.n).map(p => `<tr class="tap" ${on(() => editBuy(p))}><td class="hide num">${day(p.d)}</td><td><button type="button" class="link">${esc(p.what)}</button>${wait(p)}<small class="st">${day(p.d)}, ${esc(p.who ? whoName(p.who) : 'To answer')}</small></td><td class="hide">${esc(p.group || 'To answer')}<small>${esc(p.isCo ? p.todo : p.det === p.group ? '' : p.det)}${p.fam ? ', ' + esc(p.fam) : ''}</small></td><td class="hide soft">${esc(p.acct || 'Not chosen')}</td><td class="hide"><span class="row">${dot(p.who)}${esc(p.who ? whoName(p.who) : 'To answer')}</span></td><td class="r"><strong>${exact(p.amt)}</strong>${p.who === FRIENDS ? `<small>Yours: ${exact(p.mine)}</small>` : ''}</td></tr>`).join('')}</tbody></table>` : empty('No purchases here.')}${l.length > S.n ? `<div>${btn('Show more', () => set({ n: S.n + 60 }))}</div>` : ''}`;
}
function flow() {
  const m = theMonth(), inc = B.inc.filter(p => p.month === m).sort((a, b) => b.d.localeCompare(a.d)), mov = B.mov.filter(p => p.month === m).sort((a, b) => b.d.localeCompare(a.d)), extra = B.extra(m);
  return `<div class="g2">${card(head('What came in, in ' + monthName(m) + '?', '', strong(baht(B.came(m) + extra), 'mid')) + `<div>${inc.map(p => tapLine(esc(p.what || p.det) + wait(p), strong(exact(p.amt)), `${day(p.d)}, ${esc(p.det)}, ${esc(p.acct || '')}`, () => canEdit() && open({ type: 'inc', row: p.row, v: { ...p.row } }))).join('')}${extra ? line('Invoice differences you keep', strong(baht(extra)), 'Added up by itself from company paybacks') : ''}${inc.length || extra ? '' : empty('Nothing yet.')}</div>`)}
${card(head('What did you move, save or invest?', 'None of this is spending.') + `<div>${mov.map(p => tapLine(esc(p.det || p.kind) + wait(p), strong(exact(p.amt)), `${day(p.d)}, ${esc(p.kind)}, ${esc([p.acct, p.to].filter(Boolean).join(' to '))}`, () => canEdit() && open({ type: 'mov', row: p.row, v: { ...p.row } }))).join('') || empty('Nothing yet.')}</div>`)}</div>`;
}

/* ---------- advances ---------- */
const STATES = [['open', 'Not paid yet', p => p.left > .004], ['need', 'Waiting for invoice', p => p.todo === 'Waiting for invoice'], ['ready', 'Ready to send', p => p.todo === 'Ready to send'], ['sent', 'Sent', p => p.todo === 'Sent'], ['paid', 'Paid back', p => p.pb && p.left < .005]];
function advances() {
  const tab = S.tab || 'buys', total = B.owes(), big = B.others.map(w => [w, B.owes(w)]).sort((a, b) => b[1] - a[1])[0];
  return `<div class="page">${card(head('How much do the companies and others owe you?', total ? big[0] + ' owe' + (big[0] === FRIENDS ? '' : 's') + ' the most. It is never your spending.' : 'Everyone has paid you back.') + `<div>${B.others.map(w => { const l = B.owing(w), v = B.owes(w); return `<div class="line"><span><span class="row">${dot(w)}<strong>${esc(w)}</strong></span><small>${l.length ? plural(l.length, 'purchase') + ', oldest from ' + day(l[0].d) : 'Nothing to pay back'}</small></span><span class="row" style="gap:16px">${strong(baht(v))}${v && canEdit() ? btn('Record a payback', () => openPay({ who: w })) : ''}</span></div>`; }).join('')}${line('<strong>Total owed to you</strong>', strong(baht(total), 'big'), '', 'sum')}</div>`)}
<div class="wrap" role="group" aria-label="View">${[['buys', 'Purchases and invoices'], ['print', 'Print for accounting'], ['match', 'Match payments'], ['got', 'Received']].map(([k, l]) => chip(l, tab === k, () => go('back', { tab: k }))).join('')}</div>${{ buys: advBuys, print: advPrint, match: advMatch, got: advGot }[tab]()}</div>`;
}
const isAdv = p => p.isCo || p.who === FRIENDS;
function advBuys() {
  const all = B.pur.filter(p => isAdv(p) && (S.co === 'all' || p.who === S.co)), f = STATES.find(x => x[0] === S.st)[2], l = all.filter(f);
  const old = S.st === 'open' || S.st === 'need';
  const part = w => {
    const own = l.filter(p => p.who === w).sort((a, b) => (old ? 1 : -1) * (a.d || '').localeCompare(b.d || ''));
    if (!own.length) return '';
    return `<tr class="who"><td><span class="row">${dot(w)}<strong>${esc(w)}</strong></span></td><td class="hide"></td><td class="hide"></td><td class="r"><strong>${baht(sum(own, p => S.st === 'paid' ? p.owed : p.left))}</strong></td><td></td><td></td></tr>${own.map(p => { const gap = r2(p.owed - p.amt); return `<tr><td><button type="button" class="link" ${on(() => editBuy(p))}>${esc(p.what)}</button>${wait(p)}<small>${esc(p.note || '')}</small><small class="st">${day(p.d)}, ${esc(p.acct)}</small></td><td class="hide num">${day(p.d)}</td><td class="hide soft">${esc(p.acct)}</td><td class="r"><strong>${exact(S.st === 'paid' ? p.owed : p.left)}</strong>${p.isCo && gap ? `<small style="white-space:normal">you paid ${exact(p.amt)}</small>` : p.who === FRIENDS ? `<small>of ${exact(p.amt)}</small>` : ''}</td><td>${p.isCo ? tick(p.got, `<span class="sm">${p.got ? (p.gotOn ? day(p.gotOn) : 'Yes') : 'Waiting ' + plural(B.waited(p), 'day')}</span>`, () => flipGot(p), 'tk', 'Invoice received for ' + p.what) : '<span class="soft sm">Not needed</span>'}</td><td>${p.isCo ? tick(p.sent, `<span class="sm">${p.sent ? (p.sentOn ? day(p.sentOn) : 'Yes') : 'Not yet'}</span>`, () => flipSent(p), 'tk', 'Sent to accountant: ' + p.what) : ''}${p.todo === 'Paid back' ? '<small class="good">Paid back</small>' : p.todo === 'Partly paid back' ? '<small>Partly paid back</small>' : ''}</td></tr>`; }).join('')}`;
  };
  return card(`${head('What did you pay for them, and has the invoice come?', 'Tick the invoice when it comes, as a PDF or on paper, in the company’s name.')}<div class="wrap">${['all', ...B.others].map(w => chip(w === 'all' ? 'Everyone' : w, S.co === w, () => set({ co: w }))).join('')}</div><div class="wrap">${STATES.map(([k, t, g]) => chip(`${t} (${all.filter(g).length})`, S.st === k, () => set({ st: k }))).join('')}</div>${l.length ? `<table class="t">${th(['Purchase', 28], ['Date', 9, 'hide'], ['You paid with', 17, 'hide'], ['They owe', 16, 'r'], ['Invoice received', 16], ['Sent to accountant', 14])}<tbody>${B.others.map(part).join('')}</tbody></table>` : empty('Nothing here. Try another choice above.')}`);
}
const setBuy = (p, next, msg) => change([{ do: 'set', tab: 'pur', key: p.key, ...diff(p.row, next), is: p.row }], msg);
function flipGot(p) {
  if (!canEdit()) return;
  if (p.got) setBuy(p, { got: false, gotOn: '', sent: false, sentOn: '' }, 'Waiting for the invoice for ' + p.what + ' again');
  else setBuy(p, { got: true, gotOn: today() }, 'Invoice for ' + p.what + ' received today');
}
function flipSent(p) {
  if (!canEdit()) return;
  if (!p.got) { say_('Tick “Invoice received” first'); return render(); }
  setBuy(p, p.sent ? { sent: false, sentOn: '' } : { sent: true, sentOn: today() }, p.sent ? p.what + ' is not sent yet' : p.what + ' sent to the accountant today');
}
function advPrint() {
  const ready = B.pur.filter(p => p.todo === 'Ready to send'), w = S.pc || B.co.find(c => ready.some(p => p.who === c)) || B.co[0], l = ready.filter(p => p.who === w).sort((a, b) => a.d.localeCompare(b.d)), miss = B.pur.filter(p => p.who === w && p.todo === 'Waiting for invoice').length;
  const gaps = l.filter(p => Math.abs(p.owed - p.amt) > .004);
  return `${card(`${head('What is ready for accounting?', 'Choose a company. You get one list to put on top of the invoices.')}<div class="wrap">${B.co.map(c => chip(`${c} (${ready.filter(p => p.who === c).length})`, c === w, () => set({ pc: c }), dot(c))).join('')}</div>${miss ? `<div class="fix"><span>${plural(miss, 'purchase')} for ${esc(w)} ${miss === 1 ? 'is' : 'are'} left out, because the invoice has not come yet.</span>${btn('Show them', () => go('back', { st: 'need', co: w }))}</div>` : ''}${l.length ? `<div class="wrap">${btn('Print the list', () => print(), 'go')}${canEdit() ? btn('Tick all as sent', () => change(l.slice(0, 60).map(p => ({ do: 'set', tab: 'pur', key: p.key, ...diff(p.row, { sent: true, sentOn: today() }), is: p.row })), plural(Math.min(60, l.length), 'purchase') + ' ticked as sent')) : ''}</div>` : empty('Nothing is ready to print for ' + w + '.')}`)}
${l.length ? card(`${head('Advance payments for ' + w, 'Paid first by ' + B.lists.owner + '. Printed ' + dayY(today()) + '.')}<table class="t">${th(['No.', 6], ['What for', 34], ['Date', 14], ['Paid with', 18, 'hide'], ['Paid', 14, 'r'], ['Invoice', 14, 'r'])}<tbody>${l.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.what)}<small>${esc(p.note || '')}</small></td><td class="num">${dayY(p.d)}</td><td class="hide">${esc(p.acct)}</td><td class="r">${exact(p.amt)}</td><td class="r"><strong>${exact(p.owed)}</strong></td></tr>`).join('')}</tbody></table>${line('<strong>To pay back</strong>', strong(exact(sum(l, p => p.owed)), 'big'), '', 'sum')}${gaps.length ? `<p class="sm"><strong>Note.</strong> ${gaps.map(p => `${esc(p.what)}: paid ${exact(p.amt)}, invoice ${exact(p.owed)}. ${esc(p.why || '')}`).join(' ')}</p>` : ''}`, 'stack paper') : ''}`;
}
function advMatch() {
  const names = [...new Set(B.pur.filter(p => p.isCo && p.left > .004).map(p => p.acct))].sort();
  return card(`${head('Did accounting pay the right amount?', 'When a card bill comes and accounting pays it, record the amount here. MoneyMochi compares it with these purchases.')}<div class="boxes" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))">${names.map(a => { const isCard = B.cards.some(c => c.name === a), acc = B.acc.find(c => c.name === a); return `<div class="box"><div class="hd"><h3>${esc(a || 'Account not chosen')}</h3><span class="soft sm">${isCard ? 'On this card now: ' + baht(B.balance(acc)) : 'You paid these from your bank, so they pay you back.'}</span></div><div>${B.co.map(w => { const l = B.owing(w).filter(p => p.acct === a); if (!l.length) return ''; const miss = l.filter(p => !p.got).length; return line(`<span class="row">${dot(w)}<strong>${esc(w)}</strong>${strong(baht(sum(l, p => p.left)))}</span>`, canEdit() ? btn('Record payment', () => openPay({ who: w, how: isCard ? 'card' : 'bank', acct: isCard ? a : '', only: a })) : '', plural(l.length, 'purchase') + (miss ? ', ' + miss + ' waiting for invoice' : '')); }).join('')}</div></div>`; }).join('') || empty('No company owes you anything.')}</div>`);
}
function advGot() {
  const kept0 = B.pur.filter(p => p.extra > .004), by = group(kept0, p => p.pbMonth, p => p.extra).sort((a, b) => b[0].localeCompare(a[0])), come = sum(B.pur.filter(p => p.isCo && p.left > .004 && p.owed > p.amt), p => p.owed - p.amt), shorts = B.pur.filter(p => p.isCo && p.owed < p.amt - .004);
  const l = B.paybacks.slice().sort((a, b) => b.d.localeCompare(a.d));
  return `${card(head('How much extra did you keep this year?', 'When an invoice is higher than what you paid, the difference is yours. It counts as money in, apart from your salary.', strong(baht(sum(kept0.filter(p => p.pbMonth >= B.months[0]), p => p.extra)), 'big')) + `<div>${by.map(([m, v]) => line(monthName(m) + ' ' + m.slice(0, 4), strong(baht(v)))).join('')}${come ? line('Still to come, when they pay', `<span class="num">${baht(come)}</span>`) : ''}</div>${shorts.length ? `<h3>Paid more than the invoice</h3><div>${shorts.map(p => tapLine(esc(p.what), `<strong class="num bad">${exact(p.owed - p.amt)}</strong>`, `${day(p.d)}, paid ${exact(p.amt)}, invoice ${exact(p.owed)}. ${esc(p.why || '')}`, () => editBuy(p))).join('')}</div>` : ''}`)}
${card(head('What have they paid back?', 'Who paid, when, how, and which purchases it covered.') + (l.length ? `<div>${l.map(o => { const r = o.rows[o.rows.length - 1]; return `<div class="line"><span><span class="row">${dot(o.who)}<strong>${esc(o.who)}</strong>${/^P\d/.test(o.no || '') ? `<span class="soft sm">${esc(o.no)}</span>` : ''}${wait(r)}</span><small>${dayY(o.d)}, ${esc(r.how || '')}${r.acct ? ', ' + esc(r.acct) : ''}</small><small>${o.covers.length ? 'Covers ' + esc(o.covers.map(p => p.what).join(', ')) : 'Not used for a purchase yet'}${o.over > .004 ? '. ' + exact(o.over) + ' left over' : ''}</small>${r.note ? `<small>${esc(r.note)}</small>` : ''}</span><span class="row">${strong(exact(o.amt))}${canEdit() && r.src === 'App' ? btn('Remove', () => open({ type: 'unpay', o, v: {} })) : ''}</span></div>`; }).join('')}</div>` : empty('Nothing yet.')))}`;
}

/* ---------- accounts ---------- */
function accounts() {
  const cash = sum(B.banks, a => B.balance(a)), owe = sum(B.cards, a => B.balance(a)), banks = [...new Set(B.banks.map(a => a.bank))];
  const soft = B.acc.filter(a => a.status && a.status !== 'Confirmed').length, year = B.year;
  const saved = group(B.mov.filter(p => p.det && p.month >= B.months[0]), p => p.det, p => /^Taken/.test(p.kind || '') ? -p.amt : p.amt);
  const last = new Map();
  B.chk.forEach(c => { if (!last.has(c.acct) || last.get(c.acct).d < c.d) last.set(c.acct, c); });
  const checks = B.acc.map(a => { const c = last.get(a.name); return { a, c, gap: c ? r2(c.amt - B.balance(a, c.d)) : null }; });
  return `<div class="page">${card(`<h2>How much money do you have now?</h2><div>${line('In your bank accounts', strong(baht(cash)))}${line('Still to pay on your cards', strong(baht(owe)))}${line('<strong>After paying the cards</strong>', strong(baht(whole(cash, -owe)), 'big'), '', 'sum')}</div><p class="soft sm">Not counted: ${baht(B.owes())} that others owe you. ${soft ? plural(soft, 'opening balance is', 'opening balances are') + ' not confirmed yet.' : ''}</p>`)}
${card(head('Bank accounts', '', strong(baht(cash), 'mid')) + `<div class="boxes">${banks.map(b => { const l = B.banks.filter(a => a.bank === b); return `<div class="box"><div class="between hd"><h3>${esc(b)}</h3>${strong(baht(sum(l, a => B.balance(a))))}</div>${l.map(a => `<div class="between sm"><span class="soft">${esc(a.name.startsWith(b + ' - ') || a.name.toLowerCase().startsWith(b.toLowerCase() + ' - ') ? a.name.slice(b.length + 3) : a.name)}</span><span class="num">${exact(B.balance(a))}</span></div>`).join('')}</div>`; }).join('')}</div>`)}
${card(head('What is left to pay on your cards?', 'What is on each card now, and what others still owe you for it.', strong(baht(owe), 'mid')) + `<div class="boxes" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))">${B.cards.map(a => { const v = B.balance(a); return `<div class="box"><div class="between hd"><h3>${esc(a.name)}</h3>${strong(exact(Math.abs(v)))}</div>${v < 0 ? '<span class="good sm">In your favour</span>' : ''}${B.others.map(w => { const o = sum(B.owing(w).filter(p => p.acct === a.name), p => p.left); return o ? `<div class="between sm"><span class="row">${dot(w)}${esc(w)} owes you</span><span class="num">${baht(o)}</span></div>` : ''; }).join('')}<span class="soft sm">${[a.close ? 'Statement on day ' + a.close : '', a.due ? 'due on day ' + a.due : ''].filter(Boolean).join(', ')}</span>${canEdit() && v > 0 ? `<div>${btn('I paid this card', () => open({ type: 'mov', v: { kind: 'Card bill', to: a.name, amt: v, d: today() } }))}</div>` : ''}</div>`; }).join('')}</div>`)}
${card(head('What did you save and invest in ' + year + '?', 'Only what you moved this year. The value of what you already had is not in the sheet.', strong(baht(sum(saved, x => x[1])), 'mid')) + `<div>${saved.map(([k, v]) => line(esc(k), strong(baht(v)))).join('') || empty('Nothing yet.')}</div>`)}
${card(head('Do your statements match?', 'Type the closing balance when a statement comes. It only checks what is here, so nothing is added twice.', canEdit() ? btn('Check a statement', () => open({ type: 'chk', v: { d: today() } }), 'go') : '') + `<div>${checks.filter(x => x.c).sort((x, y) => Math.abs(y.gap) - Math.abs(x.gap)).map(x => line(esc(x.a.name), Math.abs(x.gap) < .005 ? `<span class="row good sm">${icon('ok', 14)}Matches</span>` : `<strong class="bad sm">Off by ${exact(Math.abs(x.gap))}</strong>`, `${dayY(x.c.d)}. Statement ${exact(x.c.amt)}, here ${exact(B.balance(x.a, x.c.d))}`)).join('') || empty('No statement checked yet.')}</div>`)}</div>`;
}

/* ---------- insurance ---------- */
const hitPol = p => { const q = S.q.trim().toLowerCase(); return !q || q.split(/\s+/).every(w => [p.who, p.insurer, p.name, p.no, p.kind, p.payer, p.status, p.due ? day(p.due) : ''].join(' ').toLowerCase().includes(w)); };
function insurance() {
  if (S.pol) { const p = B.policy(S.pol); if (p) return policy(p); }
  const l = B.pol.filter(p => !S.fam || p.who === S.fam), act = l.filter(p => p.active), plan = sum(act.filter(p => p.due), p => p.plan), paid = sum(l, p => p.paid), mine = sum(act.filter(p => p.due && p.payer === B.lists.owner), p => p.plan);
  const next = l.filter(p => p.due && !p.done).sort((a, b) => a.due.localeCompare(b.due))[0], by = group(l.flatMap(p => p.pays.filter(x => x.y === B.year)), x => x.by, x => x.amt);
  const per = MON.map((_, i) => sum(act.filter(p => p.due && Number(p.due.slice(5, 7)) === i + 1), p => p.plan)), max = Math.max(1, ...per);
  return `<div class="page"><div class="wrap" role="group" aria-label="Person">${['', ...B.lists.fam].map(n => chip(n || 'Everyone', S.fam === n, () => set({ fam: n }))).join('')}</div>
${card(`<h2>What do the premiums cost${S.fam ? ' for ' + esc(S.fam) : ''} in ${B.year}?</h2><div class="big num">${baht(plan)}</div><div>${line('Of these, ' + esc(B.lists.owner) + ' plans to pay', strong(baht(mine)))}${line('Really paid so far', strong(baht(paid)), by.map(([k, v]) => k + ' ' + baht(v)).join(', '))}${line('Life cover', strong(baht(sum(l, p => p.life))))}${next ? `<div class="line"><span>Next: ${esc(next.who + ', ' + next.name)}<small>${next.late ? 'Late, please check. ' : ''}Due ${day(next.due)}, ${esc(next.payer)} pays</small></span><span class="row" style="gap:16px">${strong(baht(next.plan))}${canEdit() ? btn('Record payment', () => openPrem({ pol: next })) : ''}</span></div>` : ''}</div>`)}
${card(`<div class="between wrap"><div><h2>Policies by person</h2><p class="soft sm">Tap a policy to see every payment, planned and paid.</p></div><input class="find" id="q" type="search" aria-label="Search policies" placeholder="Person, insurer, number or kind" value="${esc(S.q)}" style="flex:0 1 340px;width:auto"></div><div id="found" class="stack">${foundPols()}</div>`)}
${card(`<h2>When are premiums due in ${B.year}?</h2><div class="mbs" style="gap:2px">${MON.map((n, i) => `<span class="mb on" role="img" aria-label="${n}: ${per[i] ? baht(per[i]) : 'nothing due'}"><span class="plot"><span class="num">${per[i] ? short(per[i]) : ''}</span><span class="bar" style="height:${(per[i] / max * 84).toFixed(1)}%"></span></span><span class="nm">${n}</span></span>`).join('')}</div>`)}</div>`;
}
function foundPols() {
  const l = B.pol.filter(p => (!S.fam || p.who === S.fam) && hitPol(p)), live = l.filter(p => p.active), done = l.filter(p => !p.active), names = [...new Set([...B.lists.fam, ...l.map(p => p.who)])];
  const state = p => p.done ? '<span class="good sm">Paid</span>' : !p.due ? '<span class="soft sm">Not due</span>' : p.late ? '<strong class="bad sm">Late</strong>' : p.in <= 60 ? `<strong class="sm">In ${plural(p.in, 'day')}</strong>` : '<span class="soft sm">Later</span>';
  const table = (rows, ended) => `<table class="t">${th(['Policy', 34], ['Who pays', 17, 'hide'], ['Due', 11], [ended ? 'Life cover' : 'Premium ' + B.year, 18, 'r'], ['Paid in ' + B.year, 14, 'r hide'], [ended ? '' : 'Status', 11, 'r'])}<tbody>${names.map(n => { const own = rows.filter(p => p.who === n).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); return own.length ? `<tr class="who"><td><strong>${esc(n)}</strong></td><td class="hide soft sm">${plural(own.length, 'policy', 'policies')}</td><td></td><td class="r"><strong>${baht(sum(own, p => ended ? p.life : p.due ? p.plan : 0))}</strong></td><td class="hide"></td><td></td></tr>${own.map(p => `<tr class="tap" ${on(() => openPolicy(p))}><td><button type="button" class="link" style="text-align:left">${esc(p.name)}</button><small>${esc(p.kind)}, ${esc(p.insurer)} ${esc(p.no)}</small></td><td class="hide">${esc(p.payer)}</td><td class="num">${p.due ? day(p.due) : ''}</td><td class="r">${ended ? (p.life ? baht(p.life) : '') : p.plan ? baht(p.plan) : ''}</td><td class="r hide">${p.paid ? baht(p.paid) : ''}</td><td class="r">${ended ? arrow : state(p)}</td></tr>`).join('')}` : ''; }).join('')}</tbody></table>`;
  return `${S.q ? `<span class="soft sm" role="status">${plural(l.length, 'policy', 'policies')} found</span>` : ''}${live.length ? table(live) : ''}${done.length ? `<h3 style="margin-top:10px">Fully paid, still covered</h3>${table(done, true)}` : ''}${l.length ? '' : empty('No policy matches. Try part of the number or the insurer’s name.')}`;
}
const openPolicy = p => { if (!p.no || p.key !== p.no) { say_('This number is on two rows in the sheet. Its payments are on the other one'); return render(); } S = { ...S, pol: p.no }; render(); scrollTo(0, 0); };
function policy(p) {
  const y = B.year, by = group(p.pays, x => x.by, x => x.amt), last = p.pays.find(x => x.y === y), next = p.next ?? '';
  const row = (year, plan, paid) => `<tr><td>${year}</td><td class="r">${plan ? baht(plan) : ''}</td><td class="r"><strong>${paid ? baht(paid) : 'Not yet'}</strong></td><td class="r">${paid && plan ? against(paid, plan).replace(' than planned', '').replace('as planned', 'Same') : ''}</td></tr>`;
  return `<div class="page"><div>${btn('All policies', () => set({ pol: '' }), 'chip', 'left')}</div>${card(`<div class="between wrap"><div><h2 style="font-size:22px">${esc(p.name)}</h2><p class="soft">${esc(p.who)}. ${esc(p.kind)}, ${esc(p.insurer)}, number ${esc(p.no)}</p></div>${canEdit() ? btn('Record a payment', () => openPrem({ pol: p }), 'go') : ''}</div><div>${line('Status', esc(p.status))}${line('Who pays', esc(p.payer || ''))}${p.due ? line('Due', dayY(p.due), p.last ? 'Last payment year ' + p.last : '') : ''}${p.life ? line('Life cover', strong(baht(p.life))) : ''}${p.health ? line('Health cover', strong(baht(p.health))) : ''}${p.cash ? line('Cash back', strong(baht(p.cash)), p.rule) : p.rule ? line('Cash back', '', p.rule) : ''}</div>${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}`)}
<div class="g2">${card(`<h2>How much has really been paid?</h2><div class="big num">${baht(p.total)}</div><p class="soft sm">${y - 1} and ${y}. Payments from ${y - 1} come from your ${y - 1} records and never count as ${y} spending.</p><div>${by.map(([k, v]) => line(esc(k), strong(baht(v)))).join('')}</div><table class="t">${th(['Year', 18], ['Planned', 26, 'r'], ['Paid', 26, 'r'], ['Difference', 30, 'r'])}<tbody>${row(y, p.due || p.done ? p.plan : 0, p.paid)}${p.before ? row(y - 1, 0, p.before) : ''}</tbody></table>${p.active ? `<div class="line"><span>Premium to expect in ${y + 1}<small>Health premiums often rise with age</small></span><span class="row">${strong(next ? baht(next) : 'Not set')}${canEdit() ? btn('Change', () => open({ type: 'next', pol: p, v: { amt: next || (last ? last.amt : p.plan) || '' } })) : ''}</span></div>` : ''}`)}
${card(`<h2>Every payment</h2><div>${p.pays.map(x => (x.pur && canEdit() ? (a, b, c) => tapLine(a, b, esc(c), () => editBuy(x.pur)) : x.row && !x.old && canEdit() ? (a, b, c) => tapLine(a, b, esc(c), () => open({ type: 'unprem', x, v: {} })) : line)(x.d ? dayY(x.d) : 'No date', strong(exact(x.amt)), [x.old ? 'From your ' + (y - 1) + ' records' : '', x.by, x.how, x.note].filter(Boolean).join(', '))).join('') || empty('No payment is recorded for this policy.')}</div>`)}</div></div>`;
}

/* ---------- forms in the side panel ----------
 * F = { type, v: what is typed, err, ... }. Typing only updates F.v; choices redraw the panel. */
const open = f => { F = { err: '', ...f }; toast = null; render(); root.querySelector('.sheet')?.scrollTo(0, 0); root.querySelector('.sheet [data-first]')?.focus(); };
const close = () => { F = null; render(); };
const put = more => { F.v = { ...F.v, ...more }; F.err = ''; render(); };
const field = (f, label, o = {}) => `<label class="field${o.big ? ' amount' : ''}">${label}<input id="f-${f}" data-f="${f}" ${o.money ? 'inputmode="decimal" autocomplete="off"' : o.day ? `type="date" ${o.free ? '' : `max="${today()}"`}` : `type="text" ${o.list ? `list="${o.list}"` : ''} autocomplete="off" maxlength="${o.max || 200}"`} ${o.redraw ? 'data-redraw' : ''} ${o.first ? 'data-first' : ''} placeholder="${esc(o.hint || '')}" value="${esc(F.v[f] ?? '')}">${o.small ? `<small>${o.small}</small>` : ''}</label>`;
const pick = (f, label, list, first) => `<label class="field">${label}<select id="f-${f}" data-f="${f}" data-redraw>${first !== undefined ? `<option value="">${esc(first)}</option>` : ''}${F.v[f] && !list.some(x => (Array.isArray(x) ? x[0] : x) === F.v[f]) ? `<option selected>${esc(F.v[f])}</option>` : ''}${list.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${F.v[f] === v ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select></label>`;
const accField = (f, label, l = B.acc, first = 'Choose one') => `<label class="field">${label}<select id="f-${f}" data-f="${f}" data-redraw><option value="">${first}</option>${[['Cards', l.filter(a => a.type === 'Card')], ['Bank accounts', l.filter(a => a.type !== 'Card')]].map(([n, x]) => x.length ? `<optgroup label="${n}">${x.map(a => `<option${F.v[f] === a.name ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>` : '').join('')}</select></label>`;
const chips = (label, l, now, fn, dots) => `<div class="stack" style="gap:8px"><strong class="sm">${label}</strong><div class="wrap">${l.map(x => chip(dots ? whoName(x) : Array.isArray(x) ? x[1] : x, now === (Array.isArray(x) ? x[0] : x), () => fn(Array.isArray(x) ? x[0] : x), dots ? dot(x) : '')).join('')}</div></div>`;
/** Two steps: the group, then the detail inside it. */
function detail(groups, label) {
  const g = F.v.g || '', l = groups.get(g) || [];
  return `<label class="field">${label}<select id="f-g" data-f="g" data-redraw><option value="">Choose one</option>${[...groups.keys()].map(k => `<option${k === g ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>${l.length > 1 ? chips('Which kind?', l, F.v.det, det => put({ det })) : ''}`;
}
const picked = groups => { const l = groups.get(F.v.g) || []; return l.length === 1 ? l[0] : l.includes(F.v.det) ? F.v.det : ''; };
const groupWith = (groups, det) => [...groups].find(([, l]) => l.includes(det))?.[0] || '';
const stop = err => { throw { text: err }; };
const need = (v, what) => v || stop(what);
const amount = (v, what = 'Enter an amount above zero.') => { const n = num(v); return n > 0 ? n : stop(what); };
const theDay = d => { need(d, 'Choose the date.'); return /^20\d\d-\d\d-\d\d$/.test(d) && d <= today() ? d : stop('That date is in the future.'); };

function openAdd() { openBuy({ d: today(), acct: '' }); }
function editBuy(p) { if (!canEdit()) { say_('You can look, but not change anything'); return render(); } openBuy({ ...p.row, who: p.row.who || p.who || '' }, p); }
function openBuy(v, p) {
  const shop = B.shop(v.what), det = v.det || (p && p.det !== COMPANY && p.det !== UNSORTED ? p.det : '') || (shop && B.groupOf(shop.det) ? shop.det : '');
  open({ type: 'buy', p, v: { ...v, det, g: groupWith(B.groups, det) || (shop && B.groups.has(shop.group) ? shop.group : ''), acct: v.acct || p?.acct || '', amt: has(v.amt) ? Math.abs(v.amt) : '', refund: v.amt < 0 } });
}
/** Leaving the shop field fills in what the Shops and people list knows. */
function knowShop() {
  const s = B.shop(F.v.what);
  if (!s || F.p) return;
  F.v.what = s.name; F.hit = s.name;
  if (s.acct) F.v.acct = s.acct;
  if (B.lists.who.includes(s.who)) F.v.who = s.who;
  if (B.groups.has(s.group)) { F.v.g = s.group; F.v.det = B.groupOf(s.det) ? s.det : ''; }
}
const MEDICAL = ['Medical', 'Kids’ medical', "Kids' medical"];
const kidsMedical = () => (B.groups.get('Kids') || []).find(d => /medical/i.test(d));

const PANEL = {
  buy: {
    title: () => F.p ? 'Change this purchase' : 'Add',
    body() {
      const v = F.v, co = B.isCo(v.who), a = num(v.amt), p = F.p, med = !co && MEDICAL.includes(picked(B.groups));
      const s = p && B.shop(v.what), learn = v.what && v.who && (co || picked(B.groups)) && (!s || (s.who !== v.who && s.who !== ASK) || (!co && B.groupOf(s.det) && s.det !== picked(B.groups)));
      return `${p ? '' : kinds('buy')}${field('amt', 'Amount in baht', { money: true, big: true, first: true, redraw: true })}
${field('what', 'Shop or person', { list: 'shops', redraw: true, hint: 'Shop, or what it was' })}<datalist id="shops">${B.shops.map(x => `<option value="${esc(x.name)}">`).join('')}</datalist>${F.hit ? '<p class="sm good">Filled in from your Shops and people list.</p>' : ''}
${chips('Who is it for?', B.lists.who, v.who, w => put({ who: w }), true)}
${v.who === FRIENDS ? `${field('part', 'Your own part', { money: true, redraw: true })}<p class="soft sm">${a > 0 && num(v.part) >= 0 && num(v.part) <= a ? exact(a - num(v.part)) + ' comes back to you. Only ' + exact(num(v.part)) + ' counts as your spending.' : 'Paying 2,000 with 1,000 coming back: your part is 1,000.'}</p>` : ''}
${co ? `<p class="soft sm">${esc(v.who)} pays this back, so it needs no group.</p>` : detail(B.groups, 'Group')}
${med ? chips('Who went?', B.lists.fam, v.fam, fam => put({ fam, ...(B.lists.fam.indexOf(fam) > 1 && kidsMedical() ? { g: 'Kids', det: kidsMedical() } : { g: 'Health', det: 'Medical' }) })) : ''}
${!co && v.g === 'Insurance' || v.pol ? `<label class="field">Which policy?<select id="f-pol" data-f="pol" data-redraw><option value="">Choose one</option>${B.fits(a, v.d || today(), v.what).map(({ p: x }, i) => `<option value="${esc(x.no)}"${v.pol === x.no ? ' selected' : ''}>${i === 0 ? 'Closest: ' : ''}${esc(x.who + ', ' + x.insurer + ' ' + x.no + ', ' + x.name)}${x.plan ? ' (' + baht(x.plan) + ')' : ''}</option>`).join('')}</select><small>One payment for two policies? ${p ? 'Use the question on Home to split it.' : 'Use Record payment on the Insurance page.'}</small></label>` : ''}
<div class="half">${accField('acct', 'Paid with')}${field('d', 'Date', { day: true })}</div>${limitSay(v.acct, a, p)}
${co ? `<div>${tick(v.got, '<strong>Invoice received</strong><br><span class="soft sm">In the company’s name, as a PDF or on paper</span>', () => put(v.got ? { got: false, gotOn: '', sent: false, sentOn: '' } : { got: true, gotOn: today() }), 'tick')}${tick(v.sent, '<strong>Sent to accountant</strong>', () => { if (!v.got) { F.err = 'Tick “Invoice received” first.'; return render(); } put(v.sent ? { sent: false, sentOn: '' } : { sent: true, sentOn: today() }); }, 'tick')}</div>${field('inv', 'Amount on the invoice, if it is different', { money: true, redraw: true })}${num(v.inv) >= 0 && a > 0 && num(v.inv) !== a ? `<p class="sm"><strong>${num(v.inv) > a ? exact(num(v.inv) - a) + ' more than you paid. You keep it, and it counts as money in once they pay.' : exact(a - num(v.inv)) + ' of what you paid is not on the invoice.'}</strong></p>${field('why', 'Why is it different?', { hint: 'Shopee invoice difference' })}` : ''}` : ''}
${field('note', 'Note', { max: 500, hint: co ? 'What it was for' : 'Optional' })}
${v.who === ME || v.refund ? `<label class="check"><input type="checkbox" data-f="refund"${v.refund ? ' checked' : ''}>This is a refund or cash back, so it lowers your spending</label>` : ''}
${learn ? `<label class="check"><input type="checkbox" data-f="learn"${v.learn ? ' checked' : ''}>Do the same for ${esc(v.what)} from now on</label>` : ''}
${p && p.pb ? `<p class="soft sm">Part of payback ${esc(/^P\d/.test(p.pb) ? p.pb : 'you just recorded')}. To remove this purchase, remove the payback first.</p>` : ''}`;
    },
    remove: () => F.p && !F.p.pb && (() => change([{ do: 'clear', tab: 'pur', key: F.p.key, is: F.p.row }], F.p.what + ' removed')),
    save() {
      const v = F.v, a = amount(v.amt), co = B.isCo(v.who), what = need(String(v.what || '').trim(), 'Say what it was, such as the shop.'), det = co ? '' : picked(B.groups);
      if (v.refund && v.who !== ME) stop('A refund can only lower your own spending. Untick it, or choose Me.');
      if (v.g && !co && !det) stop('Choose which kind of ' + v.g + ' it was.');
      if (!F.p) need(v.acct, 'Choose what you paid with.');
      let part = '';
      if (v.who === FRIENDS) { part = num(v.part); if (!(part >= 0 && part <= a)) stop('Your part must be between zero and ' + exact(a) + '.'); }
      let inv = '';
      if (co && String(v.inv ?? '').trim() !== '') { inv = num(v.inv); if (!(inv >= 0)) stop('Enter the amount on the invoice, or leave it empty.'); if (inv === a) inv = ''; }
      if (inv !== '' && !String(v.why || '').trim()) stop('Say why the invoice is different.');
      const d = F.p && v.d === F.p.d ? v.d : theDay(v.d);
      const next = { d, what, amt: v.refund ? -a : a, acct: v.acct || '', who: v.who || '', det, part, note: String(v.note || '').trim(), fam: MEDICAL.includes(det) || (F.p && det === (F.p.row.det || '')) ? v.fam || '' : '',
        got: co && !!v.got, gotOn: co ? v.gotOn || '' : '', sent: co && !!v.sent, sentOn: co ? v.sentOn || '' : '', inv, why: inv === '' ? '' : String(v.why).trim(), pol: v.pol || '' };
      const s = B.shop(what), learned = { group: co ? COMPANY : v.g || ASK, det: co ? COMPANY : det || ASK, who: v.who };
      const say0 = co ? what + ' saved. ' + v.who + ' owes you for it' : v.who ? what + ' saved' + (det ? ' under ' + v.g + ', ' + det : '') : what + ' saved. Home will ask who it is for';
      if (F.p) {
        if (F.p.pb && ['amt', 'who', 'inv', 'part'].some(f => { const o = F.p.row[f]; return (has(o) ? o : '') !== next[f] && !(f === 'who' && !has(o)); })) stop('This purchase was paid back. Remove the payback first, then change the amount or who it is for.');
        const c = diff(F.p.row, next);
        if (Object.keys(c.v).length) change([{ do: 'set', tab: 'pur', key: F.p.key, ...c, is: F.p.row }], say0); else close();
      } else change([{ do: 'add', tab: 'pur', key: newKey(), v: next }], say0);
      if (v.learn && v.who) {
        const m = toast;
        change(s ? [{ do: 'set', tab: 'shop', key: s.key, ...diff(s, learned), is: s }] : [{ do: 'add', tab: 'shop', key: what, v: { name: what, ...learned } }], '', false);
        toast = { ...m, msg: m.msg + '. Remembered for next time', undo: null }; render();
      }
    }
  },
  inc: {
    title: () => F.row ? 'Change money in' : 'Add',
    body: () => `${F.row ? '' : kinds('inc')}${field('amt', 'Amount in baht', { money: true, big: true, first: true })}${detail(B.inGroups, 'What kind of money is it?')}<p class="soft sm">Company paybacks do not go here. Record them on Advances.</p>${field('what', 'From', { hint: 'Optional' })}<div class="half">${accField('acct', 'Into account', B.banks)}${field('d', 'Date', { day: true })}</div>${field('note', 'Note', { hint: 'Optional', max: 500 })}`,
    remove: () => F.row && (() => change([{ do: 'clear', tab: 'inc', key: F.row.key, is: F.row }], 'Removed')),
    save() {
      const v = F.v, next = { amt: amount(v.amt), det: need(picked(B.inGroups), v.g ? 'Choose which kind it was.' : 'Choose what kind of money it is.'), acct: need(v.acct, 'Choose the account it came into.'), d: theDay(v.d), what: String(v.what || '').trim(), note: String(v.note || '').trim() };
      saveRow('inc', next, exact(next.amt) + ' added to money in, ' + next.det);
    }
  },
  mov: {
    title: () => F.row ? 'Change this move' : 'Add',
    body() {
      const k = F.v.kind || '', keepIn = k === 'Saved' || k === 'Invested', out = /^Taken/.test(k), g = new Map([...B.saveGroups].filter(([n]) => out || (k === 'Saved') === (n === 'Savings')));
      return `${F.row ? '' : kinds('mov')}${chips('What did you do?', B.lists.kind, k, kind => put({ kind, g: '', det: '' }))}${field('amt', 'Amount in baht', { money: true, big: true })}
${k === 'Card bill' ? accField('acct', 'Paid from', B.banks) + accField('to', 'Which card?', B.cards) : keepIn ? accField('acct', 'From account', B.banks) + detail(g, 'Where did you put it?') + accField('to', 'Into one of your accounts?', B.banks, 'No, somewhere else') : out ? detail(g, 'Where did it come from?') + accField('to', 'Into account', B.banks) : k ? accField('acct', 'From account', B.banks) + accField('to', 'To account', B.banks) : ''}
${field('d', 'Date', { day: true })}${field('note', 'Note', { hint: 'Optional', max: 500 })}<p class="soft sm">It is still your money, so it never counts as spending.${k === 'Card bill' ? ' If a company paid the card, use Record a payback on Advances instead.' : ''}</p>`;
    },
    remove: () => F.row && (() => change([{ do: 'clear', tab: 'mov', key: F.row.key, is: F.row }], 'Removed')),
    save() {
      const v = F.v, k = need(v.kind, 'Choose what you did.'), out = /^Taken/.test(k), inv = k === 'Saved' || k === 'Invested', a = amount(v.amt);
      const next = { kind: k, amt: a, acct: out ? '' : need(v.acct, 'Choose the account it came from.'), to: v.to || '', det: out || inv ? need(picked(B.saveGroups), 'Choose where.') : '', d: theDay(v.d), note: String(v.note || '').trim() };
      if (!inv) need(next.to, k === 'Card bill' ? 'Choose the card.' : 'Choose the account it went to.');
      if (next.to && next.to === next.acct) stop('Choose two different accounts.');
      saveRow('mov', next, exact(a) + ' saved. It is not spending');
    }
  },
  pay: {
    title: () => 'Record a payback',
    body() {
      const v = F.v, l = canCover(), t = l.filter(p => F.on.has(p.key)), due = sum(t, p => p.left), a = num(v.amt), gap = r2(a - due), miss = t.filter(p => p.isCo && !p.got).length, credit = B.paybacks.filter(o => o.who === v.who && o.no && o.over > .004);
      return `${chips('Who paid you back?', B.others.filter(w => B.owes(w) > 0), v.who, who => openPay({ who, d: v.d }), true)}
${chips('How did they pay?', [...(B.isCo(v.who) ? [['card', 'Paid my card directly']] : []), ['bank', 'Transfer to me'], ['cash', 'Cash'], ...credit.map(o => ['c:' + o.no, `Money already received (${exact(o.over)} left)`])], v.how, how => { F.only = ''; F.v.how = how; F.v.acct = how === 'card' ? cardOwed(v.who) : how === 'bank' ? bankFor() : ''; tickAll(); render(); })}
${v.how === 'card' ? chips('Which card?', B.cards.map(c => c.name), v.acct, acct => { F.v.acct = acct; F.only = acct; tickAll(); render(); }) + '<p class="soft sm">Nothing will show in your bank, so this record is what matches the card bill.</p>' : v.how === 'bank' ? accField('acct', 'Into account', B.banks) : ''}
${v.how?.startsWith('c:') ? '' : `<div class="half">${field('d', 'When?', { day: true })}${field('amt', 'Amount in baht', { money: true, redraw: true })}</div>`}
<div><strong class="sm">What did it cover?</strong><div style="margin-top:8px">${l.map(p => tick(F.on.has(p.key), `<span class="between" style="display:flex"><span>${esc(p.what)}<br><span class="soft sm">${day(p.d)}, ${esc(p.acct)}${p.isCo && !p.got ? ', no invoice yet' : ''}</span></span><span class="num">${exact(p.left)}</span></span>`, () => { F.on.has(p.key) ? F.on.delete(p.key) : F.on.add(p.key); F.v.amt = sum(l.filter(x => F.on.has(x.key)), x => x.left); F.err = ''; render(); }, 'tick wide-tick')).join('') || empty('Nothing open here.')}</div></div>
${t.length && !v.how?.startsWith('c:') && a > 0 ? `<p><strong>${Math.abs(gap) < .005 ? 'This clears everything you ticked.' : gap < 0 ? exact(-gap) + ' stays open.' : exact(gap) + ' more than what you ticked.' + (B.isCo(v.who) ? ' You keep it, and it counts as money in.' : '')}</strong></p>` : ''}
${gap > .004 || gap < -.004 ? field('note', gap > 0 ? 'Why did they pay more?' : 'Why did they pay less?', { hint: 'Write a short note', max: 500 }) : field('note', 'Note', { hint: 'Optional', max: 500 })}${miss ? `<p class="soft sm">${plural(miss, 'ticked purchase is', 'ticked purchases are')} still waiting for an invoice.</p>` : ''}`;
    },
    button: 'Record it',
    save() {
      const v = F.v, l = canCover().filter(p => F.on.has(p.key)), note = String(v.note || '').trim(), who = v.who;
      need(v.how, 'Choose how they paid.');
      if (!l.length) stop('Tick at least one purchase that this payment covers.');
      if (l.length > 50) stop('That is a lot at once. Tick up to 50 purchases, then record the rest separately.');
      const old = [...new Set(l.filter(p => p.pb).map(p => p.pb))], prepaid = v.how.startsWith('c:') ? v.how.slice(2) : '';
      if (old.length > 1 || (prepaid && old.some(x => x !== prepaid))) stop('Some of these were partly paid back before. Record those separately.');
      const due = sum(l, p => p.left), a = prepaid ? Math.min(due, B.paybacks.find(o => o.no === prepaid).over) : amount(v.amt, 'Enter the amount they paid.'), over = Math.max(0, r2(a - due));
      if (Math.abs(a - due) > .004 && !prepaid && !note) stop(over ? 'They paid ' + exact(over) + ' more than what you ticked. Tick more purchases, or write why.' : 'They paid ' + exact(due - a) + ' less than what you ticked. Untick some, or write why.');
      const key = newKey(), d = prepaid ? '' : theDay(v.d), no = prepaid || old[0] || '', parts = [];
      if (!prepaid) {
        if (v.how !== 'cash') need(v.acct, v.how === 'card' ? 'Choose the card.' : 'Choose the account it came into.');
        parts.push({ do: 'add', tab: 'pay', key, v: { ...(no ? { no } : {}), d, who, amt: a, how: HOW[v.how], acct: v.how === 'cash' ? '' : v.acct, note } });
      }
      // The oldest purchase is paid first. A short payment leaves the last one partly open.
      let left = a;
      l.forEach((p, i) => {
        const use = Math.min(p.left, left), paid = r2(p.owed - p.left + use), full = p.left - use < .005, last = i === l.length - 1;
        left = r2(left - use);
        if (use <= 0) stop('The amount does not reach ' + p.what + '. Untick it.');
        const back = last && over ? r2(paid + over) : full ? '' : paid;
        parts.push({ do: 'set', tab: 'pur', key: p.key, ...diff(p.row, { pb: no || '@P:' + key, back }), is: p.row });
      });
      change(parts, exact(a) + ' from ' + who + ' recorded. It is not income');
    }
  },
  prem: {
    title: () => 'Insurance payment',
    body() {
      const v = F.v, a = num(v.amt), ks = Object.keys(F.rows), many = ks.length > 1, placed = sum(ks, k => num(F.rows[k]) || 0), q = String(v.q || '').toLowerCase();
      const fits = B.fits(a, v.d || today(), v.what || ''), l = fits.filter(({ p }, i) => p.no in F.rows || (q ? [p.who, p.insurer, p.name, p.no].join(' ').toLowerCase().includes(q) : i < 6));
      return `${F.from ? `<div class="between"><div><strong style="font-size:18px">${esc(F.from.what)}</strong><div class="soft sm">${day(F.from.d)}, ${esc(F.from.acct)}</div></div>${strong(exact(F.from.amt), 'mid')}</div>` : field('amt', 'Amount really paid, in baht', { money: true, big: true, redraw: true })}
${chips(F.from ? 'Who pays for it in the end?' : 'Who paid?', F.from ? B.lists.who : [ME, ...B.lists.payers], v.who, who => put({ who }), true)}
${F.from ? '' : v.who && v.who !== ME ? '<p class="soft sm">They paid the insurer, so it does not touch your spending or your accounts. It still counts for the policy.</p>' + field('how', 'How was it paid?', { hint: 'Optional' }) : accField('acct', 'Paid with')}${F.from ? '' : field('d', 'Date', { day: true })}
<div><strong class="sm">Which policy was it for?</strong><p class="soft sm">Tick more than one if this payment covered several.</p>${field('q', 'Find a policy', { hint: 'Person, insurer or number', redraw: true })}<div style="margin-top:8px">${l.map(({ p, close }, i) => { const yes = p.no in F.rows, r = num(F.rows[p.no]); return `<div>${tick(yes, `${esc(p.who + ', ' + p.name)}<br><span class="soft sm">${esc(p.insurer)} ${esc(p.no)}${p.due ? ', due ' + day(p.due) : ''}${p.plan ? ', planned ' + baht(p.plan) : ''}</span>${close && !q && i === 0 ? '<br><span class="good sm">Closest match</span>' : ''}${p.done ? `<br><span class="bad sm">Already paid ${baht(p.paid)} this year</span>` : ''}`, () => { const rows = { ...F.rows }; if (yes) delete rows[p.no]; else rows[p.no] = ''; F.rows = share(rows, a); F.err = ''; render(); }, 'tick')}${yes && many ? `<label class="field" style="padding:0 0 10px 36px">Amount for this policy<input id="r-${esc(p.no)}" data-row="${esc(p.no)}" inputmode="decimal" autocomplete="off" value="${esc(F.rows[p.no])}"></label>` : ''}${yes && r > 0 && p.plan && Math.abs(r - p.plan) >= 1 ? `<p class="sm" style="padding:0 0 8px 36px"><strong>${baht(r)} is ${against(r, p.plan)}.</strong></p>` : ''}</div>`; }).join('')}</div>${q ? '' : `<p class="soft sm">The ${l.length} closest are shown. Search to see others.</p>`}</div>${many ? `<p class="sm ${Math.abs(placed - a) < .005 ? 'good' : 'bad'}">${exact(placed)} of ${exact(a || 0)} placed</p>` : ''}
${field('note', 'Note', { hint: 'Optional', max: 500 })}`;
    },
    save() {
      const v = F.v, from = F.from, a = from ? from.amt : amount(v.amt, 'Enter the amount that was paid.'), ks = Object.keys(F.rows), note = String(v.note || '').trim(), mine = from || v.who === ME;
      need(v.who, 'Choose who paid.');
      if (!ks.length) stop('Tick the policy this was for.');
      const rows = ks.length === 1 ? { [ks[0]]: a } : Object.fromEntries(ks.map(k => [k, amount(F.rows[k], 'Enter an amount for each policy you ticked.')])), total = sum(ks, k => rows[k]);
      if (Math.abs(total - a) > .004) stop('The policies add up to ' + exact(total) + ', but ' + exact(a) + ' was paid.');
      if (from && v.who === FRIENDS) stop('For a shared premium, open the purchase and fill in your own part.');
      const d = from ? from.d : theDay(v.d), acct = from ? from.acct : mine ? need(v.acct, 'Choose what you paid with.') : '';
      const parts = ks.map((k, i) => {
        const p = B.policy(k), buy = { amt: rows[k], who: v.who, det: v.who === ME ? insDetail(p) : '', pol: k };
        if (from && i === 0) return { do: 'set', tab: 'pur', key: from.key, ...diff(from.row, buy), is: from.row };
        return mine ? { do: 'add', tab: 'pur', key: newKey(), v: { ...buy, d, what: from ? from.what : B.shops.find(s => s.name === p.insurer)?.name || p.insurer, acct, note: note || p.name } }
          : { do: 'add', tab: 'prem', key: newKey(), v: { d, no: k, amt: rows[k], who: v.who, how: String(v.how || '').trim(), note } };
      });
      change(parts, exact(a) + ' saved for ' + (ks.length === 1 ? B.policy(ks[0]).name : ks.length + ' policies') + (mine ? '' : '. It is not your spending'));
    }
  },
  shop: {
    title: () => F.row ? 'Change ' + F.row.name : 'Add a shop or person',
    body() {
      const v = F.v, co = B.isCo(v.who), l = B.groups.get(v.g) || [];
      return `${field('name', 'Name you want to see', { first: !F.row, max: 80 })}${field('code', 'What the bank shows', { small: 'A PromptPay number, a biller number, or the text on your card statement. Put a comma between two.' })}
${chips('Who is it for?', [...B.lists.who.filter(w => w !== FRIENDS), ASK], v.who, who => put({ who }), true)}
${co ? '' : `<label class="field">Usual group<select id="f-g" data-f="g" data-redraw><option value="">${ASK}</option>${[...B.groups.keys()].map(k => `<option${k === v.g ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>${l.length > 1 ? chips('Which kind?', [...l, ASK], v.det, det => put({ det })) : ''}`}${accField('acct', 'Usual card or account', B.acc, 'Any')}${field('note', 'Note', { hint: 'Optional', max: 500 })}`;
    },
    remove: () => F.row && (() => change([{ do: 'clear', tab: 'shop', key: F.row.key, is: F.row }], F.row.name + ' removed from the list')),
    save() {
      const v = F.v, co = B.isCo(v.who), l = B.groups.get(v.g) || [], name = need(String(v.name || '').trim(), 'Type the name.'), same = B.shop(name);
      if (same && same !== F.row) stop(same.name + ' is already on the list.');
      const next = { name, code: String(v.code || '').trim(), who: need(v.who, 'Choose who it is usually for, or “Ask me each time”.'), group: co ? COMPANY : v.g || ASK, det: co ? COMPANY : l.length === 1 ? l[0] : l.includes(v.det) ? v.det : ASK, acct: v.acct || '', note: String(v.note || '').trim() };
      if (!F.row) return change([{ do: 'add', tab: 'shop', key: name, v: next }], name + ' added. New purchases will fill themselves in');
      if (name !== F.row.name) return change([{ do: 'clear', tab: 'shop', key: F.row.key, is: F.row }, { do: 'add', tab: 'shop', key: name, v: next }], name + ' changed. Older purchases keep the old name');
      const c = diff(F.row, next); delete c.v.name;
      if (Object.keys(c.v).length) change([{ do: 'set', tab: 'shop', key: F.row.key, ...c, is: F.row }], name + ' changed. New purchases will follow this'); else close();
    }
  },
  bud: { title: () => 'Monthly budgets', body: () => `<p class="soft sm">Leave a group empty if you don’t want to watch it.</p>${B.bud.filter(b => b.g !== 'Total').map(b => field(b.key, esc(b.g), { money: true })).join('')}`, save: () => saveAmounts('bud', B.bud.filter(b => b.g !== 'Total'), 'amt', 'Budgets saved') },
  lim: { title: () => 'Card limits', body: () => `<p class="soft sm">The most you want to put on each card in a month. Empty means no limit.</p>${B.cards.map(a => field(a.key, esc(a.name), { money: true })).join('')}`, save: () => saveAmounts('acc', B.cards, 'limit', 'Limits saved') },
  next: { title: () => 'Premium to expect in ' + (B.year + 1), body: () => `<p>${esc(F.pol.name)}</p>${field('amt', 'Amount in baht', { money: true, big: true, first: true })}<p class="soft sm">Your plan for next year. It changes nothing in ${B.year}.</p>`, save() { const a = amount(F.v.amt); change([{ do: 'set', tab: 'pol', key: F.pol.key, ...diff(F.pol.row, { next: a }), is: F.pol.row }], 'Saved for ' + (B.year + 1)); } },
  chk: {
    title: () => 'Check a statement',
    body() { const v = F.v, a = B.acc.find(x => x.name === v.acct), here = a && v.d ? B.balance(a, v.d) : null; return `${accField('acct', 'Account or card')}${field('d', 'Closing date on the statement', { day: true, redraw: true })}${field('amt', a?.type === 'Card' ? 'Total still to pay on the statement' : 'Closing balance on the statement', { money: true, big: true, redraw: true })}${here !== null ? `<p>MoneyMochi has <strong>${exact(here)}</strong> on that day.${!isNaN(num(v.amt)) ? Math.abs(num(v.amt) - here) < .005 ? ' <span class="good">It matches.</span>' : ` <strong class="bad">The difference is ${exact(Math.abs(num(v.amt) - here))}.</strong> Look for a missing or wrong entry.` : ''}</p>` : ''}`; },
    save() { const v = F.v, a = num(v.amt); need(v.acct, 'Choose the account.'); if (isNaN(a)) stop('Enter the balance on the statement.'); const d = theDay(v.d); if (B.chk.some(c => c.acct === v.acct && c.d === d && c.amt === a)) return close(); change([{ do: 'add', tab: 'chk', key: newKey(), v: { d, acct: v.acct, amt: a } }], 'Statement check saved', false); }
  },
  unpay: {
    title: () => 'Remove this payback?', button: 'Remove it',
    body: () => `<p>${exact(F.o.amt)} from ${esc(F.o.who)}, ${dayY(F.o.d)}.</p><p>${F.o.covers.length ? 'These purchases go back to “not paid yet”: ' + esc(F.o.covers.map(p => p.what).join(', ')) + '.' : ''}</p>`,
    save() { change([...F.o.covers.map(p => ({ do: 'set', tab: 'pur', key: p.key, ...diff(p.row, { pb: '', back: '' }), is: p.row })), ...F.o.rows.map(r => ({ do: 'clear', tab: 'pay', key: r.key, is: r }))], 'Payback removed', F.o.rows.length === 1); }
  },
  unprem: { title: () => 'Remove this payment?', button: 'Remove it', body: () => `<p>${exact(F.x.amt)} paid by ${esc(F.x.by)}, ${dayY(F.x.d)}.</p>`, save() { change([{ do: 'clear', tab: 'prem', key: F.x.row.key, is: F.x.row }], 'Payment removed'); } }
};
const kinds = now => `<div class="wrap" role="group" aria-label="What do you want to add?">${[['buy', 'Spending'], ['inc', 'Money in'], ['mov', 'Moved or saved']].map(([k, l]) => chip(l, now === k, () => k === 'buy' ? openBuy({ d: F.v.d, amt: num(F.v.amt) || '' }) : open({ type: k, v: { amt: F.v.amt, d: F.v.d } }))).join('')}</div>`;
function limitSay(name, a, p) {
  const c = B.cards.find(x => x.name === name && x.limit > 0);
  if (!c || !(a > 0)) return '';
  const rest = r2(c.limit - B.onCard(name, B.month) - (p && p.acct === name && p.month === B.month ? a - p.amt : a));
  return `<p class="sm ${rest < 0 ? 'bad' : 'soft'}">${esc(name)}: ${rest < 0 ? exact(-rest) + ' over the limit' : exact(rest) + ' left this month'} after this.</p>`;
}
function saveRow(tab, next, msg) {
  if (!F.row) return change([{ do: 'add', tab, key: newKey(), v: next }], msg);
  const c = diff(F.row, next);
  if (Object.keys(c.v).length) change([{ do: 'set', tab, key: F.row.key, ...c, is: F.row }], 'Changes saved'); else close();
}
function saveAmounts(tab, rows, f, msg) {
  const parts = rows.map(r => {
    const t = String(F.v[r.key] ?? '').trim(), n = t === '' ? '' : num(t);
    if (n !== '' && !(n >= 0)) stop('Check the amount for ' + r.key + '.');
    return { do: 'set', tab, key: r.key, ...diff(r, { [f]: n || '' }), is: r };
  }).filter(p => Object.keys(p.v).length);
  if (parts.length) change(parts, msg); else close();
}
const cardOwed = who => B.cards.map(c => [c.name, sum(B.owing(who).filter(p => p.acct === c.name), p => p.left)]).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
/** Where the last payback came in, else the account that says companies pay back there. */
const bankFor = () => B.pay.filter(p => p.how === HOW.bank && p.acct).sort((a, b) => (b.d || '').localeCompare(a.d || ''))[0]?.acct || B.banks.find(a => /pay back|payback/i.test(a.use || a.note || ''))?.name || '';
const canCover = () => B.owing(F.v.who).filter(p => F.only ? p.acct === F.only : F.v.how !== 'card' || p.acct === F.v.acct);
function tickAll() { const l = canCover(); F.on = new Set(l.map(p => p.key)); F.v.amt = sum(l, p => p.left); }
function openPay({ who, how, acct, only, d }) {
  const onCard = B.isCo(who) && cardOwed(who), byCard = onCard && B.owing(who).some(p => p.acct === onCard);
  how = how || (byCard ? 'card' : 'bank');
  F = { type: 'pay', err: '', only: only || '', on: new Set(), v: { who, how, acct: acct || (how === 'card' ? onCard : bankFor()), d: d || today() } };
  tickAll();
  open(F);
}
/** Planned amounts first; the biggest policy takes what is left over. */
function share(rows, a) {
  const ks = Object.keys(rows);
  if (ks.length === 1) return { [ks[0]]: a > 0 ? a : '' };
  const plan = sum(ks, k => B.policy(k).plan);
  if (!(a > 0) || !plan || Math.abs(a - plan) / plan > .3) return rows;
  const big = ks.slice().sort((x, y) => (B.policy(y).plan || 0) - (B.policy(x).plan || 0))[0], out = Object.fromEntries(ks.map(k => [k, B.policy(k).plan || '']));
  const rest = r2(a - sum(ks.filter(k => k !== big), k => out[k]));
  out[big] = rest > 0 ? rest : '';
  return out;
}
function openPrem({ from, pol }) {
  const v = from ? { amt: from.amt, d: from.d, what: from.what, who: from.who || ME } : { amt: pol ? pol.next || pol.plan || '' : '', d: today(), who: pol ? (pol.payer === B.lists.owner ? ME : B.lists.payers.includes(pol.payer) ? pol.payer : '') : ME, what: pol?.insurer || '' };
  open({ type: 'prem', from, rows: pol ? { [pol.no]: v.amt } : {}, v });
}

function sheet() {
  if (!F) return '';
  const p = PANEL[F.type], rm = p.remove && p.remove();
  return `<button type="button" class="veil" aria-label="Close" ${on(close)}></button><form class="sheet" id="panel" role="dialog" aria-modal="true" aria-label="${esc(p.title())}" data-panel novalidate><div class="between"><h2 style="font-size:22px">${esc(p.title())}</h2><button type="button" class="fold" style="display:grid" aria-label="Close" ${on(close)}>${icon('x', 16)}</button></div>${p.body()}<p class="err" role="alert" id="f-err"${F.err ? '' : ' hidden'}>${esc(F.err)}</p><button type="submit" class="go">${p.button || 'Save'}</button>${rm ? btn(F.sure ? 'Yes, remove it' : 'Remove', () => { if (F.sure) rm(); else { F.sure = true; render(); } }, 'link') : ''}</form>`;
}

/* ---------- settings ---------- */
const passField = (id, label, auto, hint = '') => `<label class="field" for="${id}">${label}<input id="${id}" name="${id}" type="password" autocomplete="${auto}" required ${auto === 'new-password' ? `minlength="${MIN_PASSWORD}"` : ''}>${hint ? `<small>${hint}</small>` : ''}</label>`;
const HINT = `At least ${MIN_PASSWORD} characters. A few words together is easy to remember. Don’t reuse your email or bank password.`;
const problem = () => `<p class="err" role="alert" data-err${S.err ? '' : ' hidden'}>${esc(S.err)}</p>`;
const submit = label => `<button type="submit" class="go" ${busy ? 'disabled' : ''}>${busy ? 'Please wait' : label}</button>`;
const ROLES = { admin: 'Admin, can also manage people', editor: 'Can add and change', viewer: 'Can only look' };
const roleField = r => `<label class="field" for="role">Can do<select id="role" name="role">${Object.entries(ROLES).map(([k, l]) => `<option value="${k}"${r === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
const relationField = r => `<label class="field" for="relation">In the family<select id="relation" name="relation"><option value="">Not set</option>${['Husband', 'Wife', 'Daughter', 'Son'].map(x => `<option${r === x ? ' selected' : ''}>${x}</option>`).join('')}</select><small>The list always goes husband, wife, daughter, son.</small></label>`;

function settings() {
  const tab = S.tab || 'shops', tabs = [['shops', 'Shops and people'], ...(me.role === 'admin' ? [['people', 'Who can sign in']] : []), ['mine', 'My password'], ['device', 'This device']];
  return `<div class="page"><div class="wrap" role="group" aria-label="Settings">${tabs.map(([k, l]) => chip(l, tab === k, () => openSettings(k))).join('')}</div>${{ shops: shopsPage, people, mine, device }[tab]()}</div>`;
}
function openSettings(tab) { go('set', { tab }); if (tab === 'people') loadPeople(); }
function shopsPage() {
  return card(`${head('Which shops and people does MoneyMochi know?', 'A purchase from one of these fills itself in.', `<div class="row" style="gap:14px">${strong(plural(B.shops.length, 'name'), 'mid')}${canEdit() ? btn('Add one', () => open({ type: 'shop', v: { who: '' } }), 'chip', 'add') : ''}</div>`)}<input class="find" id="q" type="search" aria-label="Search shops and people" placeholder="Name, group or bank text" value="${esc(S.q)}"><div id="found" class="stack">${foundShops()}</div>`);
}
function foundShops() {
  const q = S.q.trim().toLowerCase(), l = B.shops.filter(s => !q || [s.name, s.code, s.group, s.det, s.who, s.acct].join(' ').toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  return l.length ? `<table class="t">${th(['Name', 30], ['What the bank shows', 24, 'hide'], ['Group', 25], ['Who it is for', 21])}<tbody>${l.slice(0, S.n).map(s => `<tr class="tap" ${on(() => canEdit() && open({ type: 'shop', row: s, v: { ...s, g: B.groups.has(s.group) ? s.group : '' } }))}><td><button type="button" class="link" style="text-align:left">${esc(s.name)}</button></td><td class="hide soft">${esc(s.code || 'Name only')}<small>${s.acct ? 'Usually ' + esc(s.acct) : ''}</small></td><td>${esc(s.group || '')}<small>${s.det !== s.group ? esc(s.det || '') : ''}</small></td><td><span class="row">${dot(s.who)}${esc(whoName(s.who || ''))}</span></td></tr>`).join('')}</tbody></table>${l.length > S.n ? `<div>${btn('Show more', () => set({ n: S.n + 60 }))}</div>` : ''}` : empty('No name matches.');
}
function device() {
  const n = Q.length;
  return card(`<h2>What is kept on this device?</h2><p>The last figures and anything not sent yet, so MoneyMochi works without internet. They are encrypted, and open with your password.</p><div>${line('Last updated', esc(syncedAt ? new Date(syncedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Not yet'))}${line('Waiting to be sent', String(n))}${line('Stays open', kept ? 'Until ' + new Date(until).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'Until you close it', kept ? 'Lock it if someone else uses this device' : '')}</div>${keepFailed ? '<p class="warn">This browser does not let MoneyMochi keep a copy, so it works only with internet here. Don’t close it while entries are waiting.</p>' : ''}
<div class="wrap">${btn('Lock now', lockNow, 'go', 'lock')}${btn(S.edit === 'out' ? (n ? 'Yes, sign out and lose ' + plural(n, 'entry', 'entries') : 'Yes, sign out') : 'Sign out of this device', () => S.edit === 'out' ? signOut() : set({ edit: 'out' }))}</div><p class="soft sm">Lock keeps the copy but asks for your password. Signing out removes everything from this device.${n ? ` <strong class="bad">${plural(n, 'entry has', 'entries have')} not been sent yet.</strong>` : ''}</p>`);
}
function people() {
  if (!S.people) return `<p class="soft">Loading people. This needs internet.</p>${problem()}`;
  const e = S.edit, act = (label, fn) => `<button type="button" class="chip" ${busy ? 'disabled' : ''} ${on(fn)}>${esc(label)}</button>`, cancel = () => act('Cancel', () => set({ edit: null, err: '' }));
  return `<div class="between wrap"><span class="soft">Only the people listed here can open MoneyMochi.</span>${e?.is === 'add' ? '' : btn('Add a person', () => set({ edit: { is: 'add' }, err: '', msg: '' }), 'go')}</div>${S.msg ? `<p class="note" role="status">${esc(S.msg)}</p>` : ''}${e ? '' : problem()}
${e?.is === 'add' ? `<form class="card stack" data-form="add"><h2>Add a person</h2><div class="form"><label class="field" for="name">Name<input id="name" name="name" maxlength="40" autocomplete="off" required><small>They type this to sign in.</small></label>${passField('pass', 'First password', 'new-password', HINT)}${roleField('editor')}${relationField('')}</div><label class="check"><input type="checkbox" name="must" checked>Ask them to choose their own password the first time</label>${problem()}<div class="wrap">${submit('Add person')}${cancel()}</div></form>` : ''}
${S.people.map(p => card(`<div class="between wrap"><div><h2>${esc(p.name)}${p.isMe ? ' (you)' : ''}</h2><span class="soft sm">${p.relation ? p.relation + '. ' : ''}${ROLES[p.role]}. ${p.active ? (p.devices ? 'Signed in on ' + plural(p.devices, 'device') : 'Not signed in') : 'Turned off'}${p.locked ? ', locked for a few minutes' : ''}${p.mustChange ? ', must choose a password' : ''}</span></div><div class="wrap">${act('Edit', () => set({ edit: { is: 'edit', id: p.id }, err: '', msg: '' }))}${p.isMe ? '' : act('Set new password', () => set({ edit: { is: 'pass', id: p.id }, err: '', msg: '' })) + act(p.active ? 'Turn off' : 'Turn on', () => manage('updatePerson', { ...p, active: !p.active }, p.name + (p.active ? ' can no longer sign in.' : ' can sign in again.')))}${p.devices && !p.isMe ? act('Sign out everywhere', () => manage('signOutPerson', { id: p.id }, p.name + ' was signed out on every device.')) : ''}${p.isMe ? '' : act('Remove', () => set({ edit: { is: 'remove', id: p.id }, err: '', msg: '' }))}</div></div>
${e?.id === p.id ? { edit: `<form class="stack" data-form="edit"><div class="form"><label class="field" for="name">Name<input id="name" name="name" maxlength="40" value="${esc(p.name)}" required></label>${roleField(p.role)}${relationField(p.relation)}</div>${problem()}<div class="wrap">${submit('Save')}${cancel()}</div></form>`,
    pass: `<form class="stack" data-form="reset">${passField('pass', 'New password for ' + esc(p.name), 'new-password', HINT)}<label class="check"><input type="checkbox" name="must" checked>Ask them to choose their own password the next time</label><p class="soft sm">This also signs them out on every device.</p>${problem()}<div class="wrap">${submit('Set password')}${cancel()}</div></form>`,
    remove: `<div class="stack"><p>Remove ${esc(p.name)}? They lose access at once. No records are deleted.</p>${problem()}<div class="wrap">${btn('Remove ' + p.name, () => manage('removePerson', { id: p.id }, p.name + ' was removed.'), 'go')}${cancel()}</div></div>` }[e.is] : ''}`)).join('')}`;
}
const mine = () => `<form class="card stack" style="max-width:520px" data-form="mine"><h2>Change my password</h2><p class="soft sm">This needs internet, and signs you out on your other devices.</p>${passField('old', 'Current password', 'current-password')}${passField('pass', 'New password', 'new-password', HINT)}${passField('again', 'New password again', 'new-password')}${S.msg ? `<p class="note" role="status">${esc(S.msg)}</p>` : ''}${problem()}<div>${submit('Change password')}</div></form>`;

/** Runs one server call with the buttons off. Fields keep what was typed if it fails. */
async function work(fn) {
  if (busy) return;
  busy = true; S.err = ''; S.msg = ''; mark();
  try { await fn(); busy = false; return true; }
  catch (e) {
    busy = false;
    if (e.code === 'E_SIGNED_OUT' && view.name === 'app') return signedOut(e.code);
    if (e.code === 'E_FAMILY_KEY' && view.name !== 'family') return signedOut(e.code);
    if (!e.code && !e.text) console.error(e);
    S.err = say(e); mark();
  }
}
function mark() {
  root.querySelectorAll('form[data-form] button,.gate button').forEach(b => { b.disabled = busy; });
  root.querySelectorAll('[data-err]').forEach(p => { p.textContent = S.err; p.hidden = !S.err; });
}
async function manage(action, fields, msg) { if (await work(async () => { S.people = await call(action, fields); })) set({ edit: null, msg }); }
async function loadPeople() { if (await work(async () => { S.people = await call('people'); }) && S.page === 'set') render(); }
const SETUP_CODE = /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/i;
const twice = d => { if (d.pass !== d.again) throw { text: 'The two passwords are not the same.' }; if (d.pass.length < MIN_PASSWORD) throw { text: `Use at least ${MIN_PASSWORD} characters.` }; };
async function login(name, pass, stay) {
  const { salt } = await call('salt', { name });
  return call('login', { name, key: await derive(pass, salt), stay: !!stay });
}
async function newOwnPass(d) {
  twice(d);
  const { salt } = await call('salt', { name: me.name });
  me = await call('password', { oldKey: await derive(d.old, salt), ...await newPass(d.pass) });
}

const FORMS = {
  async family(d) {
    const old = family;
    family = d.family.trim();
    try { await call('hello'); } catch (e) { family = old; throw e; }
    store.set('family', family);
    busy = false;
    if (view.who0) return show('signin', { who0: view.who0 });
    begin();
  },
  /** Opens the copy on this device first, so it also works offline. The server is asked only if that fails or the sign-in is old. */
  async unlock(d) {
    const till = Date.now() + STAY_DAYS * 864e5, b = await vault.openWith(d.pass, d.stay ? till : 0);
    if (b) {
      kept = !!d.stay; until = till;
      if (!b.token || !(b.tokenUntil > Date.now())) {
        try {
          token = null;
          const r = await login(b.me.name, d.pass, d.stay);
          Object.assign(b, { token: r.token, me: r.me, tokenUntil: Date.now() + (d.stay ? STAY_DAYS * 24 : SHORT_HOURS) * 3600000 });
        } catch (e) {
          // Without internet the copy still opens, and the sign-in waits. Any other answer means the server says no.
          if (e.code !== 'E_OFFLINE') { Q = b.queue; me = b.me; await vault.close(); busy = false; return show('signin', { who0: b.me.name, msg: say(e) }); }
          b.token = null;
        }
      }
      busy = false;
      openBox(b);
      return;
    }
    let r;
    try { r = await login(view.who, d.pass, d.stay); }
    catch (e) { throw e.code === 'E_OFFLINE' ? { text: 'That password is not right. If you changed it on another device, connect to the internet first.' } : e; }
    // The password was changed elsewhere, so the copy here is still locked with the old one.
    if (view.waiting) { busy = false; return show('oldpass', { ...view, r, pass: d.pass, stay: d.stay }); }
    busy = false;
    await enter(r, d.pass, d.stay);
  },
  async oldpass(d) {
    const v = view, b = await vault.openWith(d.old, 0);
    if (!b) throw { text: 'That is not the password this device was locked with.' };
    Q = b.queue;
    busy = false;
    await enter(v.r, v.pass, v.stay);
  },
  async signin(d) {
    if (SETUP_CODE.test(d.pass.trim())) throw { text: 'That looks like a setup code, not a password. Choose “Use a setup code” below.' };
    if (Q.length && view.who0 && d.name.trim().toLowerCase() !== view.who0.toLowerCase()) throw { text: view.who0 + ' has entries here that were not sent yet. ' + view.who0 + ' must sign in first.' };
    const r = await login(d.name, d.pass, d.stay);
    busy = false;
    await enter(r, d.pass, d.stay);
  },
  async setup(d) {
    twice(d);
    // The whole line from the log works too, not only the code.
    const code = (d.code.match(/[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}/i) || [d.code])[0];
    const r = await call('setup', { code, name: d.name, stay: !!d.stay, ...await newPass(d.pass) });
    busy = false;
    await enter(r, d.pass, d.stay);
  },
  async firstpass(d) { const { stay } = view; await newOwnPass(d); busy = false; await enter({ token, me }, d.pass, stay); },
  async mine(d) {
    await newOwnPass(d);
    try { await vault.create(me.name, d.pass, kept ? until : 0, box()); } catch { keepFailed = true; }
    busy = false;
    set({ msg: 'Your password is changed.' });
  },
  async add(d) { if (d.pass.length < MIN_PASSWORD) throw { text: `Use at least ${MIN_PASSWORD} characters.` }; S.people = await call('addPerson', { name: d.name, role: d.role, relation: d.relation, mustChange: !!d.must, ...await newPass(d.pass) }); busy = false; set({ edit: null, msg: d.name + ' was added. Tell them the family key, their name and first password in person.' }); },
  async edit(d) { const p = S.people.find(x => x.id === S.edit.id); S.people = await call('updatePerson', { ...p, name: d.name, role: d.role, relation: d.relation }); busy = false; set({ edit: null, msg: 'Saved.' }); send(); },
  async reset(d) { if (d.pass.length < MIN_PASSWORD) throw { text: `Use at least ${MIN_PASSWORD} characters.` }; const p = S.people.find(x => x.id === S.edit.id); S.people = await call('resetPassword', { id: p.id, mustChange: !!d.must, ...await newPass(d.pass) }); busy = false; set({ edit: null, msg: p.name + ' has a new password.' }); }
};

/* ---------- screens before sign-in ---------- */
const logo = '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" style="flex:none"><rect width="36" height="36" rx="10" fill="var(--btn)"/><path d="M8 25c0-8 4-14 10-14s10 6 10 14c0 1.700-1.200 2.500-3 2.500H11c-1.800 0-3-.8-3-2.500Z" fill="var(--btnink)"/></svg>';
const brand = `<div class="row" style="gap:12px">${logo}<b style="font-size:20px">MoneyMochi</b></div>`;
const stayBox = `<label class="check"><input type="checkbox" name="stay" checked>Keep it open on this device for ${STAY_DAYS} days</label>`;
const hint = () => MOCHI.hint ? `<p class="note">${esc(MOCHI.hint)}</p>` : '';
const h1 = t => `<h1 tabindex="-1" style="font-size:26px">${esc(t)}</h1>`;
const GATE = {
  loading: () => `<div class="card" style="text-align:center" role="status">${brand}<p class="soft">Opening MoneyMochi.</p></div>`,
  elsewhere: () => `<div class="card">${brand}<p>MoneyMochi is open in another window. Using it in two windows at once could lose entries.</p><button type="button" class="go" ${on(() => takeOver(true))}>Use it here</button></div>`,
  trouble: v => `<div class="card">${brand}<p>${esc(v.msg)}</p>${v.final ? '' : `<button type="button" class="go" ${on(v.retry || begin)}>Try again</button>`}</div>`,
  family: v => `<form class="card" data-form="family">${brand}<div>${h1('Family key')}<p class="soft sm" style="margin-top:6px">${esc(v.msg || 'This device asks for it once, then remembers it.')}</p></div>${hint()}${passField('family', 'Family key', 'off')}${problem()}${submit('Continue')}</form>`,
  unlock: v => `<form class="card" data-form="unlock">${brand}<div>${h1('Hello, ' + v.who)}<p class="soft sm" style="margin-top:6px">Your password opens MoneyMochi, also without internet.${v.waiting ? ' ' + plural(v.waiting, 'entry is', 'entries are') + ' waiting to be sent.' : ''}</p></div>${hint()}<input type="hidden" name="username" autocomplete="username" value="${esc(v.who)}">${passField('pass', 'Password', 'current-password')}${stayBox}${problem()}${submit('Open')}<button type="button" class="link sm" ${on(async () => { if (v.waiting && !v.sure) return show('unlock', { ...v, sure: true }); await vault.wipe().catch(() => {}); forget(); begin(); })}>${v.sure ? 'Yes, remove ' + plural(v.waiting, 'unsent entry', 'unsent entries') + ' from this device' : 'Not ' + esc(v.who) + '? Sign in as someone else'}</button></form>`,
  oldpass: v => `<form class="card" data-form="oldpass">${brand}<div>${h1('One more step')}<p class="soft sm" style="margin-top:6px">${plural(v.waiting, 'entry', 'entries')} on this device ${v.waiting === 1 ? 'is' : 'are'} still locked with your old password. Enter it once to send ${v.waiting === 1 ? 'it' : 'them'}.</p></div>${passField('old', 'Old password', 'off')}${problem()}${submit('Continue')}<button type="button" class="link sm" ${on(() => enter(v.r, v.pass, v.stay))}>I don’t remember it, leave them out</button></form>`,
  signin: v => `<form class="card" data-form="signin">${brand}${h1('Sign in')}${hint()}${v.msg ? `<p class="soft">${esc(v.msg)}</p>` : ''}<label class="field" for="name">Name<input id="name" name="name" autocomplete="username" autocapitalize="none" value="${esc(v.who0 || '')}" required></label>${passField('pass', 'Password', 'current-password')}${stayBox}${problem()}${submit('Sign in')}<p class="soft sm">Forgot your password? Another admin can set a new one for you, or use a setup code from the Apps Script page.</p><button type="button" class="chip" style="align-self:flex-start" ${on(() => show('setup', { again: true }))}>Use a setup code</button></form>`,
  setup: v => `<form class="card" data-form="setup">${brand}<div>${h1(v.again ? 'Use a setup code' : 'Create the first admin')}<p class="soft sm" style="margin-top:6px">Run makeSetupCode on the Apps Script page to get the code. It works once, for one hour.</p></div><label class="field" for="code">Setup code<input id="code" name="code" autocomplete="off" autocapitalize="characters" required></label><label class="field" for="name">Your name<input id="name" name="name" maxlength="40" autocomplete="username" required>${v.again ? '<small>Type your name as before to get your account back. A different name adds another admin.</small>' : ''}</label>${passField('pass', v.again ? 'New password' : 'Password', 'new-password', HINT)}${passField('again', v.again ? 'New password again' : 'Password again', 'new-password')}${stayBox}${problem()}${submit(v.again ? 'Save and sign in' : 'Create and sign in')}${v.again ? `<button type="button" class="chip" style="align-self:flex-start" ${on(() => show('signin'))}>Back to sign in</button>` : ''}</form>`,
  firstpass: () => `<form class="card" data-form="firstpass">${brand}<div>${h1('Choose your own password')}<p class="soft sm" style="margin-top:6px">So that only you know it.</p></div>${passField('old', 'Password you were given', 'current-password')}${passField('pass', 'New password', 'new-password', HINT)}${passField('again', 'New password again', 'new-password')}${problem()}${submit('Save and open MoneyMochi')}</form>`
};

/* ---------- drawing ---------- */
const NAV = [['home', 'home', 'Home'], ['spend', 'spend', 'Spending'], ['back', 'back', 'Advances'], ['acc', 'acc', 'Accounts and cards'], ['cover', 'cover', 'Insurance'], ['set', 'cog', 'Settings']];
const PAGE = { home, spend, back: advances, acc: accounts, cover: insurance, set: settings };
const FOUND = { spend: foundBuys, cover: foundPols, set: foundShops };

/** Changes the page into the new version without rebuilding it, so typing, focus, the phone's keyboard and scrolling are left alone. */
function render() {
  acts = [];
  root.className = 'app' + (dark ? ' dark' : '') + (shut ? ' shut' : '');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#151a1a' : '#f8f8f5');
  const t = document.createElement('template');
  t.innerHTML = view.name === 'app' ? shell() : `<main class="gate">${GATE[view.name](view)}</main>`;
  morph(root, t.content);
}
const keyOf = n => n.nodeType !== 1 ? '' : n.id || (n.nodeName === 'LABEL' ? n.querySelector('[id]')?.id || '' : n.className === 'half' ? 'half' : '');
function morph(a, b) {
  const next = [...b.childNodes];
  next.forEach((n, i) => {
    const o = a.childNodes[i], k = keyOf(n);
    if (k) {
      let m = o;
      while (m && keyOf(m) !== k) m = m.nextSibling;
      if (!m || m.nodeName !== n.nodeName) return a.insertBefore(n, o || null);
      while (a.childNodes[i] !== m) a.childNodes[i].remove();
      return same(m, n);
    }
    if (o && !keyOf(o) && o.nodeName === n.nodeName) return same(o, n);
    a.insertBefore(n, o || null);
  });
  while (a.childNodes.length > next.length) a.lastChild.remove();
}
function same(o, n) {
  if (o.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; return; }
  for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
  for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
  morph(o, n);
  if (o.nodeName === 'INPUT') {
    if (o.type === 'checkbox') o.checked = n.hasAttribute('checked');
    else if (o.value !== (n.getAttribute('value') || '')) o.value = n.getAttribute('value') || '';
  } else if (o.nodeName === 'SELECT') {
    const i = [...n.querySelectorAll('option')].findIndex(x => x.hasAttribute('selected'));
    if (o.selectedIndex !== Math.max(0, i)) o.selectedIndex = Math.max(0, i);
  }
}

function shell() {
  const bad = Q.filter(c => c.err), fold = shut ? 'Open the menu' : 'Close the menu', mode = dark ? 'Use light mode' : 'Use dark mode', now = today();
  const title = S.page === 'back' ? 'Advances (สำรองจ่าย)' : NAV.find(n => n[0] === S.page)[2];
  return `<div class="shell"><aside class="side"><div class="brand"><b class="txt">MoneyMochi</b><button type="button" class="fold" aria-label="${fold}" title="${fold}" aria-expanded="${!shut}" ${on(() => { shut = !shut; store.set('shut', shut ? '1' : '0'); render(); })}>${icon('menu')}</button></div>
<nav aria-label="Main">${NAV.map(([k, i, l]) => `<button type="button" class="nav" aria-label="${l}" title="${l}" aria-current="${S.page === k ? 'page' : 'false'}" ${on(() => go(k))}>${icon(i)}<span class="txt">${l}</span></button>`).join('')}</nav>
<div class="foot"><button type="button" class="nav" aria-label="Lock now" title="Lock now" ${on(lockNow)}>${icon('lock')}<span class="txt">Lock now</span></button><button type="button" class="nav" aria-label="${mode}" title="${mode}" ${on(flipDark)}>${icon(dark ? 'sun' : 'moon')}<span class="txt">${mode}</span></button></div></aside>
<main class="main"><header class="between wrap"><div><h1 tabindex="-1">${title}</h1><span class="soft sm">${new Date(now + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</span></div><div class="row"><button type="button" class="state" id="status" title="Update now" ${on(send)}>${statusHtml()}</button>${canEdit() ? btn('Add', openAdd, 'go wide', 'add') : ''}</div></header>
${MOCHI.note ? `<p class="soft sm">${esc(MOCHI.note)}</p>` : ''}${now < B.start ? `<p class="note">MoneyMochi starts on ${dayY(B.start)}. Anything dated earlier is kept for tracking only and does not change your account totals.</p>` : ''}
${sync.state === 'bad' ? `<div class="warn"><strong>Your entries are safe on this device, but could not be sent.</strong><span>${esc(sync.msg)}</span><div>${btn('Try again', send)}</div></div>` : ''}${sync.state === 'offline' ? `<p class="note">You are offline. You can keep adding, and it is sent when you are back online.${syncedAt ? ' Figures from ' + new Date(syncedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '.' : ''}</p>` : ''}
${bad.map(c => `<div class="warn"><strong>Not saved: ${esc(c.msg || 'a change')}</strong><span>${esc(say(c.err))}</span><div class="wrap">${btn('Try again', () => { delete c.err; rebuild(); render(); keep(); send(); })}${btn('Leave it out', () => { Q = Q.filter(x => x !== c); rebuild(); render(); keep(); })}</div></div>`).join('')}
${B.differs.length && !Q.length ? `<p class="warn">The sheet shows another balance than MoneyMochi for ${esc(B.differs.join(', '))}. Tell Claude, so the difference can be found.</p>` : ''}
${PAGE[S.page]()}<p class="soft sm">Signed in as ${esc(me.name)}. <a href="https://www.streamlinehq.com" target="_blank" rel="noreferrer">Icons by Streamline</a></p></main></div>
${canEdit() ? `<div class="bottom">${btn('Add a purchase', openAdd, 'go', 'add')}</div>` : ''}${sheet()}<div id="toast">${toast && toast.msg ? `<div class="toast" role="status"><span>${esc(toast.msg)}</span>${toast.undo ? btn('Undo', toast.undo, '') : ''}</div>` : ''}</div>`;
}
const flipDark = () => { dark = !dark; store.set('dark', dark ? '1' : '0'); render(); };

/* ---------- events ---------- */
root.addEventListener('click', e => { const b = e.target.closest('[data-on]'); if (b && !b.disabled) acts[b.dataset.on](); });
root.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { S.q = t.value; S.n = 60; document.getElementById('found').innerHTML = FOUND[S.page](); }
  else if (F && t.dataset.f) { F.v[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; F.err = ''; }
  else if (F && t.dataset.row) F.rows[t.dataset.row] = t.value;
});
// Redrawing waits a moment, so a tap on a button right after typing still lands on that button.
root.addEventListener('change', e => {
  const t = e.target;
  if (!F) return;
  if (t.dataset.f === 'g') F.v.det = '';
  if (t.dataset.f === 'what' && F.type === 'buy') knowShop();
  if (F.type === 'prem' && t.dataset.f === 'amt') F.rows = share(F.rows, num(F.v.amt));
  if ('redraw' in t.dataset || t.dataset.row) { const f = F; setTimeout(() => { if (F === f) render(); }, 150); }
});
root.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if ('panel' in f.dataset) {
    try { if (F.type === 'buy' && document.activeElement?.dataset.f === 'what') knowShop(); PANEL[F.type].save(); }
    catch (x) { if (!x.text) throw x; F.err = x.text; render(); document.getElementById('f-err')?.scrollIntoView({ block: 'nearest' }); }
    return;
  }
  const d = Object.fromEntries(new FormData(f));
  work(() => FORMS[f.dataset.form](d));
});
addEventListener('keydown', e => { if (e.key === 'Escape' && F) close(); });
addEventListener('online', () => send());
document.addEventListener('visibilitychange', () => { if (!document.hidden && view.name === 'app' && (Q.length || Date.now() - Date.parse(syncedAt || 0) > 60000)) send(); });
setInterval(() => { if (!document.hidden && view.name === 'app' && sync.state !== 'ok') send(); }, 60000);

/* ---------- updates ---------- */
/** An installed app can stay open for days, so it asks for the newest version whenever it is looked at. */
let checked = Date.now();
async function checkVersion(back) {
  if (!MOCHI.version || MOCHI.fetch || document.getElementById('update')) return;
  checked = Date.now();
  let found;
  try { found = (await (await fetch('config.js', { cache: 'no-store' })).text()).match(/version: '([^']+)'/)?.[1]; } catch { return; }
  if (!found || found === MOCHI.version) return;
  // Reloading must not lose typed text or a sign-in that ends with the page, and must not loop.
  const typed = F || [...root.querySelectorAll('form input:not([type=checkbox])')].some(i => i.value), safe = !keepFailed || !Q.length;
  if (back && !busy && !typed && safe && (view.name !== 'app' || kept) && reloadedFor() !== found) return reload(found);
  const b = document.createElement('div');
  b.id = 'update'; b.className = root.className;
  b.setAttribute('role', 'status');
  b.innerHTML = `<span>A new version of MoneyMochi is ready.${view.name === 'app' && !kept ? ' You will type your password again.' : ''}</span><button type="button" class="go">Update</button>`;
  b.querySelector('button').onclick = () => reload(found);
  document.body.append(b);
}
const reloadedFor = () => { try { return sessionStorage.getItem('mochi-reloaded'); } catch { return null; } };
async function reload(v) { try { sessionStorage.setItem('mochi-reloaded', v); } catch { /* private mode */ } if (D0) await keep(); location.reload(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - checked > 60000) checkVersion(true); });
setInterval(() => { if (!document.hidden) checkVersion(false); }, 15 * 60000);

/** Two open windows would overwrite each other's unsent entries, so only one works at a time. */
function takeOver(steal, tries = 4) {
  if (!navigator.locks || MOCHI.fetch) return begin();
  navigator.locks.request('moneymochi', steal ? { steal: true } : { ifAvailable: true }, async l => {
    // A page that is just closing may hold it for a moment longer.
    if (!l) { if (tries) setTimeout(() => takeOver(false, tries - 1), 300); else show('elsewhere'); return; }
    begin();
    await new Promise(() => {});
  }).catch(() => { token = null; forget(); show('elsewhere'); });
}

if ('serviceWorker' in navigator && !MOCHI.fetch && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
takeOver(false);
checkVersion(true);
}
