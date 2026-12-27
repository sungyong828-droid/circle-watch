// 파이어 생존기(/game) 전용 서버: 게임용 시세 · 미국 종목 목록 · 못 찾은 이유
// - /api/quote 는 첫 화면을 빨리 띄우려고 길면 하루 전 값을 먼저 준다. 게임은 그 값으로 사고팔 수 없으니 따로 둔다:
//   여기서는 받은 지 8초가 넘은 값을 절대 먼저 주지 않는다. 새로 받지 못하면 '못 받음'이라고 답한다.
// - 받은 글자는 정해진 종목 형식만 통과하고, 주소는 아래에 적힌 곳으로만 만든다.
// - p(체결·평가에 쓰는 가격)는 정규장 가격만. 장 전·장 후·넥스트레이드 가격은 ext 에 따로 넣어 참고로만 쓴다.
import { krNum, usdKrw, yahooSym } from './news-proxy.js';
import { cleanBook } from '../assets/game-book.js';
import { session } from '../assets/game-market.js';
import { US_FILES, parseUs } from './us-list.js';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const US_RE = /^[A-Z]{1,5}(\.[A-Z])?$/, KR_RE = /^[0-9A-Z]{6}\.(KS|KQ)$/;
export const MAX_SYMS = 12;
const KEEP_MS = 5000; // 같은 종목을 여러 사람이 보면 5초까지는 같은 값을 쓴다(전달 시간까지 더해도 8초를 넘지 않게)
const EX = { NMS: 'NASDAQ', NGM: 'NASDAQ', NCM: 'NASDAQ', NYQ: 'NYSE', ASE: 'NYSE American', PCX: 'NYSE Arca', BTS: 'Cboe', IEX: 'IEX', TEX: 'TXSE' };
const OTC = new Set(['PNK', 'OQB', 'OQX', 'OEM', 'OGM', 'OBB']);

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const get = async (url, ms = 6000) => {
  const r = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) { const e = new Error('http ' + r.status); e.status = r.status; throw e; }
  return r.json();
};
/** ?s=AAPL,005930.KS → 모두 올바른 형식일 때만 목록, 하나라도 이상하면 null */
export function parseSyms(raw) {
  const L = String(raw || '').split(',');
  if (!raw || raw.length > 160 || L.length > MAX_SYMS || !L.every((s) => US_RE.test(s) || KR_RE.test(s))) return null;
  return [...new Set(L)];
}

