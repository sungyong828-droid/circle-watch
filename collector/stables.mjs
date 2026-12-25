// 달러 스테이블코인 목록: DefiLlama에서 공급량 상위 코인을 자동으로 고른다(화면 쪽 같은 규칙: assets/app.js의 topStables)
export const STABLE_TOP = 15;
export const PRODUCT_IDS = ['237', '50', '173']; // USYC·EURC·BUIDL은 아래 '서클 자체 상품 · 비교'에 따로 나온다
// 발행사 이름(DefiLlama 설명·공식 사이트로 확인한 것만). 없는 코인은 DefiLlama에 적힌 이름을 그대로 쓴다
export const ISSUERS = {
  1: 'Tether', 2: 'Circle', 209: 'Sky(구 Maker)', 146: 'Ethena · 합성 달러', 5: 'Sky(구 Maker)', 262: 'World Liberty Financial',
  286: 'Paxos · Global Dollar Network', 120: 'PayPal', 250: 'Ripple', 119: 'First Digital', 343: 'Tether 미국용',
  336: 'United Stables', 443: 'Open Standard', 14: 'USDD · 코인 담보', 246: 'Falcon Finance · 합성 달러', 347: 'Anchorage Digital Bank', 430: 'SoFi Bank',
  195: 'Usual', 221: 'Ethena', 406: 'Polymarket',
};
// 가격이 확인되고 1달러에서 3% 안쪽인 코인만 — 가격 없는 코인·무너진 코인의 부풀려진 공급량이 순위에 끼지 않게
export function topStables(assets, n = STABLE_TOP) {
  const v = (a) => a.circulating?.peggedUSD || 0;
  const L = assets.filter((a) => a.pegType === 'peggedUSD' && !PRODUCT_IDS.includes(a.id) && v(a) > 0 && Math.abs(a.price - 1) <= 0.03 && a.price != null).sort((a, b) => v(b) - v(a));
  const top = L.slice(0, n);
  for (const id of ['1', '2']) if (!top.some((a) => a.id === id)) { const a = assets.find((x) => x.id === id); if (a) top.push(a); } // 가격이 잠깐 비어도 USDT·USDC는 빠지지 않게
  return top.sort((a, b) => v(b) - v(a));
}
