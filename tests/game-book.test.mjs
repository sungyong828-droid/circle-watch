// 호가 계산 자동 테스트:  node --test tests/
import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanBook, deal, ladder, okLimit, tick } from '../assets/game-book.js';

const B = { a: [[80100, 10], [80200, 20]], b: [[80000, 30], [79900, 40]] }, q = { p: 80000, cur: 'KRW', book: B };
test('살 때는 가장 싼 팔려는 가격, 팔 때는 가장 비싼 사려는 가격', () => {
  assert.deepEqual(deal('buy', q), { p: 80100 }); assert.deepEqual(deal('sell', q), { p: 80000 });
  assert.deepEqual(deal('buy', q, 80200), { p: 80100 }); assert.deepEqual(deal('sell', q, 79900), { p: 80000 }); // 더 불리한 가격을 골라도 유리한 쪽으로
  assert.deepEqual(deal('buy', q, 80000), { why: 'far', p: 80100 }); assert.deepEqual(deal('sell', q, 80100), { why: 'far', p: 80000 }); // 싸게 사거나 비싸게 팔 수는 없다
});
test('호가가 없으면 지금 가격, 한쪽만 비면 그쪽은 체결되지 않는다', () => {
  assert.deepEqual(deal('buy', { p: 345.67, cur: 'USD' }), { p: 345.67 }); assert.equal(deal('buy', { p: 345.67 }, 345.66).why, 'far'); assert.equal(deal('buy', null).why, 'empty');
  assert.equal(deal('buy', { p: 100, book: { a: [], b: [[100, 1]] } }).why, 'empty'); assert.equal(deal('sell', { p: 100, book: { a: [], b: [[100, 1]] } }).p, 100);
});
test('이상한 호가는 쓰지 않는다', () => {
  assert.deepEqual(cleanBook(B, 80000), B); assert.ok(cleanBook({ a: [], b: B.b }, 80000));
  for (const x of [null, {}, { a: [], b: [] }, { a: 'x', b: [] }, { a: [[80100, 1], [80050, 1]], b: B.b }, { a: B.a, b: [[80100, 1]] }, { a: [[NaN, 1]], b: B.b }, { a: [[80100, -1]], b: B.b }, { a: [[-5, 1]], b: [] }]) assert.equal(cleanBook(x, 80000), null, JSON.stringify(x));
  assert.equal(cleanBook(B, 60000), null); assert.equal(cleanBook(B, 0), null);
});
test('고른 가격의 형식', () => { for (const x of [null, undefined, 1, 0.0001, 345.67]) assert.ok(okLimit(x)); for (const x of [0, -1, NaN, Infinity, '80000', {}, [], true, 1e13]) assert.ok(!okLimit(x), String(x)); });
test('호가 한 칸의 크기', () => {
  const K = { cur: 'KRW' }; assert.deepEqual([1999, 2000, 4995, 5000, 19990, 20000, 49950, 50000, 199900, 200000, 499500, 500000].map((p) => tick(p, K)), [1, 5, 5, 10, 10, 50, 50, 100, 100, 500, 500, 1000]);
  assert.equal(tick(2000, K, false), 1); assert.equal(tick(200000, K, false), 100); assert.equal(tick(81495, { cur: 'KRW', fund: true }), 5); assert.equal(tick(345, { cur: 'USD' }), 0.01);
});
test('화면의 줄: 받은 호가는 그대로, 없으면 잔량 없이 가격만', () => {
  assert.deepEqual(ladder(q).map((x) => x.p), [80200, 80100, 80000, 79900]);
  const L = ladder({ p: 200000, cur: 'KRW' }); assert.deepEqual(L.map((x) => x.p), [202000, 201500, 201000, 200500, 200000, 199900, 199800, 199700, 199600]); assert.ok(L.every((x) => x.n === null)); assert.equal(L[4].k, 'now');
  assert.deepEqual(ladder({ p: 345.67, cur: 'USD' }).map((x) => x.p), [345.71, 345.7, 345.69, 345.68, 345.67, 345.66, 345.65, 345.64, 345.63]);
  assert.deepEqual(ladder({ p: 2, cur: 'KRW' }).map((x) => x.p), [6, 5, 4, 3, 2, 1]); assert.deepEqual(ladder(null), []);
});
