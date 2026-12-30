/* MoneyMochi: the sums. Plain data in, plain data out. The same rules as the grey columns
 * in the sheet, worked out here so that they also work without internet. */
'use strict';
{
const ASK = 'Ask me each time', ME = 'Me', FRIENDS = 'Friends and family', UNSORTED = 'Not sorted yet', COMPANY = 'Company cost';
const r2 = n => Math.round(n * 100) / 100 || 0;
const sum = (a, f) => r2(a.reduce((x, y) => x + (f(y) || 0), 0));
const low = s => String(s || '').trim().toLowerCase();
const has = v => v !== undefined && v !== '';
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/** A copy of the data with the changes that the server has not confirmed yet. */
function applyChanges(data, changes) {
  const out = { ...data };
  const own = {};
  changes.forEach(c => c.parts.forEach(p => {
    if (!own[p.tab]) { out[p.tab] = data[p.tab].slice(); own[p.tab] = true; }
    const list = out[p.tab], i = list.findIndex(r => r.key === p.key);
    if (p.do === 'add') {
      if (i >= 0) return;
      const row = { key: p.key, src: 'App', wait: true };
      fill(row, p.v);
      if (p.tab === 'pay' && !row.no) row.no = '@P:' + p.key;
      list.push(row);
    } else if (i >= 0 && p.do === 'set') {
      list[i] = { ...list[i], wait: true };
      fill(list[i], p.v);
    } else if (i >= 0 && p.do === 'clear') list.splice(i, 1);
  }));
  return out;
}
function fill(row, v) { for (const f in v) if (v[f] === '' || v[f] === false || v[f] === undefined) delete row[f]; else row[f] = v[f]; }

/** The change that takes another change back. Rows that were removed come back with a new number. */
function reverse(change, before, newKey) {
  const back = [];
  change.parts.forEach(p => {
    const old = before[p.tab].find(r => r.key === p.key);
    if (p.do === 'add') back.unshift({ do: 'clear', tab: p.tab, key: p.key });
    else if (p.do === 'set') {
      const v = {};
      for (const f in p.v) v[f] = old && has(old[f]) ? old[f] : typeof p.v[f] === 'boolean' ? false : '';
      back.unshift({ do: 'set', tab: p.tab, key: p.key, v, was: { ...p.v }, is: { ...old, ...p.v } });
    } else if (old) {
      const { key, src, wait, ...v } = old;
      back.unshift({ do: 'add', tab: p.tab, key: p.tab === 'shop' ? key : newKey(), v });
    }
  });
  return back;
}

function makeBook(data, today) {
  const L = data.lists, B = { today, year: L.year, start: L.start, lists: L, co: L.co, asks: { ASK, ME, FRIENDS, UNSORTED, COMPANY } };
  const groups = l => { const m = new Map(); l.forEach(([d, g]) => { if (!m.has(g)) m.set(g, []); m.get(g).push(d); }); return m; };
  const groupOf = l => { const m = new Map(); l.forEach(([d, g]) => { if (!m.has(d)) m.set(d, g); }); return d => m.get(d); };
  B.groups = groups(L.det); B.inGroups = groups(L.indet); B.saveGroups = groups(L.savedet);
  const gOf = groupOf(L.det), gIn = groupOf(L.indet), gSave = groupOf(L.savedet);
  B.groupOf = gOf;
  B.isCo = w => L.co.includes(w);
  B.acc = data.acc; B.pay = data.pay; B.shops = data.shop; B.chk = data.chk; B.bud = data.bud;
  B.banks = data.acc.filter(a => a.type !== 'Card'); B.cards = data.acc.filter(a => a.type === 'Card');
  const byName = new Map();
  data.shop.forEach(s => { if (!byName.has(low(s.name))) byName.set(low(s.name), s); });
  B.shop = name => byName.get(low(name));

  // Months of this sheet's year, up to now. Before the year starts there is only January.
  const first = L.year + '-01', now = today.slice(0, 7);
  B.month = now < first ? first : now > L.year + '-12' ? L.year + '-12' : now;
  B.months = Array.from({ length: Number(B.month.slice(5)) }, (_, i) => L.year + '-' + String(i + 1).padStart(2, '0'));

  const payMonth = new Map();
  data.pay.forEach(p => { if (p.no && !payMonth.has(p.no)) payMonth.set(p.no, (p.d || '').slice(0, 7)); });
  B.pur = data.pur.map(p => {
    const s = B.shop(p.what), o = { ...p, row: p };
    o.amt = p.amt || 0;
    o.acct = p.acct || (s && s.acct) || '';
    const who = p.who || (s ? s.who || '' : ASK), cand = p.det || (s && s.det) || '';
    o.who = B.isCo(who) || who === ME || who === FRIENDS ? who : '';
    o.isCo = B.isCo(o.who);
    o.det = o.isCo ? COMPANY : o.who ? (gOf(cand) ? cand : UNSORTED) : '';
    o.group = o.isCo ? COMPANY : gOf(o.det) || '';
    o.month = (p.d || '').slice(0, 7);
    o.mine = o.who === ME ? o.amt : o.who === FRIENDS && has(p.part) ? p.part : 0;
    o.owed = o.isCo ? (has(p.inv) ? p.inv : o.amt) : o.who === FRIENDS && has(p.part) ? r2(o.amt - p.part) : 0;
    o.left = !p.pb ? o.owed : !has(p.back) || p.back >= o.owed ? 0 : r2(o.owed - p.back);
    o.extra = o.isCo && p.pb && Math.abs(o.left) < .005 ? r2((has(p.back) ? p.back : o.owed) - o.amt) : 0;
    o.pbMonth = p.pb ? payMonth.get(p.pb) || '' : '';
    // What still has to be answered, in the order it is asked.
    o.ask = !o.who ? 'who' : o.who === FRIENDS && !has(p.part) ? 'part' : o.det === UNSORTED && p.det !== UNSORTED && !o.isCo ? 'det' :
      o.group === 'Insurance' && !p.pol && (p.d || '') >= L.start ? 'pol' : '';
    o.todo = !o.owed || o.who === ME ? 'Done' : p.pb ? (o.left > .004 ? 'Partly paid back' : 'Paid back') : o.who === FRIENDS ? 'Waiting for payback' :
      !p.got ? 'Waiting for invoice' : !p.sent ? 'Ready to send' : 'Sent';
    return o;
  });
  B.inc = data.inc.map(p => ({ ...p, row: p, amt: p.amt || 0, month: (p.d || '').slice(0, 7), group: gIn(p.det) || 'Choose a detail' }));
  B.mov = data.mov.map(p => ({ ...p, row: p, amt: p.amt || 0, month: (p.d || '').slice(0, 7), group: gSave(p.det) || '' }));

  /* ---- accounts ---- */
  B.balance = (a, until) => {
    const ok = d => d && d >= L.start && (!until || d <= until), s = (l, f) => sum(l.filter(x => ok(x.d) && x[f] === a.name), x => x.amt);
    return r2((a.open || 0) + (a.type === 'Card' ? -1 : 1) * (s(data.inc, 'acct') + s(data.pay, 'acct') + s(data.mov, 'to') - s(data.mov, 'acct') - s(B.pur, 'acct')));
  };
  B.onCard = (name, m) => sum(B.pur.filter(p => p.acct === name && p.month === m), p => p.amt);

  /* ---- a month ---- */
  B.spent = m => sum(B.pur.filter(p => p.month === m), p => p.mine);
  B.came = m => sum(B.inc.filter(p => p.month === m), p => p.amt);
  B.extra = m => sum(B.pur.filter(p => p.pbMonth === m), p => p.extra);
  B.saved = (m, g) => sum(B.mov.filter(p => p.month === m && (p.kind === 'Saved' || p.kind === 'Invested') && (!g || p.group === g)), p => p.amt) - sum(B.mov.filter(p => p.month === m && /^Taken/.test(p.kind || '') && (!g || p.group === g)), p => p.amt);

  /* ---- advances ---- */
  B.others = [...L.co, FRIENDS];
  B.owing = who => B.pur.filter(p => p.left > .004 && (!who || p.who === who)).sort((x, y) => (x.d || '').localeCompare(y.d || ''));
  B.owes = who => sum(B.owing(who), p => p.left);
  B.waited = p => Math.max(0, days(p.d, today));
  B.paybacks = [];
  const seen = new Map();
  data.pay.forEach(p => {
    const k = p.no || p.key;
    if (!seen.has(k)) { const o = { no: p.no, rows: [], covers: B.pur.filter(x => p.no && x.pb === p.no) }; seen.set(k, o); B.paybacks.push(o); }
    seen.get(k).rows.push(p);
  });
  B.paybacks.forEach(o => {
    o.amt = sum(o.rows, r => r.amt);
    o.used = sum(o.covers, x => has(x.back) ? x.back : x.owed);
    o.over = r2(o.amt - o.used);
    o.who = o.rows[0].who || '';
    o.d = o.rows[o.rows.length - 1].d || '';
  });

  /* ---- insurance ---- */
  B.prem = [...data.prem.map(p => ({ no: p.no, d: p.d || '', amt: p.amt || 0, by: p.who || '', how: p.how || '', note: p.note || '', y: p.d ? Number(p.d.slice(0, 4)) : p.src === L.year - 1 + ' records' ? L.year - 1 : 0, old: p.src === L.year - 1 + ' records', row: p })),
    ...B.pur.filter(p => p.pol && p.d >= L.start).map(p => ({ no: p.pol, d: p.d, amt: p.amt, by: p.who === ME ? L.owner : p.who || 'Not chosen yet', how: p.acct, note: p.note || '', y: Number(p.d.slice(0, 4)), pur: p, mine: p.mine }))];
  B.pol = data.pol.map(p => {
    const o = { ...p, row: p, active: p.status === 'Active' }, main = p.key === p.no;
    o.pays = main ? B.prem.filter(x => x.no === p.no).sort((x, y) => y.d.localeCompare(x.d)) : [];
    const s = (p.since || '').slice(5).split('-');
    o.due = o.active && p.last >= L.year && p.plan > 0 && s.length === 2 ? new Date(Date.UTC(L.year, s[0] - 1, s[1])).toISOString().slice(0, 10) : '';
    o.paid = sum(o.pays.filter(x => x.y === L.year), x => x.amt);
    o.before = sum(o.pays.filter(x => x.y === L.year - 1), x => x.amt);
    o.total = r2(o.paid + o.before);
    o.done = o.paid > 0;
    o.late = !!o.due && !o.done && o.due < today;
    o.in = o.due ? days(today, o.due) : null;
    return o;
  });
  B.policy = no => B.pol.find(p => p.no === no);
  B.dueSoon = n => B.pol.filter(p => p.due && !p.done && p.in <= n).sort((x, y) => x.due.localeCompare(y.due));
  /** Policies in the order they fit a payment: insurer named, amount close, due date close, not paid yet. */
  B.fits = (amt, d, what) => B.pol.filter(p => p.active && p.key === p.no).map(p => {
    const same = p.insurer && low(what).includes(low(p.insurer)), off = amt > 0 && p.plan ? Math.abs(amt - p.plan) / p.plan : 1, gap = p.due ? Math.abs(days(d, p.due)) : 365;
    return { p, close: (!p.done && off < .3 && gap < 75) || !!(same && off < .3), score: (same ? 0 : 3) + (p.done ? 5 : 0) + gap / 60 + Math.min(off, 1) * 4 };
  }).sort((x, y) => x.score - y.score);

  B.budget = sum(data.bud.filter(b => b.g !== 'Total'), b => b.amt);
  // The sheet does the same sums. A difference means something is wrong in one of the two.
  B.differs = data.acc.filter(a => has(a.now) && Math.abs(a.now - B.balance(a)) > .01).map(a => a.name);
  return B;
}

const api = { applyChanges, reverse, makeBook, sum, r2, has, days, ASK, ME, FRIENDS, UNSORTED, COMPANY };
if (typeof module !== 'undefined') module.exports = api; else window.BOOK = api;
}
