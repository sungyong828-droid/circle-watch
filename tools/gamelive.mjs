// 게임 실제 체결 점검: 장이 열려 있을 때 테스트 사이트에서 가입 → 사기 → 조작 거절 → 팔기 → 순위 반영까지 진짜 시세로 확인한다(1분쯤).
//   node tools/gamelive.mjs [종목 = 005930.KS] [주소 = 테스트 사이트]     미국장: node tools/gamelive.mjs AAPL
// 점검용 아이디가 하나 생긴다. 실제 사이트에서는 돌지 않는다.
const [SYM = '005930.KS', BASE = 'https://test.my-fire-portfolio.pages.dev'] = process.argv.slice(2);
if (new URL(BASE).hostname === 'my-fire-portfolio.pages.dev') { console.error('실제 사이트에서는 돌리지 않아요.'); process.exit(2); }
const sleep = (t) => new Promise((r) => setTimeout(r, t)), oid = () => crypto.randomUUID().replaceAll('-', '');
const KR = /\.K[SQ]$/.test(SYM); let bad = 0, cookie = ''; const ok = (c, t, x = '') => { if (!c) bad++; console.log((c ? '✅ ' : '❌ ') + t, x); return c; };
const call = async (act, body, ck = cookie) => { const r = await fetch(`${BASE}/api/game/${act}`, { method: body ? 'POST' : 'GET', headers: { cookie: ck, ...(body ? { 'content-type': 'application/json', origin: BASE } : {}) }, body: body && JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => null), ck: r.headers.getSetCookie().map((x) => x.split(';')[0]).join('; ') }; };
const late = []; let q;
for (let i = 0; i < 4; i++) { const r = await call('quote?s=' + SYM + (KR ? '&b=' + SYM : '')); q = r.j?.q?.[SYM]; if (q) late.push(Math.round((r.j.now - q.t) / 1000)); if (i < 3) await sleep(4000); }
if (!ok(q?.open, '장이 열려 있고 시세가 온다', q ? `${q.p} ${q.cur}, 마지막 거래 ${late.join('·')}초 전` : '시세 없음')) { console.log('장이 닫혀 있으면 체결을 확인할 수 없어요.'); process.exit(1); }
const bk = q.book; if (KR) ok(bk && bk.a[0]?.[0] > bk.b[0]?.[0] && Math.abs(bk.a[0][0] / q.p - 1) < 0.02, '진짜 호가가 온다', bk ? `팔려는 가격 ${bk.a.map((x) => x[0]).join('·')} / 사려는 가격 ${bk.b.map((x) => x[0]).join('·')}, 지금 가격 ${q.p}` : '호가 없음(지금 가격으로 체결)');
const nick = '점검용' + Math.random().toString(36).slice(2, 8), J = await call('join', { nick });
if (!ok(J.j?.ok && J.j.me.state.cash === 1e8, '가입하면 1억원에서 시작', J.j?.why || nick)) process.exit(1);
cookie = J.ck;
const id = oid(), b = await call('order', { oid: id, side: 'buy', sym: SYM, amount: 5e7 }), m1 = b.j?.me?.state, h = m1?.pos?.[SYM];
if (!ok(b.j?.ok && m1.cash === 5e7 && h?.q > 0, '5천만원어치 사기', b.j?.ok ? `체결가 ${b.j.r.price}, ${h.q}주` : b.j?.why)) process.exit(1);
ok(Math.abs(b.j.r.price / q.p - 1) < 0.02, '체결가가 방금 본 시세와 2% 안쪽');
const won = (b.j.r.price * (q.cur === 'USD' ? b.j.fx.r : 1)) * h.q; ok(Math.abs(won - 5e7 * 0.999) < 5e7 * 0.0015, '수량 × 가격 = 낸 돈 − 수수료 0.1%', Math.round(won).toLocaleString());
const d = await call('order', { oid: id, side: 'buy', sym: SYM, amount: 5e7 }); ok(d.j?.me?.state.cash === 5e7, '같은 주문을 두 번 보내도 한 번만 처리');
const over = await call('order', { oid: oid(), side: 'buy', sym: SYM, amount: 9e15, cash: 9e15, price: 1 }); ok(!over.j?.ok && over.j?.me?.state.cash === 5e7, '가진 돈보다 많이 사기 거절', over.j?.why);
const cheap = await call('order', { oid: oid(), side: 'buy', sym: SYM, amount: 1e6, price: 1, quote: { p: 1 } }); ok(!cheap.j?.ok || Math.abs(cheap.j.r.price / q.p - 1) < 0.02, '가격을 조작해 보내도 서버 시세로 체결', cheap.j?.r?.price ?? cheap.j?.why);
const low = await call('order', { oid: oid(), side: 'buy', sym: SYM, amount: 1e6, limit: Math.round(q.p * 0.95 * 100) / 100 }); ok(low.j?.why === 'moved', '지금보다 5% 싼 가격을 고르면 체결되지 않음', low.j?.why);
const wrong = await call('order', { oid: oid(), side: 'buy', sym: "X'; DROP", amount: 1e6 }); ok(!wrong.j?.ok, '이상한 종목코드 거절', wrong.j?.why || wrong.s);
const no = await call('order', { oid: oid(), side: 'sell', sym: SYM, ratio: 1 }, ''); ok(!no.j?.ok, '로그인하지 않은 주문 거절', no.j?.why || no.s);
const s = await call('order', { oid: oid(), side: 'sell', sym: SYM, ratio: 0.5 }), q0 = cheap.j?.me?.state.pos[SYM]?.q ?? h.q; ok(s.j?.ok && Math.abs(s.j.me.state.pos[SYM].q / q0 - 0.5) < 1e-3 && s.j.me.state.cash > 7e7, '절반 팔기', s.j?.ok ? `남은 ${s.j.me.state.pos[SYM].q}주, 현금 ${s.j.me.state.cash.toLocaleString()}` : s.j?.why);
let R; for (let i = 0; i < 4 && !R?.j?.me; i++) { if (i) await sleep(12000); R = await call('rank?n=' + encodeURIComponent(nick)); }
const mine = R.j?.me?.near.find((x) => x[1] === nick); ok(mine, '순위표에 올라감', mine ? `${mine[0]}위, 수익률 ${(mine[2] * 100).toFixed(2)}%, 총자산 ${mine[3].toLocaleString()}` : '');
if (mine) ok(Math.abs(mine[3] / 1e8 - 1 - mine[2]) < 2e-4 && Math.abs(mine[2]) < 0.03, '순위표의 수익률과 총자산이 서로 맞음');
await call('logout', {}); console.log(bad ? `문제 ${bad}가지` : '문제 0가지'); process.exit(bad ? 1 : 0);
