// 파이어 생존기 — 화면. 돈 계산은 game-core.js, 시세는 game-feed.js, 그림은 game-scene.js가 맡는다.
// 바깥에서 온 글자(종목 이름·검색어)는 append/textContent로만 넣는다. innerHTML은 쓰지 않는다(/game의 보안 설정도 막는다).
import account, { ask } from './game-account.js';
import { deal, ladder } from './game-book.js';
import calendar from './game-calendar.js';
import * as C from './game-core.js';
import { D, T, clock, dayHm, hm, isEn, lang, num, pct, price, qty, setLang, span, won, wonFull } from './game-i18n.js';
import { badge, booked, clockOf, errors, feed, fxRate, isOpen, now, pull, quotes, resting, sim, tried } from './game-feed.js';
import { clockOf as dayClock, kstDay, lifeOf, parse, until } from './game-life.js';
import { marketOf, session } from './game-market.js';
import { SLOW_MS, every, gap } from './game-pace.js';
import ranking from './game-rank.js';
import { baseMood, confetti, LOOKS, portrait, scene, setMood } from './game-scene.js';
import { info, load as loadList, search, why } from './game-search.js';
import { draw, el, h, pa, rc, st } from './game-svg.js';

const $ = (id) => document.getElementById(id);
const TEST = location.hostname !== 'my-fire-portfolio.pages.dev';
let practice = null; // 테스트 사이트의 '장 열린 척' 연습 칸을 그리는 함수
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function e(tag, p, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(p || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat(9).filter((x) => x != null && x !== false && x !== ''));
  return n;
}
const put = (n, ...kids) => n.replaceChildren(...kids.flat(9).filter((x) => x != null && x !== false && x !== ''));
const text = (n, s) => { if (n && n.textContent !== s) n.textContent = s; };
const btn = (label, onclick, cls = '') => e('button', { type: 'button', class: ('btn ' + cls).trim(), onclick }, label);
const tone = (x) => (x > 1e-9 ? 'up' : x < -1e-9 ? 'down' : '');

// ---------------------------------------------------------------- 저장: 이 휴대폰의 브라우저에만
const KEY = 'fpg.save.v1';
let canSave = true;
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
// 아이디로 참가하면 서버가 준 기록(acc.me.state)으로 놀고, 혼자 하던 기록은 그대로 둔다
const acc = account({ e, btn, put, say: (...a) => say(...a), play: (...a) => play(...a), show: () => { if (view === 'rank') { render(true); if (!acc.step) hello(); } else go('rank'); }, celebrate: () => party() });
const rank = ranking({ e, btn, put, acc, ask, line: acc.why, say: (...a) => say(...a), open: (s) => { acc.open(s); go('rank'); }, shown: () => view === 'rank' && !acc.step, bust: () => cal.bust() && cal.bustCard() });
const ranked = () => !!acc.me && !sim.on;
const cal = calendar({ e, btn, put, ask, acc, quotes, now, say: (...a) => say(...a), G: () => G, on: () => ranked(), fx: () => fxRate(), name: (s) => showName(s), priceOf: (s, p) => price(p, C.isKr(s) ? 'KRW' : 'USD'), coins: () => coins(), mood: (...a) => mood(...a), pop: (s) => popText(s),
  guest: (who, worry) => { if ((art.dataset.guest || '') !== (who || '')) setScene({ guest: who || undefined }, 'fade'); sweat(!!worry); },
  changed: (r) => { if (r.fx && Number.isFinite(r.fx.r)) feed.fx = r.fx; if (ranked()) G = acc.me.state; const n = cal.tags(); if (n !== +(art.dataset.tags || 0)) setScene({ guest: art.dataset.guest }, 'fade'); refresh(); },
  open: (s) => { acc.open(s); go('rank'); }, go: (v) => { go(v); hello(); }, shown: () => view === 'cal' && !cal.bust() });
const mine = () => (acc.me ? acc.me.state : C.restore(read() || 'null'));
let G = mine(), started = !!G;
G ||= C.newGame();
function save() { if (!started || sim.on || acc.me) return; /* 연습 기록은 남기지 않고, 참가 중인 기록은 서버에 있다 */ try { localStorage.setItem(KEY, JSON.stringify(G)); canSave = true; } catch { if (canSave) { canSave = false; footer(); } } }
addEventListener('storage', (ev) => { if (ev.key === KEY && ev.newValue && !sim.on && !acc.me) { const s = C.restore(ev.newValue); if (s) { G = s; refresh(); if (view === 'home') render(); } } }); // 다른 탭에서 거래했을 때

// ---------------------------------------------------------------- 지금 상태
let view = started ? 'home' : 'title', sym = null, step = 0, busy = false;
// 주문 칸: amount = 직접 적은 금액(null이면 비율 share로), limit = 고른 호가(null이면 지금 가격)
let amount = null, share = 50, limit = null;
const fresh = () => { amount = null; share = 50; limit = null; };
let level = C.level(C.total(G, quotes, fxRate())), shownTotal = null, R = {}; // R = 지금 화면에서 숫자만 바꿀 칸들
const nameOf = (s) => G.pos[s]?.n || info(s)?.n || quotes[s]?.name || s;
const showName = (s) => { const it = info(s); return isEn() ? it?.e || (C.isKr(s) ? it?.n : it?.n) || quotes[s]?.name || G.pos[s]?.n || s : koNames.get(s) || G.pos[s]?.n || nameOf(s); };
const koNames = new Map(Object.entries({ AAPL: '애플', NVDA: '엔비디아', TSLA: '테슬라', MSFT: '마이크로소프트', GOOGL: '알파벳', AMZN: '아마존', META: '메타', PLTR: '팔란티어', CRCL: '서클 인터넷 그룹', JOBY: '조비 에비에이션' }));
const codeOf = (s) => s.replace(/\.(KS|KQ)$/, '');

