// 파이어 생존기 — 악용 막기에 쓰는 작은 도구: 불편한 아이디 거르기, 인터넷 주소 묶기

// 뻔한 욕설과 그것을 돌려 쓴 꼴. 다 막을 수는 없으므로 나머지는 신고(여러 명이면 자동으로 가림)와 관리자 화면이 맡는다.
// 평범한 말이 걸리지 않게 앞뒤 글자를 본다: 날씨벌써·즉시발송·출시발표·새끼고양이·투자살려·꼭꼭씹어·Essex·Fukuoka
const KO = /[씨씌쒸쓰쉬싀][발팔빨]|(?<!날)씨벌|씨바(?!스)|시발(?!점|역|자|행|매|송|표|급|전|생|사|견|레)|[병븅빙]신(?!년)|병쉰|[개걔게]새[끼키]|개색[끼기]|개쉐|[좆좃]|존나|썅|쌍[년놈]|미친[년놈]|씹(?!어|는|을)|(?<!이)십새|창[녀년]|느금|니[애에]미|[엠엄]창|지랄|섹[스쓰수]|쎅|야동|강간|(?<!투)자살|한남충|맘충|틀딱|짱깨|쪽[바빠]리|일베|(?<!\d)18놈/;
const EN = /f+u+c*k+(?!u)|f+v+c*k|phuck|b+i+t+c+h|cunt|nigg|^niga|faggot|porn|pussy|whore|slut|penis|vagina|(?<![gd])rape(?!r|s)|asshole|(?<!k)shit|hitler|nazi|(?<!es|us|le)sex|s+h?i+[bv]al|byungsin|gaesa?ek/;
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };
export function rude(v) {
  const s = v.toLowerCase(), leet = s.replace(/[013457]/g, (c) => LEET[c]);
  const ko = [s, s.replace(/[^가-힣]/g, '')], en = [s, s.replace(/[^a-z]/g, ''), leet, leet.replace(/[^a-z]/g, '')]; // 씨1발·f1u2c3k처럼 사이에 끼워 넣은 것도 본다
  return ko.some((x) => KO.test(x) || KO.test(x.replace(/(.)\1+/g, '$1'))) || en.some((x) => EN.test(x));
}

/** 한 집·한 회사를 하나로 보는 주소. IPv6는 한 사람이 뒤쪽 숫자를 마음대로 바꿀 수 있어서 앞 네 칸(/64)만 쓴다 */
export function netOf(ip) {
  const s = String(ip || 'unknown');
  if (!s.includes(':') || /^::ffff:/i.test(s)) return s.replace(/^::ffff:/i, '');
  const [a, b] = s.toLowerCase().split('::'), L = a ? a.split(':') : [], R = b ? b.split(':') : [];
  const full = b === undefined ? L : [...L, ...Array(Math.max(0, 8 - L.length - R.length)).fill('0'), ...R];
  return full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':') + '::';
}
/** 이 날이 든 주의 월요일(한국 날짜) */
export const weekOf = (day) => { const t = Date.parse(day + 'T00:00:00Z'); return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10); };
