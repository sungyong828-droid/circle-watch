// 파이어 생존기 — 종목 검색(한글 이름·영어 이름·종목코드). 목록은 처음 검색할 때 한 번만 받는다.
let list = null, loading = null;
const byS = new Map();
const norm = (s) => String(s || '').normalize('NFC').toUpperCase().replace(/[\s.\-/·&,()\p{Cf}]/gu, '');
const getJson = async (u, ms = 15000) => { const r = await fetch(u, { signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };

/** 한국(krx + 우선주·ETN 등) + 미국(하루 한 번 새로 받은 목록, 안 되면 미리 넣어 둔 목록) */
export function load() {
  return (loading ||= (async () => {
    const [kr, more, en, us] = await Promise.all([
      getJson('assets/krx.json'), getJson('assets/krx-more.json'), getJson('assets/krx-en.json').catch(() => ({})),
      getJson('/api/game/us', 20000).then((j) => j.list).catch(() => null).then((L) => (Array.isArray(L) && L.length > 5000 ? L : getJson('assets/us-stocks.json'))),
    ]);
    const gone = new Set(more.gone), out = [];
    const add = (s, n, e, x, k, cap) => { const it = { s, n, e: e || '', x, k: k || '', cap: cap || 0, a: norm(s.replace(/\.(KS|KQ)$/, '')), b: norm(n), c: norm(e) }; out.push(it); byS.set(s, it); };
    for (const [code, name, mk, cap, k] of kr) if (!gone.has(code)) add(`${code}.${mk}`, name, en[code], mk === 'KQ' ? 'KOSDAQ' : 'KOSPI', k, cap);
    for (const [code, name, mk, cap, k, e] of more.add) add(`${code}.${mk}`, name, e, mk === 'KQ' ? 'KOSDAQ' : 'KOSPI', k, cap);
    for (const [s, name, x, etf] of us) add(s, name, '', x, etf ? 'E' : '', 0);
    list = out;
    return out;
  })().catch((e) => { loading = null; throw e; }));
}
export const info = (s) => byS.get(s) || null;
export const ready = () => !!list;

function local(q) {
  const t = norm(q);
  if (!t) return [];
  const word = new RegExp('(^|[\\s(&-])' + q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), out = [];
  for (const it of list) {
    const s = it.a === t || it.b === t ? 0 : it.c === t ? 0.2 : it.a.startsWith(t) ? (t.length >= 2 || it.a.length < 3 ? 1 : 2.6) : it.b.startsWith(t) ? 1.2 : it.c.startsWith(t) ? 1.4 : word.test(it.n) || word.test(it.e) ? 2 : it.b.includes(t) || it.c.includes(t) ? 3 : t.length >= 3 && it.a.includes(t) ? 4 : -1;
    if (s >= 0) out.push([s, it]);
  }
  return out.sort((x, y) => x[0] - y[0] || y[1].cap - x[1].cap || (x[1].k ? 1 : 0) - (y[1].k ? 1 : 0) || x[1].n.length - y[1].n.length || (x[1].s < y[1].s ? -1 : 1));
}
/**
 * 검색. 목록에서 바로 찾고(onFirst로 먼저 보여 줌), 미국 종목은 기존 /api/lookup 결과로 순서와 한글 이름을 보탠다.
 * 돌려주는 값: [{ s, n, e, x, k, ko }]  ko = 한글 별칭(애플 등)
 */
export async function search(q, onFirst) {
  await load();
  const L = local(q), first = L.map(([, it]) => it);
  if (/^\d/.test(q.trim()) || !/^[\p{L}\p{N}\s.&'’-]+$/u.test(q.trim())) return first; // 이름·종목코드에 없는 글자가 섞였으면 서버에 묻지 않는다
  onFirst?.(first);
  const han = /[가-힣ㄱ-ㅎ]/.test(q), r = await getJson('/api/lookup?q=' + encodeURIComponent(q.trim().slice(0, 40)), 8000).catch(() => null);
  let hits = r?.results || [];
  if (han && !hits.some((x) => byS.has(x.symbol) && !/\.(KS|KQ)$/.test(x.symbol))) hits = hits.concat(((await why(q)).us || []).map((x) => ({ symbol: x.s, kr: x.n }))); // 기존 검색이 모르는 한글 이름의 미국 종목
  const up = hits.map((x) => ({ it: byS.get(x.symbol), ko: typeof x.kr === 'string' ? x.kr.slice(0, 40) : '' })).filter((x) => x.it);
  if (!up.length) return first;
  const t = norm(q), top = (x) => (x.ko && norm(x.ko) === t) || x.it.a === t;
  const seen = new Set(), out = [], push = (it, ko) => { if (!seen.has(it.s)) { seen.add(it.s); out.push(ko ? { ...it, ko } : it); } };
  L.filter(([s]) => s < 1).forEach(([, it]) => push(it, up.find((x) => x.it === it)?.ko));
  up.filter(top).forEach((x) => push(x.it, x.ko));
  if (han) L.filter(([s]) => s < 2).forEach(([, it]) => push(it)); // 한글이면 한국 종목 먼저
  up.forEach((x) => push(x.it, x.ko));
  first.forEach((it) => push(it));
  return out;
}
const asked = new Map(); // 같은 검색어를 두 번 묻지 않는다
export function why(q) {
  const k = q.trim().slice(0, 30);
  if (!asked.has(k)) asked.set(k, getJson('/api/game/why?q=' + encodeURIComponent(k), 9000).catch(() => { asked.delete(k); return { why: 'none' }; }));
  return asked.get(k);
}
