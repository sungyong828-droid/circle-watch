// 순위·시즌 자동 테스트(메모리 저장소):  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import * as C from '../assets/game-core.js';
import { daysLeft, seasonOf, startOf } from '../assets/game-season.js';
import { SCHEMA, join, me, order } from '../worker/game-account.js';
import { everyMs, rank } from '../worker/game-rank.js';

function D1() {
  const db = new DatabaseSync(':memory:'), log = { writes: 0, reads: 0 };
  const st = (sql, a = []) => { const go = (m) => db.prepare(sql)[m](...a); return { bind: (...x) => st(sql, x), first: async () => { log.reads++; return go('get') ?? null; }, all: async () => { log.reads++; return { results: go('all') }; }, run: async () => { log.writes++; return { meta: { changes: Number(go('run').changes) } }; }, _run: () => { log.writes++; go('run'); } }; };
  return { db, log, prepare: (s) => st(s), batch: async (L) => { db.exec('BEGIN'); try { for (const s of L) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
const T = (s) => Date.parse(s), KR = T('2026-12-28T02:00:00Z'), MIN = 60e3;
const px = { '005930.KS': 80000, AAPL: 250 }, calls = { bulk: 0 };
const bulk = async (S) => { calls.bulk++; return { q: Object.fromEntries(S.filter((s) => px[s]).map((s) => [s, px[s]])), fx: 1400 }; };
const quotes = (at) => async (S) => ({ q: Object.fromEntries(S.map((s) => [s, { p: px[s], cur: C.isKr(s) ? 'KRW' : 'USD', t: at - 1000, got: at, open: true, name: s }])), fx: { r: 1400, t: at - 1000 } });
let n = 0; const add = (db, nick, now = KR, had = 0) => join(db, { nick, ip: 'ip' + ++n, had, now, bulk });
const buy = (db, token, sym, amount, at = KR) => order(db, { token, body: { oid: 'o' + String(++n).padStart(20, '0'), side: 'buy', sym, amount }, now: () => at, quotesFor: quotes(at), bulk });
const see = async (db, nick, now) => { const L = []; const r = await rank(db, { nick, now, bulk, later: (p) => L.push(p) }); await Promise.all(L); return r; };

test('시즌 날짜: 2027년 1월 1일 오전 7시에 시즌 1, 석 달마다, 거래 시간과 겹치지 않는다', () => {
  assert.equal(new Date(startOf(1)).toISOString(), '2026-12-31T22:00:00.000Z'); assert.equal(new Date(startOf(2)).toISOString(), '2027-03-31T22:00:00.000Z');
  assert.deepEqual([startOf(1) - 1, startOf(1), startOf(2) - 1, startOf(2), startOf(5)].map(seasonOf), [0, 1, 1, 2, 5]); assert.equal(daysLeft(startOf(1)), 90); assert.equal(daysLeft(startOf(2) - 1), 1);
});
test('순위는 수익률 순, 같은 수익률은 같은 순위, 리그는 따로, 숫자는 화면 계산과 같다', async () => {
  px['005930.KS'] = 80000; const db = D1(), A = await add(db, 'aaa'), B = await add(db, 'bbb'), D = await add(db, 'ccc'); await add(db, 'ddd'); await add(db, '재도전', KR, 1); await add(db, '세번째', KR, 2);
  await buy(db, A.token, '005930.KS', 1e8); await buy(db, B.token, '005930.KS', 5e7); await buy(db, D.token, 'AAPL', 1e7, T('2026-12-28T15:00:00Z'));
  px['005930.KS'] = 96000; const r = await see(db, 'bbb', KR + 20 * MIN);
  assert.deepEqual(r.n, [4, 2]); assert.deepEqual(r.top[0].map((x) => x[1]), ['aaa', 'bbb', 'ddd', 'ccc']); assert.deepEqual(r.top[1].map((x) => [x[0], x[1], x[4]]), [[1, '재도전', 2], [1, '세번째', 3]]);
  const st = (await me(db, { token: B.token, now: KR, bulk })).me.state, q = { '005930.KS': { p: 96000, cur: 'KRW' } };
  assert.equal(r.me.n, 2); assert.equal(r.top[0][1][2], Math.round(C.returnRate(st, q) * 1e4) / 1e4); assert.equal(r.top[0][1][3], C.total(st, q));
  assert.deepEqual(r.me.near.map((x) => x[1]), ['aaa', 'bbb', 'ddd', 'ccc']); assert.ok(!/state|cash|code|"id"/.test(JSON.stringify(r)));
  px['005930.KS'] = 80000;
});
test('시즌이 바뀌면: 자산은 그대로, 수익률은 0%부터, 지난 순위는 남고, 새 시즌 수익률로 겨룬다', async () => {
  const db = D1(), A = await add(db, '부자'), B = await add(db, '늦게온'); await buy(db, A.token, '005930.KS', 1e8); await see(db, '', KR + 20 * MIN);
  px['005930.KS'] = 160000; const S1 = startOf(1) + 5 * MIN, a = await me(db, { token: A.token, now: S1, bulk });
  assert.ok(a.me.base > 1990 && a.me.base < 2000, String(a.me.base)); const q = { '005930.KS': { p: 160000, cur: 'KRW' } }; assert.ok(Math.abs(C.nav(a.me.state, q) / a.me.base - 1) < 1e-9); assert.ok(C.total(a.me.state, q) > 1.99e8);
  assert.equal((await me(db, { token: B.token, now: S1, bulk })).me.base, 1000);
  const old = JSON.parse(db.db.prepare("SELECT data FROM boards WHERE k = 's0'").get().data); assert.equal(old.l[0][0][0], '부자'); assert.ok(old.l[0][0][1] > 0.99);
  const now1 = await see(db, '늦게온', S1 + MIN); assert.equal(now1.season, 1); assert.deepEqual(now1.top[0].map((x) => [x[0], x[2]]), [[1, 0], [1, 0]]);
  px['005930.KS'] = 176000; const D = T('2027-01-04T02:00:00Z'); await buy(db, B.token, '005930.KS', 1e8, D); px['005930.KS'] = 211200; const r = await see(db, '', D + 30 * MIN); assert.equal(r.top[0][0][1], '부자'); assert.ok(Math.abs(r.top[0][0][2] - 0.32) < 1e-3 && Math.abs(r.top[0][1][2] - 0.1988) < 1e-3, JSON.stringify(r.top[0]));
  assert.equal((await me(db, { token: A.token, now: D, bulk })).me.base, a.me.base); // 기준가는 시즌에 한 번만
  px['005930.KS'] = 80000;
});
test('동시에 여럿이 봐도 계산은 한 번, 간격 안에서는 저장소도 거의 읽지 않는다', async () => {
  const db = D1(), A = await add(db, 'aaa'); await buy(db, A.token, '005930.KS', 1e7); await see(db, '', KR); calls.bulk = 0;
  await Promise.all(Array.from({ length: 20 }, () => see(db, 'aaa', KR + 11 * MIN))); assert.ok(calls.bulk <= 1, String(calls.bulk));
  await see(db, '', KR + 12 * MIN); const r0 = db.log.reads; for (let i = 0; i < 100; i++) await see(db, 'aaa', KR + 12 * MIN + i); assert.ok(db.log.reads - r0 <= 1, String(db.log.reads - r0));
});
test('방금 참가한 사람은 곧 순위에 나오고, 없는 아이디로 불러도 계산을 재촉하지 못한다', async () => {
  const db = D1(); await add(db, 'aaa'); await see(db, '', KR); await add(db, '새사람', KR + 2 * MIN); assert.equal((await see(db, '새사람', KR + 3 * MIN)).me?.n, 1);
  const w = db.log.writes; for (let i = 0; i < 50; i++) await see(db, 'x' + i, KR + 3 * MIN + i * 100); assert.equal(db.log.writes, w);
});
test('장이 닫혀 종가가 확정되면 가격을 다시 받지 않는다. 가격을 못 받아도 마지막 가격으로 순위가 나온다', async () => {
  const db = D1(), A = await add(db, 'aaa'); await buy(db, A.token, '005930.KS', 5e7); const S = T('2026-12-28T08:00:00Z'); await see(db, '', S); calls.bulk = 0; await see(db, '', S + 60 * MIN); await see(db, '', S + 120 * MIN); assert.equal(calls.bulk, 0);
  const d2 = D1(), X = await add(d2, 'bbb'); await buy(d2, X.token, '005930.KS', 5e7); const r = await rank(d2, { nick: 'bbb', now: KR, bulk: async () => { throw new Error('x'); }, later: () => {} }); assert.equal(r.me.n, 1); assert.ok(Math.abs(r.top[0][0][2] + 0.0005) < 1e-4);
});
test('1,284명이 5종목씩 가져도 한 번 계산이 가볍다', async () => {
  const db = D1(); for (const s of SCHEMA) db.db.exec(s); const ins = db.db.prepare('INSERT INTO players (id, nick, nkey, code, league, state, born, seen) VALUES (?,?,?,?,?,?,?,?)');
  for (let i = 0; i < 1284; i++) { const pos = {}; for (let k = 0; k < 5; k++) pos[String(100000 + ((i * 7 + k * 31) % 300)) + '.KS'] = { n: '종목', q: 100 + k, cost: 1e7, last: 1e5 + (i % 50) * 100 }; ins.run('p' + i, 'u' + i, 'u' + i, 'c' + i, i % 10 ? 0 : 1, JSON.stringify({ v: 1, cash: 5e7, units: 1e5, pos, log: [], paidIn: 1e8, born: i }), i, 'd'); }
  const t = performance.now(), r = await see(db, 'u777', KR), ms = performance.now() - t; assert.equal(r.n[0] + r.n[1], 1284); assert.ok(r.me.near.length === 5 && r.me.near.some((x) => x[1] === 'u777')); assert.ok(ms < 1500, ms + 'ms');
  const size = db.db.prepare("SELECT length(data) n FROM boards WHERE k = 'now'").get().n; assert.ok(size < 80000, String(size)); assert.ok(JSON.stringify(r).length < 3000); assert.equal(everyMs(1284, true), 10 * MIN); assert.equal(everyMs(10000, true), 50 * MIN);
});
