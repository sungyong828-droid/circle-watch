// 파이어 생존기 — 시세 받기. 받은 가격을 그대로 믿지 않고, 받은 시각과 서버 시각을 함께 기억한다.
import { session, marketOf } from './game-market.js';

export const quotes = {}; // { AAPL: { p, prev, cur, t, open, rt, got, ext, … } }  got = 서버가 받은 시각
export const errors = {}; // { AAPL: 'unknown' | 'otc' | … }
export const feed = { fx: null, skew: 0, fail: 0, rest: 0 };
/** 테스트 사이트의 '장 열린 척' 연습(lab/game-lab-practice.js)이 켜는 자리. 실제 사이트에는 켜는 파일이 없어 늘 꺼져 있다 */
export const sim = { on: false, quote: null };
export const isOpen = (mk, t) => sim.on || session(mk, t).open;
const MAX = 12;
/** 서버 시계로 본 지금(휴대폰 시계가 틀려도 '몇 분 지난 가격'을 바르게 세려고) */
export const now = () => Date.now() + feed.skew;

const okQuote = (q) => q && typeof q === 'object' && Number.isFinite(q.p) && q.p > 0 && Number.isFinite(q.got);
/** 종목들의 새 가격을 받는다. 받은 게 있으면 true */
export async function pull(syms) {
  const L = [...new Set(syms)];
  if (!L.length || Date.now() < feed.rest) return false;
  let any = false;
  const parts = [];
  for (let i = 0; i < L.length; i += MAX) parts.push(L.slice(i, i + MAX));
  await Promise.all(parts.map(async (part) => {
    try {
      const r = await fetch('/api/game/quote?s=' + part.map(encodeURIComponent).join(','), { cache: 'no-store', signal: AbortSignal.timeout(12000) });
      if (r.status === 429) { feed.rest = Date.now() + 30e3; throw new Error('429'); }
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      if (Number.isFinite(j.now)) feed.skew = j.now - Date.now();
      if (j.fx && Number.isFinite(j.fx.r) && j.fx.r > 0) feed.fx = sim.on ? { ...j.fx, t: now() } : j.fx;
      for (const s of part) {
        const q = j.q?.[s];
        if (okQuote(q)) { quotes[s] = sim.on ? sim.quote(s, q, now()) : q; delete errors[s]; any = true; } else errors[s] = typeof q?.err === 'string' ? q.err : 'fail';
      }
      feed.fail = 0;
    } catch { feed.fail++; for (const s of part) if (!quotes[s]) errors[s] = 'fail'; }
  }));
  return any;
}
export const fxRate = () => feed.fx?.r ?? null;
export const clockOf = (sym) => { const t = now(); return { now: t, open: isOpen(marketOf(sym), t) }; };
/** 화면에 붙일 표시: live(실시간) · late(지연) · shut(장 마감) */
export function badge(sym) {
  const q = quotes[sym], t = now();
  if (!q) return 'late';
  if (!isOpen(marketOf(sym), t)) return 'shut';
  return q.open && q.rt && t - q.got < 20e3 && t - q.t < 60e3 ? 'live' : 'late';
}
