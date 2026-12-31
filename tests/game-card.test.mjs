// 홈 게임 카드의 수익률 자동 테스트:  node --test tests/
import assert from 'node:assert/strict';
import test from 'node:test';
import { RANK, SOLO, keepPrices, mine, numbers } from '../assets/game-card.js';
import { newGame } from '../assets/game-core.js';

const M = new Map(); globalThis.localStorage = { getItem: (k) => M.get(k) ?? null, setItem: (k, v) => M.set(k, v), removeItem: (k) => M.delete(k) };
const S0 = Date.UTC(2026, 11, 30, 3), S1 = Date.UTC(2027, 0, 4, 3), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const held = () => ({ ...newGame(undefined, S0), cash: 0, pos: { '247540.KQ': { n: '에코프로비엠', q: 1000, cost: 100_000_000, last: 100_000 } } });
const Q = (p) => ({ '247540.KQ': { p, cur: 'KRW' } });
const rank = (o = {}) => M.set(RANK, JSON.stringify({ nick: '시험', league: 0, tries: 1, base: 1000, state: held(), at: S0, ...o }));

test('참가한 뒤에는 혼자 하던 기록(0%)이 아니라 참가한 기록으로 센다', () => {
  M.clear(); M.set(SOLO, JSON.stringify(newGame(undefined, S0)));
  near(numbers(mine(S0)).ret, 0); assert.equal(mine(S0).ranked, false);
  rank(); const m = mine(S0); assert.equal(m.ranked, true);
  near(numbers(m, Q(91_000)).ret, -0.09); assert.equal(numbers(m, Q(91_000)).total, 91_000_000);
});
test('시즌 수익률은 이번 시즌 기준가(base)로 센다', () => { M.clear(); rank({ base: 910, at: S1 }); near(numbers(mine(S1), Q(91_000)).ret, 0); });
test('시즌이 바뀐 뒤 아직 새 기준가를 못 받았으면 지난 시즌 수익률을 보이지 않는다', () => {
  M.clear(); rank(); assert.equal(numbers(mine(S1), Q(91_000)).ret, null); assert.equal(numbers(mine(S1), Q(91_000)).total, 91_000_000);
  rank({ at: undefined }); assert.ok(numbers(mine(S0)).ret != null); assert.equal(numbers(mine(S1)).ret, null);
});
test('본 가격만 적고 수량·현금은 그대로, 나간 기록은 되살리지 않는다', () => {
  M.clear(); rank(); const old = JSON.parse(M.get(RANK)); keepPrices(mine(S0).state, Q(91_000));
  const now = JSON.parse(M.get(RANK)); assert.equal(now.state.pos['247540.KQ'].last, 91_000); now.state.pos['247540.KQ'].last = 100_000; assert.deepEqual(now, old);
  const s = mine(S0).state; M.delete(RANK); keepPrices(s, Q(91_000)); assert.equal(M.has(RANK), false);
});
test('깨진 기록은 무시한다', () => { M.clear(); M.set(RANK, '{"state":{"v":1}}'); assert.equal(mine(S0), null); M.set(RANK, 'x'); assert.equal(mine(S0), null); M.set(SOLO, JSON.stringify(newGame())); assert.equal(mine().ranked, false); });
test('파산한 기록은 파산으로 알린다', () => { M.clear(); const s = held(); s.life = { upto: '2026-12-30', todo: [], rep: 0, tag: 3, did: {}, bust: true }; rank({ state: s }); assert.equal(numbers(mine(S0)).bust, true); });
