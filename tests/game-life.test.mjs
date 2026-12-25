// 달력(월급·월세·경조사·평판·빨간딱지·파산) 자동 테스트:  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import * as C from '../assets/game-core.js';
import * as L from '../assets/game-life.js';
import { SCHEMA, event, join, labState, me, order } from '../worker/game-account.js';
import { calendar, draw, specials } from '../worker/game-life.js';
import { rank } from '../worker/game-rank.js';

function D1() {
  const db = new DatabaseSync(':memory:'), log = { writes: 0 };
  const st = (sql, a = []) => { const go = (m) => db.prepare(sql)[m](...a); return { bind: (...x) => st(sql, x), first: async () => go('get') ?? null, all: async () => ({ results: go('all') }), run: async () => { log.writes++; return { meta: { changes: Number(go('run').changes) } }; }, _run: () => { log.writes++; go('run'); } }; };
  return { db, log, prepare: (s) => st(s), batch: async (S) => { db.exec('BEGIN'); try { for (const s of S) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
const T = (s) => Date.parse(s + '+09:00'), px = { '005930.KS': 80000, AAPL: 250 };
const calls = { bulk: 0 }, bulk = async (S) => { calls.bulk++; return { q: Object.fromEntries(S.map((s) => [s, px[s]])), fx: 1400 }; };
const quotes = (at) => async (S) => ({ q: Object.fromEntries(S.map((s) => [s, { p: px[s], cur: C.isKr(s) ? 'KRW' : 'USD', t: at - 1000, got: at, open: true, name: s }])), fx: { r: 1400, t: at - 1000 } });
let n = 0; const oid = () => 'o' + String(++n).padStart(20, '0');
// 깜짝 일정은 원래 무작위 날짜다. 22일쯤이면 월급날과 겹쳐 아래 답이 달라지므로 시험에서는 날짜를 고정한다
const FIXED = JSON.stringify([{ d: '2027-01-14', k: 'mom' }, { d: '2027-02-14', k: 'boss' }, { d: '2027-03-14', k: 'friend' }]);
const JOIN = T('2026-12-28T11:00:00'), start = async (now = JOIN, nick = 'p' + ++n) => { const db = D1(); for (const q of SCHEMA) db.db.exec(q); db.db.prepare("INSERT INTO boards VALUES ('x2027-1', 0, ?)").run(FIXED); return { db, nick, ...(await join(db, { nick, ip: 'x', now, bulk })) }; };
const buy = (db, token, sym, amount, at = JOIN) => order(db, { token, body: { oid: oid(), side: 'buy', sym, amount }, now: () => at, quotesFor: quotes(at), bulk });
const act = (db, token, body, at, lab) => event(db, { token, body: { oid: oid(), ...body }, now: () => at, quotesFor: quotes(at), bulk, lab });
const see = async (db, token, at) => (await me(db, { token, now: at, bulk }));
const none = () => null, q = (p) => ({ '005930.KS': { p, cur: 'KRW' } });
const poke = (db, f) => { const r = db.db.prepare('SELECT id, state FROM players').get(), s = JSON.parse(r.state); f(s); db.db.prepare('UPDATE players SET state = ? WHERE id = ?').run(JSON.stringify(s), r.id); };

test('기한은 사흘 뒤 오전 7시, 연휴라 팔 날이 없으면 두 장이 모두 하루 열릴 때까지 늘어난다', () => {
  assert.equal(L.until('2027-02-01'), T('2027-02-04T07:00:00')); assert.equal(L.until('2027-01-01'), T('2027-01-05T07:00:00'));
  for (let d = '2027-01-01'; d < '2027-12-20'; d = L.addDay(d, 1)) { const days = (L.until(d) - L.startsAt(d)) / 864e5; assert.ok(days > 3 && days < 8, d + ' ' + days); }
});
test('돈이 들어오고 나가도 수익률은 그대로, 가진 돈을 모두 내도 계산이 이어진다', () => {
  let s = { ...C.newGame(), cash: 5e7, pos: { '005930.KS': { n: 'x', q: 625, cost: 5e7, last: 80000 } } }; const Q = q(96000), r0 = C.returnRate(s, Q);
  s = C.withdraw(s, 3e6, Q, null, 1, 'rent').state; assert.ok(Math.abs(C.returnRate(s, Q) - r0) < 1e-7); s = C.deposit(s, 5e6, Q, null, 2).state; assert.ok(Math.abs(C.returnRate(s, Q) - r0) < 1e-7); assert.equal(s.cash, 52e6); assert.equal(s.log[1].e, 'rent');
  let z = { ...C.newGame(), cash: 3e6 }; z = C.withdraw(z, 3e6, {}, null).state; assert.equal(z.units, 0); assert.ok(Math.abs(C.nav(z) - 30) < 1e-9); z = C.restore(JSON.stringify(z)); assert.ok(z); z = C.deposit(z, 5e6).state; assert.ok(Math.abs(C.nav(z) - 30) < 1e-9 && z.nv === undefined); assert.equal(C.withdraw(z, 6e6).why, 'short');
});
test('참가한 다음 날부터: 1월 1일 월세 → 현금으로 내기 → 평판 최대 100, 월급은 저절로, 두 번 받지 않는다', async () => {
  const { db, token } = await start(); await buy(db, token, '005930.KS', 5e7); assert.deepEqual((await see(db, token, T('2026-12-31T23:00:00'))).news, []);
  const a = await see(db, token, T('2027-01-01T00:01:00')); assert.deepEqual(a.news, [{ k: 'new', id: 'rent@2027-01-01' }]); assert.deepEqual(a.me.state.life.todo, ['rent@2027-01-01']); assert.equal(a.me.state.cash, 5e7);
  const at = T('2027-01-01T09:00:00'), p = await act(db, token, { how: 'pay', id: 'rent@2027-01-01' }, at); assert.ok(p.ok && p.paid); assert.equal(p.me.state.cash, 47e6); assert.equal(p.me.state.life.rep, 100); assert.deepEqual(p.n, [1, 0, 0]);
  assert.equal((await act(db, token, { how: 'pay', id: 'rent@2027-01-01' }, at)).why, 'gone'); assert.equal((await act(db, token, { how: 'no', id: 'rent@2027-02-01' }, at)).why, 'gone');
  const b = await see(db, token, T('2027-01-25T00:01:00')); assert.ok(b.news.some((x) => x.k === 'pay')); const c = await see(db, token, T('2027-01-25T12:00:00')); assert.deepEqual(c.news, []); assert.equal(c.me.state.cash, b.me.state.cash);
  assert.ok(Math.abs(C.returnRate(c.me.state, q(80000)) + 0.0005) < 1e-6);
});
test('현금이 모자라면: 한 주 단위로 필요한 만큼만 팔아서 낸다. 닫힌 장에는 못 팔고, 현금이 넉넉하면 팔지 않는다', async () => {
  const { db, token } = await start(); await buy(db, token, '005930.KS', 1e8); const id = 'rent@2027-01-01', shut = T('2027-01-02T11:00:00'), at = T('2027-01-04T11:00:00'); await see(db, token, shut);
  assert.equal((await act(db, token, { how: 'pay', id }, shut)).why, 'short'); assert.equal((await act(db, token, { how: 'sell', id, sym: '005930.KS' }, shut)).why, 'closed'); assert.equal((await act(db, token, { how: 'sell', id, sym: 'AAPL' }, at)).why, 'none');
  const key = oid(), r = await act(db, token, { how: 'sell', id, sym: '005930.KS', oid: key }, at); assert.ok(r.ok && r.paid, r.why); assert.equal(r.sold.qty, 38); assert.ok(r.me.state.cash >= 0 && r.me.state.cash < 8e4, String(r.me.state.cash)); assert.deepEqual(r.n, [0, 1, 0]); assert.equal(r.me.state.life.did[id], 1);
  const r2 = await act(db, token, { how: 'sell', id, sym: '005930.KS', oid: key }, at); assert.ok(r2.again); assert.equal(r2.me.state.cash, r.me.state.cash);
  await order(db, { token, body: { oid: oid(), side: 'sell', sym: '005930.KS', ratio: 0.5 }, now: () => at, quotesFor: quotes(at), bulk }); poke(db, (s) => { s.life.todo = ['rent@2027-01-04']; }); assert.equal((await act(db, token, { how: 'sell', id: 'rent@2027-01-04', sym: '005930.KS' }, at)).why, 'enough');
});
test('한 종목을 다 팔아도 모자라면 남은 종목을 또 고르게 한다', async () => {
  const { db, token } = await start(); await buy(db, token, '005930.KS', 1e6); const at = T('2027-01-04T11:00:00'), us = T('2027-01-04T23:50:00'); await buy(db, token, 'AAPL', 99e6, T('2026-12-28T23:50:00')); await see(db, token, at);
  const a = await act(db, token, { how: 'sell', id: 'rent@2027-01-01', sym: '005930.KS' }, at); assert.ok(a.ok && a.more && !a.paid); assert.equal(a.me.state.pos['005930.KS'], undefined); assert.deepEqual(a.me.state.life.todo, ['rent@2027-01-01']);
  const b = await act(db, token, { how: 'sell', id: 'rent@2027-01-01', sym: 'AAPL' }, us); assert.ok(b.paid); assert.ok(b.me.state.cash < 250 * 1400);
});
test('경조사를 모른 척하면 평판 −20, 40 아래로 떨어지면 60으로 돌아오고 빨간딱지. 세 장이면 파산', () => {
  let s = { ...C.newGame(), life: { upto: '2027-01-10', todo: [], rep: 100, tag: 0, did: {} } }; const R = [];
  for (let i = 1; i <= 8; i++) { const id = `friend@2027-01-${10 + i}`; s = { ...s, life: { ...s.life, todo: [id] } }; const r = L.refuse(s, id); s = r.state; R.push([s.life.rep, s.life.tag]); }
  assert.deepEqual(R, [[80, 0], [60, 0], [40, 0], [60, 1], [40, 1], [60, 2], [40, 2], [60, 3]]); assert.equal(s.life.bust, true); assert.deepEqual(s.life.todo, []); assert.equal(C.restore(JSON.stringify(s)).life.bust, true);
});
test('석 달 만에 들어와도 날짜 순서대로 한 번만 정산하고, 현금이 없으면 빨간딱지가 붙는다', async () => {
  const { db, token } = await start(); const a = await see(db, token, T('2027-03-31T12:00:00')); const x = a.me.state; assert.equal(a.news.filter((v) => v.k === 'pay').length, 3); assert.equal(a.news.filter((v) => v.k === 'auto').length, 6); assert.equal(x.cash, 1e8 + 15e6 - 9e6 - 45e4); assert.ok(Math.abs(C.returnRate(x)) < 1e-7); assert.equal(x.life.tag, 0);
  assert.deepEqual((await see(db, token, T('2027-03-31T12:01:00'))).news, []);
  const b = await start(); await buy(b.db, b.token, '005930.KS', 1e8); const y = await see(b.db, b.token, T('2027-01-20T12:00:00')); assert.equal(y.me.state.life.tag, 1); assert.ok(y.news.some((v) => v.k === 'tag')); assert.equal(y.me.state.cash, 0);
  const z = await see(b.db, b.token, T('2027-02-05T12:00:00')); assert.equal(z.me.state.cash, 5e6 - 3e6); // 1월 월급으로 2월 월세가 저절로 나갔다
});
test('파산: 거래가 막히고 순위에서 빠지며, 같은 아이디로 재도전 리그에서 1억원부터', async () => {
  const { db, token, nick } = await start(); await buy(db, token, '005930.KS', 1e8); await see(db, token, T('2027-01-01T01:00:00')); poke(db, (s) => { s.life.tag = 2; }); const at = T('2027-01-04T11:00:00');
  assert.equal((await act(db, token, { how: 'again' }, at)).why, 'gone'); const r = await act(db, token, { how: 'no', id: 'rent@2027-01-01' }, at); assert.ok(r.ok && r.bust && r.tag); assert.deepEqual(r.n, [0, 0, 1]);
  assert.equal((await buy(db, token, '005930.KS', 1e6, at)).why, 'bust'); assert.equal((await order(db, { token, body: { oid: oid(), side: 'sell', sym: '005930.KS', ratio: 1 }, now: () => at, quotesFor: quotes(at), bulk })).why, 'bust');
  assert.equal((await act(db, token, { how: 'pay', id: 'rent@2027-01-01' }, at)).why, 'bust'); assert.deepEqual((await see(db, token, T('2027-02-25T12:00:00'))).news, []);
  assert.deepEqual((await rank(db, { nick: '', now: at + 40 * 60e3, bulk, later: () => {} })).n, [0, 0]);
  const g = await act(db, token, { how: 'again' }, at); assert.ok(g.ok); assert.equal(g.me.nick, nick); assert.equal(g.me.league, 1); assert.equal(g.me.tries, 2); assert.equal(g.me.base, 1000); assert.equal(g.me.state.cash, 1e8); assert.equal(g.me.state.life.tag, 0); assert.deepEqual(g.me.state.pos, {});
  assert.equal((await act(db, token, { how: 'again' }, at)).why, 'gone'); assert.ok((await buy(db, token, '005930.KS', 1e6, at)).ok);
  const R = await rank(db, { nick, now: at + 41 * 60e3, bulk, later: () => {} }); assert.deepEqual(R.n, [0, 1]); assert.equal(R.top[1][0][4], 2);
});
test('경조사는 한 달에 한 번 5~22일, 세 종류가 한 번씩. 오기 전에는 종류를 알려 주지 않고, 모두에게 같다', async () => {
  const seen = new Set(); for (let i = 0; i < 400; i++) { const D = draw('2027-2'); assert.deepEqual(D.map((x) => x.d.slice(0, 7)), ['2027-04', '2027-05', '2027-06']); assert.equal(new Set(D.map((x) => x.k)).size, 3); for (const x of D) assert.ok(+x.d.slice(8) >= 5 && +x.d.slice(8) <= 22); seen.add(D.map((x) => x.k).join()); } assert.equal(seen.size, 6);
  const { db } = await start(), a = await calendar(db, JOIN), b = await calendar(db, T('2027-03-31T12:00:00')); assert.equal(a.x.length, 3); assert.ok(a.x.every((x) => x.k === undefined)); assert.ok(!/friend|mom|boss/.test(JSON.stringify(a))); assert.ok(b.x.every((x) => L.SURPRISES.includes(x.k))); assert.deepEqual(a.x.map((x) => x.d), b.x.map((x) => x.d));
  const f = await specials(db, '2026-12-28', '2027-03-31'); for (const x of b.x) assert.equal(f(x.d), x.k); const g = await calendar(db, T(b.x[0].d + 'T00:00:00')); assert.equal(g.x[0].k, b.x[0].k); assert.equal(g.x[1].k, undefined);
});
test("'다음 일정으로'는 테스트 사이트에서만 되고, 차례로 월세 → 기한 → 경조사로 넘어간다", async () => {
  const { db, token } = await start(); assert.equal((await act(db, token, { how: 'next' }, JOIN)).ok, false); const D = [];
  for (let i = 0; i < 12; i++) { const r = await act(db, token, { how: 'next' }, JOIN + i * 1000, true); assert.ok(r.ok, r.why); D.push(L.kstDay(L.clockOf(r.me.state, JOIN + i * 1000))); }
  assert.equal(D[0], '2027-01-01'); assert.ok(D.every((d, i) => !i || d >= D[i - 1]) && D.at(-1) > '2027-03-01', D.join()); const c = await calendar(db, JOIN + 12e3, await labState(db, token)); assert.equal(c.today, D.at(-1));
});
test('이상한 요청은 거절하고 기록은 바뀌지 않는다. 할 일이 없으면 저장도 가격 요청도 없다', async () => {
  const { db, token } = await start(); await see(db, token, T('2027-01-01T01:00:00')); const at = T('2027-01-04T11:00:00'), s0 = db.db.prepare('SELECT state FROM players').get().state;
  for (const b of [{ how: 'pay', id: "rent@2027-01-01' OR 1" }, { how: 'pay', id: 'gift@2027-01-01' }, { how: 'steal', id: 'rent@2027-01-01' }, { how: 'pay' }, { how: 'pay', id: { a: 1 } }, { how: 'pay', id: 'rent@2027-01-01', a: 1, amount: 1, oid: 5 }.id ? { how: 'no', id: 'rent@2027-99-99' } : {}, { how: 'sell', id: 'rent@2027-01-01', sym: '__proto__' }]) assert.equal((await act(db, token, b, at)).ok, false, JSON.stringify(b));
  assert.equal((await act(db, 'A'.repeat(43), { how: 'pay', id: 'rent@2027-01-01' }, at)).why, 'auth'); assert.equal(db.db.prepare('SELECT state FROM players').get().state, s0);
  await see(db, token, at); const w = db.log.writes; calls.bulk = 0; for (let i = 0; i < 20; i++) await see(db, token, at + i * 1000); assert.equal(db.log.writes, w); assert.equal(calls.bulk, 0);
  const two = await Promise.all([act(db, token, { how: 'pay', id: 'rent@2027-01-01' }, at), act(db, token, { how: 'pay', id: 'rent@2027-01-01' }, at)]); assert.equal(two.filter((x) => x.ok).length, 1); assert.equal((await see(db, token, at)).me.state.cash, 97e6);
});
