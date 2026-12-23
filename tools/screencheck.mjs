// 화면 자동 점검: 크롬으로 모든 화면을 열어 오류·가로 넘침·단어 가운데 줄바꿈·안 뜨는 카드·실패한 자료 요청을 찾는다.
//   node tools/screencheck.mjs                                  → 테스트 사이트(예시 포트폴리오)
//   node tools/screencheck.mjs http://localhost:8788            → 다른 주소
//   옵션: --stocks CRCL,TEM  --widths 360,1280  --langs ko,en  --shots 폴더(화면 저장)
// 설치할 것 없음(Node 22+ · 크롬). 크롬 위치는 CHROME_PATH 로 바꿀 수 있다. 문제가 있으면 끝 코드 1.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const BASE = (args[0] && !args[0].startsWith('--') ? args[0] : 'https://test.my-fire-portfolio.pages.dev').replace(/\/$/, '');
const STOCKS = opt('stocks', 'CRCL,JOBY,SPCX,TEM').split(','), WIDTHS = opt('widths', '1280,390,360').split(',').map(Number), LANGS = opt('langs', 'ko,en').split(','), SHOTS = opt('shots', '');
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
if (!CHROME) { console.error('크롬을 찾지 못했어요. CHROME_PATH 를 정해 주세요.'); process.exit(2); }
const WRAP = readFileSync(new URL('./wrapcheck.js', import.meta.url), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const dir = mkdtempSync(path.join(tmpdir(), 'fpcheck-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-sandbox', '--hide-scrollbars', '--disable-gpu', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('크롬이 켜지지 않아요')), 20000).unref(); });
const ws = new WebSocket(wsUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const wait = new Map(), onEvent = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); if (m.error) w?.no(new Error(m.error.message)); else w?.ok(m.result); } else onEvent.get(m.sessionId)?.(m); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; wait.set(i, { ok, no }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); setTimeout(() => { if (wait.delete(i)) no(new Error(`응답 없음(25초): ${method} ${String(params.expression || '').slice(0, 60)}`)); }, 25000).unref(); });

const problems = new Map(); // 같은 문제는 한 번만, 나온 곳을 모아 보여 준다
const report = (kind, text, where) => { const k = `${kind} · ${text}`; if (!problems.has(k)) problems.set(k, new Set()); problems.get(k).add(where); };
let views = 0, limited = 0;

