// 공개 준비(아이디 거르기·삭제·가리기·하루 한도·오래된 기록 정리) 자동 테스트:  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import * as C from '../assets/game-core.js';
import { JOIN_PER_DAY, JOIN_PER_MIN, ORDERS_PER_DAY, join, login, me, nickProblem, order, remove, report } from '../worker/game-account.js';
import { netOf, weekOf } from '../worker/game-guard.js';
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
  db.db.prepare("INSERT OR REPLACE INTO joins VALUES ('2026-12-28', '*', ?)").run(JOIN_PER_DAY); assert.equal((await one(db, '늦은사람', 'z')).why, 'full'); assert.ok((await one(db, '다음날', 'z', NOW + 864e5)).ok);
});
test('1년 넘게 접속하지 않은 아이디는 시즌이 바뀔 때 지우고, 다른 사람은 그대로 둔다', async () => {
  const db = D1(), a = await one(db, '오래된사람'), b = await one(db, '최근사람', 'y'); db.db.prepare("UPDATE players SET seen = '2025-12-30' WHERE nick = '오래된사람'").run(); db.db.prepare("UPDATE players SET seen = '2026-01-05' WHERE nick = '최근사람'").run();
  assert.ok(await roll(db, Date.parse('2027-01-01T00:00:00Z'), bulk)); assert.deepEqual(db.db.prepare('SELECT nick FROM players').all().map((x) => x.nick), ['최근사람']); assert.equal(db.db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 1); assert.ok((await me(db, { token: b.token, now: Date.parse('2027-01-01T00:00:00Z'), bulk })).ok); assert.equal(a.ok, true);
});
test('돌려 쓴 욕설도 막고, 비슷하게 생긴 평범한 말은 통과한다', () => {
  for (const x of ['씨1발', '씨xx발', '시이발아'.replace('이', ''), '쉬발', '씌발롬', '븅신', '개1새끼', '좃까', '씹새', '느금마', '니애미', 'fuuuck', 'f1u2c3k', 'phuck', 'sh1t', 'B1tch', 'ssibal', 'shibal', 'a55hole', 'n1gger']) assert.equal(nickProblem(x), 'rude', x);
  for (const x of ['날씨벌써', '즉시발송', '일시발행', '동시발매', '시발역', '씨바스리갈', '투자살려줘', '꼭꼭씹어', '섹시한차트', '이십새내기', '아저씨', '십년존버', '2018년', '일본여행', '자존감', 'Essex', 'Fukuoka', 'Sussex', 'grape', 'Kshitij', 'buffet', 'bitcoin', 'class77', 'HoldToWin', '개새벽', '미친수익률']) assert.equal(nickProblem(x), null, x);
});
test('주소 묶기: IPv6는 앞 네 칸, 주의 월요일', () => {
  assert.equal(netOf('2001:db8:1:2:aaaa:bbbb:cccc:dddd'), netOf('2001:0db8:0001:0002::1')); assert.notEqual(netOf('2001:db8:1:3::1'), netOf('2001:db8:1:2::1')); assert.equal(netOf('::ffff:1.2.3.4'), '1.2.3.4'); assert.equal(netOf('1.2.3.4'), '1.2.3.4'); assert.equal(netOf(null), 'unknown');
  assert.equal(weekOf('2026-12-28'), '2026-12-28'); assert.equal(weekOf('2027-01-03'), '2026-12-28'); assert.equal(weekOf('2027-01-04'), '2027-01-04');
});
test('저장값을 지우고 다시 참가해도 한 주에 세 번까지만 정식 랭킹, 다른 브라우저·다른 인터넷은 그대로', async () => {
  const db = D1(), go = (nick, o = {}) => join(db, { nick, ip: '1.2.3.4', ua: 'phoneA', now: NOW, bulk, ...o });
  for (const x of ['하나', '둘둘', '셋셋']) assert.equal((await go(x)).me.league, 0, x);
  const r = await go('넷넷'); assert.equal(r.me.league, 1); assert.equal(r.many, true); assert.equal(r.had, 2);
  assert.equal((await go('가족', { ua: 'phoneB' })).me.league, 0); assert.equal((await go('이웃', { ip: '9.9.9.9' })).me.league, 0); assert.equal((await go('여섯', { ip: '2001:db8:1:2::1', ua: 'z' })).me.league, 0);
  assert.equal((await go('다음날도', { now: NOW + 864e5 })).me.league, 1); assert.equal((await go('다음주', { now: NOW + 7 * 864e5 })).me.league, 0);
  const left = db.db.prepare('SELECT day FROM salts').all().map((x) => x.day); assert.deepEqual(left.sort(), ['2027-01-04', 'w2027-01-04']); assert.ok(!db.db.prepare("SELECT 1 FROM joins WHERE day IN ('2026-12-28', 'w2026-12-28')").get());
});
test('여러 곳에서 한꺼번에 몰려오면 1분에 정한 수까지만, 다음 1분에는 다시 된다', async () => {
  const db = D1(); let ok = 0; for (let i = 0; i < JOIN_PER_MIN + 5; i++) ok += (await one(db, 'many' + i, 'ip' + i)).ok ? 1 : 0; assert.equal(ok, JOIN_PER_MIN);
  assert.equal((await one(db, 'late', 'q')).why, 'busy'); assert.ok((await one(db, 'late', 'q', NOW + 6e4)).ok);
});
test('신고: 하루 지난 아이디만, 한 번씩, 서로 다른 인터넷 셋이면 가려지고, 괜찮다고 확인하면 다시 가려지지 않는다', async () => {
  const db = D1(), T = NOW + 25 * 36e5, bad = await one(db, '불편한말', 'b'), P = []; for (let i = 0; i < 6; i++) P.push(await one(db, '신고자' + i, 'n' + i));
  const say = (i, o = {}) => report(db, { token: P[i].token, body: { nick: '불편한말' }, ip: 'n' + i, now: T, ...o }), hidden = async () => (await admin(db, {})).hidden.includes('불편한말');
  assert.equal((await say(0, { now: NOW + 1000 })).why, 'early'); assert.equal((await say(0, { token: 'A'.repeat(43) })).why, 'auth'); assert.equal((await report(db, { token: bad.token, body: { nick: '불편한말' }, ip: 'b', now: T })).why, 'gone');
  for (const nick of ['없는사람', null, {}, "x' OR 1=1", '<b>x</b>', '']) assert.equal((await say(0, { body: { nick } })).why, 'gone');
  assert.ok((await say(0)).ok); assert.equal((await say(0)).why, 'dup'); assert.ok((await say(1, { ip: 'n0' })).ok); assert.ok((await say(2, { ip: 'n0' })).ok); assert.equal(await hidden(), false); // 한 인터넷에서 여러 번은 한 번으로
  assert.ok((await say(3)).ok); assert.equal(await hidden(), false); assert.ok((await say(4)).ok); assert.equal(await hidden(), true); assert.equal((await admin(db, {})).list[0].reports, 5);
  await admin(db, { hide: '불편한말', on: false }); assert.equal(await hidden(), false); for (const i of [0, 3, 4]) assert.ok((await say(i)).ok); assert.equal(await hidden(), false);
  assert.ok((await remove(db, { token: bad.token, body: { nick: '불편한말' } })).ok); assert.equal(db.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, 0);
});
