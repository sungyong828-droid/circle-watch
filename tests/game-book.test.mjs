// 호가 계산 자동 테스트:  node --test tests/
import assert from 'node:assert/strict';
import test from 'node:test';
import { deal, ladder, okLimit, tick } from '../assets/game-book.js';

const q = { p: 80000, cur: 'KRW' };
test('살 때도 팔 때도 지금 가격으로 체결한다', () => {
  assert.deepEqual(deal('buy', q), { p: 80000 }); assert.deepEqual(deal('sell', q), { p: 80000 });
  assert.deepEqual(deal('buy', q, 80200), { p: 80000 }); assert.deepEqual(deal('sell', q, 79900), { p: 80000 }); // 더 불리한 가격을 골라도 지금 가격으로
  assert.deepEqual(deal('buy', q, 79900), { why: 'far', p: 80000 }); assert.deepEqual(deal('sell', q, 80100), { why: 'far', p: 80000 }); // 싸게 사거나 비싸게 팔 수는 없다
  assert.equal(deal('buy', { p: 345.67 }, 345.66).why, 'far'); for (const x of [null, {}, { p: 0 }]) assert.equal(deal('buy', x).why, 'empty');
});
test('호가가 섞여 와도 체결과 화면에 쓰지 않는다(늦은 호가로 이익을 보는 것을 막음)', () => {
  const x = { p: 100500, cur: 'KRW', book: { a: [[98200, 25]], b: [[98000, 37]] } };
  assert.deepEqual(deal('buy', x), { p: 100500 }); assert.deepEqual(deal('sell', x), { p: 100500 }); assert.equal(deal('buy', x, 98200).why, 'far');
  assert.deepEqual(ladder(x), ladder({ p: 100500, cur: 'KRW' }));
});
test('고른 가격의 형식', () => { for (const x of [null, undefined, 1, 0.0001, 345.67]) assert.ok(okLimit(x)); for (const x of [0, -1, NaN, Infinity, '80000', {}, [], true, 1e13]) assert.ok(!okLimit(x), String(x)); });
test('호가 한 칸의 크기', () => {
  const K = { cur: 'KRW' }; assert.deepEqual([1999, 2000, 4995, 5000, 19990, 20000, 49950, 50000, 199900, 200000, 499500, 500000].map((p) => tick(p, K)), [1, 5, 5, 10, 10, 50, 50, 100, 100, 500, 500, 1000]);
  assert.equal(tick(2000, K, false), 1); assert.equal(tick(200000, K, false), 100); assert.equal(tick(81495, { cur: 'KRW', fund: true }), 5); assert.equal(tick(345, { cur: 'USD' }), 0.01);
});
test('화면의 줄: 지금 가격과 한 칸씩 띄운 가격', () => {
  const L = ladder({ p: 200000, cur: 'KRW' }); assert.deepEqual(L.map((x) => x.p), [202000, 201500, 201000, 200500, 200000, 199900, 199800, 199700, 199600]); assert.equal(L[4].k, 'now');
  assert.deepEqual(ladder({ p: 345.67, cur: 'USD' }).map((x) => x.p), [345.71, 345.7, 345.69, 345.68, 345.67, 345.66, 345.65, 345.64, 345.63]);
  assert.deepEqual(ladder({ p: 2, cur: 'KRW' }).map((x) => x.p), [6, 5, 4, 3, 2, 1]); assert.deepEqual(ladder(null), []);
});
