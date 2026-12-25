// 파이어 생존기 — 랭킹 화면. 순위 계산은 서버(worker/game-rank.js)가 하고, 여기서는 받은 표를 그리기만 한다.
// 아이디는 다른 사람이 정한 글자라 e()·tx()로 '글자'로만 넣는다.
import * as C from './game-core.js';
import { D, clock, dayHm, isEn, num, pct, won } from './game-i18n.js';
import { person } from './game-people.js';
import { LOOKS, portrait } from './game-scene.js';
import { daysLeft, seasonOf, startOf } from './game-season.js';
import { at, draw, g, h, pa, paints, rc, tx } from './game-svg.js';

const KO = {
  season: '시즌 {n}', trial: '연습 시즌', people: '{n}명 참가 중', left: '{n}일 남음',
  say: ['첫 아이디만 오르는 정식 랭킹이에요. {n}일 남았어요.', '파산했거나 아이디를 다시 만든 사람끼리 겨루는 재도전 리그예요.'], trialSay: '지금은 연습 시즌이에요. {n}일 뒤에 시즌 1이 시작돼요.', trialB: '{t}에 시즌 1이 시작돼요. 자산은 그대로 이어지고, 수익률만 모두 0%부터 다시 겨뤄요.',
  league: ['정식 랭킹', '재도전 리그'], ret: '시즌 수익률', place: '{n}위', of: ['정식 랭킹 {n}명 중', '재도전 리그 {n}명 중'], tries: '{n}번째 시도', total: '총자산 {w}', between: '그 사이에 {n}명이 있어요', podium: '랭킹 시상대', me: '나',
  joinH: '내 순위도 궁금하다면?', joinB: '아이디만 정하면 참가할 수 있어요. 이메일이나 비밀번호는 필요 없어요.', join: '랭킹 참가하기', have: '이미 아이디가 있어요', homeJoin: '다른 사람들과 겨뤄 볼까요?', homeJoinS: '아이디만 정하면 랭킹에 참가해요', manage: '내 아이디 관리',
  empty: ['아직 참가한 사람이 없어요. 첫 번째 주인공이 되어 보세요!', '아직 재도전하는 사람이 없어요.'], soon: '순위를 계산하고 있어요. 조금 뒤 순위표에 저절로 올라가요.', asOf: '{t} 기준이에요. 장이 열려 있으면 10분쯤마다 새로 계산해서, 위쪽의 내 수익률과 조금 다를 수 있어요.', wait: '순위를 불러오는 중이에요…', again: '다시 불러오기', hid: '가려진 아이디', report: '불편한 아이디가 보이면 알려 주세요', rep: '불편한 아이디 신고하기', repB: '신고할 아이디 옆의 단추를 눌러 주세요. 여러 사람이 신고하면 이름이 가려져요.', repX: '신고', repSure: '정말 신고', repDone: '신고함', repEnd: '신고 그만하기', repOk: '신고했어요. 알려 줘서 고마워요!', repErr: { dup: '이미 신고한 아이디예요.', early: '아이디를 만들고 하루가 지나면 신고할 수 있어요.', many: '오늘은 더 신고할 수 없어요. 내일 다시 해 주세요.', gone: '지금은 없는 아이디예요.' },
};
const EN = {
  season: 'Season {n}', trial: 'Practice season', people: '{n} players', left: '{n} days left',
  say: ['The main ranking is for first IDs only. {n} days left.', 'The comeback league is for anyone on a second attempt or later.'], trialSay: 'This is a practice season. Season 1 starts in {n} days.', trialB: 'Season 1 starts {t}. You keep your assets, and everyone’s return starts again from 0%.',
  league: ['Main ranking', 'Comeback league'], ret: 'Season return', place: '#{n}', of: ['out of {n} in the main ranking', 'out of {n} in the comeback league'], tries: 'Attempt {n}', total: 'Assets {w}', between: '{n} players in between', podium: 'Ranking podium', me: 'Me',
  joinH: 'Want to see your rank?', joinB: 'Just pick an ID to join. No email or password needed.', join: 'Join the ranking', have: 'I already have an ID', homeJoin: 'Ready to take on others?', homeJoinS: 'Pick an ID to join the ranking', manage: 'Manage my ID',
  empty: ['No one has joined yet. Be the first!', 'No one is making a comeback yet.'], soon: 'Working out your rank. You’ll show up here in a moment.', asOf: 'As of {t}. Updated about every 10 minutes while a market is open, so it can differ a little from your return above.', wait: 'Loading the ranking…', again: 'Reload', hid: 'Hidden ID', report: 'See an offensive ID? Let us know', rep: 'Report an offensive ID', repB: 'Tap the button next to the ID. If several people report it, the name gets hidden.', repX: 'Report', repSure: 'Sure?', repDone: 'Reported', repEnd: 'Stop reporting', repOk: 'Reported. Thanks for letting us know!', repErr: { dup: 'You already reported this ID.', early: 'You can report once your ID is a day old.', many: 'No more reports today. Try again tomorrow.', gone: 'That ID no longer exists.' },
};
const W = () => (isEn() ? EN : KO), f = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]), n0 = (x) => num(Math.round(x));
const wide = (s) => [...s].reduce((n, c) => n + (/[가-힣WMm]/.test(c) ? 1 : 0.62), 0); // 대략 몇 글자 폭인지
const FRESH = 60e3; // 1분 안에 다시 열면 서버에 묻지 않는다

