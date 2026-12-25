// 테스트 사이트 전용 — 여러 사람이 들어왔을 때의 달력 미리 보기(4단계에서 진짜로 바뀐다). 모두 예시다. 랭킹은 진짜라서 여기에 없다(assets/game-rank.js).
// 실제 사이트에는 들어가지 않는다(build.py).
import { D, isEn, num, won } from './game-i18n.js';
import { session } from './game-market.js';
import { NPC, portrait } from './game-scene.js';
import { draw, el, h, pa, rc, st, tx } from './game-svg.js';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./game-lab-people.css', import.meta.url).href; document.head.append(css);

const TODAY = '2027-02-14', FIRST = '2027-01', LAST = '2027-04', END = '2027-04-01', ALL = 1284;
const KO = {
  note: '미리 보기 · 모두 예시이고 저장되지 않아요.',
  calSay: '시즌 동안의 일정이에요. 갑작스러운 일은 당일에만 알 수 있게 가려져 있어요.',
  season: '시즌 1', people: '{n}명 참가 중', left: '{n}일 남음', month: (y, m) => `${y}년 ${m}월`, prev: '이전 달', next: '다음 달', wd: ['일', '월', '화', '수', '목', '금', '토'],
  today: '오늘', day: (m, d) => `${m}월 ${d}일`, legend: { rent: '월세', pay: '월급', life: '경조사', q: '비밀' }, off: '쉬는 날', offK: '한국장', offU: '미국장', none: '이날은 일정이 없어요.',
  secret: '무슨 일이 생길까?', secretBody: '당일이 되면 참가자 모두에게 한꺼번에 공개돼요.', others: '다른 사람들은 어떻게 했을까?', waiting: '오늘 할 일을 골라 보세요. 고르면 다른 사람들의 선택도 보여요.', chose: '{n}명이 골랐어요', mine: '나',
  payBody: '참가자 {n}명 모두 월급날이에요. 월급을 받아도 수익률 순위는 그대로예요.', rentNext: '참가자 {n}명 모두 월세를 내는 날이에요.',
  opt: ['현금으로 내기', '주식 팔아서 내기', '안 내기 (빨간딱지)', '모른 척하기 (평판 하락)'], did: ['현금으로 냈어요', '주식을 팔아서 냈어요', '못 냈어요 (빨간딱지)', '모른 척했어요 (평판 하락)'],
  ev: { land: ['집주인', '월세·생활비', ['새해 복 많이 받아요! 그런데 월세는 오늘까지인 거 알죠?', '한 달이 참 빨라요. 월세 부탁해요.', '이번 달도 잘 부탁해요.', '시즌 마지막 월세예요. 수고 많았어요!']], friend: ['대학 동기', '동기 결혼식', ['나 결혼해! 올 거지? 축의금은 10만원이면 돼.']], mom: ['엄마', '아빠 생신', ['얘, 이번 주 아빠 생신인 거 안 잊었지? 다 같이 밥 먹자.']], pay: '월급' },
};
const EN = {
  note: 'Preview · all made up, nothing is saved.',
  calSay: 'Here’s the season schedule. Surprises stay hidden until the day they happen.',
  season: 'Season 1', people: '{n} players', left: '{n} days left', month: (y, m) => new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }), prev: 'Previous month', next: 'Next month', wd: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  today: 'Today', day: (m, d) => new Date(Date.UTC(2027, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), legend: { rent: 'Rent', pay: 'Payday', life: 'Life event', q: 'Secret' }, off: 'closed', offK: 'Korea', offU: 'US', none: 'Nothing scheduled this day.',
  secret: 'What could it be?', secretBody: 'It’s revealed to every player at once on the day.', others: 'What did everyone else do?', waiting: 'Pick what to do today. Then you’ll see what others chose.', chose: '{n} players chose', mine: 'Me',
  payBody: 'It’s payday for all {n} players. Getting paid doesn’t change your return ranking.', rentNext: 'Rent is due for all {n} players.',
  opt: ['Pay in cash', 'Sell stock to pay', 'Don’t pay (red tag)', 'Ignore it (reputation drops)'], did: ['Paid in cash', 'Sold stock to pay', 'Couldn’t pay (red tag)', 'Ignored it (reputation drops)'],
  ev: { land: ['Landlord', 'Rent & living costs', ['Happy New Year! You do know rent is due today, right?', 'A month flies by. Rent, please.', 'Counting on you again this month.', 'Last rent of the season. Well done!']], friend: ['College friend', 'A friend’s wedding', ['I’m getting married! You’re coming, right? ₩100K is plenty for the gift.']], mom: ['Mom', 'Dad’s birthday', ['You didn’t forget Dad’s birthday this week, did you? Let’s all have dinner.']], pay: 'Payday' },
};
const L = () => (isEn() ? EN : KO), f = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
// 금액은 받은 샘플의 예시 그대로(월세 300만 · 월급 500만 · 축의금 10만 · 생신 30만)
const EV = {
  '2027-01-01': { k: 'land', i: 0, a: 3e6, big: 1, r: [0.86, 0.11, 0.03] }, '2027-01-16': { k: 'friend', i: 0, a: 1e5, r: [0.79, 0.05, 0.16] }, '2027-01-25': { pay: 5e6 },
  '2027-02-01': { k: 'land', i: 1, a: 3e6, big: 1, r: [0.68, 0.27, 0.05] }, '2027-02-14': { k: 'mom', i: 0, a: 3e5, r: [0.74, 0.15, 0.11] }, '2027-02-25': { pay: 5e6 },
  '2027-03-01': { k: 'land', i: 2, a: 3e6, big: 1 }, '2027-03-09': { q: 1 }, '2027-03-25': { pay: 5e6 }, '2027-04-01': { k: 'land', i: 3, a: 3e6, big: 1 },
};
const daysTo = Math.round((Date.parse(END) - Date.parse(TODAY)) / 864e5);
const n0 = (x) => num(Math.round(x));

