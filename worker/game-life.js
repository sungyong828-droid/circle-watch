// 파이어 생존기 — 달력의 서버 쪽: 경조사 날짜 뽑기, 모두의 선택 세기, 달력 화면에 줄 것
import { SURPRISES, addDay, clockOf, kstDay, startsAt } from '../assets/game-life.js';
import { seasonOf, startOf } from '../assets/game-season.js';

const MIN = 60e3, memo = new WeakMap(); // 저장소마다: 분기별 경조사와 선택 수(실행 공간의 메모리)
const mem = (db) => { let m = memo.get(db); if (!m) memo.set(db, (m = { q: new Map(), n: null, at: 0 })); return m; };
const quarter = (d) => `${d.slice(0, 4)}-${Math.floor((+d.slice(5, 7) - 1) / 3) + 1}`;
const pick = (n) => { const b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= Math.floor(2 ** 32 / n) * n); return b[0] % n; };
/** 석 달 동안 한 달에 한 번, 5~22일 가운데 하루. 세 가지가 무작위 순서로 한 번씩 온다 */
export function draw(q) {
  const [y, n] = q.split('-').map(Number), kinds = [...SURPRISES];
  for (let i = kinds.length - 1; i > 0; i--) { const j = pick(i + 1); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  return kinds.map((k, i) => ({ d: `${y}-${String((n - 1) * 3 + i + 1).padStart(2, '0')}-${String(5 + pick(18)).padStart(2, '0')}`, k }));
}
async function surprises(db, q) {
  if (q < '2027-1') return []; // 시즌 1부터
  const m = mem(db);
  if (!m.q.has(q)) {
    const get = () => db.prepare('SELECT data FROM boards WHERE k = ?1').bind('x' + q).first();
    let r = await get();
    if (!r) { await db.prepare('INSERT OR IGNORE INTO boards (k, at, data) VALUES (?1, 0, ?2)').bind('x' + q, JSON.stringify(draw(q))).run(); r = await get(); } // 동시에 뽑아도 먼저 적힌 것 하나만 쓴다
    m.q.set(q, JSON.parse(r.data));
  }
  return m.q.get(q);
}
/** 두 날짜 사이의 경조사를 찾아 주는 함수 */
export async function specials(db, from, to) {
  const M = new Map(), Q = new Set([quarter(from), quarter(to)]);
  for (let d = from, i = 0; d < to && i < 20; d = addDay(d, 80), i++) Q.add(quarter(d));
  for (const q of Q) for (const x of await surprises(db, q)) M.set(x.d, x.k);
  return (d) => M.get(d) || null;
}

/** 모두의 선택: { 이름표: [현금, 팔아서, 안 냄] } */
async function counts(db, now) {
  const m = mem(db);
  if (!m.n || now - m.at > MIN || now < m.at) { const n = {}; for (const x of (await db.prepare('SELECT k, o, n FROM evs WHERE d >= ?1').bind(addDay(kstDay(now), -130)).all()).results) (n[x.k] ||= [0, 0, 0])[x.o] = x.n; m.n = n; m.at = now; }
  return m.n;
}
export async function countOne(db, id) { const n = [0, 0, 0]; for (const x of (await db.prepare('SELECT o, n FROM evs WHERE d = ?1 AND k = ?2').bind(id.split('@')[1], id).all()).results) n[x.o] = x.n; const m = mem(db); if (m.n) m.n[id] = n; return n; }
/** 고른 사람 수에 더하기. L = [[이름표, 고른 것]] */
export const tally = (db, L) => db.batch(L.map(([id, o]) => db.prepare('INSERT INTO evs (d, k, o, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(d, k, o) DO UPDATE SET n = n + 1').bind(id.split('@')[1], id, o)));

/** 달력 화면. 아직 오지 않은 경조사는 날짜만 알리고 종류는 보내지 않는다. state: 테스트 사이트에서 앞서 간 사람의 기록 */
export async function calendar(db, now, state) {
  const t = state ? clockOf(state, now) : now, today = kstDay(t), S = seasonOf(t), q = kstDay(startOf(Math.max(1, S)) + 9 * 3600e3);
  const x = (await surprises(db, quarter(q))).map((v) => (v.d <= today ? v : { d: v.d })), all = await counts(db, now);
  return { today, season: S, x, n: Object.fromEntries(Object.entries(all).filter(([id]) => id.split('@')[1] <= today)), left: Math.max(1, Math.ceil((startOf(S + 1) - t) / 864e5)) };
}
/** 다음 일정이 시작되거나 기한이 끝나는 시각(테스트 사이트의 '다음 일정으로') */
export async function nextAt(db, state, now, L) {
  const t = clockOf(state, now), from = addDay(kstDay(t), 1), to = addDay(from, 40), sp = await specials(db, from, to), times = L.untils.filter((x) => x > t);
  for (let d = from; d < to; d = addDay(d, 1)) if (L.fixed(d) || sp(d)) { times.push(startsAt(d)); break; }
  return Math.min(...times);
}
