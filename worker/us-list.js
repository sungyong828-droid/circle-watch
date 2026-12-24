// 미국 상장 종목 목록: Nasdaq Trader 공개 파일(nasdaqlisted.txt · otherlisted.txt)을 게임 검색용으로 줄인다.
// 뺀 것: 시험용 종목(Test Issue=Y) · 워런트 · 유닛 · 권리 · 채권(노트) · 우선주. 장외시장(OTC)은 이 파일에 원래 없다.
export const US_FILES = ['https://www.nasdaqtrader.com/dynamic/SymDir/nasdaqlisted.txt', 'https://www.nasdaqtrader.com/dynamic/SymDir/otherlisted.txt'];
const EX = { N: 'NYSE', A: 'NYSE American', P: 'NYSE Arca', Z: 'Cboe', V: 'IEX', F: 'TXSE', M: 'NYSE Texas' };
const TICK = /^[A-Z]{1,5}(\.[A-Z])?$/;
const DROP = /\bwarrants?\b|\bpreferred\b|\bpreference\b|\bpfd\b|\bdebentures?\b|\bsubordinated\b|\bsenior notes?\b|\bnotes? due\b|\bbonds? due\b|\d(?:\.\d+)?\s?%/i;
const UNIT = /\bunits?\b/i, UNIT_OK = /common units|limited partner|partnership|depositary units|units of beneficial/i;
const RIGHT = /\brights?\b/i, RIGHT_OK = /purchase rights?|(?:and|with) [\w\s]*rights?|depositary/i;
const TAIL = /\s*[-–]?\s*\b(?:(?:new )?(?:class [a-z] )?(?:common|ordinary|capital) (?:stock|shares?)|common shares? of beneficial interest|(?:sponsored )?american deposit[ao]ry (?:shares?|receipts?)|depositary shares?|common units?|sponsored adr|ads|adr)\b.*$/i;
export const cleanUs = (n) => { const t = String(n || '').replace(/\s+/g, ' ').trim(); const c = t.replace(TAIL, '').replace(/\s+sponsored$/i, '').replace(/[\s,–-]+$/, '').trim(); return (c.length >= 2 ? c : t).slice(0, 70); };

/** 글자 두 묶음 → [[티커, 이름, 거래소, 1(ETF일 때)], …] 티커순 */
export function parseUs(nasdaqTxt, otherTxt) {
  const out = new Map();
  const add = (sym, name, ex, etf, test) => {
    if (test !== 'N' || !TICK.test(sym) || !name || out.has(sym)) return;
    if (etf !== 'Y' && (DROP.test(name) || (UNIT.test(name) && !UNIT_OK.test(name)) || (RIGHT.test(name) && !RIGHT_OK.test(name)))) return;
    out.set(sym, etf === 'Y' ? [sym, name.replace(/\s+/g, ' ').trim().slice(0, 70), ex, 1] : [sym, cleanUs(name), ex]);
  };
  for (const l of nasdaqTxt.split('\n')) { const c = l.split('|'); if (c.length >= 8 && c[0] !== 'Symbol') add(c[0], c[1], 'NASDAQ', c[6], c[3]); }
  for (const l of otherTxt.split('\n')) { const c = l.split('|'); if (c.length >= 8 && c[0] !== 'ACT Symbol') add(c[0], c[1], EX[c[2]] || '', c[4], c[6]); }
  return [...out.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}
