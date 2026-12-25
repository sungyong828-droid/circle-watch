// 공개 준비(아이디 거르기·삭제·가리기·하루 한도·오래된 기록 정리) 자동 테스트:  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import * as C from '../assets/game-core.js';
import { JOIN_PER_DAY, ORDERS_PER_DAY, join, login, me, nickProblem, order, remove } from '../worker/game-account.js';
import { admin, rank, roll } from '../worker/game-rank.js';

function D1() {
  const db = new DatabaseSync(':memory:');
  const st = (sql, a = []) => { const go = (m) => db.prepare(sql)[m](...a); return { bind: (...x) => st(sql, x), first: async () => go('get') ?? null, all: async () => ({ results: go('all') }), run: async () => ({ meta: { changes: Number(go('run').changes) } }), _run: () => go('run') }; };
  return { db, prepare: (s) => st(s), batch: async (S) => { db.exec('BEGIN'); try { for (const s of S) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
const NOW = Date.parse('2026-12-28T02:00:00Z'), bulk = async (S) => ({ q: Object.fromEntries(S.map((s) => [s, 80000])), fx: 1400 }), later = () => {};
const quotes = (at) => async (S) => ({ q: Object.fromEntries(S.map((s) => [s, { p: 80000, cur: 'KRW', t: at - 1000, got: at, open: true, name: s }])), fx: { r: 1400, t: at } });
let n = 0; const buy = (db, token, at = NOW) => order(db, { token, body: { oid: 'o' + String(++n).padStart(20, '0'), side: 'buy', sym: '005930.KS', amount: 1000 }, now: () => at, quotesFor: quotes(at), bulk });
const one = (db, nick, ip = 'x', now = NOW) => join(db, { nick, ip, now, bulk });

test('욕설·전화번호 같은 아이디는 막고, 비슷하게 생긴 평범한 말은 막지 않는다', () => {
  for (const x of ['씨발아', '병신입니다', 'FuckYou', 'aBiTcH1']) assert.equal(nickProblem(x), 'rude', x);
  for (const x of ['0101234567', 'a1234567']) assert.equal(nickProblem(x), 'phone', x);
  for (const x of ['시발점', '출시발표', '차트보지마', '새끼고양이', '퇴사2027', '20270101a'.slice(0, 6), 'Essex', '주식초보123456'.slice(0, 10)]) assert.equal(nickProblem(x), null, x);
});
test('삭제: 아이디를 똑같이 적어야 하고, 모든 기기·되찾기 코드·순위표·지난 시즌에서 사라진다', async () => {
  const db = D1(), a = await one(db, '지울사람'), b = await one(db, '남을사람', 'y'), second = await login(db, { code: a.code, now: NOW }); await rank(db, { nick: '지울사람', now: NOW, bulk, later });
  db.db.exec("INSERT INTO boards (k, at, data) SELECT 's0', at, data FROM boards WHERE k = 'now'");
  for (const nick of ['', '남을사람', null, { a: 1 }, "지울사람' OR 1"]) assert.equal((await remove(db, { token: a.token, body: { nick } })).why, 'mismatch'); assert.equal((await remove(db, { token: 'A'.repeat(43), body: { nick: '지울사람' } })).why, 'auth');
  assert.ok((await remove(db, { token: second.token, body: { nick: '지울사람' } })).ok); assert.equal((await me(db, { token: a.token, now: NOW, bulk })).why, 'auth'); assert.equal((await login(db, { code: a.code, now: NOW })).why, 'nocode');
  for (const t of ['players', 'sessions', 'boards']) assert.ok(!JSON.stringify(db.db.prepare('SELECT * FROM ' + t).all()).includes('지울사람'), t); const R = await rank(db, { nick: '', now: NOW + 61e3, bulk, later }); assert.deepEqual(R.top[0].map((x) => x[1]).sort(), ['', '남을사람']); assert.ok((await me(db, { token: b.token, now: NOW, bulk })).ok);
});
test('관리자가 가린 아이디는 남에게 이름이 보이지 않고, 본인 순위는 그대로 보인다', async () => {
  const db = D1(); await one(db, '가릴사람'); await one(db, '다른사람', 'y'); await rank(db, { nick: '', now: NOW, bulk, later });
  const A = await admin(db, { hide: '가릴사람', on: true }); assert.deepEqual(A.hidden, ['가릴사람']); assert.equal(A.n, 2); assert.equal(A.list.find((x) => x.nick === '가릴사람').hidden, true); assert.equal(JSON.stringify(A).includes('state'), false);
  const R = await rank(db, { nick: '다른사람', now: NOW + 1000, bulk, later }); assert.ok(!JSON.stringify(R).includes('가릴사람')); assert.equal(R.top[0].length, 2); assert.ok((await rank(db, { nick: '가릴사람', now: NOW + 1000, bulk, later })).me);
  await admin(db, { hide: '가릴사람', on: false }); assert.ok(JSON.stringify(await rank(db, { nick: '', now: NOW + 2000, bulk, later })).includes('가릴사람')); assert.deepEqual((await admin(db, { find: "%' OR 1=1" })).list, []);
});
test('하루 한도: 한 사람 체결 횟수, 사이트 전체 새 아이디 수. 날이 바뀌면 다시 된다', async () => {
  const db = D1(), a = await one(db, '자동매매'); assert.ok((await buy(db, a.token)).ok); assert.equal(C.restore(db.db.prepare('SELECT state FROM players').get().state).od.n, 1);
  const s = JSON.parse(db.db.prepare('SELECT state FROM players').get().state); s.od.n = ORDERS_PER_DAY; db.db.prepare('UPDATE players SET state = ?').run(JSON.stringify(s)); assert.equal((await buy(db, a.token)).why, 'daily'); assert.ok((await buy(db, a.token, NOW + 864e5)).ok);
  db.db.prepare("INSERT INTO joins VALUES ('2026-12-28', 'many', ?)").run(JOIN_PER_DAY); assert.equal((await one(db, '늦은사람', 'z')).why, 'full'); assert.ok((await one(db, '다음날', 'z', NOW + 864e5)).ok);
});
test('1년 넘게 접속하지 않은 아이디는 시즌이 바뀔 때 지우고, 다른 사람은 그대로 둔다', async () => {
  const db = D1(), a = await one(db, '오래된사람'), b = await one(db, '최근사람', 'y'); db.db.prepare("UPDATE players SET seen = '2025-12-30' WHERE nick = '오래된사람'").run(); db.db.prepare("UPDATE players SET seen = '2026-01-05' WHERE nick = '최근사람'").run();
  assert.ok(await roll(db, Date.parse('2027-01-01T00:00:00Z'), bulk)); assert.deepEqual(db.db.prepare('SELECT nick FROM players').all().map((x) => x.nick), ['최근사람']); assert.equal(db.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 1); assert.ok((await me(db, { token: b.token, now: Date.parse('2027-01-01T00:00:00Z'), bulk })).ok); assert.equal(a.ok, true);
});
