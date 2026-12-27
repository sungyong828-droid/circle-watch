// 파이어 생존기 — 시세 받기. 받은 가격을 그대로 믿지 않고, 받은 시각과 서버 시각을 함께 기억한다.
import { cleanBook } from './game-book.js';
import { session, marketOf } from './game-market.js';

export const quotes = {}; // { AAPL: { p, prev, cur, t, open, rt, got, ext, … } }  got = 서버가 받은 시각
export const errors = {}; // { AAPL: 'unknown' | 'otc' | … }
/** load: 서버가 알려 준 바쁨(0 보통 · 1 천천히), until: 오늘 게임 몫을 다 써서 쉬는 끝 시각(서버 시계, 0 = 안 쉼) */
export const feed = { fx: null, skew: 0, fail: 0, rest: 0, load: 0, until: 0 };
export const booked = {}; // { '005930.KS': 마지막으로 호가를 물어본 시각(이 기기 시계) }
export const tried = {}; // { AAPL: 마지막으로 물어본 시각(이 기기 시계) }
/** 테스트 사이트의 '장 열린 척' 연습(lab/game-lab-practice.js)이 켜는 자리. 실제 사이트에는 켜는 파일이 없어 늘 꺼져 있다 */
export const sim = { on: false, quote: null };
export const isOpen = (mk, t) => sim.on || session(mk, t).open;
const MAX = 12;
/** 서버 시계로 본 지금(휴대폰 시계가 틀려도 '몇 분 지난 가격'을 바르게 세려고) */
export const now = () => Date.now() + feed.skew;

/** 게임 서버가 오늘 몫을 다 써서 쉬는 중인가 */
export const resting = () => feed.until > now();
const okQuote = (q) => q && typeof q === 'object' && Number.isFinite(q.p) && q.p > 0 && Number.isFinite(q.got);
/** 종목들의 새 가격을 받는다. book = 호가도 함께 받을 종목(한국만). 받은 게 있으면 true */
export async function pull(syms, book = null) {
  const L = [...new Set(syms)];
  if (!L.length || Date.now() < feed.rest) return false;
  let any = false;
  const t0 = Date.now(); for (const s of L) tried[s] = t0; if (book) booked[book] = t0;
  const parts = [];
  for (let i = 0; i < L.length; i += MAX) parts.push(L.slice(i, i + MAX));
  await Promise.all(parts.map(async (part) => {
    try {
      const r = await fetch('/api/game/quote?s=' + part.map(encodeURIComponent).join(',') + (book && marketOf(book) === 'KR' && part.includes(book) ? '&b=' + encodeURIComponent(book) : ''), { cache: 'no-store', signal: AbortSignal.timeout(12000) });
      if (r.status === 429) { feed.rest = Date.now() + 30e3; throw new Error('429'); }
      if (r.status === 503) {
        const j = await r.json().catch(() => null), left = j?.error === 'rest' && Number.isFinite(j.until) ? j.until - now() : 0;
        if (left > 0) { feed.until = now() + Math.min(left, 864e5); feed.rest = Date.now() + Math.min(left, 864e5) + Math.random() * 60e3; } // 다시 열릴 때 한꺼번에 몰리지 않게 조금씩 흩어서
        throw new Error('503');
      }
      if (!r.ok) throw new Error(String(r.status));
      feed.load = r.headers.get('x-game-load') === '1' ? 1 : 0;
      const j = await r.json();
      if (Number.isFinite(j.now)) feed.skew = j.now - Date.now();
      if (j.fx && Number.isFinite(j.fx.r) && j.fx.r > 0) feed.fx = sim.on ? { ...j.fx, t: now() } : j.fx;
      for (const s of part) {
        const q = j.q?.[s];
        if (okQuote(q)) { if (q.book) q.book = cleanBook(q.book, q.p) || undefined; else if (s !== book && !q.open && quotes[s]?.book) q.book = quotes[s].book; /* 닫힌 장의 호가는 바뀌지 않으니 이어서 쓴다 */ quotes[s] = sim.on ? sim.quote(s, q, now()) : q; delete errors[s]; any = true; } else errors[s] = typeof q?.err === 'string' ? q.err : 'fail';
      }
      feed.fail = 0;
    } catch { feed.fail++; for (const s of part) if (!quotes[s]) errors[s] = 'fail'; }
  }));
  return any;
}
export const fxRate = () => feed.fx?.r ?? null;
export const clockOf = (sym) => { const t = now(); return { now: t, open: isOpen(marketOf(sym), t) }; };
/** 화면에 붙일 표시(가장 느린 보통 간격 30초 + 여유 5초까지는 실시간으로 본다. 받은 시각은 늘 함께 보인다): live(실시간) · late(지연) · shut(장 마감) */
export function badge(sym) {
  const q = quotes[sym], t = now();
  if (!q) return 'late';
  if (!isOpen(marketOf(sym), t)) return 'shut';
  return q.open && q.rt && t - q.got < 35e3 && t - q.t < 60e3 ? 'live' : 'late';
}