// 언어마다 창 하나로 종목·화면·폭을 차례로 본다(한 사람이 쓰는 것과 비슷하게 — 창을 많이 열면 서버의 '너무 많은 요청' 제한에 걸린다)
async function runTab(lang) {
  const { browserContextId } = await send('Target.createBrowserContext'); // 화면마다 저장 정보가 섞이지 않게
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  let where = `시작/${lang}`; const reqs = new Map();
  onEvent.set(s, (m) => {
    const p = m.params;
    if (m.method === 'Runtime.exceptionThrown') report('화면 오류', (p.exceptionDetails.exception?.description || p.exceptionDetails.text || '').split('\n').slice(0, 2).join(' ').slice(0, 200), where);
    if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, p.request.url);
    if (m.method === 'Network.responseReceived' && p.response.status === 429) { limited++; return; } // 점검이 너무 빨라 걸린 요청 제한 — 사이트 문제가 아니다
    if (m.method === 'Network.responseReceived' && p.response.status >= 400 && p.response.url.startsWith(BASE) && !p.response.url.includes('/api/options')) report('자료 요청 실패', `${p.response.status} ${p.response.url.replace(BASE, '').replace(/([?&])(t|v)=[^&]*/g, '')}`, where);
  });
  await Promise.all([send('Page.enable', {}, s), send('Runtime.enable', {}, s), send('Network.enable', {}, s)]);
  const size = (width) => send('Emulation.setDeviceMetricsOverride', { width, height: width < 700 ? 800 : 900, deviceScaleFactor: 1, mobile: width < 700 }, s);
  await size(WIDTHS[0]);
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const stuck = new Set(); // 한 번 끝까지 기다렸는데도 안 뜬 카드는 다음부터 기다리지 않는다(점검이 몇 분씩 늘어지지 않게)
  const settle = async (v, n) => {
    const left = () => ev(`[...document.querySelectorAll('#view-${v} .skeleton')].filter((e) => e.offsetParent).map((e) => e.closest('[id]')?.id || '')`);
    let L = [];
    for (let i = 0; i < n; i++) { L = (await left()).filter((x) => !stuck.has(x)); if (!L.length) return; await sleep(500); }
    L.forEach((x) => stuck.add(x));
  };
  const look = async (v, width) => {
      views++;
      const r = await ev(`(() => { const V = document.getElementById('view-${v}'), vis = (e) => e.offsetParent, nm = (e) => (e.closest('[id]')?.id || '') + ' ' + (e.innerText || '').trim().slice(0, 50).replace(/\\s+/g, ' ');
        const W = document.documentElement.clientWidth, over = document.documentElement.scrollWidth - W;
        return { over, wide: over > 1 ? [...V.querySelectorAll('*')].filter((e) => vis(e) && e.getBoundingClientRect().right > W + 1 && ![...e.children].some((c) => c.getBoundingClientRect().right > W + 1)).slice(0, 3).map(nm) : [],
          sk: [...V.querySelectorAll('.skeleton')].filter(vis).map(nm), bad: [...V.querySelectorAll('.card')].filter((e) => vis(e) && /\\b(NaN|undefined|Infinity|\\[object)/.test(e.innerText)).map((e) => e.id + ' ' + e.innerText.match(/.{0,25}(NaN|undefined|Infinity|\\[object).{0,25}/)?.[0]),
          fail: [...V.querySelectorAll('.card')].filter((e) => vis(e) && /불러오지 못했|가져오지 못했|Couldn.t load|Failed to load/.test(e.innerText)).map((e) => e.id + ' ' + e.innerText.match(/.{0,40}(불러오지 못했|가져오지 못했|Couldn.t load|Failed to load).{0,40}/)?.[0]),
          ko: document.documentElement.lang === 'en' || ${lang === 'en'} ? [...V.querySelectorAll('h3,p,span,b,small,button,li')].filter((e) => vis(e) && !e.closest('[data-noi18n],.nt,.nsum,.nm,.news-card,.kw-chip,#c-kwnews,#c-skwnews') && [...e.childNodes].some((n) => n.nodeType === 3 && /[가-힣]{2,}/.test(n.nodeValue))).slice(0, 8).map(nm) : [] }; })()`);
      if (r.over > 1) report('가로로 넘침', `${r.over}px ${r.wide.join(' | ')}`, where);
      r.sk.forEach((x) => report('계속 불러오는 중', x, where)); r.bad.forEach((x) => report('이상한 값', x, where)); r.fail.forEach((x) => report('카드가 비어 있음', x, where)); r.ko.forEach((x) => report('영어 화면에 한글', x, where));
      for (const x of await ev(WRAP.trim().replace(/;$/, '')) || []) report('단어 가운데 줄바꿈', x, where);
      if (SHOTS) { const h = Math.min(6000, await ev('document.body.scrollHeight')); const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } }, s); writeFileSync(path.join(SHOTS, where.replaceAll('/', '_') + '.jpg'), Buffer.from(data, 'base64')); }
  };
  try {
    const q = `?demo=1${lang === 'en' ? '&lang=en' : ''}`;
    await send('Page.navigate', { url: `${BASE}/${q}` }, s);
    for (let i = 0; i < 40 && !(await ev(`!!document.querySelector('#view-home .card h3')`).catch(() => false)); i++) await sleep(250);
    if (lang === 'en') for (let i = 0; i < 40 && !(await ev(`typeof window.__tr === 'function'`)); i++) await sleep(250); // 번역 사전을 다 받을 때까지
    for (const sym of STOCKS) {
      const crcl = sym === 'CRCL';
      await ev(`scrollTo(0, 0); document.querySelector('[data-tab="home"]')?.click(); document.querySelector('[data-stock="${sym}"]')?.click()`); await sleep(1500);
      for (const v of crcl ? ['home', 'crcl', 'earn', 'usdc', 'arc', 'news', 'flow', 'fire'] : ['home', 'sprice', 'searn', 'snews']) {
        where = `${sym}/${v}/${lang}`;
        await size(WIDTHS[0]);
        const opened = await ev(`(() => { const b = document.querySelector('${v === 'fire' ? '[data-go^="fire"]' : `[data-tab="${v}"], [data-go="${v}"], [data-go^="${v}:"]`}'); if (document.getElementById('view-${v}').hidden) b?.click(); return !document.getElementById('view-${v}').hidden; })()`);
        if (!opened) { report('화면이 안 열림', v, where); continue; }
        await settle(v, 40); // 불러오는 중이 사라질 때까지(최대 20초)
        for (const width of WIDTHS) {
          where = `${sym}/${v}/${width}/${lang}`; await size(width); await sleep(250);
          await ev(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 1200) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); })()`);
          await sleep(250);
          await settle(v, 20); // 넓은 화면·아래쪽 카드는 그때 받기 시작한다
          await look(v, width);
        }
      }
    }
  } catch (e) { report('점검 중 멈춤', String(e.message).slice(0, 160), where); }
  onEvent.delete(s);
  await send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
}

const t0 = Date.now();
await Promise.all(LANGS.map(runTab));
console.log(`\n${BASE} · 화면 ${views}개 점검(${Math.round((Date.now() - t0) / 1000)}초) · 문제 ${problems.size}가지${limited ? ` · 요청 제한에 걸린 요청 ${limited}번(점검이 빨라서 생김)` : ''}`);
for (const [k, w] of [...problems].sort()) console.log(`- ${k}\n    ${[...w].slice(0, 4).join(', ')}${w.size > 4 ? ` 외 ${w.size - 4}곳` : ''}`);
ws.close(); chrome.kill(); await sleep(500);
try { rmSync(dir, { recursive: true, force: true }); } catch { /* 크롬이 아직 쥐고 있으면 그대로 둔다 */ }
if (process.env.GITHUB_ACTIONS && problems.size) console.log(`::notice title=화면 점검::${[...problems].map(([k, w]) => `${k} (${[...w][0]}${w.size > 1 ? ` 외 ${w.size - 1}` : ''})`).join('%0A').slice(0, 3500)}`); // 실행 화면에서 로그인 없이도 보이게
process.exit(problems.size || !views ? 1 : 0);
