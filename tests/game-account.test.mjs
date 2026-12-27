// 아이디·되찾기 코드·서버 체결 자동 테스트(메모리 저장소):  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import * as C from '../assets/game-core.js';
import { JOIN_PER_IP, MAX_POS, join, login, logout, me, newCode, nickProblem, order, readCode, recode } from '../worker/game-account.js';

/** D1 흉내: 진짜 SQL을 메모리에서 돌린다. batch는 하나라도 실패하면 모두 되돌린다 */
function D1() {
  const db = new DatabaseSync(':memory:'), log = { writes: 0 };
  const st = (sql, a = []) => { const go = (m) => db.prepare(sql)[m](...a); return { sql, bind: (...x) => st(sql, x), first: async () => go('get') ?? null, run: async () => { log.writes++; const r = go('run'); return { meta: { changes: Number(r.changes) } }; }, all: async () => ({ results: go('all') }), _run: () => { log.writes++; go('run'); } }; };
  return { db, log, prepare: (sql) => st(sql), batch: async (L) => { db.exec('BEGIN'); try { for (const s of L) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
const OPEN = Date.parse('2026-12-28T02:00:00Z'), US = Date.parse('2026-12-28T15:00:00Z'), SHUT = Date.parse('2026-12-25T03:00:00Z');
let px = { '005930.KS': 80000, AAPL: 250 };
const feed = (at) => async (S) => ({ q: Object.fromEntries(S.map((s) => [s, px[s] ? { p: px[s], cur: C.isKr(s) ? 'KRW' : 'USD', t: at - 1000, got: at, open: true, name: s === 'AAPL' ? 'Apple Inc.' : s } : { err: 'unknown' }])), fx: { r: 1400, t: at - 1000 } });
let n = 0; const oid = () => 'order' + String(++n).padStart(20, '0');
const go = (db, token, b, at = OPEN, q = feed(at)) => order(db, { token, body: { oid: oid(), ...b }, now: () => at, quotesFor: q });
const start = async (nick = '퇴사꿈나무', o = {}) => { const db = o.db || D1(); return { db, ...(await join(db, { nick, ip: '1.2.3.4', now: OPEN, ...o })) }; };

test('아이디 규칙', () => {
  assert.deepEqual(['a', '퇴사 꿈', '<b>x', '열한글자가넘는아이디임', 'Admin', '운영자1', null, {}, 'ㅋㅋ'].map(nickProblem), ['short', 'chars', 'chars', 'short', 'staff', 'staff', 'chars', 'chars', 'chars']);
  assert.equal(nickProblem('퇴사꿈나무'), null);
});
test('되찾기 코드: 12글자, 겹치지 않고, 소문자·띄어쓰기로 넣어도 읽는다', () => {
  const S = new Set(Array.from({ length: 3000 }, newCode)); assert.equal(S.size, 3000);
  for (const c of S) assert.match(c, /^FIRE(-[2-9A-HJKMNP-Z]{4}){3}$/);
  const c = [...S][0]; assert.equal(readCode(c.toLowerCase().replaceAll('-', ' ')), readCode(c)); assert.equal(readCode(c.slice(5)), readCode(c));
  for (const x of ['', 'FIRE-7K2M-91QX', c + 'A', "' OR 1=1 --", null, 5]) assert.equal(readCode(x), null);
});
test('가입: 1억원에서 시작, 대소문자만 다른 아이디는 안 됨, 저장소에 코드·표·IP 원문이 없다', async () => {
  const { db, ok, code, token, me: M } = await start('FireAnt');
  assert.ok(ok); assert.equal(M.state.cash, 1e8); assert.equal(M.league, 0);
  assert.deepEqual(await join(db, { nick: 'fireant', ip: '9.9.9.9', now: OPEN }), { ok: false, why: 'taken' });
  const all = JSON.stringify(['players', 'sessions', 'joins', 'salts'].map((t) => db.db.prepare('SELECT * FROM ' + t).all()));
  for (const x of [code, readCode(code), token, '1.2.3.4']) assert.ok(!all.includes(x), x);
  assert.equal(db.db.prepare('SELECT COUNT(*) c FROM sessions').get().c, 1); // 실패한 가입은 아무것도 남기지 않는다
});
test('다시 만든 아이디는 재도전 리그, 같은 인터넷에서 하루 상한', async () => {
  const { db } = await start('첫아이디'); assert.equal((await join(db, { nick: '둘째', ip: '1.2.3.4', had: 1, now: OPEN })).me.league, 1);
  for (let i = 2; i < JOIN_PER_IP; i++) assert.ok((await join(db, { nick: 'user' + i, ip: '1.2.3.4', now: OPEN })).ok);
  assert.equal((await join(db, { nick: 'over', ip: '1.2.3.4', now: OPEN })).why, 'joins');
  assert.ok((await join(db, { nick: 'other', ip: '5.6.7.8', now: OPEN })).ok);
  assert.ok((await join(db, { nick: 'nextday', ip: '1.2.3.4', now: OPEN + 864e5 })).ok); assert.equal(db.db.prepare("SELECT COUNT(*) c FROM salts WHERE day < 'w'").get().c, 1);
});
test('되찾기: 다른 기기에서 같은 기록, 틀린 코드는 거절, 나가면 그 기기만, 새 코드를 받으면 옛 코드와 다른 기기는 끝', async () => {
  const { db, code, token } = await start(); await go(db, token, { side: 'buy', sym: '005930.KS', amount: 3e7 });
  const b = await login(db, { code, now: OPEN }); assert.ok(b.ok); assert.equal(b.me.state.cash, 7e7);
  assert.equal((await login(db, { code: newCode(), now: OPEN })).why, 'nocode'); assert.equal((await login(db, { code: 'x', now: OPEN })).why, 'code');
  const r = await recode(db, { token }); assert.ok(r.ok);
  assert.equal((await me(db, { token: b.token, now: OPEN })).why, 'auth'); assert.equal((await login(db, { code, now: OPEN })).why, 'nocode'); assert.ok((await login(db, { code: r.code, now: OPEN })).ok);
  await logout(db, { token }); assert.equal((await me(db, { token, now: OPEN })).why, 'auth');
  for (let i = 0; i < 8; i++) await login(db, { code: r.code, now: OPEN + i }); assert.equal(db.db.prepare('SELECT COUNT(*) c FROM sessions').get().c, 5);
});
test('체결: 서버 가격으로 계산하고 화면 계산과 같다', async () => {
  const { db, token } = await start(), b = await go(db, token, { side: 'buy', sym: 'AAPL', amount: 5e7, price: 1, cash: 9e15, state: { cash: 9e15 } }, US);
  assert.ok(b.ok); assert.equal(b.me.state.cash, 5e7); assert.equal(b.r.price, 250); assert.equal(b.me.state.pos.AAPL.n, 'Apple Inc.');
  const solo = C.buy(C.newGame(), { sym: 'AAPL', amount: 5e7, quote: (await feed(US)(['AAPL'])).q.AAPL, fx: { r: 1400, t: US - 1000 }, clock: { now: US, open: true } }); assert.equal(b.r.qty, solo.qty);
  const s = await go(db, token, { side: 'sell', sym: 'AAPL', ratio: 1 }, US); assert.ok(s.ok); assert.deepEqual(s.me.state.pos, {}); assert.ok(s.me.state.cash < 1e8 && s.me.state.cash > 9.98e7);
});
test('같은 주문이 두 번 오면 한 번만, 동시에 다섯 번 와도 돈이 맞는다', async () => {
  const { db, token } = await start(), b = { oid: oid(), side: 'buy', sym: '005930.KS', amount: 3e7 };
  await go(db, token, b); const again = await go(db, token, b); assert.ok(again.again); assert.equal(again.me.state.cash, 7e7);
  const same = { oid: oid(), side: 'buy', sym: '005930.KS', amount: 1e7 }; await Promise.all([1, 2, 3].map(() => go(db, token, same))); assert.equal((await me(db, { token, now: OPEN })).me.state.cash, 6e7);
  const R = await Promise.all([1, 2, 3, 4, 5].map(() => go(db, token, { side: 'buy', sym: '005930.KS', amount: 2e7 }))); const okN = R.filter((x) => x.ok).length;
  const st = (await me(db, { token, now: OPEN })).me.state; assert.equal(st.cash, 6e7 - okN * 2e7); assert.ok(okN >= 1 && okN <= 3); assert.equal(st.log.length, 2 + okN);
});
test('속임수·이상한 주문은 모두 거절하고 기록이 그대로다', async () => {
  const { db, token } = await start(), bad = [
    [{ side: 'buy', sym: '005930.KS', amount: 1e8 + 1 }, 'cash'], [{ side: 'buy', sym: '005930.KS', amount: -5 }, 'min'], [{ side: 'buy', sym: '005930.KS', amount: 1.5e6 + 0.5 }, 'min'], [{ side: 'buy', sym: '005930.KS', amount: '50000000' }, 'min'], [{ side: 'buy', sym: '005930.KS', amount: 1e999 }, 'min'],
    [{ side: 'sell', sym: '005930.KS', ratio: 1 }, 'none'], [{ side: 'gift', sym: '005930.KS', amount: 1e6 }, 'amount'], [{ side: 'buy', sym: "A';DROP TABLE players", amount: 1e6 }, 'symbol'], [{ side: 'buy', sym: '__proto__', amount: 1e6 }, 'symbol'], [{ side: 'buy', sym: 'ZZZZ', amount: 1e6 }, 'unknown', US], [{ side: 'buy', sym: 'AAPL', amount: 1e6 }, 'closed'], [{ side: 'buy', sym: '005930.KS', amount: 1e6 }, 'closed', SHUT], [{ oid: 'x', side: 'buy', sym: '005930.KS', amount: 1e6 }, 'amount']];
  for (const [b, why, at] of bad) assert.equal((await go(db, token, b, at || OPEN)).why, why, JSON.stringify(b));
  await go(db, token, { side: 'buy', sym: '005930.KS', amount: 1e6 }); for (const ratio of [2, 0, -1, NaN, '1', null]) assert.equal((await go(db, token, { side: 'sell', sym: '005930.KS', ratio })).ok, false);
  assert.equal((await go(db, 'A'.repeat(43), { side: 'buy', sym: '005930.KS', amount: 1e6 })).why, 'auth'); assert.equal((await go(db, "' OR 1=1", { side: 'buy', sym: '005930.KS', amount: 1e6 })).why, 'auth');
  assert.equal((await go(db, token, { side: 'buy', sym: '005930.KS', amount: 1e6 }, OPEN, async () => { throw new Error('x'); })).why, 'fail'); assert.equal((await go(db, token, { side: 'buy', sym: '005930.KS', amount: 1e6 }, OPEN, feed(OPEN - 60e3))).why, 'old');
  const st = (await me(db, { token, now: OPEN })).me.state; assert.equal(st.cash, 99e6); assert.equal(st.log.length, 1);
});
test('종목은 30개까지, 이미 가진 종목은 더 살 수 있다', async () => {
  const { db, token } = await start(); for (let i = 0; i < MAX_POS; i++) { const s = String(100000 + i) + '.KS'; px[s] = 1000; assert.ok((await go(db, token, { side: 'buy', sym: s, amount: 1e5 })).ok); }
  assert.equal((await go(db, token, { side: 'buy', sym: '005930.KS', amount: 1e5 })).why, 'many'); assert.ok((await go(db, token, { side: 'buy', sym: '100000.KS', amount: 1e5 })).ok);
});
test('부하: 주문 한 번에 저장 한 줄, 접속 기록은 하루 한 번', async () => {
  const { db, token } = await start(); await go(db, token, { side: 'buy', sym: '005930.KS', amount: 1e6 }); let w = db.log.writes; await go(db, token, { side: 'buy', sym: '005930.KS', amount: 1e6 }); assert.equal(db.log.writes - w, 1);
  w = db.log.writes; for (let i = 0; i < 5; i++) await me(db, { token, now: OPEN }); assert.equal(db.log.writes - w, 0); await me(db, { token, now: OPEN + 864e5 }); await me(db, { token, now: OPEN + 864e5 }); assert.equal(db.log.writes - w, 1);
});
test('호가로 체결: 서버가 받은 호가만 쓰고, 고른 가격보다 불리하면 체결하지 않고, 조작한 호가·가격은 무시한다', async () => {
  const S = '005930.KS', book = { a: [[80100, 5], [80200, 9]], b: [[80000, 7], [79900, 3]] }, fake = { a: [[1, 9]], b: [[9e9, 9]] };
  const Q = (b) => async () => ({ q: { [S]: { p: 80000, cur: 'KRW', t: OPEN - 1000, got: OPEN, open: true, name: '삼성전자', book: b } }, fx: null }), T = (db, token, o, b = book) => go(db, token, { sym: S, ...o }, OPEN, Q(b));
  const { db, token } = await start();
  const far = await T(db, token, { side: 'buy', amount: 1e7, limit: 80000 }); assert.equal(far.why, 'moved'); assert.equal(far.me.state.cash, 1e8);
  const b = await T(db, token, { side: 'buy', amount: 1e7, limit: 80200, price: 1, book: fake, quote: { p: 1, book: fake } }); assert.ok(b.ok); assert.equal(b.r.price, 80100); assert.equal(b.q.p, 80000);
  assert.equal((await T(db, token, { side: 'sell', ratio: 0.5, limit: 80100 })).why, 'moved'); assert.equal((await T(db, token, { side: 'sell', ratio: 0.5 })).r.price, 80000);
  for (const limit of ['80200', -1, 0, {}, [], true, 1e15]) assert.equal((await T(db, token, { side: 'buy', amount: 1e6, limit })).why, 'amount', JSON.stringify(limit));
  assert.equal((await T(db, token, { side: 'buy', amount: 1e6 }, { a: [], b: book.b })).why, 'noask'); assert.equal((await T(db, token, { side: 'sell', ratio: 1 }, { a: book.a, b: [] })).why, 'nobid');
});