// ---------------------------------------------------------------- 장면
let art = null;
function setScene(o = {}, how = 'none') {
  const s = scene({ level: o.level ?? level, words: D().words, label: T('scene', { t: D().titles[o.level ?? level] }), guest: o.guest, card: o.card, tags: cal.tags() });
  const old = art;
  art = s; if (o.guest) art.dataset.guest = o.guest; art.dataset.tags = cal.tags();
  if (old && !calm.matches && how !== 'none') {
    s.classList.add(how === 'wipe' ? 'enter' : 'fade');
    $('art').append(s);
    setTimeout(() => { old.remove(); s.classList.remove('enter', 'fade'); }, how === 'wipe' ? 780 : 320);
  } else $('art').replaceChildren(s);
  document.body.dataset.level = o.level ?? level;
}
let moodTimer = 0;
/** 표정을 잠깐 바꿨다가 평소로 돌아온다. ms=0이면 계속 */
function mood(m, ms = 2600, cheer = false) {
  clearTimeout(moodTimer);
  setMood(art, m || baseMood(level));
  art.classList.toggle('cheer', cheer);
  if (ms) moodTimer = setTimeout(() => { art.classList.remove('cheer'); if (!art.classList.contains('sweating')) setMood(art, baseMood(level)); }, ms);
}
function sweat(on) {
  if (art.classList.contains('sweating') === on) return;
  art.classList.toggle('sweating', on); R.face?.classList.toggle('sweating', on); setMood(R.face, on ? 'worry' : baseMood(level));
  clearTimeout(moodTimer);
  art.classList.remove('cheer');
  setMood(art, on ? 'worry' : baseMood(level));
}
function popText(s) { const p = e('div', { class: 'pop' }, s); $('fx').append(p); setTimeout(() => p.remove(), 1900); }
function coins() { if (calm.matches) return; const L = [1, 2, 3, 4, 5].map((i) => e('i', { class: 'coin c' + i })); $('fx').append(...L); setTimeout(() => L.forEach((x) => x.remove()), 1100); }
let bandTimer = 0;
function band(s, fall) { const b = $('band'); b.className = 'band'; void b.offsetWidth; b.textContent = s; b.className = 'band on' + (fall ? ' fall' : ''); clearTimeout(bandTimer); bandTimer = setTimeout(() => { b.className = 'band'; b.textContent = ''; }, 2600); }

// ---------------------------------------------------------------- 대화창(한 글자씩)
let typing = 0, full = '', onNext = null;
function say(who, line, o = {}) {
  clearInterval(typing); typing = 0;
  const w = $('who'), box = $('say'), talker = who === 'boss' || who === 'guest' ? '.guest-in' : who === 'me' ? '.me' : null;
  w.textContent = o.name || (who === 'title' ? T('title') : T(who)); w.className = 'who' + (who === 'boss' || who === 'guest' ? ' guest' : who === 'guide' || who === 'title' ? ' guide' : '');
  $('say-sr').textContent = w.textContent + ': ' + line;
  full = line; onNext = o.next || null;
  $('box').style.cursor = 'pointer'; $('more').classList.remove('on');
  art.querySelectorAll('.talking').forEach((x) => x.classList.remove('talking'));
  const done = () => { clearInterval(typing); typing = 0; box.textContent = full; art.querySelectorAll('.talking').forEach((x) => x.classList.remove('talking')); if (onNext) $('more').classList.add('on'); };
  if (calm.matches || o.now) { done(); return; }
  if (talker) art.querySelector(talker)?.classList.add('talking');
  const chars = [...line]; let i = 0;
  box.textContent = '';
  typing = setInterval(() => { i += 1; box.textContent = chars.slice(0, i).join(''); if (i >= chars.length) done(); }, 32);
  say.done = done;
}
$('box').addEventListener('click', () => { if (typing) say.done(); else onNext?.(); });
$('art').addEventListener('click', () => {
  if (view === 'title' || view === 'intro') { if (typing) say.done(); else onNext?.(); return; }
  if (!art.classList.contains('sweating')) mood('happy', 1500, true);
  say('me', D().lines[level]);
});

// ---------------------------------------------------------------- 위쪽 숫자(칭호·수익률·총자산·장 상태)
let raf = 0;
function countTo(v) {
  const from = shownTotal ?? v; shownTotal = v; cancelAnimationFrame(raf);
  if (calm.matches || Math.abs(from - v) < 1 || document.hidden) { text($('g-total'), won(v)); return; }
  const t0 = performance.now();
  const f = (t) => { const k = Math.min(1, (t - t0) / 600), x = from + (v - from) * (1 - (1 - k) ** 3); text($('g-total'), won(x)); if (k < 1) raf = requestAnimationFrame(f); else text($('g-total'), won(v)); };
  raf = requestAnimationFrame(f);
}
function marketLine() {
  const t = now(), one = (mk, key) => { const o = isOpen(mk, t); return e('span', {}, e('i', { class: o ? 'on' : '' }), `${T(key)} ${T(o ? 'open' : 'closed')}`); };
  put($('stat'), e('span', {}, `${T('cash')} ${won(G.cash)}`), one('KR', 'kr'), one('US', 'us'));
}
function refresh() {
  const t = C.total(G, quotes, fxRate()), r = ranked() ? C.nav(G, quotes, fxRate()) / acc.me.base - 1 : C.returnRate(G, quotes, fxRate()), p = C.progressPct(t); // 참가 중이면 이번 시즌 수익률
  const nl = C.level(t);
  text($('h-title'), cal.bust() ? cal.bustTitle() : D().titles[nl]);
  text($('h-ret-l'), ranked() ? rank.retLabel() : T('ret')); text($('h-ret'), pct(r, 1)); $('h-ret').className = tone(Math.round(r * 1000));
  countTo(t);
  text($('g-pct'), t >= C.CONFIG.goal ? T('fired') : T('toFire', { p }));
  $('g-bar').style.width = C.progress(t) * 100 + '%'; $('g-track').setAttribute('aria-valuenow', p);
  marketLine();
  if (nl !== level) {
    const up = nl > level; level = nl;
    if (view === 'title' || view === 'intro') return;
    if (R.face) { const f = portrait(LOOKS[nl], { words: D().words, face: true }); R.face.replaceWith(f); R.face = f; text(R.bubble, D().lines[nl]); }
    setScene({}, 'wipe'); band(T(up ? 'up' : 'down', { t: D().titles[nl] }), !up);
    if (up) { mood('happy', nl === 4 ? 6000 : 3200, true); if (!calm.matches) { const c = confetti(nl === 4 ? 90 : 46); $('fx').append(c); setTimeout(() => c.remove(), 3400); } navigator.vibrate?.([14, 40, 14]); } else mood('worry', 3200);
    say('me', D().lines[nl]);
  }
}
/** 시세가 새로 오면: 마지막 가격 기억 → 위쪽 숫자 → 지금 화면의 숫자 */
function onPrices() { const s = C.remember(G, quotes, fxRate()); if (s !== G) { G = s; save(); } refresh(); R.update?.(); }

