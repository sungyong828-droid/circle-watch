// 파이어 생존기 — 가격을 얼마나 자주 받을지(서버 부하 줄이기). 화면도 시험도 쓸 수 있는 순수 계산
// 무료 서버는 하루 요청 수가 정해져 있고 Fire Portfolio 전체가 함께 쓴다. 그래서 꼭 필요할 때만 받는다. 주문할 때는 이와 상관없이 늘 새로 받는다.
import { session } from './game-market.js';

export const HOT_MS = 120e3; // 종목 화면을 연 뒤 이만큼은 10초마다
export const SLOW_MS = 60e3; // 서버가 '바쁨'이라고 알리면 모두 이 간격으로
const SETTLE_MS = 600e3; // 장이 끝나고 이만큼 지난 가격이면 그날 종가로 본다(끝난 직후에는 조금 더 바뀔 수 있다)
const VISIT_MS = 600e3; // 닫힌 장이라도 이보다 묵은 채로 화면을 다시 열면 한 번 새로 받는다(장 전·장 후 참고 가격)

/** 열린 장에서 받는 간격. where: 'stock' 보고 있는 종목 · 'list' 검색 목록 · 'hold' 가진 종목 */
export function every(where, watched, load = 0) {
  if (load > 0) return SLOW_MS;
  if (where === 'stock') return watched < HOT_MS ? 10e3 : 30e3;
  return where === 'list' ? 30e3 : 60e3;
}
/** 닫힌 장의 가격 q가 더 바뀌지 않을 값인가: 지금과 같은 '닫힌 기간'에, 장이 끝나고 충분히 지나 받았다 */
export function settled(mk, q, now) {
  const a = session(mk, q.got), b = session(mk, now);
  return !a.open && !b.open && a.next === b.next && !session(mk, q.got - SETTLE_MS).open;
}
/** 다시 받을 때가 되려면 마지막으로 물어본 뒤 얼마나 지나야 하나(ms). Infinity = 받을 필요 없음
 *  open: 장이 열렸나 · err: 지난번 못 받은 이유 · fails: 연달아 실패한 횟수 · visit: 화면을 연 시각(서버 시계) */
export function gap({ mk, q, err, open, gapMs, fails = 0, visit = 0, now }) {
  const back = fails > 0 ? Math.min(120e3, 10e3 * 2 ** (fails - 1)) : 0; // 못 받으면 10초 → 20초 → 40초 … 2분까지 늘려 가며 다시 묻는다
  if (err === 'fail') return Math.max(10e3, back);
  if (err) return 300e3; // 없는 종목·장외 종목은 곧 바뀌지 않는다
  if (!q) return 10e3;
  if (open) return Math.max(gapMs, back, q.open === false ? 60e3 : 0); // 달력으로는 열렸는데 시세가 닫혀 있으면(갑작스러운 휴장) 천천히
  if (!settled(mk, q, now)) return Math.max(120e3, back);
  return visit - q.got > VISIT_MS ? Math.max(10e3, back) : Infinity;
}
