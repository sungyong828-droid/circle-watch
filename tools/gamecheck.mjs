// 게임(/game) 화면 자동 점검: 처음 화면 → 이야기 → 검색 → 사기 → 칭호 상승 → 팔기까지 직접 눌러 보며 문제를 찾는다.
//   python build.py → node tools/devserver.mjs → node tools/gamecheck.mjs http://localhost:8788 [--shots 폴더]
// 시세는 점검용 가짜 값으로 바꿔치기한다(장이 닫힌 시간에도 거래를 시험하고, 시세 제공처에 부담을 주지 않으려고).
//   --real: 아이디·주문을 가짜 응답 대신 그 사이트의 서버로 보낸다. 아이디가 진짜로 만들어지므로 내 컴퓨터의 확인용 서버에서만 쓴다.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const BASE = (args[0] && !args[0].startsWith('--') ? args[0] : 'https://test.my-fire-portfolio.pages.dev').replace(/\/$/, '');
const WIDTHS = opt('widths', '360,390,1280').split(',').map(Number), LANGS = opt('langs', 'ko,en').split(','), SHOTS = opt('shots', ''), SCALE = +opt('scale', '1');
const REAL = args.includes('--real'), PARTS = opt('parts', 'story,trade,keep,level,rest,account,rank,cal').split(',');
if (REAL && !/^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE + '/')) { console.error('--real 은 내 컴퓨터의 확인용 서버에서만 쓸 수 있어요.'); process.exit(2); }
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
if (!CHROME) { console.error('크롬을 찾지 못했어요. CHROME_PATH 를 정해 주세요.'); process.exit(2); }
const WRAP = readFileSync(new URL('./wrapcheck.js', import.meta.url), 'utf8').trim().replace(/;$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

// 가짜 시세: 2026-12-28(월) 한국장·12-29 미국장 시간으로 맞춘다. __m.px 로 가격을, __m.at 으로 시각을 바꾼다
const MOCK = `(() => {
  const real = window.fetch.bind(window), base = +sessionStorage.getItem('__at') || Date.parse('2026-12-28T15:00:00Z'), t0 = Date.now();
  const m = (window.__m = { at: base, calls: 0, px: { 'AAPL': 250, 'SOXL': 40, 'NVDA': 180, '005930.KS': 80000, '000660.KS': 300000, 'TSLA': 400, 'SCHD': 28, 'QQQ': 600 }, open: true });
  window.fetch = (u, o) => {
    const url = String(u);
    if (url.startsWith('/api/game/quote')) {
      m.calls++;
      if (m.rest) return Promise.resolve(new Response(JSON.stringify({ error: 'rest', until: m.at + (Date.now() - t0) + 9 * 3600e3 }), { status: 503 }));
      const now = m.at + (Date.now() - t0), q = {};
      for (const s of decodeURIComponent(url.split('s=')[1].split('&')[0]).split(',')) { const p = m.px[s] ?? 10; q[s] = { p, prev: p * 0.985, cur: /K[SQ]$/.test(s) ? 'KRW' : 'USD', t: now - 1500, open: m.open, rt: true, halt: false, ...(m.open && url.includes('&b=' + encodeURIComponent(s)) ? { book: { a: [1, 2, 3, 4, 5].map((i) => [p + i * 100, i * 1111]), b: [0, 1, 2, 3, 4].map((i) => [p - i * 100, 5000 - i * 900]) } } : {}), ex: 'NMS', name: s, got: now - 300, ...(m.ext ? { ext: { p: p * 1.01, k: 'post' } } : {}) }; }
      return Promise.resolve(new Response(JSON.stringify({ now, q, fx: { r: 1450, t: now - 1000, got: now } }), { status: 200, headers: m.load ? { 'x-game-load': '1' } : {} }));
    }
    if (!${REAL} && url.startsWith('/api/game/rank')) return new Promise((r) => setTimeout(r, 200)).then(() => {
      m.ranks = (m.ranks || 0) + 1; if (m.board === 'fail') return new Response('x', { status: 500 });
      const id = decodeURIComponent(url.split('n=')[1] || ''), now = Date.now(), N = ['월급루팡', 'HoldToWin10', '<b>x</b>', '차트보는고양이집사님', 'WWWWWWWWWW'].map((x) => (document.documentElement.lang === 'en' ? x.replace(/[가-힣]+/, 'ChartCat') : x).slice(0, 10)), P = (n, i, r, t, k = 1) => [n, N[i % 5] + (i > 4 ? i : ''), r, t, k];
      const top = [Array.from({ length: 10 }, (_, i) => P(i === 4 ? 4 : i + 1, i, 12.3456 / (i === 4 ? 4 : i + 1), 2.34e9 / (i + 1), 1)).map((x) => [x[0], x[1].slice(0, 10), x[2], Math.round(x[3]), 1]), [P(1, 3, 0.714, 5.8e8, 6), P(2, 0, -0.227, 78e6, 14)]];
      if (m.board === 'empty') return new Response(JSON.stringify({ ok: true, at: now, season: 0, n: [0, 0], top: [[], []], me: null }));
      const L = 0, near = [[1231, 'NearA', -0.0112, 1.02e8, 1], [1232, 'NearB', -0.0113, 98e6, 1], [1233, id, -0.0114, 98860000, 1], [1233, 'NearC', -0.0114, 3.1e8, 1], [1235, 'NearD', -0.0118, 2e9, 1]];
      const me = !id || m.board === 'soon' ? null : m.board === 'first' ? { league: 0, n: 1, i: 0, from: 0, near: [[1, id, 13.5, 2.2e9, 1], ...top[0].slice(0, 2).map((x) => [x[0] + 1, ...x.slice(1)])] } : { league: L, n: 1233, i: 1232, from: 1230, near };
      if (m.board === 'first') top[0] = [me.near[0], ...top[0].slice(0, 9).map((x) => [x[0] + 1, ...x.slice(1)])];
      return new Response(JSON.stringify({ ok: true, at: m.board === 'first' ? now - 3 * 36e5 : now - 4 * 60e3, season: m.board === 'first' ? 1 : 0, n: [12345, 131], top, me }));
    });
    const act = ${REAL} ? null : ['me', 'join', 'login', 'logout', 'code', 'order', 'event', 'cal', 'delete', 'report'].find((a) => url === '/api/game/' + a);
    if (act) return (async () => {
      const C = await import('/assets/game-core.js'), b = o?.body ? JSON.parse(o.body) : {}, now = m.at + (Date.now() - t0), out = (x) => new Response(JSON.stringify(x)), K = '__acc', A = JSON.parse(sessionStorage.getItem(K) || 'null'), keep = (x) => sessionStorage.setItem(K, JSON.stringify(x)), pub = (x) => ({ nick: x.nick, league: x.league || 0, tries: x.tries || 1, state: x.state });
      await new Promise((r) => setTimeout(r, 250));
      if (act === 'join') { if (b.nick === 'taken') return out({ ok: false, why: 'taken' }); const x = { nick: b.nick, in: true, code: 'FIRE-7K2M-91QX-4DWT'.replace('1', '3'), state: C.newGame(C.CONFIG, now) }; keep(x); return out({ ok: true, code: x.code, me: pub(x) }); }
      if (act === 'login') { if (!A || b.code.toUpperCase() !== A.code) return out({ ok: false, why: 'nocode' }); keep({ ...A, in: true }); return out({ ok: true, me: pub(A) }); }
      const L = await import('/assets/game-life.js'), X = [['2027-01-16', 'friend'], ['2027-02-14', 'mom'], ['2027-03-09', 'boss']], day = L.kstDay(now), CN = JSON.parse(sessionStorage.getItem('__n') || '{"rent@2027-01-01":[812,341,81],"friend@2027-01-16":[9120,204,1377]}');
      if (act === 'cal') return m.calFail ? new Response('x', { status: 500 }) : out({ ok: true, today: day, season: day < '2027-01-01' ? 0 : 1, left: 90, lab: true, x: X.map(([d, k]) => (d <= day ? { d, k } : { d })), n: Object.fromEntries(Object.entries(CN).filter(([k]) => k.split('@')[1] <= day)) });
      if (!A?.in) return out({ ok: false, why: 'auth' });
      if (act === 'report') { m.told = m.told || new Set(); if (m.told.has(b.nick)) return out({ ok: false, why: 'dup' }); if (m.told.size >= 1) return out({ ok: false, why: 'many' }); m.told.add(b.nick); return out({ ok: true }); }
      if (act === 'delete') { if (b.nick !== A.nick) return out({ ok: false, why: 'mismatch' }); keep(null); return out({ ok: true }); }
      if (act === 'event' && b.how === 'again') { const x = { ...A, league: 1, tries: 2, state: { ...C.newGame(C.CONFIG, now), life: L.newLife(day) } }; keep(x); return out({ ok: true, me: pub(x) }); }
      if (act === 'event') {
        const V = { q: { AAPL: { p: m.px.AAPL, cur: 'USD' } }, fx: 1450 }, a = L.parse(b.id).a; let st = A.state, more = {}, y;
        if (b.how === 'sell') { const p = m.px[b.sym], qty = L.sellQty(st, b.sym, a - st.cash, p * 1450), z = C.sell(st, { sym: b.sym, ratio: Math.min(1, qty / st.pos[b.sym].q), quote: { p, cur: 'USD', t: now, got: now, open: true }, fx: { r: 1450, t: now }, clock: { now, open: true } }); if (!z.ok) return out({ ok: false, why: z.why, me: pub(A) }); st = z.state; more.sold = { sym: b.sym, qty: z.qty, price: z.price, gross: z.gross, gain: z.gain }; }
        y = b.how === 'no' ? L.refuse(st, b.id) : L.pay(st, b.id, V, now, { o: b.how === 'sell' ? 1 : 0 }); if (!y.ok) return out({ ok: false, why: y.why, me: pub(A) });
        const c = (CN[b.id] || [0, 0, 0]).slice(); c[b.how === 'no' ? 2 : b.how === 'sell' ? 1 : 0]++; sessionStorage.setItem('__n', JSON.stringify({ ...CN, [b.id]: c })); keep({ ...A, state: y.state });
        return out({ ok: true, ...more, paid: b.how !== 'no', more: false, tag: !!y.tag, bust: !!y.bust, n: c, me: { ...pub(A), state: y.state }, news: [] });
      }
      if (act === 'me') { const z = L.settle(A.state, now, (d) => X.find((v) => v[0] === d)?.[1] || null, { q: {}, fx: 1450 }); keep({ ...A, state: z.state }); return out({ ok: true, me: { ...pub(A), state: z.state }, news: z.news }); }
      if (act === 'logout') { keep({ ...A, in: false }); return out({ ok: true }); }
      if (act === 'code') { keep({ ...A, code: 'FIRE-WWWW-MMMM-QQQQ' }); return out({ ok: true, code: 'FIRE-WWWW-MMMM-QQQQ' }); }
      if (act === 'order') { m.orders = (m.orders || 0) + 1; const p = m.px[b.sym] ?? 10, q = { p, prev: p * 0.985, cur: 'USD', t: now - 1500, got: now, open: m.open, rt: true, name: b.sym }, fx = { r: 1450, t: now - 1000, got: now }, x = C[b.side](A.state, { ...b, name: b.sym, quote: q, fx, clock: { now, open: m.open } }); if (!x.ok) return out({ ok: false, why: x.why, q, fx, me: pub(A) }); keep({ ...A, state: x.state }); return out({ ok: true, r: { side: b.side, amount: b.amount, qty: x.qty, gross: x.gross, gain: x.gain, price: x.price }, q, fx, me: pub({ ...A, state: x.state }) }); }
      return out({ ok: true, me: pub(A) });
    })();
    if (url.startsWith('/api/chart')) { const L = []; for (let i = 0; i < 60; i++) L.push([Date.parse('2026-12-28T14:35:00Z') + i * 60e3 * 5, 245 + Math.sin(i / 6) * 3 + i / 12]); return Promise.resolve(new Response(JSON.stringify({ points: L }))); }
    return real(u, o);
  };
})();`;
const SAVE = (cash, extra = {}) => JSON.stringify({ v: 1, cash, units: 100000, pos: {}, log: [], paidIn: 1e8, born: 1766600000000, ...extra });

const dir = mkdtempSync(path.join(tmpdir(), 'fpgame-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-sandbox', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('크롬이 켜지지 않아요')), 20000).unref(); });
const ws = new WebSocket(wsUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const wait = new Map(), onEvent = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); if (m.error) w?.no(new Error(m.error.message)); else w?.ok(m.result); } else onEvent.get(m.sessionId)?.(m); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const i = ++id; wait.set(i, { ok, no }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); setTimeout(() => { if (wait.delete(i)) no(new Error('응답 없음: ' + method)); }, 25000).unref(); });
const problems = new Map(), report = (kind, text, where) => { const k = `${kind} · ${text}`; if (!problems.has(k)) problems.set(k, new Set()); problems.get(k).add(where); };
let views = 0;

