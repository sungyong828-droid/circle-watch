// 테스트 사이트 전용 — 여러 사람이 들어왔을 때의 달력·랭킹·아이디 등록 미리 보기.
// 참가자·숫자는 모두 예시이고, 적은 아이디는 화면을 닫으면 사라진다(저장·전송하지 않음). 실제 사이트에는 들어가지 않는다(build.py).
import { D, isEn, num, pct, won } from './game-i18n.js';
import * as C from './game-core.js';
import { session } from './game-market.js';
import { LOOKS, NPC, portrait } from './game-scene.js';
import { person } from './game-people.js';
import { at, draw, el, g, h, pa, paints, rc, st, tx } from './game-svg.js';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./game-lab-people.css', import.meta.url).href; document.head.append(css);

const TODAY = '2027-02-14', FIRST = '2027-01', LAST = '2027-04', END = '2027-04-01', ALL = 1284, MAIN = 1153;
const KO = {
  note: '미리 보기 · 모두 예시이고 저장되지 않아요.',
  calSay: '시즌 동안의 일정이에요. 갑작스러운 일은 당일에만 알 수 있게 가려져 있어요.',
  rankSay: ['첫 아이디만 오르는 정식 랭킹이에요. {n}일 남았어요.', '다시 만든 아이디끼리 겨루는 재도전 리그예요.'],
  season: '시즌 1', people: '{n}명 참가 중', left: '{n}일 남음', month: (y, m) => `${y}년 ${m}월`, prev: '이전 달', next: '다음 달', wd: ['일', '월', '화', '수', '목', '금', '토'],
  today: '오늘', day: (m, d) => `${m}월 ${d}일`, legend: { rent: '월세', pay: '월급', life: '경조사', q: '비밀' }, off: '쉬는 날', offK: '한국장', offU: '미국장', none: '이날은 일정이 없어요.',
  secret: '무슨 일이 생길까?', secretBody: '당일이 되면 참가자 모두에게 한꺼번에 공개돼요.', others: '다른 사람들은 어떻게 했을까?', waiting: '오늘 할 일을 골라 보세요. 고르면 다른 사람들의 선택도 보여요.', chose: '{n}명이 골랐어요', mine: '나',
  payBody: '참가자 {n}명 모두 월급날이에요. 월급을 받아도 수익률 순위는 그대로예요.', rentNext: '참가자 {n}명 모두 월세를 내는 날이에요.',
  opt: ['현금으로 내기', '주식 팔아서 내기', '안 내기 (빨간딱지)', '모른 척하기 (평판 하락)'], did: ['현금으로 냈어요', '주식을 팔아서 냈어요', '못 냈어요 (빨간딱지)', '모른 척했어요 (평판 하락)'],
  league: ['정식 랭킹', '재도전 리그'], ret: '시즌 수익률', place: '{n}위', of: '정식 랭킹 {n}명 중', tries: '{n}번째 시도', total: '총자산 {w}', between: '{a}위부터 {b}위까지 {n}명', podium: '랭킹 시상대',
  joinH: '내 순위도 볼까요?', joinB: '아이디 하나만 정하면 랭킹에 올라요. 이메일과 비밀번호는 필요 없어요.', join: '랭킹 참가하기', have: '이미 아이디가 있어요', homeJoin: '다른 사람들과 겨뤄 볼까요?', homeJoinS: '참가자 {n}명 · 아이디만 정하면 돼요',
  s1: '아이디를 정해 주세요', idL: '아이디', idPh: '예: 퇴사꿈나무', idHint: '한글·영문·숫자 2~10자. 모두에게 보이니 이름이나 전화번호는 쓰지 마세요.', short: '두 글자 이상 적어 주세요.', chars: '한글·영문·숫자만 쓸 수 있어요.', taken: '이미 다른 사람이 쓰는 아이디예요.', fine: '쓸 수 있는 아이디예요.',
  fair: ['모두 1억원에서 새로 시작해요. 지금 혼자 한 연습 기록은 순위에 들어가지 않아요.', '첫 아이디만 정식 랭킹에 올라요. 파산해서 다시 만들면 재도전 리그로 가요.'], go: '이 아이디로 참가하기', cancel: '그만두기',
  s2: '되찾기 코드를 적어 두세요', codeB: '휴대폰을 바꾸거나 기록이 지워졌을 때, 이 코드로 이어서 할 수 있어요.', codeW: '코드를 아는 사람은 내 아이디로 들어올 수 있으니 보여 주지 마세요.', sample: '예시 코드', saved: '적어 뒀어요',
  back: '되찾기 코드를 넣어 주세요', backL: '되찾기 코드', backB: '아이디를 만들 때 받은 코드예요.', backGo: '이어서 하기', backNo: '코드는 FIRE-로 시작하는 12글자예요.',
  done: '{n}님, 랭킹에 올랐어요!', doneB: '참가자 {n}번째예요.', quit: '참가 전으로 돌아가기',
  names: ['월급루팡', '존버는승리', '배당요정', '퇴근요정', '커피값벌자', '차트보는고양이', '익절은언제나', '물타기장인', '조용한은퇴', '적금깬사람'], near: ['오늘도야근', '점심은김밥', '개미한마리', '내일은오른다'], retry: ['한방인생', '다시시작', '칠전팔기', '이번엔진짜', '파산은처음'],
  ev: { land: ['집주인', '월세·생활비', ['새해 복 많이 받아요! 그런데 월세는 오늘까지인 거 알죠?', '한 달이 참 빨라요. 월세 부탁해요.', '이번 달도 잘 부탁해요.', '시즌 마지막 월세예요. 수고 많았어요!']], friend: ['대학 동기', '동기 결혼식', ['나 결혼해! 올 거지? 축의금은 10만원이면 돼.']], mom: ['엄마', '아빠 생신', ['얘, 이번 주 아빠 생신인 거 안 잊었지? 다 같이 밥 먹자.']], pay: '월급' },
};
const EN = {
  note: 'Preview · all made up, nothing is saved.',
  calSay: 'Here’s the season schedule. Surprises stay hidden until the day they happen.',
  rankSay: ['The main ranking is for first IDs only. {n} days left.', 'The comeback league is for people on a second ID or later.'],
  season: 'Season 1', people: '{n} players', left: '{n} days left', month: (y, m) => new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }), prev: 'Previous month', next: 'Next month', wd: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  today: 'Today', day: (m, d) => new Date(Date.UTC(2027, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }), legend: { rent: 'Rent', pay: 'Payday', life: 'Life event', q: 'Secret' }, off: 'closed', offK: 'Korea', offU: 'US', none: 'Nothing scheduled this day.',
  secret: 'What could it be?', secretBody: 'It’s revealed to every player at once on the day.', others: 'What did everyone else do?', waiting: 'Pick what to do today. Then you’ll see what others chose.', chose: '{n} players chose', mine: 'Me',
  payBody: 'It’s payday for all {n} players. Getting paid doesn’t change your return ranking.', rentNext: 'Rent is due for all {n} players.',
  opt: ['Pay in cash', 'Sell stock to pay', 'Don’t pay (red tag)', 'Ignore it (reputation drops)'], did: ['Paid in cash', 'Sold stock to pay', 'Couldn’t pay (red tag)', 'Ignored it (reputation drops)'],
  league: ['Main ranking', 'Comeback league'], ret: 'Season return', place: '#{n}', of: 'out of {n} in the main ranking', tries: 'Attempt {n}', total: 'Assets {w}', between: '{n} players from #{a} to #{b}', podium: 'Ranking podium',
  joinH: 'Want to see your rank?', joinB: 'Just pick an ID to join. No email or password needed.', join: 'Join the ranking', have: 'I already have an ID', homeJoin: 'Ready to take on others?', homeJoinS: '{n} players · just pick an ID',
  s1: 'Pick your ID', idL: 'ID', idPh: 'e.g. QuitDreamer', idHint: '2–10 letters or numbers. Everyone can see it, so don’t use your real name or phone number.', short: 'Use at least 2 characters.', chars: 'Letters and numbers only.', taken: 'Someone already uses this ID.', fine: 'This ID is available.',
  fair: ['Everyone starts fresh at ₩100M. Your solo practice doesn’t count toward the ranking.', 'Only your first ID enters the main ranking. If you go bust, your next one joins the comeback league.'], go: 'Join with this ID', cancel: 'Cancel',
  s2: 'Write down your recovery code', codeB: 'Use it to pick up where you left off if you change phones or lose your data.', codeW: 'Anyone with this code can use your ID, so keep it to yourself.', sample: 'Example code', saved: 'I wrote it down',
  back: 'Enter your recovery code', backL: 'Recovery code', backB: 'You got it when you created your ID.', backGo: 'Continue', backNo: 'The code has 12 characters and starts with FIRE-.',
  done: '{n}, you’re in the ranking!', doneB: 'You’re player number {n}.', quit: 'Go back to before joining',
  names: ['PayThief', 'HoldToWin', 'DivFairy', 'OffAt6', 'CoffeeFund', 'ChartCat', 'TakeProfit', 'DipBuyer', 'QuietExit', 'BrokeMyCD'], near: ['LateAgain', 'KimbapDay', 'OneAnt', 'UpTomorrow'], retry: ['AllOrNone', 'StartOver', 'SevenFalls', 'ThisTime', 'FirstBust'],
  ev: { land: ['Landlord', 'Rent & living costs', ['Happy New Year! You do know rent is due today, right?', 'A month flies by. Rent, please.', 'Counting on you again this month.', 'Last rent of the season. Well done!']], friend: ['College friend', 'A friend’s wedding', ['I’m getting married! You’re coming, right? ₩100K is plenty for the gift.']], mom: ['Mom', 'Dad’s birthday', ['You didn’t forget Dad’s birthday this week, did you? Let’s all have dinner.']], pay: 'Payday' },
};
const L = () => (isEn() ? EN : KO), f = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
// 금액은 받은 샘플의 예시 그대로(월세 300만 · 월급 500만 · 축의금 10만 · 생신 30만)
const EV = {
  '2027-01-01': { k: 'land', i: 0, a: 3e6, big: 1, r: [0.86, 0.11, 0.03] }, '2027-01-16': { k: 'friend', i: 0, a: 1e5, r: [0.79, 0.05, 0.16] }, '2027-01-25': { pay: 5e6 },
  '2027-02-01': { k: 'land', i: 1, a: 3e6, big: 1, r: [0.68, 0.27, 0.05] }, '2027-02-14': { k: 'mom', i: 0, a: 3e5, r: [0.74, 0.15, 0.11] }, '2027-02-25': { pay: 5e6 },
  '2027-03-01': { k: 'land', i: 2, a: 3e6, big: 1 }, '2027-03-09': { q: 1 }, '2027-03-25': { pay: 5e6 }, '2027-04-01': { k: 'land', i: 3, a: 3e6, big: 1 },
};
// 정식 랭킹 위쪽(수익률 %, 총자산) · 재도전 리그(+ 몇 번째 시도)
const TOP = [[63.2, 4.1e8], [44.9, 21.4e8], [31.5, 13e8], [28.4, 1.9e8], [26.1, 1.3e8], [24.8, 3.6e8], [23, 1.7e8], [22.2, 9.2e8], [21.7, 1.24e8], [20.6, 5.1e8]];
const RETRY = [[71.4, 5.8e8, 6], [19.8, 2.4e8, 2], [8.3, 1.1e8, 7], [-22.7, 0.78e8, 4], [-41.5, 0.6e8, 2]];
const CURVE = [[20.6, 11], [12, 160], [5, 410], [0, 640], [-10, 930], [-30, 1090], [-100, MAIN]]; // 수익률 → 순위(예시 분포)
const rankOf = (r) => { for (let i = 1; i < CURVE.length; i++) { const [a, x] = CURVE[i - 1], [b, y] = CURVE[i]; if (r >= b) return Math.round(x + ((a - r) / (a - b)) * (y - x)); } return MAIN; };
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