/** 서버가 준 표에서 모양이 맞는 줄만 받아들인다: [순위, 아이디, 수익률, 총자산, 몇 번째 시도] */
const rows = (L) => (Array.isArray(L) ? L : []).filter((x) => Array.isArray(x) && typeof x[1] === 'string' && [x[0], x[2], x[3], x[4]].every(Number.isFinite)).slice(0, 12).map((x) => ({ n: x[0], name: x[1].slice(0, 10) || W().hid, veil: !x[1], r: x[2], t: x[3], tr: x[4] }));
function clean(j) {
  if (!j?.ok || !Number.isFinite(j.at) || !Number.isInteger(j.season)) return null;
  const m = j.me && Number.isInteger(j.me.n) && Number.isInteger(j.me.i) ? { league: j.me.league ? 1 : 0, n: j.me.n, i: j.me.i, from: Number(j.me.from) || 0, near: rows(j.me.near) } : null;
  return { at: j.at, season: j.season, n: [0, 1].map((l) => Number(j.n?.[l]) || 0), top: [0, 1].map((l) => rows(j.top?.[l])), me: m };
}

/** ask(act): 서버에 묻기, acc: 내 아이디, line(why): 못 받은 까닭 */
export default function ranking({ e, btn, put, say, ask, acc, open, line, shown, bust }) {
  let league = 0, data = null, got = 0, whose = '', bad = '', busy = false, live = false, tries = 0, timer = 0, rep = false, sure = '';
  const told = new Set(); // 이번에 신고한 아이디
  const $ = (x) => document.getElementById(x), nick = () => acc.me?.nick || '';
  const face = (lv, mood) => { const s = portrait(LOOKS[lv], { words: D().words, face: true, mood }); s.setAttribute('aria-hidden', 'true'); s.removeAttribute('role'); return s; };
  async function load(force) {
    if (busy || (!force && data && whose === nick() && Date.now() - got < FRESH)) return;
    busy = true; bad = '';
    const who = nick(), r = await ask('rank' + (who ? '?n=' + encodeURIComponent(who) : '')), d = clean(r);
    busy = false;
    if (d) { data = d; got = Date.now(); whose = who; } else bad = r?.why || 'fail';
    if (!live || !shown()) return;
    if (who !== nick()) { load(true); return; } // 받는 사이에 들어오거나 나갔다
    paint();
    clearTimeout(timer);
    if (d && who && !d.me && tries++ < 4) timer = setTimeout(() => { if (live && shown() && !document.hidden) load(true); }, 18e3); // 방금 참가했으면 순위가 나올 때 한 번 더
  }
  const speak = () => say('guide', seasonOf() === 0 && !league ? f(W().trialSay, { n: daysLeft() }) : f(W().say[league], { n: daysLeft() }));
  // 신고: '신고' → '정말 신고' 두 번 눌러야 보낸다
  async function tell(name) {
    if (sure !== name) { sure = name; paint(); return; }
    sure = ''; const r = await ask('report', { nick: name });
    if (r.ok || r.why === 'dup') told.add(name);
    say('guide', r.ok ? W().repOk : W().repErr[r.why] || line(r.why)); if (r.why === 'early' || r.why === 'many') rep = false;
    if (live && shown()) paint();
  }
  const flag = (x) => btn(told.has(x.name) ? W().repDone : sure === x.name ? W().repSure : W().repX, () => tell(x.name), 'rk-x' + (sure === x.name ? ' go' : ''));
  const row = (x) => { const mine = !x.veil && x.name === nick(); const F = rep && !mine && !x.veil && flag(x); if (F && told.has(x.name)) F.disabled = true; return e('div', { class: 'rk-r' + (mine ? ' me' : '') + (F ? ' rep' : ''), role: 'listitem' }, e('b', { class: 'rk-n' }, n0(x.n)), face(C.level(x.t), x.n < 4 ? 'happy' : undefined), e('div', {}, e('b', { class: wide(x.name) > 8 ? 'long' : '' }, x.name, mine && e('em', {}, W().me)), e('small', {}, D().titles[C.level(x.t)]), e('small', {}, (league ? f(W().tries, { n: x.tr }) + ' · ' : '') + f(W().total, { w: won(x.t) }))), F || e('b', { class: x.r <= -0.0005 ? 'down' : x.r >= 0.0005 ? 'up' : '' }, pct(x.r, 1))); };
  function paint() {
    const P = $('panel'), w = W(), id = nick(), B = data;
    if (!B) { $('podium')?.remove(); put(P, e('div', { class: 'card' }, e('p', { class: 'note', role: 'status' }, bad ? line(bad) : w.wait), bad && btn(w.again, () => { bad = ''; paint(); load(true); }, 'go')), id ? btn(w.manage, () => open('mine'), 'small') : joinCard()); return; }
    const M = whose === id ? B.me : null, top = B.top[league], around = M && M.league === league && M.i >= 10 ? M.near.filter((_, k) => M.from + k >= 10) : [], skip = M ? Math.max(0, M.from - 10) : 0, mine = M && (M.near.find((x) => x.name === id) || null);
    const seg = e('div', { class: 'seg', role: 'group' }, w.league.map((t, i) => e('button', { type: 'button', 'aria-pressed': String(league === i), onclick: () => { league = i; paint(); speak(); } }, t)));
    put(P,
      e('div', { class: 'rk-top' }, e('b', {}, B.season ? f(w.season, { n: B.season }) : w.trial), e('span', {}, f(w.people, { n: n0(B.n[0] + B.n[1]) })), e('span', {}, f(w.left, { n: daysLeft() }))),
      B.season === 0 && e('p', { class: 'stop calm' }, f(w.trialB, { t: dayHm(startOf(1)) })),
      !id ? joinCard() : bust() || (mine ? e('div', { class: 'rk-me' }, e('div', {}, e('small', {}, id), e('b', {}, f(w.place, { n: n0(M.n) })), e('small', {}, f(w.of[M.league], { n: n0(B.n[M.league]) }))), e('div', {}, e('small', {}, w.ret), e('b', {}, pct(mine.r, 1)))) : e('p', { class: 'stop calm', role: 'status' }, w.soon)),
      seg, top.length ? e('div', { class: 'card rk-l', role: 'list' }, top.map(row), around.length > 0 && skip > 0 && e('p', { class: 'rk-gap' }, f(w.between, { n: n0(skip) })), around.map(row)) : e('div', { class: 'card' }, e('p', { class: 'note' }, w.empty[league])),
      e('p', { class: 'note rk-at' }, f(w.asOf, { t: Date.now() - B.at < 72e5 ? clock(B.at) : dayHm(B.at) })), bad && e('p', { class: 'stop' }, line(bad)),
      id && btn(w.manage, () => open('mine'), 'small'), id ? btn(rep ? w.repEnd : w.rep, () => { rep = !rep; sure = ''; paint(); if (rep) say('guide', w.repB); }, 'small') : e('p', { class: 'note' }, e('a', { href: '/feedback', target: '_blank', rel: 'noopener' }, w.report)));
    podium(top.slice(0, 3));
  }
  const joinCard = () => e('div', { class: 'card' }, e('h2', {}, W().joinH), e('p', { class: 'note' }, W().joinB), btn(W().join, () => open('join'), 'go'), btn(W().have, () => open('back'), 'small'));
  function podium(A) {
    $('podium')?.remove(); if (!A.length) return;
    const P = paints(), w = W(), s = P.lin([[0, '#7b3fa0'], [0.6, '#d9508a'], [1, '#ff9a62']]);
    const box = (x, y, wd, c, c2, n, nm) => [rc(x - wd / 2, y, wd, 360 - y, c, 8), rc(x - wd / 2, y, wd, 11, c2, 6), tx(x, y + 40, 26, f(w.place, { n }), '#33204d'), tx(x, y + 61, [...nm].length > 7 ? 13.5 : 16, [...nm].length > 10 ? [...nm].slice(0, 9).join('') + '…' : nm, '#33204d')];
    const S = [[200, 224, 0.72, 116, '#ffd34d', '#ffe796'], [84, 246, 0.6, 112, '#d9deea', '#f1f4fa'], [316, 254, 0.6, 112, '#e6a970', '#f4c89b']];
    const v = h('svg', { viewBox: '0 0 400 340', preserveAspectRatio: 'xMidYMax slice', role: 'img', 'aria-label': w.podium, class: 'scene', id: 'podium' }, P.defs(), rc(-200, -400, 800, 760, s), [-80, -48, -16, 16, 48, 80].map((a) => pa('M200 300L170 -160h60z', '#ffffff', { opacity: 0.09, transform: `rotate(${a} 200 300)` })),
      [1, 2, 0].map((i) => A[i] && [box(S[i][0], S[i][1], S[i][3], S[i][4], S[i][5], A[i].n, A[i].name), at(S[i][0], S[i][1] + 4, S[i][2], g({ class: 'me' + (i ? '' : ' cheer'), 'data-mood': 'happy' }, person(LOOKS[C.level(A[i].t)], { words: D().words })))]),
      [[34, 112], [140, 104], [268, 96], [366, 118], [118, 168], [286, 160], [24, 186], [380, 196], [152, 60], [246, 56]].map(([x, y], i) => rc(x, y, 7, 11, ['#ffd95a', '#ffffff', '#7fd3ef'][i % 3], 2, { transform: `rotate(${i * 37} ${x} ${y})` })));
    $('art').append(draw(v));
  }
  return {
    draw() { if (!live) { live = true; tries = 0; league = acc.me?.league || 0; } paint(); load(); },
    hello: speak, retLabel: () => W().ret,
    leave() { live = false; rep = false; sure = ''; clearTimeout(timer); $('podium')?.remove(); },
    home: () => e('button', { type: 'button', class: 'card rk-home', onclick: () => open('join') }, e('span', {}, e('b', {}, W().homeJoin), e('small', {}, W().homeJoinS)), e('span', { 'aria-hidden': 'true' }, '›')),
  };
}