const ICO = {
  rent: () => [pa('M3 12L12 4l9 8v8.5H3z', '#e2383f'), rc(9.5, 13.5, 5, 7, '#ffffff', 1)],
  pay: () => [el(12, 12.5, 9, 9, '#f5a623'), el(12, 12.5, 6.6, 6.6, '#ffd34d'), st('M8.6 10l1.7 5.4L12 11l1.7 4.4L15.4 10', '#8a5a00', 1.7)],
  life: () => [rc(4, 11, 16, 10, '#2f6fd0', 2), rc(3, 7.5, 18, 5, '#5b93ea', 1.6), rc(10.6, 7.5, 2.8, 13.5, '#ffffff'), st('M12 7.5q-6 -1 -4 -4q2.5 -1 4 4q1.5 -5 4 -4q2 3 -4 4', '#5b93ea', 1.8)],
  q: () => [rc(4, 4.5, 16, 16, '#6d5aa0', 4), tx(12, 17.8, 14, '?', '#ffffff')],
};
const ico = (k, cls = 'pv-i') => draw(h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: cls }, ICO[k]()));
const kind = (x) => (x.pay ? 'pay' : x.q ? 'q' : x.big ? 'rent' : 'life');

export default function people({ e, btn, put, say, setScene }) {
  let month = TODAY.slice(0, 7), pick = TODAY, choice = null, dirty = false;
  const $ = (x) => document.getElementById(x), note = () => e('div', { class: 'stop calm' }, '🧪 ' + L().note);
  const off = (d) => { const o = []; if (![0, 6].includes(new Date(d + 'T12:00:00Z').getUTCDay())) { if (!session('KR', Date.parse(d + 'T11:00:00+09:00')).open) o.push(L().offK); if (!session('US', Date.parse(d + 'T12:00:00-05:00')).open) o.push(L().offU); } return o; };
  const speak = (name, line) => { say('guide', line); $('who').textContent = name; $('who').className = 'who guest'; $('say-sr').textContent = name + ': ' + line; };

  // ------------------------------------------------ 달력
  function calendar(P) {
    const W = L(), [y, m] = month.split('-').map(Number), lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const move = (k) => { const d = new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7); month = d; pick = Object.keys(EV).find((x) => x.startsWith(d)); if (d === TODAY.slice(0, 7)) pick = TODAY; show(); };
    const nav = (t, k, stop) => { const b = btn(k < 0 ? '‹' : '›', () => move(k), 'small'); b.setAttribute('aria-label', t); b.disabled = stop; return b; };
    const cells = Array.from({ length: days }, (_, i) => {
      const d = `${month}-${String(i + 1).padStart(2, '0')}`, x = EV[d], shut = off(d), wd = (lead + i) % 7, t = x && (x.pay ? W.ev.pay : x.q ? W.secret : W.ev[x.k][1]);
      return e('button', { type: 'button', class: `pv-d${wd === 0 || wd === 6 ? ' we' : ''}${d < TODAY ? ' past' : ''}${d === TODAY ? ' now' : ''}`, 'aria-pressed': String(d === pick), 'aria-label': [W.day(m, i + 1), d === TODAY && W.today, t, shut.length && `${shut.join('·')} ${W.off}`].filter(Boolean).join(', '), onclick: () => { pick = d; show(); } }, e('span', {}, String(i + 1)), x ? ico(kind(x)) : shut.length ? e('i', { class: 'pv-off' }) : null);
    });
    put(P, note(),
      e('div', { class: 'pv-top' }, e('b', {}, W.season), e('span', {}, f(W.people, { n: n0(ALL) })), e('span', {}, f(W.left, { n: daysTo }))),
      e('div', { class: 'card' }, e('div', { class: 'pv-mon' }, nav(W.prev, -1, month <= FIRST), e('h2', {}, W.month(y, m)), nav(W.next, 1, month >= LAST)),
        e('div', { class: 'pv-cal' }, W.wd.map((w) => e('span', { class: 'pv-w', 'aria-hidden': 'true' }, w)), Array.from({ length: lead }, () => e('span', {})), cells),
        e('div', { class: 'pv-leg' }, ['rent', 'pay', 'life', 'q'].map((k) => e('span', {}, ico(k), W.legend[k])), e('span', {}, e('i', { class: 'pv-off' }), W.off))),
      detail());
  }
  function detail() {
    const W = L(), x = EV[pick], [, m, d] = pick.split('-').map(Number), shut = off(pick), head = (t, a) => e('div', { class: 'pv-dh' }, e('div', {}, e('small', {}, W.day(m, d) + (pick === TODAY ? ' · ' + W.today : '')), e('h2', {}, t)), a && e('b', { class: a > 0 ? 'up' : 'down' }, (a > 0 ? '+' : '−') + won(Math.abs(a))));
    const closed = shut.length > 0 && e('p', { class: 'note' }, `${shut.join('·')} ${W.off}`);
    if (!x) return e('div', { class: 'card' }, head(W.none), closed);
    if (x.q) return e('div', { class: 'card' }, head(W.secret), e('p', { class: 'note' }, W.secretBody));
    if (x.pay) return e('div', { class: 'card' }, head(W.ev.pay, x.pay), e('p', { class: 'note' }, f(W.payBody, { n: n0(ALL) })), closed);
    const [name, title, q] = W.ev[x.k], third = x.big ? 2 : 3, mine = pick === TODAY ? choice : 0;
    const guest = portrait(NPC[x.k], { words: D().words, face: true }); guest.setAttribute('aria-hidden', 'true'); guest.removeAttribute('role');
    const out = [head(title, -x.a), e('div', { class: 'pv-say' }, guest, e('p', {}, e('small', {}, name), q[x.i]))];
    if (pick > TODAY) out.push(e('p', { class: 'note' }, f(W.rentNext, { n: n0(ALL) })));
    else if (mine == null) out.push(e('p', { class: 'note' }, W.waiting), e('div', { class: 'pv-opt' }, [0, 1, third].map((o, i) => btn(W.opt[o], () => { choice = i; show(true); }, i ? '' : 'go'))));
    else {
      const all = pick === TODAY ? 803 : ALL;
      out.push(e('div', { class: 'pv-dh' }, e('h3', {}, W.others), e('small', {}, f(W.chose, { n: n0(all) }))), e('div', { class: 'pv-bars' }, [0, 1, third].map((o, i) => { const bar = e('i'); bar.style.width = x.r[i] * 100 + '%'; return e('div', { class: i === mine ? 'mine' : '' }, e('span', {}, W.did[o], i === mine && e('em', {}, W.mine)), e('b', {}, Math.round(x.r[i] * 100) + '%'), e('div', { class: 'pv-bar' }, bar)); })));
    }
    return e('div', { class: 'card' }, out, closed);
  }
  function calScene() { const x = EV[pick]; if (x?.k && pick <= TODAY) { setScene({ guest: x.k }, 'fade'); dirty = true; speak(L().ev[x.k][0], L().ev[x.k][2][x.i]); } else { if (dirty) { setScene({}, 'fade'); dirty = false; } say('guide', L().calSay); } }

  function show(keep) { calendar($('panel')); if (!keep) calScene(); }
  return {
    draw(v, P) { month = TODAY.slice(0, 7); pick = TODAY; calendar(P); },
    hello: calScene,
    leave() { if (dirty) { dirty = false; setScene(); } },
  };
}