// Yahoo 하루 요약(1KB 남짓) — 미국 종목의 정규장 가격, 한국 종목은 장이 끝난 뒤의 정규장 종가 확인용
async function yahooDay(sym) {
  const j = await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym(sym))}?interval=1d&range=1d&includePrePost=true`);
  const m = j?.chart?.result?.[0]?.meta;
  if (!m || !(m.regularMarketPrice > 0)) throw new Error('empty');
  return m;
}
async function usQuote(sym, now) {
  let m;
  try { m = await yahooDay(sym); } catch (e) { return { err: e.status === 404 || e.message === 'empty' ? 'unknown' : 'fail' }; }
  if (OTC.has(m.exchangeName)) return { err: 'otc' };
  if (!EX[m.exchangeName] || m.currency !== 'USD') return { err: 'foreign' };
  const P = m.currentTradingPeriod || {}, inside = (x) => !!x && now >= x.start * 1000 && now < x.end * 1000;
  const open = inside(P.regular), p = m.regularMarketPrice, prev = m.chartPreviousClose ?? m.previousClose ?? null;
  const out = { p, prev, cur: 'USD', t: m.regularMarketTime * 1000, open, rt: true, ex: EX[m.exchangeName], name: m.longName || m.shortName || sym, got: now };
  const x = m.fulldayPrice;
  if (!open && x > 0 && Math.abs(x / p - 1) > 1e-6 && Math.abs(x / p - 1) < 1) out.ext = { p: x, k: inside(P.pre) ? 'pre' : inside(P.post) ? 'post' : 'after' };
  return out;
}

/** '2026-12-24T15:30:00+09:00' → 그날 몇 분(한국 시각) */
const kstMin = (iso) => { const m = /T(\d{2}):(\d{2})/.exec(iso || ''); return m ? +m[1] * 60 + +m[2] : null; };
async function krQuotes(syms, now) {
  const out = {}, codes = syms.map((s) => s.slice(0, 6));
  let L;
  try { L = (await get(`https://polling.finance.naver.com/api/realtime/domestic/stock/${codes.join(',')}`))?.datas || []; } catch { for (const s of syms) out[s] = { err: 'fail' }; return out; }
  await Promise.all(syms.map(async (s) => {
    const d = L.find((x) => x.itemCode === s.slice(0, 6)), ex = d?.stockExchangeType?.code;
    if (!d) { out[s] = { err: 'unknown' }; return; }
    if (ex !== s.slice(-2)) { out[s] = { err: ex === 'KS' || ex === 'KQ' ? 'unknown' : 'konex' }; return; }
    const p = krNum(d.closePrice), chg = krNum(d.compareToPreviousClosePrice), t = Date.parse(d.localTradedAt), mt = kstMin(d.localTradedAt);
    if (!(p > 0)) { out[s] = { err: 'unknown' }; return; }
    const nowMin = kstMin(new Date(now + 9 * 3600e3).toISOString());
    const regular = mt != null && mt >= 540 && mt <= 930, O = d.overMarketPriceInfo;
    const q = {
      p, prev: chg == null ? null : p - chg, cur: 'KRW', t: isFinite(t) ? t : null, open: d.marketStatus === 'OPEN' && regular && nowMin >= 540 && nowMin < 930,
      rt: !(d.stockExchangeType?.delayTime > 0), halt: d.tradableStatus ? d.tradableStatus !== 'tradable' : false, ex: ex === 'KQ' ? 'KOSDAQ' : 'KOSPI', name: d.stockName, got: now,
    };
    const over = O && krNum(O.overPrice);
    if (over > 0 && !q.open) q.ext = { p: over, k: 'nxt' };
    // 오후 3시 30분이 지나면 네이버의 종가 칸이 장 후 거래 가격으로 계속 바뀐다 → 정규장 종가는 Yahoo에서 확인하고, 장 후 가격은 참고로만
    if (!regular) {
      const m = await yahooDay(s).catch(() => null);
      if (m) { q.ext = q.ext || { p, k: 'post' }; q.p = m.regularMarketPrice; q.prev = m.chartPreviousClose ?? q.prev; q.t = m.regularMarketTime * 1000; } else q.approx = true;
    }
    out[s] = q;
  }));
  return out;
}

/** 한국 종목의 5단계 호가(네이버 증권). 못 받거나 이상하면 null → 화면도 체결도 지금 가격만 쓴다 */
async function krBook(sym) {
  const j = await get(`https://m.stock.naver.com/api/stock/${sym.slice(0, 6)}/askingPrice`, 4000).catch(() => null);
  const L = (x) => (Array.isArray(x) ? x : []).map((r) => [krNum(r?.price), krNum(r?.count) || 0]).filter((r) => r[0] > 0);
  return j && { a: L(j.sellInfo).sort((x, y) => x[0] - y[0]), b: L(j.buyInfos).sort((x, y) => y[0] - x[0]) };
}

