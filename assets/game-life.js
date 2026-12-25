// 파이어 생존기 — 달력 규칙: 월급·월세·경조사, 기한, 평판, 빨간딱지, 파산(화면도 서버도 쓰는 순수 계산)
// 일정 이름표는 '종류@날짜'(rent@2027-01-01). 경조사의 날짜와 종류는 서버가 무작위로 정해 저장소에만 둔다 — 이 코드는 공개라서 여기 적으면 미리 볼 수 있다.
import * as C from './game-core.js';
import { session } from './game-market.js';

export const PAY = 5_000_000; // 월급(매달 25일)
export const COST = Object.freeze({ rent: 3_000_000, friend: 100_000, mom: 300_000, boss: 50_000 });
export const SURPRISES = Object.freeze(['friend', 'mom', 'boss']);
export const BUST = C.BUST; // 빨간딱지 세 장이면 파산
const H = 3600e3, DAY = 24 * H, WAIT = 3; // 사흘 기다린다

/** 한국 날짜 */
export const kstDay = (ms) => new Date(ms + 9 * H).toISOString().slice(0, 10);
export const addDay = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10);
export const startsAt = (d) => Date.parse(d + 'T00:00:00+09:00');
export const parse = (id) => { const m = C.EVENT.exec(id || ''); return m && { kind: m[1], d: m[2], a: COST[m[1]], big: m[1] === 'rent' }; };
/** 날짜가 정해진 일정 */
export const fixed = (d) => (d.endsWith('-01') ? 'rent' : d.endsWith('-25') ? 'pay' : null);
const opens = (mk, d) => session(mk, startsAt(d) + (mk === 'KR' ? 11 : 26) * H).open; // 한국 오전 11시 / 뉴욕 정오쯤
const memo = new Map();
/** 언제까지 낼 수 있는지: 사흘 뒤 오전 7시. 연휴라 주식을 팔 수 있는 날이 없었으면 한국장과 미국장이 하루씩 열릴 때까지 늘린다 */
export function until(d) {
  if (memo.has(d)) return memo.get(d);
  let n = WAIT;
  const seen = (mk) => Array.from({ length: n }, (_, i) => addDay(d, i)).some((x) => opens(mk, x));
  while (n < 14 && !(seen('KR') && seen('US'))) n++;
  const t = startsAt(addDay(d, n)) + 7 * H;
  if (memo.size > 400) memo.clear();
  memo.set(d, t);
  return t;
}

/** 참가한 다음 날부터 일정이 생긴다 */
export const newLife = (day) => ({ upto: day, todo: [], rep: 100, tag: 0, did: {} });
export const lifeOf = (state) => state.life || newLife(kstDay(state.born));
/** 이 사람의 달력 시각(테스트 사이트의 '다음 일정으로'만 앞서 간다) */
export const clockOf = (state, now) => now + (lifeOf(state).ahead || 0);

const put = (state, life) => ({ ...state, life });
const mark = (life, id, o) => ({ ...life, todo: life.todo.filter((x) => x !== id), did: Object.fromEntries([...Object.entries(life.did), [id, o]].sort((a, b) => (a[0].split('@')[1] < b[0].split('@')[1] ? -1 : 1)).slice(-14)) });
const tagged = (life) => { const tag = Math.min(BUST, life.tag + 1); return tag >= BUST ? { ...life, tag, bust: true, todo: [] } : { ...life, tag }; };

/** 낸다. o: 0 현금, 1 주식 팔아서. auto: 기한이 지나 저절로 낸 것(평판은 오르지 않는다) */
export function pay(state, id, V, now, { o = 0, auto = false } = {}) {
  const x = parse(id), life = lifeOf(state);
  if (!x || !life.todo.includes(id)) return { ok: false, why: 'gone' };
  if (state.cash < x.a) return { ok: false, why: 'short' };
  const w = C.withdraw(state, x.a, V?.q, V?.fx, now, x.kind);
  if (!w.ok) return w;
  const L = mark(life, id, o);
  return { ok: true, state: put(w.state, auto ? L : { ...L, rep: Math.min(100, L.rep + 5) }) };
}
/** 안 낸다: 월세는 빨간딱지 한 장, 경조사는 평판 −20(40 아래로 떨어지면 60으로 돌아오고 빨간딱지 한 장) */
export function refuse(state, id) {
  const x = parse(id), life = lifeOf(state);
  if (!x || !life.todo.includes(id)) return { ok: false, why: 'gone' };
  let L = mark(life, id, 2), tag = x.big;
  if (!x.big) { L = { ...L, rep: Math.max(0, L.rep - 20) }; if (L.rep < 40) { L = { ...L, rep: 60 }; tag = true; } }
  if (tag) L = tagged(L);
  return { ok: true, state: put(state, L), tag, bust: !!L.bust };
}

/** 밀린 일정들. special(날짜) → 그날의 경조사 종류나 null */
function coming(life, now, special) {
  const out = [], today = kstDay(now);
  if (life.bust) return out;
  for (let d = addDay(life.upto, 1), i = 0; d <= today && i < 1500; d = addDay(d, 1), i++) { const f = fixed(d), s = special(d); if (f) out.push({ d, k: f }); if (s) out.push({ d, k: s }); }
  return out;
}
/** 지금 정산할 것이 있는지(없으면 저장도 가격 요청도 하지 않는다) */
export const due = (state, now, special) => { const L = lifeOf(state), t = clockOf(state, now); return !L.bust && (L.todo.some((id) => until(parse(id).d) <= t) || coming(L, t, special).length > 0); };
/** 접속하지 않은 동안의 일을 날짜 순서대로 처리한다. V = { q, fx } 지금 가격. news = 화면에 알릴 일 */
export function settle(state, now, special, V) {
  const t = clockOf(state, now), news = [];
  let s = put(state, lifeOf(state));
  const expire = (to) => {
    for (;;) {
      const id = s.life.todo.filter((x) => until(parse(x).d) <= to).sort((a, b) => until(parse(a).d) - until(parse(b).d))[0];
      if (!id || s.life.bust) return;
      const p = pay(s, id, V, until(parse(id).d), { auto: true });
      if (p.ok) { s = p.state; news.push({ k: 'auto', id }); continue; }
      const r = refuse(s, id); s = r.state; news.push({ k: r.tag ? 'tag' : 'rep', id });
    }
  };
  for (const x of coming(s.life, t, special)) {
    expire(startsAt(x.d));
    if (s.life.bust) break;
    if (x.k === 'pay') { const r = C.deposit(s, PAY, V?.q, V?.fx, startsAt(x.d)); if (r.ok) { s = r.state; news.push({ k: 'pay', d: x.d }); } } else { s = put(s, { ...s.life, todo: [...s.life.todo, `${x.k}@${x.d}`] }); news.push({ k: 'new', id: `${x.k}@${x.d}` }); }
  }
  expire(t);
  return { state: put(s, { ...s.life, upto: kstDay(t) }), news };
}

/** 현금이 모자랄 때 팔아야 할 주식 수(한 주 단위로 올림, 가진 만큼까지) */
export function sellQty(state, sym, need, px, fee = C.CONFIG.fee) {
  const P = state.pos[sym];
  if (!P || !(px > 0)) return 0;
  return Math.min(P.q, Math.max(0, Math.ceil((need / (1 - fee) + 2) / px)));
}