// ---------------------------------------------------------------- 화면 전환
function go(v, o = {}) {
  rank.leave(); if (v !== 'cal') cal.leave();
  if (v !== 'rank') acc.leave();
  view = v;
  if ('sym' in o) sym = o.sym;
  $('stage').classList.toggle('compact', v === 'trade' || v === 'stock');
  $('stage').classList.toggle('title', v === 'title'); $('stage').classList.toggle('intro', v === 'intro');
  if (art) sweat(false);
  render(true);
  if (!o.keep) scrollTo(0, 0);
  opened = Date.now(); visit = now();
  beat();
}
function render(anim) {
  R = {};
  const P = $('panel');
  P.className = 'panel' + (anim ? ' in' : '') + (view === 'title' ? ' title' : '');
  if (cal.bust() && ['home', 'trade', 'stock', 'cal'].includes(view)) put(P, cal.bustCard());
  else ({ title: vTitle, intro: vIntro, home: vHome, trade: vTrade, stock: vStock, cal: () => { cal.draw(); R.update = cal.tick; }, rank: () => { if (acc.step && acc.draw(P)) rank.leave(); else rank.draw(); } })[view](P);
  if (view === 'home' && acc.me && !sim.on) P.firstElementChild.after(e('button', { type: 'button', class: 'card mine', onclick: () => { acc.open('mine'); go('rank'); } }, e('span', {}, e('small', {}, acc.label()), e('b', {}, acc.tag())), e('span', { 'aria-hidden': 'true' }, '›')));
  if (ranked() && view === 'home') { const d = cal.home(); if (d) P.prepend(d); }
  if (!acc.me && view === 'home') P.firstElementChild.after(rank.home());
  if (practice && (view === 'home' || view === 'trade' || view === 'stock')) P.prepend(practice());
  menu(); footer();
}
const ICON = {
  home: () => [pa('M3 11L12 3.500L21 11', 'none', { stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), pa('M5.5 10.500V20h5v-5h3v5h5v-9.5', 'none', { stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linejoin': 'round' })],
  trade: () => [st('M3 20.500h18', 'currentColor', 2.4), st('M4 15l5 -5l4 3.500L20 5M15.5 5H20v4.5', 'currentColor', 2.4)],
  cal: () => [rc(3.5, 5, 17, 15.5, 'none', 3, { stroke: 'currentColor', 'stroke-width': 2.4 }), st('M3.5 10h17M8 3v4M16 3v4', 'currentColor', 2.4)],
  rank: () => [pa('M7 4h10v6a5 5 0 0 1 -10 0z', 'none', { stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), st('M7 6H3.500q0 5 4 5M17 6h3.500q0 5 -4 5M12 15v4M8 20h8', 'currentColor', 2.4)],
  find: () => [h('circle', { cx: 10.5, cy: 10.5, r: 6.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6 }), st('M15.5 15.500L21 21', 'currentColor', 2.8)],
};
const icon = (k) => draw(h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, ICON[k]()));
function menu() {
  // 첫 화면과 이야기에서는 메뉴를 숨긴다(이야기를 못 보고 지나치지 않게). '게임 시작'이나 '건너뛰기'를 누르면 나온다
  const M = $('menu'), lock = view === 'title' || view === 'intro', cur = view === 'stock' ? 'trade' : view;
  M.setAttribute('aria-label', T('menuLabel')); M.hidden = lock; $('game').classList.toggle('nomenu', lock);
  put(M, lock ? [] : ['home', 'trade', 'cal', 'rank'].map((k) => e('button', { type: 'button', 'aria-current': cur === k ? 'page' : null, onclick: () => { go(k); hello(); } }, icon(k), T('menu.' + k))));
}
const outUrl = () => '/' + (isEn() ? '?lang=en' : '');
function footer() {
  put($('foot'), e('b', {}, T('foot')), e('span', {}, ranked() ? acc.foot() : T(canSave ? 'saved' : 'saveFail')),
    e('div', { class: 'links' }, view !== 'title' && e('a', { href: outUrl() }, T('home')), e('button', { type: 'button', onclick: () => { setLang(isEn() ? 'ko' : 'en'); const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u); words(); setScene(); refresh(); render(); hello(); } }, T('lang'))),
    TEST && e('span', {}, '🧪 ' + T('test')));
}
function words() {
  const [a, b] = isEn() ? ['FIRE', ' Survivor'] : ['파이어', ' 생존기']; put($('logo'), e('b', {}, a), b);
  document.documentElement.lang = lang; document.title = T('title') + ' · Fire Portfolio';
  put($('exit'), e('span', { 'aria-hidden': 'true' }, '‹'), T('exit')); $('exit').href = outUrl(); $('exit').setAttribute('aria-label', `${T('exit')} · ${T('home')}`);
  $('game').setAttribute('aria-label', T('gameLabel')); $('art').setAttribute('aria-label', T('poke')); text($('g-label'), T('total')); $('g-track').setAttribute('aria-label', T('total'));
}

// ---------------------------------------------------------------- 처음 화면 · 이야기
function begin() { started = true; save(); step = 0; setScene({}, 'fade'); }
function vTitle(P) {
  put(P, btn(T('first'), () => { step = 0; go('intro'); intro(); }, 'go first'), btn(T('quick'), () => { begin(); go('home'); hello(); }), e('a', { class: 'btn plain', href: outUrl() }, T('home')));
}
const INTRO = [{ card: 'cash', mood: 'happy', cheer: true }, { card: 'cash', mood: 'wow' }, { guest: 'boss', mood: 'tired' }, { card: 'goal', mood: 'happy', cheer: true }, { mood: 'idle' }];
function intro() {
  const I = INTRO[step], [who, line] = D().intro[step], prev = INTRO[step - 1];
  if (!prev || prev.card !== I.card || prev.guest !== I.guest) setScene({ guest: I.guest, card: I.card === 'cash' ? wonFull(C.CONFIG.start) : I.card === 'goal' ? T('card') : undefined }, step ? 'fade' : 'none');
  mood(I.mood, 0, I.cheer);
  if (step === 0) coins();
  const last = step === INTRO.length - 1, next = () => { if (last) { begin(); go('home'); hello(); } else { step++; intro(); } };
  say(who, line, { next });
  put($('panel'), e('div', { class: 'two' }, btn(T('skip'), () => { begin(); go('home'); hello(); }), btn(T(last ? 'start' : 'next'), () => { if (typing) say.done(); else next(); }, 'go')));
}
const vIntro = () => {};
/** 화면에 들어올 때 하는 말 */
function hello() {
  if (view === 'title') say('title', T('introHead'));
  else if (view === 'intro') intro();
  else if (cal.bust() && view !== 'rank') { mood('worry', 0); say('guide', cal.bustSay()); }
  else if (resting() && ['home', 'trade', 'stock'].includes(view)) say('guide', T('block.rest', { t: dayHm(feed.until, now()) }));
  else if (view === 'home') say('me', D().lines[level]);
  else if (view === 'trade') say('me', T('askWhat'));
  else if (view === 'stock') { talk.last = null; talk(); }
  else if (view === 'rank') { if (!acc.step) rank.hello(); }
  else cal.hello();
}

// ---------------------------------------------------------------- 홈
const held = () => Object.keys(G.pos).sort((a, b) => C.posValue(G, b, quotes, fxRate()) - C.posValue(G, a, quotes, fxRate()));
function vHome(P) {
  const L = held(), rows = {};
  const list = L.map((s) => {
    const v = e('b'), g = e('small'), q = e('small');
    rows[s] = { v, g, q };
    return e('button', { type: 'button', class: 'item', onclick: () => open(s) }, e('span', {}, e('b', {}, showName(s)), q), e('span', { class: 'n' }, v, g));
  });
  const cash = e('b');
  put(P,
    e('div', { class: 'card' }, e('div', { class: 'cashline' }, e('span', {}, T('cash')), cash),
      L.length > 0 && e('div', {}, e('h2', {}, T('hold')), e('div', { class: 'list' }, list)),
      btn(T(L.length || G.log.some((r) => r.k === 'buy' || r.k === 'sell') ? 'more' : 'firstBuy'), () => { go('trade'); hello(); }, 'go' + (L.length ? '' : ' first'))),
    G.log.length > 0 && e('details', { class: 'card' }, e('summary', {}, T('log')), e('div', {}, G.log.slice(0, 10).map((r) => e('div', { class: 'logrow' },
      e('span', {}, r.k === 'pay' ? T('logPay') : r.k === 'bill' ? cal.bill(r.e) : (r.s ? showName(r.s) : r.n) + ' ' + T(r.k === 'buy' ? 'logBuy' : 'logSell'), e('small', {}, dayHm(r.t) + (r.k === 'pay' || r.k === 'bill' ? '' : ` · ${qty(r.q)} · ${price(r.p, C.isKr(r.s) ? 'KRW' : 'USD')}`))),
      e('span', {}, (r.k === 'buy' || r.k === 'bill' ? '−' : '+') + won(r.a), r.g != null && e('small', { class: tone(r.g) }, T(r.g >= 0 ? 'gain' : 'loss', { w: won(Math.abs(r.g)) }))))))));
  R.update = () => {
    text(cash, wonFull(G.cash));
    for (const s of L) {
      const p = G.pos[s]; if (!p) continue;
      const v = C.posValue(G, s, quotes, fxRate()), g = p.cost > 0 ? v / p.cost - 1 : 0, w = rows[s];
      text(w.v, won(v)); text(w.g, pct(g)); w.g.className = tone(Math.round(g * 1e4)); text(w.q, qty(p.q) + (quotes[s] ? '' : ' · ' + T(errors[s] ? 'oldPrice' : 'noPrice')));
    }
  };
  R.update();
  // 영어 화면의 한국 종목 이름은 목록에 있다. 받은 뒤 한 번만 다시 그린다
  if (isEn() && !listTried && [...L, ...G.log.map((r) => r.s || '')].some((s) => C.isKr(s) && !info(s))) { listTried = true; loadList().then(() => { if (view === 'home') render(); }, () => {}); }
}
let listTried = false;

// ---------------------------------------------------------------- 주식: 검색
const SAMPLE = ['005930.KS', '000660.KS', 'AAPL', 'NVDA', 'TSLA', 'SOXL', 'SCHD', 'QQQ'];
let query = '', found = null, shown = 10, turn = 0;
function vTrade(P) {
  const input = e('input', { id: 'find', type: 'search', placeholder: T('findPh'), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 40, enterkeyhint: 'search' });
  input.value = query;
  const out = e('div', { 'aria-live': 'polite' });
  put(P, e('div', { class: 'find' }, e('label', { for: 'find' }, T('find')), input, icon('find')), out);
  let timer = 0;
  input.addEventListener('input', () => { query = input.value; shown = 10; clearTimeout(timer); timer = setTimeout(run, 220); });
  input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { clearTimeout(timer); run(); input.blur(); } });
  const listing = (title, L) => {
    R.syms = L.slice(0, shown).map((x) => x.s); R.rows = {};
    put(out, e('h2', {}, title), e('div', { class: 'list' }, L.slice(0, shown).map((x) => {
      const p = e('b'), c = e('small'), nm = isEn() ? x.e || x.n : x.ko || koNames.get(x.s) || x.n;
      R.rows[x.s] = { p, c };
      if (x.ko) koNames.set(x.s, x.ko);
      return e('button', { type: 'button', class: 'item', onclick: () => open(x.s) }, e('span', {}, e('b', {}, nm), e('small', {}, x.k && T('kinds.' + x.k) !== 'kinds.' + x.k && e('span', { class: 'tag' }, T('kinds.' + x.k)), `${codeOf(x.s)} · ${x.x}`)), e('span', { class: 'n' }, p, c));
    })), L.length > shown && btn(T('moreRes'), () => { shown += 10; listing(title, L); beat(); }));
    R.update();
  };
  R.update = () => { for (const [s, w] of Object.entries(R.rows || {})) { const q = quotes[s]; text(w.p, q ? price(q.p, q.cur) : errors[s] ? '—' : '…'); const c = q?.prev ? q.p / q.prev - 1 : null; text(w.c, c == null ? '' : pct(c)); w.c.className = tone(c || 0); } };
  async function run() {
    const id = ++turn, q = query.trim();
    if (!q) { found = null; put(out, e('div', { class: 'load' }, T('loadList'))); }
    else if (!found) put(out, e('div', { class: 'load' }, T('loadList')));
    const paint = (L) => { if (id !== turn || view !== 'trade') return; found = L; listing(T('results'), L); clearTimeout(run.t); run.t = setTimeout(beat, 150); };
    try {
      if (!q) { await loadList(); if (id !== turn || view !== 'trade') return; listing(T('sample'), SAMPLE.map(info).filter(Boolean)); beat(); return; }
      const L = await search(q, (first) => { if (first.length) paint(first); });
      if (id !== turn || view !== 'trade') return;
      if (L.length) { paint(L); return; }
      R.syms = []; R.rows = {}; found = null;
      const box = e('div', { class: 'stop calm' }, T('none', { q: q.slice(0, 30) }));
      put(out, box);
      const w = await why(q);
      if (id === turn && view === 'trade' && w && D().why[w.why]) box.textContent = T('why.' + w.why, { n: String(w.name || q).slice(0, 60) });
    } catch { if (id === turn && view === 'trade') put(out, e('div', { class: 'stop' }, T('listFail')), btn(T('retry'), run)); }
  }
  run();
}

// ---------------------------------------------------------------- 주식: 종목 화면 = 왼쪽 호가, 오른쪽 주문 칸
function open(s) { fresh(); go('stock', { sym: s }); hello(); spark(s); }
const holdVal = () => Math.round(C.posValue(G, sym, quotes, fxRate()));
/** 지금 고른 금액·비율로 살 돈(원)과 팔 비율(0~1). 비율은 살 때 현금, 팔 때 보유 주식이 기준 */
const buyWon = () => (amount == null ? Math.floor((G.cash * share) / 100) : Math.min(amount, G.cash));
const sellPart = () => { const v = holdVal(); return v <= 0 ? 0 : amount == null ? share / 100 : amount >= v ? 1 : amount / v; }; // 전부면 정확히 1(먼지처럼 남는 주식이 없게)
const shareNow = () => { if (amount == null) return share; const b = G.cash >= C.CONFIG.minOrder ? G.cash : holdVal(); return b > 0 ? Math.min(100, Math.floor((amount / b) * 100)) : 0; };
/** 금액을 고를 때마다 캐릭터가 하는 말 */
function talk() {
  const n = shareNow(), poor = G.cash < C.CONFIG.minOrder, k = poor ? 'noCash' : n >= 100 ? 'allin' : n >= 70 ? 'shaky' : 'calm';
  sweat(!poor && n >= 90);
  if (talk.last === k) return;
  talk.last = k;
  const line = T(k, { n: showName(sym) });
  text(R.bubble, line); say('me', line);
}
function vStock(P) {
  const s = sym, kr = C.isKr(s), it = info(s), fund = it?.k === 'E' || it?.k === 'N';
  const el1 = { p: e('b'), c: e('span'), b: e('span', { class: 'badge' }), got: e('span'), won: e('span'), ext: e('div', { class: 'ext', hidden: true }), own: e('div', { class: 'own', hidden: true }), stop: e('div', { class: 'stop', role: 'status' }), chart: e('div', { id: 'spark' }) };
  const book = e('div', { class: 'bk', role: 'group', 'aria-label': T('book') }), src = e('p', { class: 'note' }), far = e('div', { class: 'stop calm', role: 'status', hidden: true });
  const at = e('div', { class: 'at' }), est = e('div', { class: 'est' });
  const input = e('input', { id: 'amt', inputmode: 'numeric', autocomplete: 'off', maxlength: 18, placeholder: T('typeIt') }), rng = e('input', { type: 'range', id: 'share', min: 0, max: 100, step: 1 }), shareL = e('label', { for: 'share' });
  const pick = (n) => { share = n; amount = null; update(); talk(); };
  const quick = [10, 25, 50, 100].map((n) => btn(n === 100 ? T('all') : n + '%', () => pick(n), 'small'));
  const deals = Object.fromEntries(['buy', 'sell'].map((k) => { const sub = e('small'), b = e('button', { type: 'button', class: 'btn ' + (k === 'buy' ? 'go' : 'sellgo'), 'data-side': k, onclick: () => order(k) }, e('b', {}, T(k)), sub); return [k, { b, sub }]; }));
  const ticket = e('div', { class: 'card ticket' },
    e('div', { class: 'bk-two' },
      e('div', { class: 'bk-l' }, book),
      e('div', { class: 'bk-r' }, at,
        e('div', { class: 'money' }, e('label', { for: 'amt' }, T('amount')), e('div', { class: 'in' }, input, e('span', { 'aria-hidden': 'true' }, isEn() ? '₩' : '원'))),
        e('div', {}, shareL, rng, e('div', { class: 'quick' }, quick)),
        e('div', { class: 'go2' }, deals.buy.b, deals.sell.b))),
    far, el1.stop, est, src,
    e('div', { class: 'mini', 'aria-hidden': 'true' }, (R.face = portrait(LOOKS[level], { words: D().words, face: true })), (R.bubble = e('p'))));
  put(P, e('div', { class: 'shead' }, e('div', {}, e('h2', {}, showName(s)), e('div', { class: 'meta' }, it?.k && T('kinds.' + it.k) !== 'kinds.' + it.k && e('span', { class: 'tag' }, T('kinds.' + it.k)), `${codeOf(s)} · ${it?.x || quotes[s]?.ex || ''}`)), btn(T('back'), () => { go('trade'); hello(); }, 'small')),
    e('div', {}, e('div', { class: 'px' }, el1.p, el1.c), e('div', { class: 'meta' }, el1.b, el1.got, el1.won)), el1.ext, el1.own, ticket, el1.chart);
  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '').slice(0, 15), tail = input.value.length - (input.selectionEnd ?? input.value.length);
    amount = d ? Math.min(parseInt(d, 10), Math.max(G.cash, holdVal())) : null; if (!d) share = 0; update();
    const to = Math.max(0, input.value.length - tail); input.setSelectionRange(to, to); talk();
  });
  input.addEventListener('focus', () => setTimeout(() => input.select(), 0));
  rng.addEventListener('input', () => pick(+rng.value));
  let lastP = null, flash = 0, drawn = '';
  /** 호가 줄. 줄 구성이 그대로면 숫자만 바꾼다(누르는 도중에 단추가 사라지지 않게) */
  const cells = [];
  function drawBook(q) {
    const L = ladder(q, { fund }), key = L.map((x) => x.k + (x.n == null)).join();
    if (key !== drawn) {
      drawn = key; cells.length = 0;
      put(book, L.map((x, i) => { const p = e('b'), n = e('small'), bar = e('i'), b = e('button', { type: 'button', class: 'bk-row ' + x.k, onclick: () => { const v = cells[i].v; limit = limit === v ? null : v; update(); } }, bar, e('em', {}, T('nowIs')), p, n); cells.push({ p, n, bar, b }); return b; }));
    }
    const most = Math.max(1, ...L.map((x) => x.n || 0));
    L.forEach((x, i) => {
      const w = cells[i]; w.v = x.p;
      text(w.p, price(x.p, q.cur).replace('원', '')); text(w.n, x.k === 'now' ? T('nowIs') : x.n == null ? '' : num(x.n));
      w.bar.style.width = x.n ? Math.max(3, (x.n / most) * 100) + '%' : '0'; w.b.classList.toggle('last', x.k !== 'now' && x.p === q.p);
      w.b.setAttribute('aria-pressed', limit === x.p);
      w.b.setAttribute('aria-label', `${x.k === 'now' ? T('nowIs') : T(x.k === 'ask' ? 'bookAsk' : 'bookBid')} ${price(x.p, q.cur)}${x.n == null ? '' : ', ' + qty(x.n)}`);
    });
  }
  function update() {
    const q = quotes[s], err = errors[s], px = C.krwPrice(q, fxRate()), P0 = G.pos[s];
    if (q) {
      text(el1.p, price(q.p, q.cur));
      if (lastP != null && lastP !== q.p) { el1.p.className = q.p > lastP ? 'hit-up' : 'hit-down'; clearTimeout(flash); flash = setTimeout(() => { el1.p.className = ''; }, 700); }
      lastP = q.p;
      const c = q.prev ? q.p / q.prev - 1 : null; text(el1.c, c == null ? '' : `${T('today')} ${pct(c)}`); el1.c.className = tone(c || 0);
      const b = badge(s); text(el1.b, T(b)); el1.b.className = 'badge ' + b; const idle = now() - q.t; text(el1.got, T('got', { t: clock(q.got) }) + (b === 'late' && idle > 60e3 ? ' · ' + T('lastTrade', { r: span(idle) }) : ''));
      text(el1.won, !kr && px ? `${T('inWon', { w: wonFull(px) })} (${T('rate', { r: isEn() ? '₩' + num(feed.fx.r, 1) : num(feed.fx.r, 1) + '원' })})` : '');
      el1.ext.hidden = !q.ext; if (q.ext) { const d = q.ext.p / q.p - 1; put(el1.ext, `${T('extK.' + q.ext.k)} ${price(q.ext.p, q.cur)} `, e('span', { class: tone(d) }, pct(d)), e('br'), e('span', { class: 'dim' }, T('extNote'))); }
    } else { text(el1.p, err ? '—' : '…'); text(el1.b, T('late')); el1.b.className = 'badge late'; }
    // 보유
    el1.own.hidden = !P0;
    if (P0) { const v = C.posValue(G, s, quotes, fxRate()), g = v / P0.cost - 1; put(el1.own, e('span', {}, `${T('holding')} ${qty(P0.q)}`), e('span', {}, won(v) + ' ', e('span', { class: tone(Math.round(g * 1e4)) }, pct(g)))); }
    // 호가
    const shut = !clockOf(s).open;
    drawBook(q);
    text(src, !q || sim.on ? '' : q.book ? (shut ? T('bookLast') + ' ' : '') + T('bookSrc', { t: clock(q.got) }) : !kr ? T('bookUs') : Date.now() - (booked[s] || Infinity) > 3e3 ? T('bookNone') : ''); src.hidden = !q || sim.on;
    // 주문 가격
    const B = deal('buy', q, limit), S = deal('sell', q, limit), p$ = (p) => price(p, q.cur), side$ = (k, D) => e('span', { class: k === 'buy' ? 'up' : 'down' }, `${T(k)} ${D.p == null ? '—' : p$(D.p)}`);
    const key = [limit, B.p, S.p, B.why, S.why, !P0, q?.cur, isEn()].join(); if (at.dataset.k !== key) { at.dataset.k = key; put(at, e('small', {}, T('at')), e('b', {}, limit == null ? T('atNow') : p$(limit)), limit == null ? q && e('div', {}, side$('buy', B), side$('sell', S)) : [e('div', {}, !B.why && side$('buy', B), !S.why && P0 && side$('sell', S)), btn(T('atReset'), () => { limit = null; update(); }, 'small')]); }
    // 금액·비율
    const cash = G.cash, has = holdVal(), rich = Math.max(cash, has) >= C.CONFIG.minOrder, n = shareNow();
    if (amount != null) amount = Math.min(amount, Math.max(cash, has));
    rng.disabled = input.disabled = !rich; quick.forEach((x, i) => { x.disabled = !rich; x.setAttribute('aria-pressed', amount == null && share === [10, 25, 50, 100][i]); });
    const f = amount == null ? '' : num(amount); if (input.value !== f) input.value = f;
    text(shareL, T('ratio', { p: n })); if (+rng.value !== n) rng.value = n; rng.style.setProperty('--v', n + '%'); rng.setAttribute('aria-valuetext', n + '%');
    // 매수·매도 단추
    const w = block(s), bw = buyWon(), part = sellPart(), bp = C.krwPrice(q && B.p ? { ...q, p: B.p } : null, fxRate()), sp = C.krwPrice(q && S.p ? { ...q, p: S.p } : null, fxRate());
    const bv = bp && bw > 0 ? C.previewBuy(bw, bp) : null, sv = sp && P0 && part > 0 ? C.previewSell(G, s, part, sp) : null, bits = (a, b) => [e('span', {}, a + ' ·'), ' ', e('span', {}, b)];
    const two = (k, on, kids) => { const D = deals[k]; D.b.disabled = busy || !on; const t = kids.map((x) => x.textContent ?? x).join(''); if (D.sub.textContent !== t) put(D.sub, kids); };
    two('buy', !w && !B.why && bw >= C.CONFIG.minOrder && bv, busy === 'buy' ? [T('doing')] : cash < C.CONFIG.minOrder ? [T('noMoney')] : bv ? bits(won(bw), qty(bv.qty)) : ['—']);
    two('sell', !w && !S.why && sv && sv.gross >= 1, busy === 'sell' ? [T('doing')] : !P0 ? [T('noOwn')] : sv ? bits(won(sv.gross), qty(sv.qty)) : ['—']);
    const line = (a, b) => e('div', {}, e('span', {}, a), e('span', {}, b));
    put(est, e('p', { class: 'note' }, T('ratioBase')), bv && line(T('left'), wonFull(cash - bw)), sv && line(T('getw'), wonFull(sv.get)), (bv || sv) && e('p', { class: 'note' }, T('feeNote')));
    // 고른 가격에 상대가 없으면 까닭과, 바로 체결되는 가격으로 맞추는 단추
    const F = w || !q || limit == null ? null : B.why === 'far' && (!P0 || S.why) ? ['farBuy', B.p] : S.why === 'far' && P0 && (cash < C.CONFIG.minOrder || B.why) ? ['farSell', S.p] : null;
    const fk = F ? F.join() + limit : ''; far.hidden = !F; if (far.dataset.k !== fk) { far.dataset.k = fk; put(far, F ? [T(F[0], { l: p$(limit), p: p$(F[1]) }), btn(T('useIt', { p: p$(F[1]) }), () => { limit = F[1]; update(); }, 'small')] : []); }
    // 장이 닫혔으면 금액을 고르기 전에 알 수 있게 주문 칸 맨 위에, 나머지 이유는 단추 아래에
    const why = w || (B.why === 'empty' ? 'noask' : S.why === 'empty' && P0 ? 'nobid' : !rich ? 'broke' : amount != null && amount < C.CONFIG.minOrder ? 'min' : null);
    const top = w === 'closed'; if (top !== (ticket.firstChild === el1.stop)) { if (top) ticket.prepend(el1.stop); else far.after(el1.stop); }
    reason(el1.stop, s, why);
  }
  R.update = update; update();
}
/** 지금 주문을 막아야 하는 이유(없으면 null) */
function block(s) {
  if (resting() && clockOf(s).open) return 'rest';
  if (errors[s] && !quotes[s]) return errors[s];
  if (errors[s] && errors[s] !== 'fail') return errors[s];
  const w = C.canTrade(quotes[s], feed.fx, clockOf(s));
  if (w === 'old' && now() - quotes[s].got < (feed.load ? SLOW_MS + 15e3 : 45e3)) return null; // 누를 때 새로 받으므로 잠깐 늦는 것은 막지 않는다
  return w;
}
function reason(box, s, w) {
  if (!w) { const S = session(marketOf(s), now()); box.className = 'stop calm'; put(box, S.half ? T('half', { t: hm(S.closes) }) : ''); return; }
  const mk = marketOf(s), S = session(mk, now()), kids = [];
  kids.push(w === 'stale' && S.auction ? T('block.auction') : T('block.' + w, { m: T(mk === 'KR' ? 'kr' : 'us'), t: dayHm(feed.until, now()) }));
  if (S.next && (w === 'closed' || w === 'stale' || w === 'old')) kids.push(e('small', {}, T('nextOpen', { t: dayHm(S.next, now()), r: span(S.next - now()) })));
  box.className = 'stop' + (w === 'closed' || w === 'min' || w === 'broke' ? ' calm' : '');
  const key = kids.map((k) => k.textContent ?? k).join('|'); if (box.dataset.k !== key || !box.firstChild) { box.dataset.k = key; put(box, kids); }
}
/** 서버 체결의 답에 함께 온 가격·환율을 화면에도 쓴다(다시 받지 않게) */
function take(r, s) { if (r.q && Number.isFinite(r.q.p)) { quotes[s] = r.q; delete errors[s]; tried[s] = Date.now(); } if (r.fx && Number.isFinite(r.fx.r)) feed.fx = r.fx; if (r.me && acc.me) G = acc.me.state; }
async function order(sd) {
  if (busy) return;
  busy = sd; R.update();
  const s = sym, amt = buyWon(), rt = sellPart(), lim = limit, on = ranked();
  // 참가 중이면 서버가 새 가격과 호가를 확인해 체결하고, 혼자 할 때는 새로 받아 이 기기에서 같은 규칙으로 계산한다
  const R0 = on ? await acc.order({ side: sd, sym: s, ...(sd === 'buy' ? { amount: amt } : { ratio: rt }), ...(lim == null ? {} : { limit: lim }) }) : (await pull([s], s), null);
  busy = false;
  if (on) { take(R0, s); if (R0.why === 'auth') return; if (R0.ok && (view !== 'stock' || sym !== s)) { if (view === 'home') render(); refresh(); return; } }
  if (view !== 'stock' || sym !== s) return;
  if (!on && errors[s]) { R.update(); say('guide', T('block.' + errors[s])); return; }
  const r = on ? { ...R0, ...R0.r, state: acc.me.state } : solo(sd, s, amt, rt, lim);
  if (!r.ok) { onPrices(); say('guide', T('block.' + r.why, { m: T(marketOf(s) === 'KR' ? 'kr' : 'us') })); mood('worry', 1800); return; }
  G = r.state; save();
  sweat(false); fresh();
  const before = level;
  refresh(); render(); spark(s);
  coins(); navigator.vibrate?.(16); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); // 주문 결과를 캐릭터와 함께 보여 준다
  text(R.bubble, D().lines[level]);
  if (level === before) {
    talk.last = 'calm';
    if (sd === 'buy') { mood('happy', 2400, true); popText(`−${won(amt)}`); say('me', T('bought', { n: showName(s), w: won(amt) })); }
    else { const g = r.gain; mood(g >= 0 ? 'happy' : 'tired', 2600, g >= 0); popText(T(g >= 0 ? 'gain' : 'loss', { w: won(Math.abs(g)) })); say('me', T('sold', { n: showName(s), w: won(r.gross) })); }
  }
}
/** 혼자 할 때의 체결. 서버(worker/game-account.js 의 order)와 같은 순서로 확인한다 */
function solo(sd, s, amt, rt, lim) {
  const c = clockOf(s), q = quotes[s], why = C.canTrade(q, feed.fx, c), d = deal(sd, q, lim);
  if (why || d.why) return { ok: false, why: why || (d.why === 'far' ? 'moved' : sd === 'buy' ? 'noask' : 'nobid') };
  const a = { sym: s, quote: { ...q, p: d.p }, fx: feed.fx, clock: c };
  return sd === 'buy' ? C.buy(G, { ...a, name: isEn() ? nameOf(s) : koNames.get(s) || nameOf(s), amount: amt }) : C.sell(G, { ...a, ratio: rt });
}
/** 최근 거래일 흐름(기존 /api/chart를 그대로 씀 — 참고용 그림) */
const charts = new Map();
async function spark(s) {
  const box = $('spark'); if (!box) return;
  let pts = charts.get(s);
  if (!pts || Date.now() - pts.at > (clockOf(s).open ? 120e3 : 1800e3)) { // 닫힌 장의 그림은 바뀌지 않으니 자주 받지 않는다
    if (resting()) return;
    try {
      const j = await (await fetch('/api/chart?r=1d&s=' + encodeURIComponent(s), { signal: AbortSignal.timeout(12000) })).json();
      const tz = C.isKr(s) ? 'Asia/Seoul' : 'America/New_York', f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const L = (j.points || []).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])).map((p) => { const x = Object.fromEntries(f.formatToParts(new Date(p[0])).map((y) => [y.type, y.value])); return { d: x.year + x.month + x.day, m: +x.hour * 60 + +x.minute, p: p[1] }; }).filter((x) => (C.isKr(s) ? x.m >= 540 && x.m <= 930 : x.m >= 570 && x.m <= 960));
      const d = L.at(-1)?.d; pts = { at: Date.now(), L: L.filter((x) => x.d === d) };
      charts.set(s, pts);
    } catch { return; }
  }
  const B = $('spark'); if (!B || sym !== s || pts.L.length < 4) return;
  const W = 340, H = 74, V = pts.L.map((x) => x.p), prev = quotes[s]?.prev, lo = Math.min(...V, prev || Infinity), hi = Math.max(...V, prev || -Infinity), y = (v) => 6 + (H - 12) * (1 - (v - lo) / (hi - lo || 1)), x = (i) => (i / (V.length - 1)) * (W - 10) + 5;
  const line = V.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''), col = V.at(-1) >= (prev || V[0]) ? '#c9222c' : '#2563c9';
  put(B, draw(h('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', class: 'spark', role: 'img', 'aria-label': T('chart') }, pa(line + `L${x(V.length - 1).toFixed(1)} ${H}L5 ${H}z`, col, { opacity: 0.1 }), prev && st(`M5 ${y(prev).toFixed(1)}H${W - 5}`, '#a89bbd', 1.4, { 'stroke-dasharray': '4 5', 'vector-effect': 'non-scaling-stroke' }), st(line, col, 2.6, { 'vector-effect': 'non-scaling-stroke' }))), e('p', { class: 'note' }, T('chart')));
}

