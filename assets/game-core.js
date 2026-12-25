// 파이어 생존기 — 돈 계산만 하는 파일(화면·저장소·네트워크를 전혀 모른다)
// 다음 단계에서 이 파일을 그대로 서버로 옮겨, 휴대폰이 아니라 서버가 돈을 계산하게 한다.
// 돈은 모두 원화 정수로 다룬다. 가격은 그 종목의 통화(원 또는 달러) 그대로 받고 환율을 곱해 원화로 바꾼다.

export const CONFIG = Object.freeze({
  start: 100_000_000, // 시작 현금 1억원
  goal: 2_000_000_000, // 목표 총자산 20억원
  fee: 0.001, // 살 때·팔 때 각각 0.1%
  nav0: 1000, // 시작 기준가
  staleMs: 5 * 60_000, // 마지막 거래가 이보다 오래된 가격으로는 체결하지 않는다
  quoteMs: 15_000, // 서버에서 받은 지 이보다 오래된 가격으로는 체결하지 않는다(주문할 때 새로 받는다)
  minOrder: 1_000, // 한 번에 1,000원부터
  salary: 5_000_000, // 테스트용 '월급 받기'
  levels: [0, 150_000_000, 300_000_000, 800_000_000, 2_000_000_000], // 칭호가 바뀌는 총자산
});

const QTY = 1e8; // 주식 수는 소수점 아래 8자리까지
const floorQty = (n) => Math.floor(n * QTY + 1e-6) / QTY;
const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const SYM = /^(?:[A-Z]{1,5}(?:\.[A-Z])?|[0-9A-Z]{6}\.(?:KS|KQ))$/;
export const symOk = (s) => typeof s === 'string' && SYM.test(s);
export const isKr = (s) => /\.(KS|KQ)$/.test(s);

export function newGame(cfg = CONFIG, now = Date.now()) {
  return { v: 1, cash: cfg.start, units: cfg.start / cfg.nav0, pos: {}, log: [], paidIn: cfg.start, born: now };
}

/** 한 주의 원화 가격. quote = { p, cur }, fx = 1달러의 원화 값 */
export function krwPrice(quote, fx) {
  if (!quote || !isNum(quote.p) || quote.p <= 0) return null;
  if (quote.cur === 'KRW') return quote.p;
  return isNum(fx) && fx > 0 ? quote.p * fx : null;
}

/** 보유 종목 하나의 지금 가치(원). 새 가격이 없으면 마지막으로 알던 가격으로 계산한다 */
export function posValue(state, sym, quotes = {}, fx = null) {
  const P = state.pos[sym];
  if (!P) return 0;
  const px = krwPrice(quotes[sym], fx) ?? P.last ?? 0;
  return P.q * px;
}
export function total(state, quotes = {}, fx = null) {
  let t = state.cash;
  for (const s of Object.keys(state.pos)) t += posValue(state, s, quotes, fx);
  return Math.round(t);
}

/** 기준가 = 총자산 ÷ 좌수, 수익률 = 기준가 ÷ 1000 − 1 (펀드와 같은 방식) */
export const nav = (state, quotes, fx) => (state.units > 0 ? total(state, quotes, fx) / state.units : state.nv || 0); // nv: 가진 것을 모두 내서 좌수가 0일 때 기억해 둔 기준가
export const returnRate = (state, quotes, fx, cfg = CONFIG) => nav(state, quotes, fx) / cfg.nav0 - 1;

/** 월급처럼 밖에서 들어온 돈: 금액 ÷ 기준가만큼 좌수를 늘려서 기준가(수익률)는 그대로 둔다 */
export function deposit(state, amount, quotes, fx, now = Date.now()) {
  if (!Number.isInteger(amount) || amount <= 0) return { ok: false, why: 'amount' };
  const n = nav(state, quotes, fx);
  if (!(n > 0)) return { ok: false, why: 'nav' };
  const { nv, ...rest } = state, s = { ...rest, cash: state.cash + amount, units: state.units + amount / n, paidIn: state.paidIn + amount };
  return { ok: true, state: addLog(s, { t: now, k: 'pay', a: amount }) };
}
/** 월세·축의금처럼 밖으로 나간 돈: 좌수를 줄여서 기준가(수익률)는 그대로 둔다. kind = 무엇에 냈는지 */
export function withdraw(state, amount, quotes, fx, now = Date.now(), kind = 'rent') {
  if (!Number.isInteger(amount) || amount <= 0) return { ok: false, why: 'amount' };
  if (amount > state.cash) return { ok: false, why: 'short' };
  const n = nav(state, quotes, fx), left = total(state, quotes, fx) - amount;
  if (!(n > 0)) return { ok: false, why: 'nav' };
  const s = { ...state, cash: state.cash - amount, units: left > 0 ? left / n : 0, paidIn: Math.max(0, state.paidIn - amount), ...(left > 0 ? {} : { nv: n }) };
  return { ok: true, state: addLog(s, { t: now, k: 'bill', e: kind, a: amount }) };
}

