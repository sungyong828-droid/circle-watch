// 시세 묶음(/api/quote): 종목을 많이 담아도 빈 값이 없고, 서버가 한 번에 물어볼 수 있는 수(50)를 넘지 않는다.  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';

let mode = 'ok', n = 0, asked = [];
const hit = () => { if (++n > 50) throw new Error('Too many subrequests'); };
globalThis.caches = { default: { match: async (q) => { hit(); return mode === 'rest' && /nasdaq-rest/.test(q.url) ? new Response('1') : undefined; }, put: async () => hit() } };
globalThis.fetch = async (u) => {
  u = String(u); hit(); asked.push(u); await new Promise((r) => setTimeout(r, 1));
  if (/nasdaq/.test(u)) return mode === 'fail' ? new Response('x', { status: 503 }) : Response.json({ data: /(VOO|SCHD|QQQ).*stocks/.test(u) ? null : { primaryData: { lastSalePrice: '$10', netChange: '1', percentageChange: '1%' }, marketStatus: 'Open' } });
  return Response.json({ chart: { result: [{ meta: { regularMarketPrice: 10, regularMarketTime: 1e9, chartPreviousClose: 9 }, timestamp: [], indicators: { quote: [{}] } }] } });
};
const { buildQuote, handleQuote } = await import('../worker/news-proxy.js');
const L = 'KO,PEP,BRK.B,VOO,SCHD,QQQ,AAPL,MSFT,AMD,MU,HOOD,COIN'.split(',');
const run = async (m, k, only) => { mode = m; n = 0; asked = []; return buildQuote(L.slice(0, k), only); };

test('종목을 12개까지 더 담아도 빈 값이 없다(Nasdaq이 될 때 · 쉬는 중일 때)', async () => {
  for (const m of ['ok', 'rest']) for (const k of [0, 4, 6, 12]) { const q = await run(m, k); assert.deepEqual(Object.keys(q).filter((x) => q[x] == null), [], `${m} ${k}`); assert.equal(Object.keys(q).length, 10 + k); assert.ok(n <= 44, `${m} ${k}: ${n}번`); }
});
test('Nasdaq이 막 끊긴 순간에도 보유 종목이 앞에 있으면 채워지고 한도를 넘지 않는다', async () => {
  for (const k of [0, 4, 6, 8]) { const q = await run('fail', k); assert.deepEqual(Object.keys(q).filter((x) => q[x] == null), [], String(k)); assert.ok(n <= 44, String(n)); }
  await run('fail', 12); assert.ok(n <= 46, String(n));
});
test('b=0은 물어본 종목만, 보유 종목(앞쪽)이 12개 안에 들고, BRK.B도 찾는다', async () => {
  const q = await run('rest', 3, true); assert.deepEqual(Object.keys(q).sort(), ['BRK.B', 'KO', 'PEP', 'at']); assert.equal(q['BRK.B'].symbol, 'BRK.B'); assert.ok(asked.some((u) => u.includes('BRK-B')));
  mode = 'rest'; n = 0; const c = { match: async () => undefined, put: async () => {} }, ask = async (x) => (await handleQuote(new URL('https://x.test/api/quote?x=' + x), c, {}, { waitUntil: () => {} })).json();
  const j = await ask(['ZM', ...L].join(',')); assert.ok(j.ZM?.price); assert.equal('COIN' in j, false); n = 0; assert.ok((await ask('')).CRCA.price);
});
