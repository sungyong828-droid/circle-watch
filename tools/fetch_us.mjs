// 미국 종목 목록 → assets/us-stocks.json (게임 검색용 예비 목록)
//   node tools/fetch_us.mjs
// 평소에는 서버(/api/game/us)가 하루 한 번 새로 받고, 못 받을 때만 이 파일을 쓴다.
import { writeFileSync } from 'node:fs';
import { US_FILES, parseUs } from '../worker/us-list.js';
const [a, b] = await Promise.all(US_FILES.map((u) => fetch(u, { signal: AbortSignal.timeout(40000) }).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); })));
const L = parseUs(a, b);
if (L.length < 8000) throw new Error('목록이 너무 짧아요(' + L.length + ') — 저장하지 않음');
const f = new URL('../assets/us-stocks.json', import.meta.url), s = JSON.stringify(L);
writeFileSync(f, s);
console.log(`미국 ${L.length}개(주식 ${L.filter((x) => !x[3]).length} · ETF ${L.filter((x) => x[3]).length}) → assets/us-stocks.json (${s.length >> 10} KB)`);
