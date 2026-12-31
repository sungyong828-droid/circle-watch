// 파이어 생존기 — Fire Portfolio 홈의 게임 카드에 보일 숫자. 게임 화면 위쪽과 같은 방식으로 센다.
// 아이디로 참가한 기록이 있으면 그것을(시즌 수익률), 없으면 혼자 하던 기록을 쓴다.
import * as C from './game-core.js';
import { seasonOf } from './game-season.js';

export const SOLO = 'fpg.save.v1', RANK = 'fpg.rank.v1';
const box = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const open = (k) => { try { return JSON.parse(box()?.getItem(k) || 'null'); } catch { return null; } };

/** 이 기기에 남은 내 기록: { state, base, ranked, turned }. turned = 서버에서 받은 뒤 시즌이 바뀌어 새 기준가를 아직 모른다 */
export function mine(now = Date.now()) {
  const r = open(RANK), s = r && typeof r === 'object' ? C.restore(r.state) : null;
  if (s) return { state: s, base: r.base > 0 ? r.base : C.CONFIG.nav0, ranked: true, turned: seasonOf(r.at > 0 ? r.at : 0) !== seasonOf(now) };
  const solo = C.restore(open(SOLO));
  return solo ? { state: solo, base: C.CONFIG.nav0, ranked: false, turned: false } : null;
}
/** 카드 숫자. ret은 비율(−0.089 = −8.9%), 새 시즌 기준가를 모르면 null */
export function numbers(m, quotes = {}, fx = null) {
  const total = C.total(m.state, quotes, fx);
  return { level: C.level(total), bust: !!m.state.life?.bust, total, ret: m.turned ? null : C.nav(m.state, quotes, fx) / m.base - 1 };
}
/** 참가 중인 기록에 마지막으로 본 가격만 적어 둔다. 수량·현금은 서버가 준 그대로 두고, 나갔거나 다른 탭에서 바뀐 기록을 되살리지 않는다 */
export function keepPrices(state, quotes = {}, fx = null) {
  state = C.remember(state, quotes, fx);
  const r = open(RANK), P = r?.state?.pos;
  if (!P || typeof P !== 'object') return;
  let changed = false;
  for (const s of Object.keys(P)) { const x = state.pos[s]?.last; if (x > 0 && P[s] && x !== P[s].last) { P[s].last = x; changed = true; } }
  if (changed) try { box().setItem(RANK, JSON.stringify(r)); } catch {}
}