/**
 * 주문해도 되는 가격인지 확인한다.
 * quote = { p, cur, t: 마지막 거래 시각, got: 받은 시각, open: 정규장인지, halt: 거래정지 }
 * clock = { now, open: 달력으로 본 정규장 여부 }
 */
export function canTrade(quote, fx, clock, cfg = CONFIG) {
  const { now } = clock;
  if (!quote || !isNum(quote.p) || quote.p <= 0) return 'noprice';
  if (quote.halt) return 'halt';
  if (!clock.open) return 'closed';
  if (!quote.open) return 'notopen'; // 달력으로는 열렸는데 시세가 아직 정규장이 아니다(갑작스러운 휴장·늦은 개장)
  if (!isNum(quote.got) || now - quote.got > cfg.quoteMs) return 'old';
  if (!isNum(quote.t) || now - quote.t > cfg.staleMs) return 'stale';
  if (quote.cur !== 'KRW') {
    if (!fx || !isNum(fx.r) || fx.r <= 0) return 'nofx';
    if (!isNum(fx.t) || now - fx.t > cfg.staleMs) return 'stalefx';
  }
  return null;
}

/** 살 때 미리 보기. amount = 수수료까지 포함해 쓰는 돈(원) */
export function previewBuy(amount, px, cfg = CONFIG) {
  if (!Number.isInteger(amount) || amount <= 0 || !(px > 0)) return null;
  const gross = amount / (1 + cfg.fee);
  return { amount, fee: Math.round(amount - gross), qty: floorQty(gross / px) };
}
/** 팔 때 미리 보기. ratio = 가진 수량 중 얼마나(0~1) */
export function previewSell(state, sym, ratio, px, cfg = CONFIG) {
  const P = state.pos[sym];
  if (!P || !(ratio > 0) || !(px > 0)) return null;
  const qty = ratio >= 1 ? P.q : floorQty(P.q * ratio);
  const gross = Math.round(qty * px);
  const fee = Math.round(gross * cfg.fee);
  return { qty, gross, fee, get: gross - fee };
}

export function buy(state, { sym, name, amount, quote, fx, clock }, cfg = CONFIG) {
  if (!symOk(sym)) return { ok: false, why: 'symbol' };
  const why = canTrade(quote, fx, clock, cfg);
  if (why) return { ok: false, why };
  if (!Number.isInteger(amount) || amount < cfg.minOrder) return { ok: false, why: 'min' };
  if (amount > state.cash) return { ok: false, why: 'cash' };
  const px = krwPrice(quote, fx?.r), v = previewBuy(amount, px, cfg);
  if (!v || v.qty <= 0) return { ok: false, why: 'min' };
  const old = state.pos[sym];
  const pos = { ...state.pos, [sym]: { n: String(name || sym).slice(0, 60), q: floorQty((old?.q || 0) + v.qty), cost: (old?.cost || 0) + amount, last: px } };
  const s = addLog({ ...state, cash: state.cash - amount, pos }, { t: clock.now, k: 'buy', s: sym, n: pos[sym].n, q: v.qty, p: quote.p, a: amount, f: v.fee });
  return { ok: true, state: s, ...v, price: quote.p };
}

export function sell(state, { sym, ratio, quote, fx, clock }, cfg = CONFIG) {
  const P = state.pos[sym];
  if (!symOk(sym) || !P) return { ok: false, why: 'none' };
  const why = canTrade(quote, fx, clock, cfg);
  if (why) return { ok: false, why };
  if (!isNum(ratio) || ratio <= 0 || ratio > 1) return { ok: false, why: 'amount' };
  const px = krwPrice(quote, fx?.r), v = previewSell(state, sym, ratio, px, cfg);
  if (!v || v.qty <= 0) return { ok: false, why: 'min' };
  const left = floorQty(P.q - v.qty), pos = { ...state.pos };
  const cost = Math.round(P.cost * (v.qty / P.q)); // 판 몫의 산 값
  if (ratio >= 1 || left <= 0) delete pos[sym];
  else pos[sym] = { ...P, q: left, cost: P.cost - cost, last: px };
  const s = addLog({ ...state, cash: state.cash + v.get, pos }, { t: clock.now, k: 'sell', s: sym, n: P.n, q: v.qty, p: quote.p, a: v.get, f: v.fee, g: v.get - cost });
  return { ok: true, state: s, ...v, gain: v.get - cost, price: quote.p };
}