export default function people({ e, btn, put, say, setScene, go, celebrate, me }) {
  let id = null, code = '', step = null, league = 0, month = TODAY.slice(0, 7), pick = TODAY, choice = null, dirty = false, view = '', draft = '';
  const $ = (x) => document.getElementById(x), note = () => e('div', { class: 'stop calm' }, '🧪 ' + L().note);
  const face = (lv, mood) => { const s = portrait(LOOKS[lv], { words: D().words, face: true, mood }); s.setAttribute('aria-hidden', 'true'); s.removeAttribute('role'); return s; };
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

  // ------------------------------------------------ 랭킹
  function board() {
    const W = L();
    if (league) return { list: RETRY.map((x, i) => ({ n: i + 1, name: W.retry[i], r: x[0], t: x[1], tr: x[2] })) };
    const top = TOP.map((x, i) => ({ name: W.names[i], r: x[0], t: x[1], tr: 1 }));
    if (!id) return { list: top.map((x, i) => ({ ...x, n: i + 1 })) };
    const M = me(), mine = { name: id, r: M.r * 100, t: M.t, tr: 1, me: true };
    if (mine.r > TOP.at(-1)[0]) return { list: [...top, mine].sort((a, b) => b.r - a.r).map((x, i) => ({ ...x, n: i + 1 })), mine };
    const k = Math.max(12, rankOf(mine.r)), near = (d, i) => ({ n: k + d, name: W.near[i], r: mine.r - d * 0.02 - Math.sign(d) * 0.01, t: [1.02e8, 1.6e8, 0.98e8, 3.1e8][i], tr: 1 });
    return { list: top.map((x, i) => ({ ...x, n: i + 1 })), around: [k > 13 && near(-2, 0), near(-1, 1), { ...mine, n: k }, near(1, 2), near(2, 3)].filter(Boolean), mine: { ...mine, n: k } };
  }
  const row = (x) => e('div', { class: 'pv-r' + (x.me ? ' me' : ''), role: 'listitem' }, e('b', { class: 'pv-n' }, n0(x.n)), face(C.level(x.t), x.n < 4 ? 'happy' : undefined), e('div', {}, e('b', {}, x.name, x.me && e('em', {}, L().mine)), e('small', {}, D().titles[C.level(x.t)]), e('small', {}, [league ? f(L().tries, { n: x.tr }) : '', f(L().total, { w: won(x.t) })].filter(Boolean).join(' · '))), e('b', { class: x.r <= -0.05 ? 'down' : x.r >= 0.05 ? 'up' : '' }, pct(x.r / 100, 1)));
  function ranking(P) {
    const W = L(), B = board(), mine = B.mine && (B.around ? B.mine : B.list.find((x) => x.me));
    const seg = e('div', { class: 'seg', role: 'group' }, W.league.map((t, i) => e('button', { type: 'button', 'aria-pressed': String(league === i), onclick: () => { league = i; show(); say('guide', f(W.rankSay[i], { n: daysTo })); } }, t)));
    put(P, note(),
      e('div', { class: 'pv-top' }, e('b', {}, W.season), e('span', {}, f(W.people, { n: n0(league ? ALL - MAIN : MAIN + (id ? 1 : 0)) })), e('span', {}, f(W.left, { n: daysTo }))),
      league ? null : mine ? e('div', { class: 'pv-me' }, e('div', {}, e('small', {}, id), e('b', {}, f(W.place, { n: n0(mine.n) })), e('small', {}, f(W.of, { n: n0(MAIN + 1) }))), e('div', {}, e('small', {}, W.ret), e('b', {}, pct(mine.r / 100, 1))))
        : e('div', { class: 'card' }, e('h2', {}, W.joinH), e('p', { class: 'note' }, W.joinB), btn(W.join, () => open(1), 'go'), btn(W.have, () => open(9), 'small')),
      seg, e('div', { class: 'card pv-l', role: 'list' }, B.list.map(row), B.around && e('p', { class: 'pv-gap' }, f(W.between, { a: 11, b: n0(B.around[0].n - 1), n: n0(B.around[0].n - 11) })), B.around?.map(row)),
      id && !league && btn(W.quit, () => { id = null; show(); }, 'small'));
    podium(B.list.slice(0, 3));
  }
  function podium(A) {
    const P = paints(), W = L(), s = P.lin([[0, '#7b3fa0'], [0.6, '#d9508a'], [1, '#ff9a62']]);
    const box = (x, y, w, c, c2, n, nm) => [rc(x - w / 2, y, w, 360 - y, c, 8), rc(x - w / 2, y, w, 11, c2, 6), tx(x, y + 40, 26, f(W.place, { n }), '#33204d'), tx(x, y + 61, [...nm].length > 7 ? 13.5 : 16, [...nm].length > 10 ? [...nm].slice(0, 9).join('') + '…' : nm, '#33204d')];
    const S = [[200, 224, 0.72, 'happy', 116, '#ffd34d', '#ffe796'], [84, 246, 0.6, 'happy', 112, '#d9deea', '#f1f4fa'], [316, 254, 0.6, 'happy', 112, '#e6a970', '#f4c89b']];
    const v = h('svg', { viewBox: '0 0 400 340', preserveAspectRatio: 'xMidYMax slice', role: 'img', 'aria-label': W.podium, class: 'scene', id: 'podium' }, P.defs(), rc(-200, -400, 800, 760, s), [-80, -48, -16, 16, 48, 80].map((a) => pa('M200 300L170 -160h60z', '#ffffff', { opacity: 0.09, transform: `rotate(${a} 200 300)` })),
      [1, 2, 0].map((i) => A[i] && [box(S[i][0], S[i][1], S[i][4], S[i][5], S[i][6], i + 1, A[i].name), at(S[i][0], S[i][1] + 4, S[i][2], g({ class: 'me' + (i ? '' : ' cheer'), 'data-mood': S[i][3] }, person(LOOKS[C.level(A[i].t)], { words: D().words })))]),
      [[34, 112], [140, 104], [268, 96], [366, 118], [118, 168], [286, 160], [24, 186], [380, 196], [152, 60], [246, 56]].map(([x, y], i) => rc(x, y, 7, 11, ['#ffd95a', '#ffffff', '#7fd3ef'][i % 3], 2, { transform: `rotate(${i * 37} ${x} ${y})` })));
    $('podium')?.remove(); $('art').append(draw(v));
  }

  // ------------------------------------------------ 아이디 등록(1 아이디 → 2 되찾기 코드 → 3 완료 / 9 이미 있음)
  const open = (s) => { step = s; if (view !== 'rank') go('rank'); else show(); scrollTo(0, 0); };
  const check = (v) => { const W = L(), k = [...v].length; if (!v) return ['', false]; if (!/^[가-힣a-zA-Z0-9]+$/.test(v)) return [/^[ㄱ-ㅎㅏ-ㅣ가-힣a-zA-Z0-9]+$/.test(v) ? '' : W.chars, false]; if (k < 2) return [W.short, false]; if ([...W.names, ...W.near, ...W.retry].some((x) => x.toLowerCase() === v.toLowerCase())) return [W.taken, false]; return [W.fine, true]; };
  function form(P) {
    const W = L(), cancel = btn(W.cancel, () => { step = null; show(); });
    $('podium')?.remove();
    if (step === 1) {
      const input = e('input', { id: 'pv-id', maxlength: 10, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: W.idPh, 'aria-describedby': 'pv-m pv-h' }), msg = e('p', { id: 'pv-m', class: 'pv-msg', role: 'status' }), ok = btn(W.go, () => { id = input.value.trim(); code = 'FIRE-7K2M-91QX'; step = 2; show(); scrollTo(0, 0); }, 'go');
      const up = () => { draft = input.value; const [t, y] = check(input.value.trim()); msg.textContent = t; msg.className = 'pv-msg ' + (y ? 'yes' : 'no'); ok.disabled = !y; };
      input.value = draft; input.addEventListener('input', up); up();
      put(P, note(), e('div', { class: 'card pv-f' }, e('h2', {}, W.s1), e('div', {}, e('label', { for: 'pv-id' }, W.idL), input, msg, e('p', { id: 'pv-h', class: 'note' }, W.idHint)), e('ul', {}, W.fair.map((x) => e('li', {}, x))), ok, cancel));
    } else if (step === 2) {
      put(P, note(), e('div', { class: 'card pv-f' }, e('h2', {}, W.s2), e('p', { class: 'note' }, W.codeB), e('div', { class: 'pv-code' }, e('small', {}, W.sample), e('b', {}, code)), e('p', { class: 'note' }, W.codeW), btn(W.saved, () => { step = null; league = 0; draft = ''; show(); scrollTo(0, 0); say('guide', f(W.done, { n: id }) + ' ' + f(W.doneB, { n: n0(ALL + 1) })); celebrate(); }, 'go')));
    } else {
      const input = e('input', { id: 'pv-id', maxlength: 14, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'FIRE-0000-0000' }), msg = e('p', { class: 'pv-msg no', role: 'status' });
      put(P, note(), e('div', { class: 'card pv-f' }, e('h2', {}, W.back), e('p', { class: 'note' }, W.backB), e('div', {}, e('label', { for: 'pv-id' }, W.backL), input, msg), btn(W.backGo, () => { if (!/^FIRE-?[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(input.value.trim())) { msg.textContent = W.backNo; return; } id = isEn() ? 'QuitDreamer' : '퇴사꿈나무'; step = null; league = 0; show(); scrollTo(0, 0); celebrate(); }, 'go'), cancel));
    }
  }

  function show(keep) { const P = $('panel'); if (view === 'cal') { calendar(P); if (!keep) calScene(); } else { $('podium')?.remove(); if (step) form(P); else ranking(P); } }
  return {
    draw(v, P) { view = v; if (v === 'cal') { month = TODAY.slice(0, 7); pick = TODAY; calendar(P); } else if (step) form(P); else ranking(P); },
    hello() { if (view === 'cal') calScene(); else say('guide', step ? L().joinB : f(L().rankSay[league], { n: daysTo })); },
    leave() { view = ''; step = null; $('podium')?.remove(); if (dirty) { dirty = false; setScene(); } },
    home: () => (id ? null : e('button', { type: 'button', class: 'card pv-home', onclick: () => { go('rank'); open(1); } }, ico('q', 'pv-i none'), e('span', {}, e('b', {}, L().homeJoin), e('small', {}, f(L().homeJoinS, { n: n0(ALL) }))), e('span', { 'aria-hidden': 'true' }, '›'))),
  };
}
