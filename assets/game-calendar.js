// 파이어 생존기 — 달력 화면: 월급·월세·경조사, 할 일 고르기, 다른 사람들의 선택, 파산. 규칙은 game-life.js, 정산은 서버가 한다.
import * as C from './game-core.js';
import { D, T, dayHm, isEn, num, pct, qty, won } from './game-i18n.js';
import { BUST, COST, PAY, addDay, clockOf, fixed, kstDay, lifeOf, parse, sellQty, startsAt, until } from './game-life.js';
import { marketOf, session } from './game-market.js';
import { NPC, portrait } from './game-scene.js';
import { startOf } from './game-season.js';
import { draw, el, h, pa, rc, st, tx } from './game-svg.js';

const KO = {
  say: '시즌 동안의 일정이에요. 갑작스러운 일은 당일에만 알 수 있게 가려져 있어요.', guest: '달력은 랭킹에 참가한 사람에게 적용돼요. 참가한 다음 날부터 월급과 월세가 시작돼요.', join: '랭킹 참가하기',
  season: '시즌 {n}', trial: '연습 시즌', left: '{n}일 남음', month: (y, m) => `${y}년 ${m}월`, prev: '이전 달', next: '다음 달', wd: ['일', '월', '화', '수', '목', '금', '토'], today: '오늘', day: (m, d) => `${m}월 ${d}일`,
  legend: { rent: '월세', pay: '월급', life: '경조사', q: '비밀' }, off: '쉬는 날', offK: '한국장', offU: '미국장', none: '이날은 일정이 없어요.', secret: '무슨 일이 생길까?', secretBody: '당일이 되면 참가자 모두에게 한꺼번에 공개돼요.',
  rep: '평판', tags: '빨간딱지', tagN: '{b}장 중 {n}장', due: '{t}까지 골라 주세요. 지나면 현금으로 저절로 내고, 현금이 모자라면 {x}', dueBig: '빨간딱지가 붙어요.', dueSmall: '평판이 20 떨어져요.', todo: '할 일', todoN: '{n}이(가) 기다리고 있어요', waiting: '고르면 다른 사람들의 선택도 보여요.', others: '다른 사람들은 어떻게 했을까?', chose: '{n}명이 골랐어요', noOne: '아직 고른 사람이 없어요.', me: '나',
  rentNext: '매달 1일에 월세와 생활비를 내요.', rentFx: '내도 수익률 순위는 그대로예요.', payBody: '월급은 저절로 들어와요. 받아도 수익률 순위는 그대로예요.', notYou: '참가하기 전의 일정이에요.',
  pay: '현금 {w} 내기', sell: '주식 팔아서 내기', no: ['안 내기 (빨간딱지 한 장)', '모른 척하기 (평판 하락)'], did: [['현금으로 냈어요', '주식을 팔아서 냈어요', '못 냈어요 (빨간딱지)'], ['현금으로 냈어요', '주식을 팔아서 냈어요', '모른 척했어요 (평판 하락)']],
  short: '현금이 모자라다. 주식을 팔아야 하나…', enough: '현금으로 낼 수 있잖아? 주식은 아껴두자.', nothing: '팔 주식이 하나도 없다…', pick: '어떤 주식을 팔까요?', need: '모자란 돈 {w}', get: '{q} 팔면 {w}', getAll: '전부 팔아도 {w}', noPrice: '가격을 받는 중이에요', shut: '{m}이 닫혀 있어요 · {t}에 열려요', sellGo: '이만큼 팔아서 내기', sellMore: '전부 팔고 더 고르기', back: '돌아가기', wait: '잠시만요…',
  filled: '{n} {q}가 {p}에 바로 체결됐어요.', cry: '내일 오르면 울 거다.', more: '아직 {w}이 모자라요. 더 팔 주식을 골라 주세요.', paid: ['제때 냈네요. 고마워요.', '역시 너밖에 없다!'], refused: '기다려 줄 수 없어요. 빨간딱지 붙이고 갑니다.', drop: '{x} 평판이 20 떨어졌어요.', low: '평판이 계속 낮아서 빨간딱지가 한 장 붙었어요.',
  payIn: '월급 {w}이 들어왔다! 어디에 투자할까?', payIns: '안 보는 동안 월급이 {n}번, 모두 {w} 들어왔어요.', autoPaid: '기한이 지나서 {x}: 현금으로 저절로 냈어요.', autoTag: '기한까지 {x} 돈이 없어서 빨간딱지가 붙었어요.', autoRep: '기한까지 {x} 돈이 없어서 평판이 20 떨어졌어요.',
  bust: '빨간딱지 세 장, 파산이에요. 다음 시도는 재도전 리그에서 시작해요.', bustT: '파산한 자유인', bustH: '빨간딱지 세 장, 파산!', bustB: ['아이디와 되찾기 코드는 그대로 써요.', '1억원에서 새로 시작하고, 재도전 리그에서 겨뤄요.', '지금까지의 주식과 거래 기록은 사라져요.'], again: '{n}번째 시도 시작하기', skip: '다음 일정으로', skipB: '테스트 사이트에만 있어요. 내 달력만 앞으로 넘기고, 장과 가격은 그대로예요.',
  fail: '달력을 불러오지 못했어요.', reload: '다시 불러오기', load: '달력을 불러오는 중이에요…', oops: '서버와 연결하지 못했어요. 잠시 뒤 다시 해 주세요.', gone: '이미 끝난 일이에요.',
  ev: { rent: ['집주인', '월세·생활비'], friend: ['대학 동기', '동기 결혼식', '나 결혼해! 올 거지? 축의금은 10만원이면 돼.', '동기가 단체방에서 조용히 나갔어요.'], mom: ['엄마', '아빠 생신', '얘, 이번 주 아빠 생신인 거 안 잊었지? 다 같이 밥 먹자.', '가족 단체방이 조용해졌어요.'], boss: ['부장님', '회식비 정산', '어제 회식비 1인당 5만원씩 보내요. 나만 안 낸 줄 알았네, 허허.', '부장님이 엑셀에 이름을 적어뒀어요.'], pay: '월급' },
  rent: ['새해 복 많이 받아요! 그런데 월세는 오늘까지인 거 알죠?', '한 달이 참 빨라요. 월세 부탁해요.', '이번 달도 잘 부탁해요.', '시즌 마지막 월세예요. 수고 많았어요!'],
};
const EN = {
  say: 'Here’s the season schedule. Surprises stay hidden until the day they happen.', guest: 'The calendar applies once you join the ranking. Paydays and rent start the day after you join.', join: 'Join the ranking',
  season: 'Season {n}', trial: 'Practice season', left: '{n} days left', month: (y, m) => new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }), prev: 'Previous month', next: 'Next month', wd: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], today: 'Today', day: (m, d) => new Date(Date.UTC(2027, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
  legend: { rent: 'Rent', pay: 'Payday', life: 'Life event', q: 'Secret' }, off: 'closed', offK: 'Korea', offU: 'US', none: 'Nothing scheduled this day.', secret: 'What could it be?', secretBody: 'It’s revealed to every player at once on the day.',
  rep: 'Reputation', tags: 'Red tags', tagN: '{n} of {b}', due: 'Choose by {t}. After that it’s paid from your cash, and if you’re short {x}', dueBig: 'you get a red tag.', dueSmall: 'you lose 20 reputation.', todo: 'To do', todoN: '{n} is waiting for you', waiting: 'Choose first, then you’ll see what others did.', others: 'What did everyone else do?', chose: '{n} players chose', noOne: 'No one has chosen yet.', me: 'Me',
  rentNext: 'Rent and living costs are due on the 1st of every month.', rentFx: 'Paying doesn’t change your return ranking.', payBody: 'Your paycheck arrives on its own. It doesn’t change your return ranking.', notYou: 'This was before you joined.',
  pay: 'Pay {w} in cash', sell: 'Sell stock to pay', no: ['Don’t pay (one red tag)', 'Ignore it (reputation drops)'], did: [['Paid in cash', 'Sold stock to pay', 'Couldn’t pay (red tag)'], ['Paid in cash', 'Sold stock to pay', 'Ignored it (reputation drops)']],
  short: 'Not enough cash. Do I have to sell something…', enough: 'I can pay that in cash. Let’s keep the stocks.', nothing: 'I don’t have a single stock to sell…', pick: 'Which stock do you want to sell?', need: 'You’re short {w}', get: 'Sell {q} for {w}', getAll: 'Sell all for {w}', noPrice: 'Getting the price', shut: '{m} is closed · opens {t}', sellGo: 'Sell this much and pay', sellMore: 'Sell all, then pick more', back: 'Back', wait: 'One moment…',
  filled: 'Sold {q} of {n} at {p}.', cry: 'If it goes up tomorrow, I’ll cry.', more: 'You’re still {w} short. Pick another stock to sell.', paid: ['Right on time. Thank you.', 'I knew I could count on you!'], refused: 'I can’t wait any longer. Here’s your red tag.', drop: '{x} You lost 20 reputation.', low: 'Your reputation stayed low, so you got a red tag.',
  payIn: 'My {w} paycheck is in! What should I buy?', payIns: 'While you were away you got paid {n} times, {w} in total.', autoPaid: 'Past the deadline: {x} was paid from your cash.', autoTag: 'You couldn’t cover {x} in time, so you got a red tag.', autoRep: 'You couldn’t cover {x} in time, so you lost 20 reputation.',
  bust: 'Three red tags. You’re bankrupt. Your next attempt starts in the comeback league.', bustT: 'Bankrupt but Free', bustH: 'Three red tags. Bankrupt!', bustB: ['You keep your ID and recovery code.', 'You start over with ₩100M in the comeback league.', 'Your current stocks and trade history will be gone.'], again: 'Start attempt {n}', skip: 'Skip to the next event', skipB: 'Test site only. It moves your calendar forward. Markets and prices stay the same.',
  fail: 'Couldn’t load the calendar.', reload: 'Reload', load: 'Loading the calendar…', oops: 'Couldn’t reach the server. Try again shortly.', gone: 'That’s already settled.',
  ev: { rent: ['Landlord', 'Rent & living costs'], friend: ['College friend', 'A friend’s wedding', 'I’m getting married! You’re coming, right? ₩100K is plenty for the gift.', 'Your friend quietly left the group chat.'], mom: ['Mom', 'Dad’s birthday', 'You didn’t forget Dad’s birthday this week, did you? Let’s all have dinner.', 'The family group chat went quiet.'], boss: ['Boss', 'Team dinner bill', 'Yesterday’s dinner was ₩50K each. I thought I was the only one who hadn’t paid, haha.', 'Your boss wrote your name down in a spreadsheet.'], pay: 'Payday' },
  rent: ['Happy New Year! You do know rent is due today, right?', 'A month flies by. Rent, please.', 'Counting on you again this month.', 'Last rent of the season. Well done!'],
};
const W = () => (isEn() ? EN : KO), f = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]), n0 = (x) => num(Math.round(x));
const guestOf = (k) => (k === 'rent' ? 'land' : k);
const rentLine = (d) => { const m = +d.slice(5, 7); return W().rent[m === 1 ? 0 : m % 3 === 2 ? 1 : m % 3 === 0 ? 2 : 3]; };
const lineOf = (x) => (x.kind === 'rent' ? rentLine(x.d) : W().ev[x.kind][2]);

