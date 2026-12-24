// 파이어 생존기 — 한국·미국 정규장이 열렸는지, 다음에 언제 열리는지(화면도 서버도 쓸 수 있는 순수 계산)
// 실제로 체결할 때는 이 달력과 시세 자료의 '정규장' 표시가 둘 다 맞아야 한다(game-core.js canTrade).
// 휴장일은 2027년 말까지 넣어 두었다. 출처: NYSE 휴장·조기 마감 달력(2026~2028), 한국 2027년 월력요항·한국거래소 연말 휴장 안내
const KR_OFF = new Set(['2026-12-25', '2026-12-31', '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-03', '2027-05-05', '2027-05-13', '2027-07-19', '2027-08-16',
  '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-04', '2027-10-11', '2027-12-27', '2027-12-31']);
const US_OFF = new Set(['2026-12-25', '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24']);
const US_HALF = new Set(['2026-12-24', '2027-11-26']); // 오후 1시에 끝나는 날
const KR_LATE = new Set(['2027-01-04']); // 새해 첫 거래일은 10시에 연다
export const CALENDAR_UNTIL = '2027-12-31';

const M = {
  KR: { tz: 'Asia/Seoul', off: KR_OFF, hours: (d) => [KR_LATE.has(d) ? 600 : 540, 930] },
  US: { tz: 'America/New_York', off: US_OFF, hours: (d) => [570, US_HALF.has(d) ? 780 : 960] },
};
const FMT = {};
/** 어떤 시각을 그 나라의 날짜·분으로 */
function local(ms, tz) {
  FMT[tz] ||= new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(FMT[tz].formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { d: `${p.year}-${p.month}-${p.day}`, m: +p.hour * 60 + +p.minute };
}
const addDay = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const weekend = (d) => [0, 6].includes(new Date(d + 'T12:00:00Z').getUTCDay());
/** 그 나라 날짜·분 → 시각(ms). 서머타임까지 맞게 두 번 맞춘다 */
function at(d, m, tz) {
  const want = Date.parse(d + 'T00:00:00Z') + m * 60e3;
  let t = want;
  for (let i = 0; i < 2; i++) { const L = local(t, tz); t += want - (Date.parse(L.d + 'T00:00:00Z') + L.m * 60e3); }
  return t;
}
export const marketOf = (sym) => (/\.(KS|KQ)$/.test(sym) ? 'KR' : 'US');

/** { open, closes: 오늘 닫는 시각, next: 다음에 여는 시각, half: 일찍 닫는 날, auction: 한국 마감 동시호가 */
export function session(mk, now = Date.now()) {
  const { tz, off, hours } = M[mk], L = local(now, tz);
  const trading = (d) => !weekend(d) && !off.has(d);
  if (trading(L.d)) {
    const [o, c] = hours(L.d);
    if (L.m >= o && L.m < c) return { open: true, closes: at(L.d, c, tz), next: null, half: mk === 'US' && c === 780, auction: mk === 'KR' && L.m >= 920 };
    if (L.m < o) return { open: false, closes: null, next: at(L.d, o, tz), half: false, auction: false };
  }
  let d = L.d;
  do d = addDay(d, 1); while (!trading(d));
  return { open: false, closes: null, next: at(d, hours(d)[0], tz), half: false, auction: false };
}