/** 순위 계산용: 여러 종목의 정규장 가격을 한꺼번에. 한국은 장중에 네이버(100개씩), 나머지는 Yahoo(20개씩). { q: { 종목: 가격 }, fx } */
export async function bulkPrices(syms, now = Date.now()) {
  const q = {}, live = session('KR', now).open, kr = live ? syms.filter((s) => KR_RE.test(s)) : [], rest = syms.filter((s) => (US_RE.test(s) || KR_RE.test(s)) && !kr.includes(s));
  const cut = (L, n) => Array.from({ length: Math.ceil(L.length / n) }, (_, i) => L.slice(i * n, i * n + n));
  const [fx] = await Promise.all([
    rest.some((s) => US_RE.test(s)) ? usdKrw().then((x) => x.rate).catch(() => null) : null,
    ...cut(kr, 100).map(async (L) => { const d = (await get(`https://polling.finance.naver.com/api/realtime/domestic/stock/${L.map((s) => s.slice(0, 6)).join(',')}`, 9000).catch(() => null))?.datas || []; for (const x of d) { const s = L.find((y) => y.slice(0, 6) === x.itemCode), p = krNum(x.closePrice); if (s && p > 0) q[s] = p; } }),
    ...cut(rest, 20).map(async (L) => { const by = new Map(L.map((s) => [yahooSym(s), s])), R = (await get(`https://query1.finance.yahoo.com/v7/finance/spark?symbols=${[...by.keys()].map(encodeURIComponent).join(',')}&range=1d&interval=1d`, 9000).catch(() => null))?.spark?.result || []; for (const r of R) { const s = by.get(r.symbol), m = r.response?.[0]?.meta; if (s && m?.regularMarketPrice > 0 && m.currency === (KR_RE.test(s) ? 'KRW' : 'USD')) q[s] = m.regularMarketPrice; } }),
  ]);
  return { q, fx };
}

const cacheKey = (k) => new Request('https://game.internal/' + k);
async function cached(cache, k) {
  const r = await cache.match(cacheKey(k)).catch(() => null);
  if (!r) return null;
  const v = await r.json().catch(() => null);
  return v && Date.now() - v.at < KEEP_MS ? v.v : null; // 저장 시간이 지났으면 없는 것으로 친다
}
const store = (cache, ctx, k, v) => ctx.waitUntil(cache.put(cacheKey(k), new Response(JSON.stringify({ at: Date.now(), v }), { headers: { 'cache-control': `public, max-age=${KEEP_MS / 1000}` } })).catch(() => {}));

/** 형식을 확인한 종목들의 가격과 환율. 화면(/quote)과 서버 체결(/order)이 같은 값을 쓴다. book = 호가도 함께 받을 한국 종목 하나 */
export async function quotesFor(syms, cache, ctx, book = null) {
  const q = {}, miss = [];
  const us = syms.some((s) => !KR_RE.test(s));
  const [, fxHit] = await Promise.all([
    Promise.all(syms.map(async (s) => { const c = await cached(cache, 'q/' + s); if (c) q[s] = c; else miss.push(s); })),
    us ? cached(cache, 'fx') : null,
  ]);
  const now = Date.now(), kr = miss.filter((s) => KR_RE.test(s)), en = miss.filter((s) => !KR_RE.test(s));
  const want = book && KR_RE.test(book) && syms.includes(book) ? book : null;
  const [K, U, F, B] = await Promise.all([
    kr.length ? krQuotes(kr, now) : {},
    Promise.all(en.map((s) => usQuote(s, now))),
    us && !fxHit ? usdKrw().then((x) => ({ r: x.rate, t: Date.parse(x.time), got: now })).catch(() => null) : fxHit,
    want ? cached(cache, 'b/' + want).then(async (c) => { if (c) return c; const b = await krBook(want); if (b) store(cache, ctx, 'b/' + want, b); return b; }) : null,
  ]);
  Object.assign(q, K); en.forEach((s, i) => { q[s] = U[i]; });
  for (const s of miss) if (!q[s].err) store(cache, ctx, 'q/' + s, q[s]);
  if (want && !q[want].err) { const b = cleanBook(B, q[want].p); if (b) q[want] = { ...q[want], book: b }; }
  const fx = F && F.r > 500 && F.r < 5000 ? F : null;
  if (fx && !fxHit) store(cache, ctx, 'fx', fx);
  return { q, fx };
}
// GET /api/game/quote?s=005930.KS,SOXL&b=005930.KS (b = 호가도 볼 종목, 한국만)
export async function gameQuote(url, cache, ctx) {
  const syms = parseSyms(url.searchParams.get('s'));
  if (!syms) return json({ error: 'bad symbol' }, 400);
  const r = await quotesFor(syms, cache, ctx, url.searchParams.get('b'));
  return json({ now: Date.now(), ...r });
}