const ICO = {
  rent: () => [pa('M3 12L12 4l9 8v8.5H3z', '#e2383f'), rc(9.5, 13.5, 5, 7, '#ffffff', 1)],
  pay: () => [el(12, 12.5, 9, 9, '#f5a623'), el(12, 12.5, 6.6, 6.6, '#ffd34d'), st('M8.6 10l1.7 5.4L12 11l1.7 4.4L15.4 10', '#8a5a00', 1.7)],
  life: () => [rc(4, 11, 16, 10, '#2f6fd0', 2), rc(3, 7.5, 18, 5, '#5b93ea', 1.6), rc(10.6, 7.5, 2.8, 13.5, '#ffffff'), st('M12 7.5q-6 -1 -4 -4q2.5 -1 4 4q1.5 -5 4 -4q2 3 -4 4', '#5b93ea', 1.8)],
  q: () => [rc(4, 4.5, 16, 16, '#6d5aa0', 4), tx(12, 17.8, 14, '?', '#ffffff')],
};
const ico = (k) => draw(h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'cl-i' }, ICO[k]()));

/** 서버가 준 달력에서 모양이 맞는 것만 */
const DAY = /^\d{4}-\d{2}-\d{2}$/;
function clean(j) {
  if (!j?.ok || !DAY.test(j.today) || !Number.isInteger(j.season)) return null;
  const x = new Map(); for (const v of Array.isArray(j.x) ? j.x : []) if (DAY.test(v?.d)) x.set(v.d, ['friend', 'mom', 'boss'].includes(v.k) ? v.k : 'q');
  const n = {}; for (const [id, v] of Object.entries(j.n || {})) if (parse(id) && Array.isArray(v)) n[id] = [0, 1, 2].map((i) => Number(v[i]) || 0);
  return { today: j.today, season: j.season, left: Number(j.left) || 1, lab: j.lab === true, x, n };
}

