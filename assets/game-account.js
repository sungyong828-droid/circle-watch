// 파이어 생존기 — 아이디(참가·되찾기·나가기)와 서버 주문을 맡는 화면 쪽 파일. 규칙과 돈 계산은 서버(worker/game-account.js)가 정한다.
// 이 기기에는 마지막으로 받은 내 기록만 남겨 둔다(다시 열 때 바로 보이게). 로그인 표는 화면 코드가 읽을 수 없는 쿠키에 있다.
import { RANK as KEY, keepPrices } from './game-card.js';
import * as C from './game-core.js';
import { isEn } from './game-i18n.js';

const HAD = 'fpg.had'; // HAD: 이 기기에서 만든 아이디 수(다시 만들면 재도전 리그)
const KO = {
  s1: '아이디를 정해 주세요', idL: '아이디', idPh: '예: 퇴사꿈나무', idHint: '한글·영문·숫자 2~10자. 모두에게 보이니 이름이나 전화번호는 쓰지 마세요. 나중에 바꿀 수 없어요.', go: '이 아이디로 참가하기', cancel: '그만두기', wait: '잠시만요…',
  fair: ['모두 1억원에서 새로 시작해요. 혼자 하던 기록은 이 휴대폰에 그대로 남아요.', '첫 아이디만 정식 랭킹에 올라요. 다시 만든 아이디는 재도전 리그로 가요.', '아이디와 거래 기록은 서버에 저장돼요. 이메일과 비밀번호는 받지 않고, 언제든 직접 지울 수 있어요.'],
  s2: '되찾기 코드를 적어 두세요', codeB: '휴대폰을 바꾸거나 기록이 지워졌을 때, 이 코드로 이어서 할 수 있어요.', codeW: '지금만 보여요. 잃어버리면 찾을 수 없고, 코드를 아는 사람은 내 아이디로 들어올 수 있어요.', codeL: '내 되찾기 코드', copy: '복사하기', copied: '복사했어요', manyB: '이 인터넷에서 아이디를 여러 개 만들어서 이번에는 재도전 리그에서 시작해요. 처음 참가하는 분이라면 문의하기로 알려 주세요.', saved: '적어 뒀어요', sure: '정말 적어 두셨나요? 한 번 더 누르면 시작해요.',
  back: '되찾기 코드를 넣어 주세요', backL: '되찾기 코드', backB: '아이디를 만들 때 받은 코드예요.', backGo: '이어서 하기',
  mine: '내 아이디', mineB: ['정식 랭킹에서 겨루는 중이에요.', '재도전 리그에서 겨루는 중이에요.'], recode: '되찾기 코드 새로 받기', recodeB: '새로 받으면 옛 코드는 못 쓰고, 다른 기기에서는 나가져요.', out: '이 기기에서 나가기', outB: '기록은 서버에 남아요. 다시 들어오려면 되찾기 코드가 필요해요. 코드를 적어 두셨나요?', outYes: '나가기', del: '아이디와 기록 지우기', delB: ['서버에 있는 아이디, 자산, 거래 기록이 모두 지워져요.', '되돌릴 수 없고, 되찾기 코드도 못 쓰게 돼요.', '순위표에서도 이름이 사라져요.'], delL: '지우려면 내 아이디({n})를 그대로 적어 주세요', delYes: '모두 지우기', gone: '아이디와 기록을 모두 지웠어요. 혼자 하던 기록으로 돌아왔어요.', priv: '개인정보 처리방침 보기', close: '닫기', league: ['정식 랭킹', '재도전 리그'],
  hi: '{n}님, 환영해요! 1억원에서 시작해요.', again: '{n}님, 다시 만나서 반가워요!', bye: '나왔어요. 혼자 하던 기록으로 돌아왔어요.', lost: '로그인이 끝났어요. 되찾기 코드로 다시 들어와 주세요.', foot: '기록은 서버에 저장돼요.',
  err: { short: '두 글자부터 열 글자까지 쓸 수 있어요.', chars: '한글·영문·숫자만 쓸 수 있어요.', staff: '운영자로 보이는 아이디는 쓸 수 없어요.', rude: '다른 사람이 불편해할 수 있는 말이 들어 있어요.', phone: '전화번호처럼 보이는 숫자는 쓸 수 없어요.', full: '오늘은 새로 참가한 사람이 너무 많아요. 내일 다시 해 주세요.', mismatch: '아이디가 달라요. 그대로 적어 주세요.', busy: '지금 참가하는 사람이 많아요. 1분 뒤에 다시 해 주세요.', taken: '이미 다른 사람이 쓰는 아이디예요.', joins: '오늘은 이 인터넷에서 아이디를 너무 많이 만들었어요. 내일 다시 해 주세요.', already: '이미 참가하고 있어요. 화면을 새로 열어 주세요.', code: '코드는 FIRE- 뒤에 12글자예요. 다시 확인해 주세요.', nocode: '맞는 코드가 없어요. 다시 확인해 주세요.', slow: '너무 자주 눌렀어요. 1분 뒤에 다시 해 주세요.', off: '아직 준비 중이에요. 곧 열려요.', rest: '오늘은 게임이 쉬고 있어요. 오전 9시 뒤에 다시 해 주세요.', fail: '서버와 연결하지 못했어요. 잠시 뒤 다시 해 주세요.' },
};
const EN = {
  s1: 'Pick your ID', idL: 'ID', idPh: 'e.g. QuitDreamer', idHint: '2–10 letters or numbers. Everyone can see it, so don’t use your real name or phone number. You can’t change it later.', go: 'Join with this ID', cancel: 'Cancel', wait: 'One moment…',
  fair: ['Everyone starts fresh at ₩100M. Your solo game stays on this phone.', 'Only your first ID enters the main ranking. Later ones join the comeback league.', 'Your ID and trades are saved on our server. No email or password needed, and you can delete it all anytime.'],
  s2: 'Write down your recovery code', codeB: 'Use it to pick up where you left off if you change phones or lose your data.', codeW: 'You’ll only see it now. We can’t recover a lost code, and anyone who has it can use your ID.', codeL: 'Your recovery code', copy: 'Copy', copied: 'Copied', manyB: 'Several IDs were made on this network, so this one starts in the comeback league. If you’re new here, please let us know through feedback.', saved: 'I wrote it down', sure: 'Are you sure you saved it? Tap once more to start.',
  back: 'Enter your recovery code', backL: 'Recovery code', backB: 'You got it when you created your ID.', backGo: 'Continue',
  mine: 'My ID', mineB: ['You’re playing in the main ranking.', 'You’re playing in the comeback league.'], recode: 'Get a new recovery code', recodeB: 'Your old code stops working and other devices are signed out.', out: 'Sign out on this device', outB: 'Your progress stays on the server. You’ll need your recovery code to come back. Did you write it down?', outYes: 'Sign out', del: 'Delete my ID and data', delB: ['Your ID, assets and trade history on our server will be erased.', 'This can’t be undone, and your recovery code stops working.', 'Your name also disappears from the ranking.'], delL: 'Type your ID ({n}) to confirm', delYes: 'Delete everything', gone: 'Your ID and data are deleted. You’re back in your solo game.', priv: 'Read the privacy policy', close: 'Close', league: ['Main ranking', 'Comeback league'],
  hi: 'Welcome, {n}! You start with ₩100M.', again: 'Good to see you again, {n}!', bye: 'You’re signed out and back in your solo game.', lost: 'You’ve been signed out. Use your recovery code to come back.', foot: 'Your progress is saved on our server.',
  err: { short: 'Use 2 to 10 characters.', chars: 'Letters and numbers only.', staff: 'That ID looks like staff, so it can’t be used.', rude: 'That ID has a word others may find offensive.', phone: 'That looks like a phone number, so it can’t be used.', full: 'Too many new players joined today. Try again tomorrow.', mismatch: 'That doesn’t match your ID.', busy: 'Lots of people are joining right now. Try again in a minute.', taken: 'Someone already uses this ID.', joins: 'Too many IDs were made from this network today. Try again tomorrow.', already: 'You’ve already joined. Please reload the page.', code: 'The code is FIRE- plus 12 characters. Check it again.', nocode: 'No match for that code. Check it again.', slow: 'Too many tries. Wait a minute and try again.', off: 'This isn’t open yet. Coming soon.', rest: 'The game is resting today. Try again after it reopens.', fail: 'Couldn’t reach the server. Try again shortly.' },
};
const W = () => (isEn() ? EN : KO), f = (s, n) => s.replace('{n}', n);
const store = { get() { try { const d = JSON.parse(localStorage.getItem(KEY)), s = C.restore(d?.state); return s && typeof d.nick === 'string' ? { nick: d.nick.slice(0, 10), league: d.league ? 1 : 0, tries: d.tries > 0 ? d.tries : 1, base: d.base > 0 ? d.base : C.CONFIG.nav0, state: s } : null; } catch { return null; } }, set(m) { try { if (m) localStorage.setItem(KEY, JSON.stringify({ ...m, at: Date.now() })); /* at: 서버에서 받은 시각(그 뒤 시즌이 바뀌었는지 보려고) */ else localStorage.removeItem(KEY); } catch {} } };