// GET /api/game/us — 미국 종목 목록. 하루 한 번 Nasdaq Trader 파일을 새로 받고, 못 받으면 404로 답해 앱이 미리 넣어 둔 목록을 쓰게 한다
const LIST_FRESH = 86400e3;
export async function gameUs(cache, ctx) {
  const key = cacheKey('us/v1');
  const build = async () => {
    const [a, b] = await Promise.all(US_FILES.map((u) => fetch(u, { signal: AbortSignal.timeout(15000) }).then((r) => { if (!r.ok) throw new Error('list ' + r.status); return r.text(); })));
    const L = parseUs(a, b);
    if (L.length < 8000) throw new Error('list short');
    const r = new Response(JSON.stringify({ at: Date.now(), list: L }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=604800', 'x-at': String(Date.now()) } });
    ctx.waitUntil(cache.put(key, r.clone()));
    return r;
  };
  let r = await cache.match(key).catch(() => null);
  if (r && Date.now() - Number(r.headers.get('x-at')) > LIST_FRESH) ctx.waitUntil(build().catch(() => {}));
  if (!r) { try { r = await build(); } catch { return json({ error: 'list' }, 404); } }
  const out = new Response(r.body, r);
  out.headers.set('cache-control', 'private, max-age=43200');
  out.headers.delete('x-at');
  return out;
}

// GET /api/game/why?q=TCEHY — 검색에 안 나온 이유: otc · konex · foreign · kind(워런트·우선주 등) · none
// 한글로 찾았을 때 기존 검색이 모르는 미국 종목(버크셔 → BRK.B)은 us 에 종목코드와 한글 이름을 넣어 준다(목록에 있는 것만 앱이 보여 준다)
export async function gameWhy(url, cache, ctx) {
  const q = String(url.searchParams.get('q') || '').normalize('NFC').replace(/[^\p{L}\p{N} .&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!q) return json({ why: 'none' });
  const k = 'why2/' + encodeURIComponent(q.toLowerCase());
  const hit = await cache.match(cacheKey(k)).catch(() => null);
  if (hit) return json(await hit.json());
  const has = /[가-힣ㄱ-ㅎ]/.test(q), out = { why: 'none' };
  const norm = (s) => String(s || '').toUpperCase().replace(/[\s.-]/g, ''), n = norm(q);
  try {
    if (has || /^\d/.test(q)) {
      const L = (await get(`https://ac.stock.naver.com/ac?q=${encodeURIComponent(q)}&target=stock`))?.items || [];
      const x = L.find((i) => norm(i.name) === n || norm(i.code) === n) || L.find((i) => norm(i.name).startsWith(n));
      if (has) out.us = L.filter((i) => i.nationCode === 'USA').map((i) => ({ s: String(i.code || '').toUpperCase().replace(' ', '.'), n: String(i.name || '').slice(0, 40) })).filter((i) => US_RE.test(i.s)).slice(0, 6);
      if (x) { out.name = String(x.name).slice(0, 60); out.why = /KONEX/i.test(x.typeCode) ? 'konex' : /OTC|PINK/i.test(x.typeCode) ? 'otc' : x.nationCode === 'KOR' || x.nationCode === 'USA' ? 'kind' : 'foreign'; }
    } else {
      const L = (await get(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`))?.quotes || [];
      const x = L.find((i) => norm(i.symbol) === n) || L.find((i) => norm(i.shortname || i.longname).startsWith(n));
      if (x) {
        out.name = String(x.shortname || x.longname || x.symbol).slice(0, 60);
        out.why = OTC.has(x.exchange) ? 'otc' : EX[x.exchange] ? 'kind' : /^(EQUITY|ETF)$/.test(x.quoteType) ? 'foreign' : 'kind';
      }
    }
  } catch { return json({ why: 'fail' }); }
  ctx.waitUntil(cache.put(cacheKey(k), new Response(JSON.stringify(out), { headers: { 'cache-control': 'public, max-age=86400' } })).catch(() => {}));
  return json(out);
}