// ---------------------------------------------------------------- 시세 새로 받기: 얼마나 자주 받을지는 game-pace.js, 화면이 가려지면 멈춘다
let opened = Date.now(), visit = now(), running = false; // opened: 지금 화면을 연 때, visit: 화면을 열거나 다시 돌아온 때(서버 시계)
async function beat() {
  if (document.hidden || running || Date.now() < feed.rest) return;
  const t = Date.now(), T1 = now(), need = new Map(), soon = [];
  const add = (s, where) => { const g = every(where, t - opened, feed.load); if (!(need.get(s) <= g)) need.set(s, g); };
  if (view === 'stock') add(sym, 'stock'); else if (view === 'trade') (R.syms || []).forEach((s) => add(s, 'list'));
  Object.keys(G.pos).forEach((s) => add(s, 'hold'));
  let any = false;
  for (const [s, gapMs] of need) {
    const wait = gap({ mk: marketOf(s), q: quotes[s], err: errors[s], open: clockOf(s).open, gapMs, fails: feed.fail, visit, now: T1 }), age = tried[s] ? t - tried[s] : Infinity;
    const noBook = view === 'stock' && s === sym && marketOf(s) === 'KR' && !quotes[s]?.book && t - (booked[s] || 0) > (clockOf(s).open ? 30e3 : 600e3); // 목록에서 가격만 받아 둔 종목은 호가를 따로 받는다
    if (age >= wait || noBook) { any = true; soon.push(s); } else if (age >= wait / 2) soon.push(s); // 곧 받을 종목은 한 번에 같이 받아 요청 수를 줄인다
  }
  if (!any) return;
  running = true;
  const was = resting();
  try { await pull(soon, view === 'stock' ? sym : null); } finally { running = false; }
  onPrices();
  if (!was && resting()) say('guide', T('block.rest', { t: dayHm(feed.until, now()) }));
}
setInterval(() => { if (document.hidden) return; beat(); }, 1000);
// 참가 중이면 날짜가 바뀌거나 할 일의 기한이 지났을 때 서버에 한 번 물어 정산한다
let syncDay = '', syncAt = 0;
function sync() { if (!acc.me) return; syncDay = kstDay(now()); syncAt = Date.now(); acc.sync(); }
setInterval(() => { if (document.hidden || busy || !ranked() || acc.step || Date.now() - syncAt < 60e3) return; const t = dayClock(G, now()); if (kstDay(now()) !== syncDay || (Date.now() - syncAt > 600e3 && lifeOf(G).todo.some((id) => until(parse(id).d) <= t))) sync(); }, 5000);
setInterval(() => { if (document.hidden) return; marketLine(); if (view === 'stock' && !busy) R.update?.(); }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { visit = now(); beat(); } });
addEventListener('online', () => { for (const s in errors) if (errors[s] === 'fail') delete tried[s]; beat(); });
addEventListener('offline', () => say('guide', T('offline')));