// part: story(이야기·검색) · trade(거래·닫힌 장) · keep(보유·도구·다른 메뉴) · level(칭호) · pause(가려지면 멈춤) — 서로 독립이라 창을 나눠 동시에 돈다
async function run(width, lang, part) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  let where = `${part}/${width}/${lang}`;
  onEvent.set(s, (m) => {
    const p = m.params;
    if (m.method === 'Runtime.exceptionThrown') report('화면 오류', (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 2).join(' ').slice(0, 220), where);
    if (m.method === 'Log.entryAdded' && /Content Security|TrustedHTML|Refused/i.test(p.entry.text)) report('보안 설정에 막힘', p.entry.text.slice(0, 200), where);
    if (m.method === 'Network.responseReceived' && p.response.status >= 400) report('자료 요청 실패', `${p.response.status} ${p.response.url.replace(BASE, '')}`, where);
  });
  await Promise.all(['Page', 'Runtime', 'Network', 'Log'].map((d) => send(d + '.enable', {}, s)));
  await send('Page.addScriptToEvaluateOnNewDocument', { source: MOCK }, s);
  await send('Emulation.setDeviceMetricsOverride', { width, height: width === 360 ? 640 : width < 700 ? 844 : 860, deviceScaleFactor: SCALE, mobile: width < 700 }, s);
  const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true, userGesture: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const until = async (x, what, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(`!!(${x})`)) return true; await sleep(150); } report('기다려도 안 됨', what, where); return false; };
  const click = (sel) => ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) throw new Error('없는 단추: ' + ${JSON.stringify(sel)}); b.click(); })()`);
  const ok = async (x, what) => { if (!(await ev(`!!(${x})`))) report('동작이 다름', what, where); };
  const go = async (saved, q = '') => { await ev(`localStorage.clear(); ${saved ? `localStorage.setItem('fpg.save.v1', ${JSON.stringify(saved)})` : ''}`).catch(() => {}); await send('Page.navigate', { url: `${BASE}/game?lang=${lang}${q}` }, s); await sleep(400); await until(`document.querySelector('#panel button') && document.querySelector('#art .scene')`, '게임 화면'); };
  const look = async (name) => {
    where = `${name}/${width}/${lang}`; views++;
    await sleep(500);
    const r = await ev(`(() => { const W = innerWidth, vis = (e) => { const c = getComputedStyle(e), b = e.getBoundingClientRect(); return b.width && b.height && c.visibility !== 'hidden' && !e.closest('.sr'); }, nm = (e) => (e.id || e.className || e.tagName) + ' ' + (e.textContent || '').trim().slice(0, 40);
      const all = [...document.querySelectorAll('#game *, dialog[open] *')].filter((e) => !e.closest('svg') && vis(e)), txt = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()));
      return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: all.filter((e) => !e.closest('.fx,.band') && e.getBoundingClientRect().right > W + 1).slice(0, 3).map(nm),
        clip: txt.filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline').slice(0, 3).map(nm), small: txt.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14).slice(0, 3).map(nm), bad: txt.filter((e) => /NaN|undefined|Infinity|\\[object|\\{\\w\\}|(^|\\s)(block|why|kinds|menu)\\.\\w/.test(e.textContent)).slice(0, 3).map(nm),
        ko: ${lang === 'en'} ? txt.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && /[가-힣]/.test(n.nodeValue)) && e.textContent !== '한국어').slice(0, 5).map(nm) : [], tap: all.filter((e) => e.matches('button,a,input,summary') && Math.round(e.getBoundingClientRect().height) < 44).slice(0, 4).map(nm) }; })()`);
    if (r.over > 0) report('가로로 넘침', `${r.over}px ${r.wide.join(' | ')}`, where);
    for (const [k, t] of [['wide', '오른쪽 밖으로 나감'], ['clip', '글자가 칸보다 김'], ['small', '14px보다 작은 글씨'], ['bad', '이상한 값'], ['ko', '영어 화면에 한글'], ['tap', '누르는 칸이 작음']]) r[k].forEach((x) => report(t, x, where));
    for (const x of (await ev(WRAP)) || []) report('단어 가운데 줄바꿈', x, where);
    if (SHOTS) { const full = width < 700, h = full ? Math.max(await ev('document.documentElement.scrollHeight'), 640) : 860; if (full) { await send('Emulation.setDeviceMetricsOverride', { width, height: Math.min(h, 2200), deviceScaleFactor: SCALE, mobile: true }, s); await sleep(200); }
      const { data } = await send('Page.captureScreenshot', { format: 'png' }, s); writeFileSync(path.join(SHOTS, `${name}_${width}_${lang}.png`), Buffer.from(data, 'base64'));
      if (full) await send('Emulation.setDeviceMetricsOverride', { width, height: width === 360 ? 640 : 844, deviceScaleFactor: SCALE, mobile: true }, s); }
  };
  try {
    await send('Page.navigate', { url: `${BASE}/game?lang=${lang}` }, s); await until(`document.querySelector('#panel button')`, '첫 화면'); // 저장값을 넣으려면 먼저 이 주소에 있어야 한다
    const type = (q) => ev(`(() => { const i = document.getElementById('find'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input')); })()`);
    if (part === 'story') {
    await go(null); await until(`!document.querySelector('.talking')`, '첫 대사'); await ok(`document.getElementById('menu').hidden && document.querySelector('#panel a[href^="/"]')`, '첫 화면에는 메뉴가 없고 나가는 길이 있어야 함'); await look('01-title');
    await click('#panel .go'); await sleep(300); await click('#panel .go'); await click('#panel .go'); await click('#panel .go'); await click('#panel .go'); await until(`document.querySelector('.guest-in')`, '부장님 등장'); await sleep(2600); await ok(`document.getElementById('menu').hidden`, '이야기 중에는 메뉴가 없어야 함'); await look('02-boss');
    for (let i = 0; i < 9 && !(await ev(`!!document.querySelector('#menu [aria-current]')`)); i++) { await click('#panel .go'); await sleep(120); } await until(`document.querySelector('#menu [aria-current]')`, '게임 시작'); await sleep(1500); await ok(`!document.querySelector('#panel details') && document.getElementById('exit').getBoundingClientRect().height >= 44`, '연습 도구는 없고 나가기 단추가 있어야 함'); await look('03-home');
    // 검색
    await click('#panel .go'); await until(`document.querySelectorAll('.item').length >= 5 && !/…/.test(document.querySelector('.item .n').textContent)`, '예시 종목과 가격'); await look('04-search');
    await type(lang === 'en' ? 'apple' : '애플'); await until(`[...document.querySelectorAll('.item')].slice(0, 2).some((x) => /AAPL/.test(x.textContent))`, '애플 검색'); await look('05-result');
    await type('<img src=x onerror=alert(1)>'); await until(`document.querySelector('.stop')`, '없는 종목 안내'); await sleep(900); await ok(`!document.querySelector('#panel img')`, '검색어가 글자로만 들어가야 함'); await look('06-none');
    }
    // 사기 → 칭호 상승 → 팔기 → 닫힌 장
    if (part === 'trade') {
    await go(SAVE(1e8)); await ev(`document.querySelectorAll('#menu button')[1].click()`); await until(`document.getElementById('find')`, '검색 칸');
    await type('AAPL'); await until(`[...document.querySelectorAll('.item')].some((x) => /AAPL/.test(x.textContent))`, 'AAPL 검색'); await ev(`[...document.querySelectorAll('.item')].find((x) => / AAPL ·|^AAPL|AAPL ·/.test(x.textContent)).click()`);
    await until(`document.querySelector('.badge.live')`, '실시간 표시'); await sleep(900); await look('07-stock');
    await ev(`(() => { const r = document.getElementById('share'); r.value = 95; r.dispatchEvent(new Event('input')); })()`); await sleep(1800); await ok(`document.querySelector('.scene.sweating')`, '90% 넘으면 땀'); await look('08-sweat');
    // 호가: 줄 고르기 → 살 수 없는 가격이면 까닭과 '맞추기' → 지금 가격으로
    await ev(`[...document.querySelectorAll('.bk-row')].at(-1).click()`); await sleep(200); await ok(`document.querySelector('[data-side="buy"]').disabled && document.querySelector('.stop .btn')`, '현재가보다 싼 가격은 바로 못 사고 까닭이 보여야 함'); await look('08-far');
    await click('.stop:not(#practice) .btn'); await sleep(200); await ok(`!document.querySelector('[data-side="buy"]').disabled && document.querySelector('.bk-row[aria-pressed="true"]')`, '맞추면 살 수 있어야 함'); await click('.at .btn');
    await ev(`document.querySelectorAll('.ticket .quick button')[3].click()`); await sleep(200); await click('[data-side="buy"]'); await until(`document.querySelector('.own') && !document.querySelector('.own').hidden`, '사기'); await sleep(400); await ok(`JSON.parse(localStorage.getItem('fpg.save.v1')).cash === 0`, '전부 사면 현금 0'); await look('09-bought');
    // 60% 오르면 칭호 상승
    await ev(`__m.px.AAPL = 400`); await until(`document.querySelector('.band.on')`, '칭호 상승 띠', 100); await sleep(350); await look('10-levelup');
    await ev(`document.querySelectorAll('.ticket .quick button')[3].click()`); await sleep(1600); await look('11-sell');
    await click('[data-side="sell"]'); await until(`document.querySelector('.own').hidden`, '전부 팔기'); await ok(`Object.keys(JSON.parse(localStorage.getItem('fpg.save.v1')).pos).length === 0`, '전부 팔면 남는 주식 없음');
    // 한국 종목: 5단계 호가. 살 때는 가장 싼 '팔려는 가격', 팔 때는 가장 비싼 '사려는 가격'
    const pos = () => ev(`JSON.parse(localStorage.getItem('fpg.save.v1'))`);
    await ev(`__m.at = Date.parse('2026-12-29T02:00:00Z')`); // 한국장이 열린 시각
    await ev(`document.querySelectorAll('#menu button')[1].click()`); await until(`document.getElementById('find')`, '검색 칸'); await type('005930'); await until(`[...document.querySelectorAll('.item')].some((x) => /005930/.test(x.textContent))`, '삼성전자 검색'); await ev(`[...document.querySelectorAll('.item')].find((x) => /005930/.test(x.textContent)).click()`);
    await until(`document.querySelectorAll('.bk-row').length === 10`, '호가 10줄'); await sleep(500); await look('13-book'); await ev(`document.querySelectorAll('.bk-row')[2].click()`); await sleep(200); await look('13-pick');
    await click('[data-side="buy"]'); await until(`document.querySelector('.own') && !document.querySelector('.own').hidden`, '호가로 매수'); { const b = (await pos()).log[0]; if (b.p !== 80100) report('동작이 다름', '비싼 호가를 골라도 가장 싼 80,100원에 사야 함: ' + b.p, where); }
    await ev(`(() => { const i = document.getElementById('amt'); i.value = '1000000'; i.dispatchEvent(new Event('input')); })()`); await sleep(300); await click('[data-side="sell"]'); await sleep(900); { const b = (await pos()).log[0]; if (b.k !== 'sell' || b.p !== 80000 || Math.abs(b.a - 999000) > 2000) report('동작이 다름', '100만원어치를 80,000원에 팔아야 함: ' + JSON.stringify(b), where); }
    // 닫힌 장
    await ev(`__m.at = Date.parse('2026-12-26T05:00:00Z'); __m.open = false; __m.ext = true`); await until(`document.querySelector('.badge.shut')`, '장 마감 표시', 100); await sleep(600); await ok(`document.querySelector('[data-side="buy"]').disabled`, '닫힌 장에는 못 사게'); await look('12-closed');
    }
    // 화면이 가려지면 멈춤
    if (part === 'pause') {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s); await go(SAVE(1e8)); await sleep(500); { const n = await ev('document.getAnimations().length'); if (n) report('동작이 다름', `움직임 줄이기를 켰는데 애니메이션 ${n}개가 돌아감`, where); } await send('Emulation.setEmulatedMedia', { features: [] }, s);
    await go(SAVE(1e8)); await ev(`document.querySelectorAll('#menu button')[1].click()`); await until(`document.querySelector('.item')`, '예시 종목'); await ev(`[...document.querySelectorAll('.item')].find((x) => /AAPL/.test(x.textContent)).click()`); await until(`document.querySelector('.badge.live')`, '실시간 표시');
    { const a = await ev('__m.calls'); await sleep(11500); if ((await ev('__m.calls')) <= a) report('동작이 다름', '10초가 지나도 새 가격을 받지 않음', where); }
    await ev(`Object.defineProperty(document, 'hidden', { get: () => true, configurable: true })`); const c1 = await ev('__m.calls'); await sleep(11500); const c2 = await ev('__m.calls'); if (c1 !== c2) report('동작이 다름', '화면이 가려져도 시세를 받음', where);
    }
    // 하루 몫을 다 써서 쉬는 날: 안내가 보이고, 못 사고, 서버를 다시 부르지 않는다
    if (part === 'rest') {
    await go(SAVE(1e8)); await ev(`document.querySelectorAll('#menu button')[1].click()`); await until(`document.querySelector('.item')`, '예시 종목'); await ev(`[...document.querySelectorAll('.item')].find((x) => /AAPL/.test(x.textContent)).click()`); await until(`document.querySelector('.badge.live')`, '실시간 표시');
    await ev(`__m.rest = true`); await until(`[...document.querySelectorAll('.stop')].some((x) => /쉬어요|taking a break/.test(x.textContent))`, '쉬는 날 안내', 130); await ok(`document.querySelector('[data-side="buy"]').disabled`, '쉬는 날에는 못 사게'); await sleep(500); await look('17-rest');
    const c1 = await ev('__m.calls'); await sleep(11500); if ((await ev('__m.calls')) !== c1) report('동작이 다름', '쉬는 날인데 서버를 계속 부름', where);
    }
    // 아이디로 참가 → 코드 확인 → 서버 체결 → 새로 고쳐도 그대로 → 나가기 → 되찾기. 혼자 하던 기록은 바뀌지 않아야 한다
    if (part === 'account') {
    const solo = SAVE(77e6), press = (t) => ev(`(() => { const b = [...document.querySelectorAll('#panel button')].filter((x) => !x.closest('#practice')).find((x) => ${t}.test(x.textContent)); if (!b) throw new Error('없는 단추: ' + ${JSON.stringify(t)}); b.click(); })()`);
    const put = (v) => ev(`(() => { const i = document.getElementById('acc-in'); i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event('input')); })()`), nick = REAL ? (lang === 'en' ? 'T' : '점검') + Math.random().toString(36).slice(2, 9) : lang === 'en' ? 'QuitDreamr' : '퇴사꿈나무열글자야';
    await go(solo); await until(`document.querySelector('.rk-home')`, '참가 안내'); await ev(`document.querySelector('.rk-home').click()`); await until(`document.getElementById('acc-in')`, '아이디 칸');
    await put('<b>x'); await ok(`document.querySelector('.acc-msg').textContent && document.querySelector('.acc .btn.go').disabled`, '이상한 글자는 참가 못 함'); if (!REAL) { await put('taken'); await press('/참가하기|Join/'); await until(`document.querySelector('.acc-msg').textContent`, '겹치는 아이디 안내'); } await look('30-join');
    await put(nick); await press('/참가하기|Join/'); await until(`document.querySelector('.acc-code')`, '되찾기 코드'); const code = await ev(`document.querySelector('.acc-code b').textContent`); if (!/^FIRE(-\w{4}){3}$/.test(code)) report('동작이 다름', '되찾기 코드 모양', where); await look('31-code');
    await press('/적어 뒀어요|wrote it down/'); await ok(`document.querySelector('.acc-code')`, '한 번 더 물어봐야 함'); await press('/적어 뒀어요|wrote it down/'); await until(`document.querySelector('.rk-me')`, '내 순위', 280); await sleep(900); await look('32-rank'); // 신고: 두 번 눌러야 보내고, 하루 몫을 다 쓰면 까닭을 알려 준다
    await press('/아이디 신고하기|Report an offensive/'); await until(`document.querySelector('.rk-x')`, '신고 단추'); await ev(`document.querySelectorAll('.rk-x')[0].click()`); await ok(`!window.__m.told && document.querySelector('.rk-x.go')`, '한 번 누르면 묻기만'); await look('33-report'); await ev(`document.querySelector('.rk-x.go').click()`); await until(`document.querySelector('.rk-x:disabled')`, '신고됨'); await ev(`document.querySelectorAll('.rk-x')[1].click(); document.querySelector('.rk-x.go').click()`); await until(`!document.querySelector('.rk-x') && window.__m.told.size === 1`, '신고 한도');
    await ev(`document.querySelectorAll('#menu button')[1].click()`); await until(`document.querySelector('.item')`, '예시 종목'); await ev(`[...document.querySelectorAll('.item')].find((x) => /AAPL/.test(x.textContent)).click()`); await until(`document.querySelector('.badge.live')`, '실시간 표시');
    await click('[data-side="buy"]'); await until(`document.querySelector('.own') && !document.querySelector('.own').hidden`, '서버에서 사기'); await ok(`JSON.parse(localStorage.getItem('fpg.rank.v1')).state.cash === 5e7`, '서버 기록 현금 5천만원'); await ok(`JSON.parse(localStorage.getItem('fpg.save.v1')).cash === 77e6`, '혼자 하던 기록은 그대로'); await sleep(600); await look('33-bought');
    await send('Page.navigate', { url: `${BASE}/game?lang=${lang}` }, s); await sleep(600); await until(`document.querySelector('.mine') && /AAPL|애플|Apple/.test(document.getElementById('panel').textContent)`, '새로 고쳐도 내 기록'); await ok(`!/월급 500|Get a ₩5/.test(document.getElementById('panel').textContent)`, '참가 중에는 월급 단추가 없어야 함'); await sleep(700); await look('34-home');
    await click('.mine'); await until(`document.querySelector('.acc')`, '내 아이디'); await look('35-mine'); await press('/나가기|Sign out/'); await sleep(200); await look('36-out'); await press('/^나가기$|^Sign out$/'); await until(`document.querySelector('.rk-top') && !localStorage.getItem('fpg.rank.v1')`, '나가기'); await ok(`/7,700|77M|77\.0M/.test(document.getElementById('g-total').textContent) || /7,700|77/.test(document.getElementById('stat').textContent)`, '혼자 하던 기록으로 돌아오기');
    await press('/이미 아이디|already have/'); await until(`document.getElementById('acc-in')`, '코드 칸'); await put('FIRE-2222-3333-4444'); await press('/이어서|Continue/'); await until(`document.querySelector('.acc-msg').textContent`, '틀린 코드 안내'); await look('37-back');
    await put(code.toLowerCase()); await press('/이어서|Continue/'); await until(`document.querySelector('.rk-me')`, '되찾기', 280); await ok(`JSON.parse(localStorage.getItem('fpg.rank.v1')).state.cash === 5e7`, '되찾은 기록');
    // 아이디와 기록 지우기: 아이디를 똑같이 적어야 눌린다
    await ev(`document.querySelectorAll('#menu button')[0].click()`); await until(`document.querySelector('.mine')`, '내 아이디 칸'); await click('.mine'); await until(`document.querySelector('.acc')`, '내 아이디'); await press('/기록 지우기|Delete my ID/'); await until(`document.getElementById('acc-in')`, '지우기 확인'); await put(nick.slice(0, -1)); await ok(`document.querySelector('.acc .btn').disabled`, '아이디가 다르면 못 지우게'); await look('38-delete'); await put(nick); await press('/모두 지우기|Delete everything/'); await until(`document.querySelector('.rk-top') && !localStorage.getItem('fpg.rank.v1')`, '지우기', 120); await ok(`JSON.parse(localStorage.getItem('fpg.save.v1')).cash === 77e6`, '지운 뒤 혼자 하던 기록'); await sleep(600); await look('39-deleted');
    }
    // 랭킹: 많은 사람 속 내 순위 · 재도전 리그 · 1등 · 계산 중 · 빈 순위 · 서버 오류. 남이 정한 아이디는 글자로만 들어가야 한다
    if (part === 'rank') {
    const nick = lang === 'en' ? 'QuitDreamr' : '퇴사꿈나무열글자야', me = JSON.stringify({ nick, league: 0, base: 1250, state: JSON.parse(SAVE(1.5e8)) });
    const open = async (board, id) => { await ev(`${id ? `localStorage.setItem('fpg.rank.v1', ${JSON.stringify(me)}); sessionStorage.setItem('__acc', JSON.stringify({ nick: ${JSON.stringify(nick)}, in: true, code: 'x', state: JSON.parse(${JSON.stringify(me)}).state }))` : `localStorage.clear(); sessionStorage.clear(); localStorage.setItem('fpg.save.v1', ${JSON.stringify(SAVE(1e8))})`}`); await send('Page.navigate', { url: `${BASE}/game?lang=${lang}` }, s); await sleep(500); await until(`document.querySelector('.rk-home, .mine')`, '게임 홈'); await ev(`__m.board = '${board}'; document.querySelectorAll('#menu button')[3].click()`); };
    await open('many', true); await until(`document.querySelector('.rk-me')`, '내 순위'); await ok(`/1,233/.test(document.querySelector('.rk-me').textContent) && document.querySelectorAll('.rk-r').length === 15 && document.querySelectorAll('.rk-r.me').length === 1`, '위 10명 + 내 앞뒤'); await ok(`document.querySelector('#podium') && !document.querySelector('.rk-r b b, #panel img') && /<b>x/.test(document.querySelector('.rk-l').textContent)`, '아이디는 글자로만'); await sleep(1500); await look('40-many');
    { const c = await ev('__m.ranks'); await ev(`document.querySelectorAll('#menu button')[0].click()`); await sleep(200); await ok(`!document.querySelector('#podium')`, '홈으로 가면 시상대가 사라져야 함'); await ev(`document.querySelectorAll('#menu button')[3].click()`); await sleep(700); if ((await ev('__m.ranks')) !== c) report('동작이 다름', '1분 안에 다시 열어도 순위를 또 받음', where); }
    await ev(`document.querySelectorAll('.seg button')[1].click()`); await sleep(1200); await look('41-comeback');
    await open('first', true); await until(`document.querySelector('.rk-me')`, '1등'); await sleep(1500); await look('42-first'); await open('soon', true); await until(`document.querySelector('.rk-l')`, '계산 중'); await sleep(900); await look('43-soon');
    await open('empty'); await until(`document.querySelector('.seg')`, '빈 순위'); await sleep(900); await ok(`!document.querySelector('#podium')`, '아무도 없으면 시상대 없음'); await look('44-empty');
    }
    // 달력: 구경만 하는 사람 · 월세 내기 · 팔아서 내기 · 모른 척하기 · 비밀 일정 · 월급 · 파산 → 다시 시작
    if (part === 'cal') {
    const nick = lang === 'en' ? 'QuitDreamr' : '퇴사꿈나무열글자야', id = 'rent@2027-01-01', press = (t) => ev(`(() => { const b = [...document.querySelectorAll('#panel button')].find((x) => ${t}.test(x.textContent)); if (!b) throw new Error('없는 단추: ' + ${JSON.stringify(t)}); b.click(); })()`), life = () => ev(`JSON.parse(localStorage.getItem('fpg.rank.v1')).state`), day = (d) => ev(`document.querySelector('[data-f="${d}"]').click()`);
    const enter = async (at, st, lf) => { const S = { ...JSON.parse(SAVE(1e8)), ...st, ...(lf ? { life: { upto: '2026-12-31', todo: [], rep: 100, tag: 0, did: {}, ...lf } } : {}) }, m = { nick, league: 0, base: 1000, state: S };
      await ev(`localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('__at', '${Date.parse(at)}'); ${lf ? `localStorage.setItem('fpg.rank.v1', ${JSON.stringify(JSON.stringify(m))}); sessionStorage.setItem('__acc', ${JSON.stringify(JSON.stringify({ nick, in: true, code: 'x', state: S }))})` : `localStorage.setItem('fpg.save.v1', ${JSON.stringify(SAVE(1e8))})`}`); await send('Page.navigate', { url: `${BASE}/game?lang=${lang}` }, s); await sleep(500); await until(`document.querySelector('.rk-home, .mine, .acc')`, '게임 홈'); };
    const open = async () => { await ev(`document.querySelectorAll('#menu button')[2].click()`); await until(`document.querySelector('#cl-detail')`, '달력'); await sleep(900); };
    await enter('2027-01-20T12:00:00+09:00'); await open(); await ok(`!document.querySelector('.cl-st') && document.querySelector('.card .go')`, '참가 안내'); await day('2027-01-16'); await sleep(1200); await ok(`document.querySelectorAll('.cl-bars > div').length === 3 && !document.querySelector('.cl-opt')`, '구경하는 사람에게는 고르는 단추가 없어야 함'); await look('50-guest');
    await enter('2027-01-04T11:00:00+09:00', {}, {}); await until(`document.querySelector('.cl-home')`, '홈의 할 일'); await look('51-home'); await ev(`document.querySelector('.cl-home').click()`); await until(`document.querySelector('.cl-opt') && document.querySelector('.guest-in')`, '집주인'); await sleep(2200); await look('52-rent'); await ok(`!document.querySelector('.cl-bars')`, '고르기 전에는 다른 사람 선택을 숨김');
    await press('/주식 팔아서|Sell stock/'); await sleep(200); await ok(`!document.querySelector('.cl-pick')`, '현금이 있으면 팔지 않음'); await press('/현금 300|Pay ₩3/'); await until(`document.querySelector('.cl-bars .mine')`, '낸 뒤 모두의 선택'); await sleep(1600); { const x = await life(); if (x.cash !== 97e6 || x.life.todo.length) report('동작이 다름', '월세 300만원이 나가야 함', where); } await look('53-paid');
    await day('2027-01-16'); await sleep(200); await ok(`!document.querySelector('.cl-bars') && !/결혼|wedding/i.test(document.getElementById('panel').textContent)`, '비밀 일정은 내용이 보이지 않아야 함'); await look('54-secret'); await day('2027-01-25'); await look('55-pay'); await ev(`document.querySelector('[data-f="m1"]').click()`); await sleep(400); await look('56-feb');
    const pos = { AAPL: { n: 'Apple Inc.', q: 200, cost: 6e7, last: 362500 }, SOXL: { n: 'SOXL', q: 500, cost: 3e7, last: 58000 } };
    await enter('2027-01-04T15:30:00Z', { cash: 1e6, pos }, {}); await until(`document.querySelector('.cl-home')`, '홈의 할 일'); await ev(`document.querySelector('.cl-home').click()`); await until(`document.querySelector('.cl-opt')`, '월세'); await press('/현금 300|Pay ₩3/'); await sleep(1500); await ok(`document.querySelector('.cl-opt') && document.querySelector('.scene.sweating')`, '현금이 모자라면 땀'); await look('57-short'); await press('/주식 팔아서|Sell stock/'); await until(`document.querySelectorAll('.cl-pick').length === 2 && !document.querySelector('#cl-detail .btn.go').disabled`, '팔 주식 고르기', 100); await sleep(500); await look('58-seller');
    await click('#cl-detail .btn.go'); await until(`document.querySelector('.cl-bars .mine')`, '팔아서 냄'); await sleep(2400); { const x = await life(); if (!(x.cash >= 0 && x.cash < 362500 && x.pos.AAPL.q === 194)) report('동작이 다름', `필요한 만큼만 팔아야 함 ${x.cash} ${x.pos.AAPL?.q}`, where); } await look('59-sold');
    await enter('2027-02-14T12:00:00+09:00', {}, { upto: '2027-02-13', rep: 40, tag: 1 }); await until(`document.querySelector('.cl-home')`, '생신'); await open(); await look('60-mom'); await press('/모른 척|Ignore/'); await until(`document.querySelector('.cl-bars .mine')`, '모른 척'); await sleep(1500); { const x = await life(); if (x.life.rep !== 60 || x.life.tag !== 2) report('동작이 다름', `평판 40에서 거절하면 60·딱지 +1 (${x.life.rep}, ${x.life.tag})`, where); } await look('61-ignored');
    await enter('2027-01-25T12:00:00+09:00', {}, { upto: '2027-01-24' }); await sleep(900); { const x = await life(); if (x.cash !== 105e6) report('동작이 다름', '월급 500만원이 들어와야 함', where); } await sleep(1500); await look('62-payday');
    await enter('2027-01-04T11:00:00+09:00', {}, { tag: 2 }); await until(`document.querySelector('.cl-home')`, '월세'); await open(); await press('/안 내기|Don’t pay/'); await until(`document.querySelector('.acc li')`, '파산 화면'); await sleep(2200); await look('63-bust'); await ev(`document.querySelectorAll('#menu button')[1].click()`); await sleep(300); await ok(`!document.getElementById('find') && document.querySelector('.acc li')`, '파산하면 거래 못 함'); await ev(`document.querySelectorAll('#menu button')[3].click()`); await sleep(1500); await look('64-bust-rank'); await press('/번째 시도|Start attempt/'); await until(`!document.querySelector('.acc') && document.querySelector('.mine')`, '같은 아이디로 다시 시작'); await sleep(1200); { const m = await ev(`JSON.parse(localStorage.getItem('fpg.rank.v1'))`); if (m.nick !== nick || m.league !== 1 || m.tries !== 2 || m.state.cash !== 1e8) report('동작이 다름', '재도전 기록', where); } await look('66-again');
    await enter('2027-01-04T11:00:00+09:00', {}, {}); await ev(`__m.calFail = true; document.querySelectorAll('#menu button')[2].click()`); await until(`/불러오지 못|load the calendar/.test(document.getElementById('panel').textContent) && document.querySelector('.card .go')`, '달력 오류 안내'); await look('65-fail'); await ev(`__m.calFail = false; document.querySelector('.card .go').click()`); await until(`document.querySelector('#cl-detail')`, '다시 불러오기');
    }
    if (part === 'rankfail') { await go(SAVE(1e8)); await ev(`__m.board = 'fail'; document.querySelectorAll('#menu button')[3].click()`); await until(`/연결하지|reach the server/.test(document.getElementById('panel').textContent)`, '오류 안내'); await look('45-fail'); await ev(`__m.board = 'many'; document.querySelector('.card .go').click()`); await until(`document.querySelector('.rk-l')`, '다시 불러오기'); await look('46-guest'); }
    // 보유·기록·도구
    if (part === 'keep') {
    const L = Date.parse('2026-12-28T15:00:00Z');
    await go(SAVE(23456789, { pos: { 'SOXL': { n: 'Direxion Daily Semiconductor Bull 3X Shares', q: 5000, cost: 3e8, last: 58000 }, '005930.KS': { n: '삼성전자', q: 1234.567, cost: 9e7, last: 80000 }, 'AAPL': { n: 'Apple Inc.', q: 100.1234, cost: 4e7, last: 362500 } }, log: [{ t: L, k: 'sell', s: 'NVDA', n: 'NVIDIA', q: 12.5, p: 180, a: 3259237, f: 3262, g: -120000 }, { t: L - 9e5, k: 'pay', a: 5e6 }, { t: L - 9e6, k: 'buy', s: '005930.KS', n: '삼성전자', q: 1234.567, p: 80000, a: 9e7, f: 89910 }] }));
    await ev(`document.querySelectorAll('details').forEach((d) => { d.open = true; })`); await until(`!/…/.test(document.querySelector('.item .n').textContent)`, '보유 가격'); if (lang === 'en') await until(`!/삼성/.test(document.getElementById('panel').textContent)`, '한국 종목의 영어 이름', 80); await look('13-holding');
    await ev(`document.querySelectorAll('#menu button')[2].click()`); await sleep(900); await look('15-cal'); await ev(`document.querySelectorAll('#menu button')[3].click()`); await sleep(900); await look('16-rank');
    }
    if (part === 'level') for (const [i, c] of [[1, 1.6e8], [2, 4e8], [3, 9e8], [4, 2.1e9]]) { await go(SAVE(c)); await sleep(1700); await look('2' + i + '-level'); }
  } catch (e) { report('점검 중 멈춤', String(e.message).split('\n')[0].slice(0, 200), where); }
  onEvent.delete(s); await send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
}
const t0 = Date.now();
await Promise.all(WIDTHS.flatMap((w) => LANGS.flatMap((l) => PARTS.map((p) => run(w, l, p)))).concat(PARTS.includes('story') ? run(390, 'ko', 'pause') : [], PARTS.includes('rank') ? WIDTHS.flatMap((w) => LANGS.map((l) => run(w, l, 'rankfail'))) : []));
console.log(`\n게임 ${BASE}/game · 화면 ${views}개 점검(${Math.round((Date.now() - t0) / 1000)}초) · 문제 ${problems.size}가지`);
for (const [k, w] of [...problems].sort()) console.log(`- ${k}\n    ${[...w].slice(0, 4).join(', ')}${w.size > 4 ? ` 외 ${w.size - 4}곳` : ''}`);
ws.close(); chrome.kill(); await sleep(400);
try { rmSync(dir, { recursive: true, force: true }); } catch { /* 크롬이 아직 쥐고 있으면 그대로 둔다 */ }
if (process.env.GITHUB_ACTIONS && problems.size) console.log(`::notice title=게임 화면 점검::${[...problems.keys()].join('%0A').slice(0, 3000)}`);
process.exit(problems.size || !views ? 1 : 0);