/** 마지막으로 본 가격을 기억해 둔다(다음에 열 때 시세를 못 받아도 총자산이 비지 않게) */
export function remember(state, quotes, fx) {
  let pos = state.pos, changed = false;
  for (const s of Object.keys(pos)) {
    const px = krwPrice(quotes[s], fx);
    if (px && px !== pos[s].last) { if (!changed) { pos = { ...pos }; changed = true; } pos[s] = { ...pos[s], last: px }; }
  }
  return changed ? { ...state, pos } : state;
}

/** 총자산 → 칭호 번호(0~4) */
export function level(t, cfg = CONFIG) {
  let l = 0;
  cfg.levels.forEach((x, i) => { if (t >= x) l = i; });
  return l;
}
/** 파이어까지 몇 %인지. 다 오기 전에는 100%로 올려 보이지 않게 내림한다 */
export const progress = (t, cfg = CONFIG) => Math.max(0, Math.min(1, t / cfg.goal));
export const progressPct = (t, cfg = CONFIG) => Math.floor(progress(t, cfg) * 100 + 1e-9);

function addLog(state, row) { return { ...state, log: [row, ...state.log].slice(0, 50) }; }

/** 휴대폰에 저장돼 있던 기록을 읽을 때: 모양이 이상하면 버린다(깨진 값이 계산에 섞이지 않게) */
export function restore(raw, cfg = CONFIG) {
  let d = raw;
  if (typeof raw === 'string') { try { d = JSON.parse(raw); } catch { return null; } }
  if (!d || typeof d !== 'object' || d.v !== 1) return null;
  const MAX = 1e15;
  const n = (x, lo = 0) => isNum(x) && x >= lo && x <= MAX;
  if (!n(d.cash) || !n(d.units) || (d.units === 0 && !(n(d.nv) && d.nv > 0)) || !n(d.paidIn)) return null;
  const pos = {};
  for (const [s, P] of Object.entries(d.pos && typeof d.pos === 'object' ? d.pos : {})) {
    if (!symOk(s) || !P || !n(P.q) || P.q <= 0 || !n(P.cost) || !n(P.last)) continue;
    pos[s] = { n: typeof P.n === 'string' ? P.n.slice(0, 60) : s, q: P.q, cost: P.cost, last: P.last };
  }
  const log = (Array.isArray(d.log) ? d.log : []).slice(0, 50).filter((r) => r && n(r.t) && ['buy', 'sell', 'pay', 'bill'].includes(r.k) && n(r.a))
    .map((r) => ({ t: r.t, k: r.k, a: r.a, ...(r.k === 'pay' ? {} : r.k === 'bill' ? { e: ['rent', 'friend', 'mom', 'boss'].includes(r.e) ? r.e : 'rent' } : { s: symOk(r.s) ? r.s : '', n: typeof r.n === 'string' ? r.n.slice(0, 60) : '', q: n(r.q) ? r.q : 0, p: n(r.p) ? r.p : 0, f: n(r.f) ? r.f : 0, ...(isNum(r.g) ? { g: r.g } : {}) }) }));
  const life = restoreLife(d.life), od = d.od && /^\d{4}-\d{2}-\d{2}$/.test(d.od.d) && Number.isInteger(d.od.n) && d.od.n > 0 ? { od: { d: d.od.d, n: d.od.n } } : {};
  return { v: 1, cash: Math.round(d.cash), units: d.units, pos, log, paidIn: d.paidIn, born: n(d.born) ? d.born : Date.now(), ...(d.units === 0 ? { nv: d.nv } : {}), ...(life ? { life } : {}), ...od };
}

// 달력 기록(규칙은 game-life.js)
export const EVENT = /^(rent|friend|mom|boss)@(\d{4}-\d{2}-\d{2})$/;
export const BUST = 3;
/** 저장돼 있던 달력 기록을 읽을 때: 모양이 이상하면 버린다 */
function restoreLife(x) {
  if (!x || typeof x !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(x.upto) || !Number.isFinite(Date.parse(x.upto))) return undefined;
  const int = (n, lo, hi, d) => (Number.isInteger(n) && n >= lo && n <= hi ? n : d), id = (v) => typeof v === 'string' && EVENT.test(v) && Number.isFinite(Date.parse(v.split('@')[1]));
  const did = Object.fromEntries(Object.entries(x.did && typeof x.did === 'object' ? x.did : {}).filter(([k, o]) => id(k) && [0, 1, 2].includes(o)).slice(-14)), ahead = int(x.ahead, 1, 800 * 864e5, 0);
  return { upto: x.upto, todo: (Array.isArray(x.todo) ? x.todo : []).filter(id).slice(0, 12), rep: int(x.rep, 0, 100, 100), tag: int(x.tag, 0, BUST, 0), did, ...(x.bust === true ? { bust: true } : {}), ...(ahead ? { ahead } : {}) };
}