// ---------------------------------------------------------------- 아이디로 참가한 기록 ↔ 혼자 하던 기록 바꾸기
const party = () => { mood('happy', 3200, true); if (!calm.matches) { const c = confetti(60); $('fx').append(c); setTimeout(() => c.remove(), 3400); } };
/** quiet: 같은 사람의 최신 기록으로만 바꾼다(보던 화면은 그대로) */
function play(state, quiet, news) {
  if (sim.on) return; // 연습이 끝나면 mine()에서 다시 읽는다
  G = state || mine() || C.newGame(); started = true;
  if (quiet) { if (cal.tags() !== +(art.dataset.tags || 0)) setScene({ guest: art.dataset.guest }, 'fade'); refresh(); if (view === 'home' || cal.bust()) render(); else if (view === 'cal') cal.refresh(); else R.update?.(); if (cal.bust()) hello(); else if (view !== 'stock' && view !== 'rank') cal.news(news); return; }
  level = C.level(C.total(G, quotes, fxRate())); shownTotal = null; fresh();
  setScene({}, 'fade'); refresh(); if (view === 'rank') render(); else go('home');
}

// ---------------------------------------------------------------- 테스트 사이트에만 있는 '장 열린 척' 연습(실제 사이트에는 파일이 없고 부르지도 않는다)
if (TEST) import('./game-lab-practice.js').then((m) => {
  practice = m.default({ sim, quotes, isEn, e, btn, onPrices, targets: () => (view === 'stock' ? [sym] : Object.keys(G.pos)),
    change: (on) => {
      for (const s of Object.keys(quotes)) { delete quotes[s]; delete tried[s]; }
      if (!on) { G = mine() || C.newGame(); started = true; } // 저장해 둔 원래 기록으로 돌아간다
      level = C.level(C.total(G)); shownTotal = null; fresh();
      setScene({}, 'fade'); refresh(); go(view); hello(); if (view === 'stock') spark(sym);
    } });
  if (view !== 'title' && view !== 'intro' && !$('practice')) $('panel').prepend(practice());
}, () => {});

// ---------------------------------------------------------------- 시작
words();
for (const x of C.CONFIG.levels.slice(1, -1)) { const u = e('u'); u.style.left = (x / C.CONFIG.goal) * 100 + '%'; $('g-track').append(u); }
$('g-track').append(draw(h('svg', { viewBox: '0 0 27 30', 'aria-hidden': 'true' }, pa('M13.5 1Q16 8 21 12Q26 17 23.5 23Q20.5 29 13.5 29Q6.5 29 3.5 23Q1 16 7 11Q8 14 10 14.500Q9 7 13.5 1z', '#ff6b35'), pa('M13.5 14Q15 18 18 20.500Q20 25 17 27Q13.5 29.5 10 27Q7 24 9.5 20.500Q12 18 13.5 14z', '#ffd34d'))));
setScene(); refresh(); go(view); hello();
if (!calm.matches && view === 'title') mood('tired', 0);
sync();
