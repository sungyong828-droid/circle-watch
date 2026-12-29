// 게임 실제 점검 2: 한국장이 열려 있을 때 테스트 사이트에서 ①주식과 ②한국 ETF가 그 순간의 현재가로 사고팔리는지 ③'주식 팔아서 내기'가 되는지 본다(1분쯤).
//   node tools/gamemore.mjs [주소 = 테스트 사이트]
// 점검용 아이디를 하나 만들었다가 끝에 지운다. 실제 사이트에서는 돌지 않는다. 기본 체결 점검은 tools/gamelive.mjs
const [BASE = 'https://test.my-fire-portfolio.pages.dev'] = process.argv.slice(2);
if (new URL(BASE).hostname === 'my-fire-portfolio.pages.dev') { console.error('실제 사이트에서는 돌리지 않아요.'); process.exit(2); }
const sleep = (t) => new Promise((r) => setTimeout(r, t)), oid = () => crypto.randomUUID().replaceAll('-', '');
let bad = 0, cookie = ''; const ok = (c, t, x = '') => { if (!c) bad++; console.log((c ? '✅ ' : '❌ ') + t, x); return c; };
const call = async (act, body) => { const r = await fetch(`${BASE}/api/game/${act}`, { method: body ? 'POST' : 'GET', headers: { cookie, ...(body ? { 'content-type': 'application/json', origin: BASE } : {}) }, body: body && JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => null), ck: r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ') }; };
const quote = async (s) => { const r = await call(`quote?s=${s}`); return r.j?.q?.[s]; };

const A = '005930.KS', q = await quote(A);
if (!q?.open) { console.log('한국장이 닫혀 있어 확인할 수 없어요. 평일 오전 9시~오후 3시 20분에 다시 해 주세요.'); await sleep(400); process.exit(3); }

const nick = '점검용' + Math.random().toString(36).slice(2, 8), J = await call('join', { nick });
if (!ok(J.j?.ok, '점검용 아이디 만들기', J.j?.why || nick)) process.exit(1);
cookie = J.ck;
try {
  // ② ETF
  const E = '069500.KS', real = (x) => x.j?.ok && x.j.r.price === x.j.q?.p, sayP = (x) => (x.j?.ok ? `${x.j.r.price} / 현재가 ${x.j.q?.p}` : x.j?.why);
  const eb = await call('order', { oid: oid(), side: 'buy', sym: E, amount: 1e6 }); ok(real(eb), 'KODEX 200을 현재가로 매수', sayP(eb));
  const es = await call('order', { oid: oid(), side: 'sell', sym: E, ratio: 1 }); ok(real(es) && !es.j.me.state.pos[E], 'KODEX 200을 현재가로 전부 매도', sayP(es));
  // ③ 현금을 모두 주식으로 바꾸고, 테스트 전용 '다음 일정으로'로 내야 할 날까지 간 뒤 주식을 팔아서 낸다
  const all = await call('order', { oid: oid(), side: 'buy', sym: A, amount: es.j?.me?.state.cash ?? 9e7 }); ok(real(all), '① 남은 현금으로 삼성전자를 현재가로 매수', sayP(all));
  let st = all.j?.me?.state, n = null; for (let i = 0; i < 4 && st && !st.life.todo.length; i++) { n = await call('event', { how: 'next' }); st = n.j?.me?.state; }
  const id = st?.life.todo[0], q0 = st?.pos[A]?.q;
  if (ok(id, '낼 일정이 생김', id || n?.j?.why)) {
    const short = await call('event', { how: 'pay', id }); ok(short.j?.why === 'short', '현금이 모자라면 바로 내지 못함', short.j?.why);
    const key = oid(), r = await call('event', { how: 'sell', id, sym: A, oid: key }), z = r.j?.me?.state;
    if (ok(r.j?.ok && r.j.paid && r.j.sold?.qty > 0, '주식 팔아서 내기', r.j?.ok ? `${r.j.sold.qty}주를 ${r.j.sold.price}원에 팔아 냄, 남은 현금 ${Math.round(z.cash).toLocaleString()}원` : r.j?.why)) {
      ok(Math.abs(r.j.sold.price / r.j.q.p - 1) < 0.02 && z.cash >= 0 && z.cash < 3 * r.j.sold.price && Math.abs(q0 - r.j.sold.qty - z.pos[A].q) < 1e-6, '꼭 필요한 만큼만 팔림');
      const twice = await call('event', { how: 'sell', id, sym: A, oid: key }); ok(twice.j?.me?.state.pos[A]?.q === z.pos[A].q, '같은 요청을 두 번 보내도 한 번만 처리');
    }
  }
} finally { const d = await call('delete', { nick }); ok(d.j?.ok, '점검용 아이디 지우기', d.j?.why); }
console.log(bad ? `문제 ${bad}가지` : '문제 0가지'); process.exitCode = bad ? 1 : 0;
