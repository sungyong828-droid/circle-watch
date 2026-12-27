// 파이어 생존기 — 호가(화면도 서버도 쓰는 순수 계산). 가격을 새로 만들지 않는다: 호가를 못 받으면 '지금 가격'만으로 사고판다.
// book = { a: [[가격, 잔량], …] 팔겠다는 가격(싼 것부터), b: [[가격, 잔량], …] 사겠다는 가격(비싼 것부터) }
export const DEPTH = 5;
const FAR = 0.1; // 지금 가격에서 이보다 먼 호가는 잘못 온 값으로 본다

const side = (L, up) => {
  if (!Array.isArray(L)) return null;
  const out = [];
  for (const x of L.slice(0, DEPTH)) {
    const [p, n] = Array.isArray(x) ? x : [];
    if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(n) || n < 0) return null;
    if (out.length && (up ? p <= out.at(-1)[0] : p >= out.at(-1)[0])) return null; // 순서가 뒤섞인 호가는 쓰지 않는다
    out.push([p, n]);
  }
  return out;
};
/** 받은 호가가 쓸 만한지 확인한다. 한쪽만 비어 있는 것은 정상(상한가·하한가), 둘 다 비었거나 이상하면 null */
export function cleanBook(raw, last) {
  const a = side(raw?.a, true), b = side(raw?.b, false);
  if (!a || !b || (!a.length && !b.length) || (a.length && b.length && a[0][0] <= b[0][0])) return null; // 동시호가 때처럼 겹치는 호가도 쓰지 않는다
  if (!(last > 0) || [a[0], b[0]].some((x) => x && Math.abs(x[0] / last - 1) > FAR)) return null;
  return { a, b };
}
/** 지금 바로 체결되는 가격. 살 때는 가장 싼 '팔겠다는 가격', 팔 때는 가장 비싼 '사겠다는 가격'. 호가가 없으면 지금 가격, 상대가 없으면 null */
export function dealPrice(kind, q) {
  if (!q || !(q.p > 0)) return null;
  if (!q.book) return q.p;
  return (kind === 'buy' ? q.book.a : q.book.b)[0]?.[0] ?? null;
}
/** 고른 가격(limit, 없으면 지금 가격)으로 바로 체결되는지. { p } 또는 { why: 'empty' 상대가 없음 · 'far' 고른 가격에는 상대가 없음, p } */
export function deal(kind, q, limit = null) {
  const p = dealPrice(kind, q);
  if (p == null) return { why: 'empty', p: null };
  if (limit != null && (kind === 'buy' ? p > limit : p < limit)) return { why: 'far', p };
  return { p };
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
/** 화면에 그릴 줄(위 = 비싼 가격). [{ p, n: 잔량|null, k: 'ask'|'bid'|'now' }]. 호가를 못 받으면 지금 가격에서 한 칸씩 띄운 가격만(잔량 없이) */
export function ladder(q, o = {}) {
  if (!q || !(q.p > 0)) return [];
  if (q.book) return [...q.book.a.map(([p, n]) => ({ p, n, k: 'ask' })).reverse(), ...q.book.b.map(([p, n]) => ({ p, n, k: 'bid' }))];
  const opt = { cur: q.cur, ...o }, up = [], down = [];
  for (let i = 0, p = q.p; i < DEPTH - 1; i++) up.push((p = step(p, opt, true)));
  for (let i = 0, p = q.p; i < DEPTH - 1; i++) { p = step(p, opt, false); if (!(p > 0)) break; down.push(p); }
  return [...up.reverse().map((p) => ({ p, n: null, k: 'ask' })), { p: q.p, n: null, k: 'now' }, ...down.map((p) => ({ p, n: null, k: 'bid' }))];
}
