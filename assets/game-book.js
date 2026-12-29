// 파이어 생존기 — 주문 가격(화면도 서버도 쓰는 순수 계산). 체결은 늘 '지금 가격' 하나로만 한다.
// 네이버 증권의 공개 호가(askingPrice)는 실제 거래 가격보다 늦어서(2026-12-29 장중 확인: 현재가 100,500원에 호가 98,200원) 쓰지 않는다.
// 늦은 호가로 체결하면 싸게 사서 바로 이익을 볼 수 있어 순위가 불공정해진다.
const DEPTH = 5;
/** 고른 가격(limit, 없으면 지금 가격)으로 바로 체결되는지. { p } 또는 { why: 'empty' 가격을 모름 · 'far' 지금 가격이 고른 가격보다 불리함, p } */
export function deal(kind, q, limit = null) {
  if (!q || !(q.p > 0)) return { why: 'empty', p: null };
  if (limit != null && (kind === 'buy' ? q.p > limit : q.p < limit)) return { why: 'far', p: q.p };
  return { p: q.p };
}
export const okLimit = (x) => x == null || (typeof x === 'number' && Number.isFinite(x) && x > 0 && x < 1e12);

/** 호가 한 칸의 크기(한국거래소 주식 기준, ETF·ETN은 5원). up: 위 칸으로 갈 때 */
export function tick(p, { cur, fund = false } = {}, up = true) {
  if (cur !== 'KRW') return p < 1 || (!up && p <= 1) ? 0.0001 : 0.01;
  const over = (x) => (up ? p >= x : p > x);
  if (fund) return over(2000) ? 5 : 1;
  return !over(2000) ? 1 : !over(5000) ? 5 : !over(20000) ? 10 : !over(50000) ? 50 : !over(200000) ? 100 : !over(500000) ? 500 : 1000;
}
const step = (p, o, up) => { const t = tick(p, o, up), k = Math.round(1 / Math.min(1, t)), n = up ? Math.floor(p / t + 1e-7) + 1 : Math.ceil(p / t - 1e-7) - 1; return Math.round(n * t * k) / k; };
/** 화면에 그릴 줄(위 = 비싼 가격). 지금 가격에서 한 칸씩 띄운 가격 [{ p, k: 'ask' 비싼 쪽 | 'now' | 'bid' 싼 쪽 }] */
export function ladder(q, o = {}) {
  if (!q || !(q.p > 0)) return [];
  const opt = { cur: q.cur, ...o }, up = [], down = [];
  for (let i = 0, p = q.p; i < DEPTH - 1; i++) up.push((p = step(p, opt, true)));
  for (let i = 0, p = q.p; i < DEPTH - 1; i++) { p = step(p, opt, false); if (!(p > 0)) break; down.push(p); }
  return [...up.reverse().map((p) => ({ p, k: 'ask' })), { p: q.p, k: 'now' }, ...down.map((p) => ({ p, k: 'bid' }))];
}