/** 서버에 묻기. 못 닿으면 { ok:false, why:'fail' } */
export async function ask(act, body) {
  try {
    const r = await fetch('/api/game/' + act, { method: body ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(15000), ...(body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    if (r.status === 429) return { ok: false, why: 'slow' };
    const j = await r.json();
    return j?.error === 'rest' ? { ok: false, why: 'rest' } : j && typeof j === 'object' ? j : { ok: false, why: 'fail' };
  } catch { return { ok: false, why: 'fail', net: true }; }
}

/** play(state): 화면이 쓸 기록을 바꾼다(null이면 혼자 하던 기록으로). show(): 다시 그리기 */
export default function account({ e, btn, put, say, play, show, celebrate }) {
  const me0 = () => { try { return Math.min(98, Math.max(0, parseInt(localStorage.getItem(HAD), 10) || 0)); } catch { return 0; } };
  let me = store.get(), many = false, step = null, code = '', draft = '', busy = false;
  const clean = (m) => { const s = C.restore(m?.state); return s && typeof m.nick === 'string' ? { nick: m.nick.slice(0, 10), league: m.league ? 1 : 0, tries: m.tries > 0 ? m.tries : 1, base: m.base > 0 ? m.base : C.CONFIG.nav0, state: s } : null; };
  /** 서버가 준 내 기록을 받아들인다 */
  const take = (m) => { const x = clean(m); if (x) { me = x; store.set(me); } return x; };
  const drop = (line) => { me = null; store.set(null); play(null); say('guide', line); };
  const why = (k) => W().err[k] || W().err.fail;
  const set = (s) => { step = s; show(); scrollTo(0, 0); };
  const privacy = () => e('p', { class: 'note' }, e('a', { href: '/privacy', target: '_blank', rel: 'noopener' }, W().priv));
  const note = (t) => e('p', { class: 'note' }, t);
  /** 단추를 누르는 동안 두 번 눌리지 않게 */
  const press = async (b, work) => { if (busy) return; busy = true; const t = b.textContent; b.disabled = true; b.textContent = W().wait; try { await work(); } finally { busy = false; b.disabled = false; b.textContent = t; } };
  const field = (label, o) => { const input = e('input', { id: 'acc-in', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'acc-m', ...o }), msg = e('p', { id: 'acc-m', class: 'acc-msg', role: 'status' }); return { input, msg, box: e('div', {}, e('label', { for: 'acc-in' }, label), input, msg) }; };

  function draw(P) {
    const w = W(), card = (...k) => put(P, e('div', { class: 'card acc' }, ...k)), cancel = btn(w.cancel, () => set(null));
    if (step === 'join') {
      const F = field(w.idL, { maxlength: 10, autocapitalize: 'off', placeholder: w.idPh }), ok = btn(w.go, () => press(ok, async () => {
        let had = me0(); const r = await ask('join', { nick: F.input.value.trim(), ...(had ? { had } : {}) });
        if (!r.ok || !take(r.me)) { F.msg.textContent = why(r.why); return; }
        try { localStorage.setItem(HAD, String(Number.isInteger(r.had) ? r.had : had + 1)); } catch {}
        many = !!r.many; code = String(r.code || ''); draft = ''; play(me.state); set('code');
      }), 'go');
      const up = () => { draft = F.input.value; const v = draft.trim(), half = /[ㄱ-ㅎㅏ-ㅣ]/.test(v), bad = !v || half ? '' : !/^[가-힣a-zA-Z0-9]+$/.test(v) ? w.err.chars : [...v].length < 2 ? w.err.short : ''; F.msg.textContent = bad; ok.disabled = !v || half || !!bad; };
      F.input.value = draft; F.input.addEventListener('input', up); F.input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.isComposing && !ok.disabled) ok.click(); }); up();
      card(e('h2', {}, w.s1), F.box, note(w.idHint), e('ul', {}, w.fair.map((x) => e('li', {}, x))), privacy(), ok, cancel);
    } else if (step === 'code') {
      let once = false;
      const copy = btn(w.copy, async () => { try { await navigator.clipboard.writeText(code); copy.textContent = w.copied; } catch { getSelection().selectAllChildren(shown); } }), shown = e('b', {}, code), msg = e('p', { class: 'acc-msg', role: 'status' });
      card(e('h2', {}, w.s2), many && e('p', { class: 'stop calm' }, w.manyB), note(w.codeB), e('div', { class: 'acc-code' }, e('small', {}, w.codeL), shown), copy, note(w.codeW), msg,
        btn(w.saved, () => { if (!once) { once = true; msg.textContent = w.sure; return; } code = ''; set(null); say('guide', f(w.hi, me.nick)); celebrate(); }, 'go'));
    } else if (step === 'back') {
      const F = field(w.backL, { maxlength: 24, autocapitalize: 'characters', placeholder: 'FIRE-0000-0000-0000' }), ok = btn(w.backGo, () => press(ok, async () => {
        const r = await ask('login', { code: F.input.value });
        if (!r.ok || !take(r.me)) { F.msg.textContent = why(r.why); return; }
        play(me.state); set(null); say('guide', f(w.again, me.nick)); celebrate();
      }), 'go');
      card(e('h2', {}, w.back), note(w.backB), F.box, ok, cancel);
    } else if (step === 'mine' && me) {
      const msg = e('p', { class: 'acc-msg', role: 'status' }), re = btn(w.recode, () => press(re, async () => { const r = await ask('code', {}); if (r.why === 'auth') { step = null; drop(w.lost); return; } if (!r.ok) { msg.textContent = why(r.why); return; } code = String(r.code || ''); set('new'); }));
      card(e('h2', {}, me.nick), note(w.mineB[me.league]), re, note(w.recodeB), msg, btn(w.out, () => set('out')), btn(w.del, () => set('del')), privacy(), btn(w.close, () => set(null), 'go'));
    } else if (step === 'new') {
      card(e('h2', {}, w.s2), note(w.codeB), e('div', { class: 'acc-code' }, e('small', {}, w.codeL), e('b', {}, code)), note(w.codeW), btn(w.saved, () => { code = ''; set(null); }, 'go'));
    } else if (step === 'out' && me) {
      const msg = e('p', { class: 'acc-msg', role: 'status' }), ok = btn(w.outYes, () => press(ok, async () => { const r = await ask('logout', {}); if (!r.ok) { msg.textContent = why(r.why); return; } step = null; drop(w.bye); }));
      card(e('h2', {}, w.out), note(w.outB), msg, ok, btn(w.cancel, () => set('mine'), 'go'));
    } else if (step === 'del' && me) {
      const F = field(f(w.delL, me.nick), { maxlength: 10, autocapitalize: 'off' }), ok = btn(w.delYes, () => press(ok, async () => { const r = await ask('delete', { nick: F.input.value.trim() }); if (r.why === 'auth') { step = null; drop(w.lost); return; } if (!r.ok) { F.msg.textContent = why(r.why); return; } step = null; drop(w.gone); }));
      const up = () => { ok.disabled = F.input.value.trim() !== me?.nick; }; F.input.addEventListener('input', up); up();
      card(e('h2', {}, w.del), e('ul', {}, w.delB.map((x) => e('li', {}, x))), F.box, ok, btn(w.cancel, () => set('mine'), 'go'));
    } else { step = null; return false; }
    return true;
  }

  return {
    draw, get me() { return me; }, get step() { return step; },
    open(s) { step = s; }, keep: keepPrices, leave() { if (step !== 'code' && step !== 'new') step = null; }, // 코드를 보여 주는 중에 다른 화면으로 가도 돌아오면 다시 보인다
    why, foot: () => W().foot, tag: () => (me ? `${me.nick} · ${W().league[me.league]}` : ''), label: () => W().mine,
    /** 화면을 열 때 서버의 최신 기록으로 맞춘다 */
    async sync() {
      if (!me) return;
      const r = await ask('me');
      if (r.ok && take(r.me)) play(me.state, true, r.news); else if (r.why === 'auth') drop(W().lost);
    },
    /** 달력의 할 일(내기·팔아서 내기·안 내기). 답을 못 받으면 한 번 더 보낸다 — 이미 처리됐으면 서버가 '끝난 일'이라고 알려 준다 */
    async event(body) {
      let r = await ask('event', body);
      if (r.net) r = await ask('event', body);
      if (r.why === 'auth') { drop(W().lost); return r; }
      if (r.me) take(r.me);
      return r;
    },
    /** 서버에 주문. 답을 못 받으면 같은 주문 번호로 한 번 더 보낸다(서버가 한 번만 처리한다) */
    async order(o) {
      const body = { oid: crypto.randomUUID().replaceAll('-', ''), ...o };
      let r = await ask('order', body);
      if (r.net) r = await ask('order', body);
      if (r.why === 'auth') { drop(W().lost); return r; }
      if (r.me) take(r.me);
      return r;
    },
  };
}
