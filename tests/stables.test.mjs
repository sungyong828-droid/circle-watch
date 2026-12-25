import test from 'node:test';
import assert from 'node:assert/strict';
import { topStables, STABLE_TOP } from '../collector/stables.mjs';

const A = (id, symbol, usd, price = 1, pegType = 'peggedUSD') => ({ id, symbol, name: symbol, price, pegType, circulating: { [pegType]: usd } });
test('공급량이 많은 순으로 고르고, 가격이 없거나 1달러에서 벗어난 코인·비교 상품은 뺀다', () => {
  const r = topStables([A('2', 'USDC', 70), A('1', 'USDT', 170), A('214', 'USDX', 60, null), A('12', 'USDN', 50, 0.04), A('173', 'BUIDL', 40), A('50', 'EURC', 30, 1.17, 'peggedEUR'), A('146', 'USDe', 20, 0.9998), A('9', '0원', 0)]);
  assert.deepEqual(r.map((x) => x.symbol), ['USDT', 'USDC', 'USDe']);
});
test('15개까지만 고르고, USDC는 가격이 잠깐 비어도 빠지지 않는다', () => {
  const L = Array.from({ length: 30 }, (_, i) => A('x' + i, 'C' + i, 100 - i)); assert.equal(topStables(L).length, STABLE_TOP);
  const r = topStables([...L, A('2', 'USDC', 99.5, null)]); assert.equal(r[1].symbol, 'USDC'); assert.equal(r.length, STABLE_TOP + 1);
});
