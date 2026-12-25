// 파이어 생존기 — 시즌 날짜(화면도 서버도 쓰는 순수 계산)
// 시즌은 석 달(1·4·7·10월 1일)이고 한국 시각 오전 7시에 바뀐다. 미국장이 끝난 뒤, 한국장이 열리기 전이라 거래 도중에 바뀌지 않는다.
// 시즌 1은 2027년 1월 1일. 그 전은 시즌 0(연습 시즌). 자산과 칭호는 시즌이 바뀌어도 이어지고, 수익률만 새로 센다.
const KST = 9 * 3600e3, TURN = 7 * 3600e3;
/** 시즌 n이 시작하는 시각. n = 1 → 2027-01-01 07:00(한국) */
export const startOf = (n) => Date.UTC(2027, (n - 1) * 3, 1) - KST + TURN;
export function seasonOf(now = Date.now()) {
  if (now < startOf(1)) return 0;
  const d = new Date(now + KST - TURN);
  return (d.getUTCFullYear() - 2027) * 4 + Math.floor(d.getUTCMonth() / 3) + 1;
}
/** 다음 시즌까지 남은 날(오늘 끝나면 1) */
export const daysLeft = (now = Date.now()) => Math.max(1, Math.ceil((startOf(seasonOf(now) + 1) - now) / 864e5));