/** 화면 쪽에서 받는 것: acc(아이디), G()(지금 기록), quotes·fx(시세), name(종목 이름), scene(손님·기분), changed(기록이 바뀜) */
export default function calendar({ e, btn, put, say, ask, acc, G, on, quotes, fx, now, name, priceOf, guest, coins, mood, pop, changed, open, go, shown }) {
  let data = null, got = 0, bad = '', busy = false, loading = false, live = false, month = '', pick = '', sellId = '', sellSym = '', front = '';
  const $ = (x) => document.getElementById(x), life = () => (on() ? lifeOf(G()) : null), clock = () => (on() ? clockOf(G(), now()) : now());
  const today = () => (data && Date.now() - got < 60e3 ? data.today : kstDay(clock()));
  const speak = (name, line) => say('guest', line, { name });
  const title = (id) => W().ev[parse(id).kind][1];
  async function load(force) {
    if (loading || (!force && data && Date.now() - got < 60e3)) return;
    loading = true; bad = '';
    const r = await ask('cal'), d = clean(r); loading = false;
    if (d) { const first = !data; data = d; got = Date.now(); if (first || !pick) reset(); } else bad = 'fail';
    if (live && shown()) { paint(); }
  }
  /** 고를 날: 기다리는 일이 있으면 그날, 없으면 오늘 */
  function reset() { const L = life(), t = today(); pick = L?.todo.length ? parse(L.todo[0]).d : t; month = pick.slice(0, 7); sellId = ''; }
  const range = () => { const S = data.season, a = S ? kstDay(startOf(S) + 9e6) : today(), b = kstDay(startOf(Math.max(1, S) + 1) + 9e6); return [a.slice(0, 7), b.slice(0, 7)]; };
  const idAt = (d) => { const x = data.x.get(d); return fixed(d) === 'rent' ? 'rent@' + d : x && x !== 'q' ? `${x}@${d}` : null; };
  const kindAt = (d) => (fixed(d) === 'rent' ? 'rent' : fixed(d) === 'pay' ? 'pay' : data.x.get(d) === 'q' ? 'q' : data.x.has(d) ? 'life' : null);
  const shutAt = (d) => { const o = []; if (![0, 6].includes(new Date(d + 'T12:00:00Z').getUTCDay())) { if (!session('KR', startsAt(d) + 11 * 3600e3).open) o.push(W().offK); if (!session('US', startsAt(d) + 26 * 3600e3).open) o.push(W().offU); } return o; };

  function status() {
    const L = life(), w = W(); if (!L) return null;
    const bar = e('i'); bar.style.width = L.rep + '%';
    return e('div', { class: 'cl-st' }, e('div', {}, e('span', {}, w.rep), e('span', { class: 'cl-rep', 'aria-hidden': 'true' }, bar), e('b', {}, String(L.rep))), e('div', {}, e('span', {}, w.tags), e('span', { class: 'cl-tags', role: 'img', 'aria-label': f(w.tagN, { n: L.tag, b: BUST }) }, [0, 1, 2].map((i) => e('i', { class: i < L.tag ? 'on' : '' })))));
  }
  /** 다시 그려도 누르던 자리(키보드·화면 읽기)를 잃지 않게 */
  const keep = (work) => { const k = document.activeElement?.dataset?.f; work(); if (k) $('panel').querySelector(`[data-f="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); };
  const paint = () => keep(repaint);
  function repaint() {
    const P = $('panel'), w = W();
    if (!data) { put(P, e('div', { class: 'card' }, e('p', { class: 'note', role: 'status' }, bad ? w.fail : w.load), bad && btn(w.reload, () => { bad = ''; paint(); load(true); }, 'go'))); return; }
    if (!month) reset();
    const L = life(), t = today(), [y, m] = month.split('-').map(Number), lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), [first, last] = range();
    const move = (k) => { month = new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7); pick = month === t.slice(0, 7) ? t : Array.from({ length: 31 }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).find((d) => kindAt(d)) || month + '-01'; sellId = ''; paint(); hello(); };
    const nav = (label, k, stop) => { const b = btn(k < 0 ? '‹' : '›', () => move(k), 'small'); b.setAttribute('aria-label', label); b.dataset.f = 'm' + k; b.disabled = stop; return b; };
    const cells = Array.from({ length: days }, (_, i) => {
      const d = `${month}-${String(i + 1).padStart(2, '0')}`, k = kindAt(d), shut = shutAt(d), wd = (lead + i) % 7, id = idAt(d), wait = id && L?.todo.includes(id), what = k === 'pay' ? w.ev.pay : k === 'q' ? w.secret : id ? title(id) : '';
      return e('button', { type: 'button', 'data-f': d, class: `cl-d${wd === 0 || wd === 6 ? ' we' : ''}${d < t ? ' past' : ''}${d === t ? ' now' : ''}${wait ? ' wait' : ''}`, 'aria-pressed': String(d === pick), 'aria-label': [w.day(m, i + 1), d === t && w.today, what, wait && w.todo, shut.length && `${shut.join('·')} ${w.off}`].filter(Boolean).join(', '), onclick: () => { pick = d; sellId = ''; paint(); hello(); } }, e('span', {}, String(i + 1)), k ? ico(k) : shut.length ? e('i', { class: 'cl-off' }) : null);
    });
    const id0 = idAt(pick), todo = id0 && L?.todo.includes(id0); if (todo) front = id0; else if (front !== id0) front = ''; // 할 일은 달력보다 위에, 고른 뒤의 결과도 같은 자리에
    put(P, !L && e('div', { class: 'card' }, e('p', { class: 'note' }, w.guest), btn(w.join, () => open('join'), 'go')),
      e('div', { class: 'rk-top' }, e('b', {}, data.season ? f(w.season, { n: data.season }) : w.trial), e('span', {}, f(w.left, { n: data.left }))), status(), front && detail(),
      e('div', { class: 'card' }, e('div', { class: 'cl-mon' }, nav(w.prev, -1, month <= first), e('h2', {}, w.month(y, m)), nav(w.next, 1, month >= last)),
        e('div', { class: 'cl-cal' }, w.wd.map((x) => e('span', { class: 'cl-w', 'aria-hidden': 'true' }, x)), Array.from({ length: lead }, () => e('span', {})), cells),
        e('div', { class: 'cl-leg' }, ['rent', 'pay', 'life', 'q'].map((k) => e('span', {}, ico(k), w.legend[k])), e('span', {}, e('i', { class: 'cl-off' }), w.off))),
      !front && detail(), data.lab && L && e('div', { class: 'stop calm' }, e('p', {}, '🧪 ' + w.skipB), btn(w.skip, (ev) => act({ how: 'next' }, ev.currentTarget), 'small')));
  }
  function detail() {
    const w = W(), L = life(), d = pick, [, m, dd] = d.split('-').map(Number), t = today(), k = kindAt(d), id = idAt(d), x = id && parse(id), shut = shutAt(d);
    const head = (s, a) => e('div', { class: 'cl-dh' }, e('div', {}, e('small', {}, w.day(m, dd) + (d === t ? ' · ' + w.today : '')), e('h2', {}, s)), a && e('b', { class: a > 0 ? 'up' : 'down' }, (a > 0 ? '+' : '−') + won(Math.abs(a)))), closed = shut.length > 0 && e('p', { class: 'note' }, `${shut.join('·')} ${w.off}`), box = (...z) => e('div', { class: 'card', id: 'cl-detail' }, ...z);
    if (!k) return box(head(w.none), closed);
    if (k === 'q') return box(head(w.secret), e('p', { class: 'note' }, w.secretBody));
    if (k === 'pay') return box(head(w.ev.pay, PAY), e('p', { class: 'note' }, w.payBody), closed);
    if (d > t) return box(head(title(id), -x.a), e('p', { class: 'note' }, `${w.rentNext} ${w.rentFx}`), closed);
    const face = portrait(NPC[guestOf(x.kind)], { words: D().words, face: true }); face.setAttribute('aria-hidden', 'true'); face.removeAttribute('role');
    const talk = e('div', { class: 'cl-say' }, face, e('p', {}, e('small', {}, w.ev[x.kind][0]), lineOf(x)));
    if (L?.todo.includes(id)) {
      if (sellId === id) return box(head(title(id), -x.a), seller(id, x));
      return box(head(title(id), -x.a), talk, e('p', { class: 'cl-due' }, f(w.due, { t: dayHm(until(d)), x: x.big ? w.dueBig : w.dueSmall })),
        e('div', { class: 'cl-opt' }, btn(f(w.pay, { w: won(x.a) }), (ev) => { if (G().cash < x.a) { say('me', w.short); mood('worry', 1800); return; } act({ how: 'pay', id }, ev.currentTarget); }, G().cash >= x.a ? 'go' : ''),
          btn(w.sell, () => { if (G().cash >= x.a) { say('me', w.enough); return; } if (!Object.keys(G().pos).length) { say('me', w.nothing); mood('worry', 1800); return; } sellId = id; sellSym = ''; paint(); }, G().cash >= x.a ? '' : 'go'),
          btn(w.no[x.big ? 0 : 1], (ev) => act({ how: 'no', id }, ev.currentTarget))), e('p', { class: 'note' }, w.waiting));
    }
    const N = data.n[id] || [0, 0, 0], all = N[0] + N[1] + N[2], mine = L?.did[id];
    return box(head(title(id), -x.a), talk, L && mine == null && e('p', { class: 'note' }, w.notYou), !all ? e('p', { class: 'note' }, w.noOne) : [e('div', { class: 'cl-dh' }, e('h3', {}, w.others), e('small', {}, f(w.chose, { n: n0(all) }))), e('div', { class: 'cl-bars' }, w.did[x.big ? 0 : 1].map((s, i) => { const bar = e('i'); bar.style.width = (N[i] / all) * 100 + '%'; return e('div', { class: i === mine ? 'mine' : '' }, e('span', {}, s, i === mine && e('em', {}, w.me)), e('b', {}, Math.round((N[i] / all) * 100) + '%'), e('div', { class: 'cl-bar' }, bar)); }))], closed);
  }
  /** 팔 주식 고르기: 한 주 단위로 필요한 만큼만 */
  function seller(id, x) {
    const w = W(), S = G(), need = x.a - S.cash, list = Object.keys(S.pos).sort((a, b) => C.posValue(S, b, quotes, fx()) - C.posValue(S, a, quotes, fx()));
    const info = (s) => { const px = C.krwPrice(quotes[s], fx()), q = sellQty(S, s, need, px), get = Math.round(q * (px || 0) * (1 - C.CONFIG.fee)), ss = session(marketOf(s), now()); return { px, q, get, ok: get >= need, open: ss.open, next: ss.next }; };
    if (!sellSym || !S.pos[sellSym]) sellSym = list.find((s) => info(s).open) || list[0];
    const I = info(sellSym), goBtn = btn(I.ok || !I.px ? w.sellGo : w.sellMore, (ev) => act({ how: 'sell', id, sym: sellSym, oid: crypto.randomUUID().replaceAll('-', '') }, ev.currentTarget), 'go'); goBtn.disabled = !I.open || !I.px;
    return [e('div', { class: 'cl-dh' }, e('h3', {}, w.pick), e('small', {}, f(w.need, { w: won(need) }))),
      e('div', { class: 'list', role: 'group' }, list.map((s) => { const v = info(s); return e('button', { type: 'button', class: 'item cl-pick', 'data-f': s, 'aria-pressed': String(s === sellSym), onclick: () => { sellSym = s; paint(); } }, e('span', {}, e('b', {}, name(s)), e('small', {}, !v.open ? f(w.shut, { m: T(marketOf(s) === 'KR' ? 'kr' : 'us'), t: dayHm(v.next, now()) }) : !v.px ? w.noPrice : f(v.ok ? w.get : w.getAll, { q: qty(v.q), w: won(v.get) }))), e('span', { class: 'n' }, e('b', {}, won(C.posValue(S, s, quotes, fx()))))); })),
      goBtn, btn(w.back, () => { sellId = ''; paint(); }, 'small')];
  }
  async function act(body, b) {
    if (busy) return; busy = true; const w = W(), was = b?.textContent; if (b) { b.disabled = true; b.textContent = w.wait; }
    const id = body.id, x = id && parse(id), r = await acc.event(body); busy = false; if (b) { b.disabled = false; b.textContent = was; }
    if (r.why === 'auth') return;
    if (r.q && body.sym) quotes[body.sym] = r.q;
    changed(r);
    if (body.how === 'next') { if (r.ok) { data = null; got = 0; await load(true); reset(); if (shown()) { paint(); hello(); } if (!news(r.news)) hello(); } else say('guide', w.oops); return; }
    if (!r.ok) { if (r.why === 'gone') { sellId = ''; got = 0; load(true); } if (shown()) paint(); say('guide', r.why === 'gone' ? w.gone : r.why === 'short' ? w.short : r.why === 'enough' ? w.enough : D().block[r.why] ? T('block.' + r.why, { m: T(body.sym && marketOf(body.sym) === 'KR' ? 'kr' : 'us') }) : w.oops); mood('worry', 1800); return; }
    if (body.how === 'again') { data = null; month = ''; go('home'); return; }
    if (r.n && data) data.n[id] = r.n;
    sellId = r.more ? id : ''; sellSym = '';
    if (r.bust) { go('home'); return; }
    if (shown()) paint();
    const sold = r.sold && f(w.filled, { n: name(r.sold.sym), q: qty(r.sold.qty), p: priceOf(r.sold.sym, r.sold.price) });
    if (r.more) { say('guide', sold + ' ' + f(w.more, { w: won(x.a - G().cash) })); return; }
    if (r.paid) { pop('−' + won(x.a)); if (sold) { say('me', `${sold} ${w.cry}`); mood('worry', 2400); } else { speak(w.ev[x.kind][0], w.paid[x.big ? 0 : 1]); mood('happy', 2200, true); } } else { mood('worry', 2600); if (x.big) speak(w.ev.rent[0], w.refused); else say('guide', r.tag ? w.low : f(w.drop, { x: w.ev[x.kind][3] })); }
  }
  /** 안 보는 동안 있었던 일을 한 줄로 알린다. 알린 것이 있으면 true */
  function news(N) {
    const L = (Array.isArray(N) ? N : []), w = W(), pays = L.filter((v) => v.k === 'pay').length, bads = L.filter((v) => ['auto', 'tag', 'rep'].includes(v.k) && parse(v.id)), out = [];
    for (const v of bads.slice(-2)) out.push(f({ auto: w.autoPaid, tag: w.autoTag, rep: w.autoRep }[v.k], { x: title(v.id) }));
    if (pays) out.push(pays === 1 && !bads.length ? f(w.payIn, { w: won(PAY) }) : f(w.payIns, { n: pays, w: won(PAY * pays) }));
    if (!out.length) return false;
    if (pays) { coins(); pop('+' + won(PAY * pays)); }
    say(pays && !bads.length ? 'me' : 'guide', out.join(' ')); mood(bads.some((v) => v.k !== 'auto') ? 'worry' : 'happy', 2600, !bads.length);
    return true;
  }
  function hello() {
    if (!data) { say('guide', W().say); return; }
    const id = idAt(pick), L = life();
    if (id && pick <= today()) { const x = parse(id); guest(guestOf(x.kind), L?.todo.includes(id) && G().cash < x.a); speak(W().ev[x.kind][0], lineOf(x)); } else { guest(null); say('guide', W().say); }
  }
  /** 파산 화면 */
  function bustCard() {
    const w = W(), b = btn(f(w.again, { n: (acc.me?.tries || 1) + 1 }), () => act({ how: 'again' }, b), 'go');
    return e('div', { class: 'card acc' }, e('h2', {}, w.bustH), e('ul', {}, w.bustB.map((x) => e('li', {}, x))), b);
  }
  return {
    draw() { if (!live) { live = true; month = ''; sellId = ''; } paint(); load().then(() => { if (live && shown()) hello(); }); },
    hello, news, bustCard, leave() { if (live) { live = false; guest(null); } },
    refresh() { got = 0; if (live && shown()) { paint(); load(true); } }, tick() { const o = $('cl-detail'); if (!live || !shown() || !sellId || busy || !o) return; const n = detail(); if (n.textContent !== o.textContent) keep(() => o.replaceWith(n)); },
    bust: () => !!life()?.bust, bustSay: () => W().bust, bustTitle: () => W().bustT, tags: () => life()?.tag || 0,
    /** 홈에 보일 '기다리는 일' */
    home: () => { const L = life(), w = W(); if (!L?.todo.length || L.bust) return null; const id = L.todo[0], x = parse(id); return e('button', { type: 'button', class: 'card cl-home', onclick: () => { month = ''; go('cal'); } }, ico(x.big ? 'rent' : 'life'), e('span', {}, e('b', {}, `${title(id)} ${won(x.a)}`), e('small', {}, isEn() ? `Choose by ${dayHm(until(x.d))}` : `${dayHm(until(x.d))}까지 골라 주세요`)), e('span', { 'aria-hidden': 'true' }, '›')); },
    bill: (kind) => W().ev[kind]?.[1] || W().ev.rent[1],
  };
}
