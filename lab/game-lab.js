// 테스트용 화면(/game-lab): 다섯 칭호의 장소·캐릭터와 표정을 한눈에 본다. 실제 배포본에는 들어가지 않는다.
import { LOOKS, NPC, portrait, scene, setMood } from './game-scene.js';
const T = { ko: { quit: '사표', deal: '평일 할인', seized: '압류' }, en: { quit: 'I QUIT', deal: 'WEEKDAY DEAL', seized: 'SEIZED' } };
const N = [['월요병 신입', '1억 5,000만원 미만 · 새벽 야근 중인 사무실'], ['사표 품은 대리', '1억 5,000만원 이상 · 한낮의 사무실'], ['눈치 안 보는 과장', '3억원 이상 · 회사 앞 카페'], ['반쯤 은퇴한 부장', '8억원 이상 · 노을 지는 옥상'], ['파이어 성공', '20억원 이상 · 평일 오전의 바닷가']];
const M = [['', '기본'], ['idle', '보통'], ['happy', '기쁨'], ['worry', '걱정(땀)'], ['wow', '놀람'], ['tired', '피곤'], ['talk', '말하기'], ['cheer', '만세']];
const q = new URLSearchParams(location.search), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
let mood = q.get('mood') || '', lang = q.get('lang') === 'en' ? 'en' : 'ko', tags = 0, guest = q.get('guest') || '';
function paint() {
  const words = T[lang], bar = el('div', { className: 'bar' });
  const btn = (s, on, f) => { const b = el('button', { type: 'button', textContent: s, onclick: () => { f(); paint(); } }); b.setAttribute('aria-pressed', on); bar.append(b); };
  M.forEach(([k, s]) => btn(s, mood === k, () => { mood = k; })); btn('부장님 등장', !!guest, () => { guest = guest ? '' : 'boss'; }); btn('빨간딱지 ' + tags, tags > 0, () => { tags = (tags + 1) % 4; }); btn(lang === 'ko' ? 'EN' : '한국어', false, () => { lang = lang === 'ko' ? 'en' : 'ko'; });
  const apply = (s, base) => { const m = mood === 'cheer' ? 'happy' : mood === 'talk' ? base : mood || base; setMood(s, m); s.classList.toggle('talking', mood === 'talk'); s.classList.toggle('cheer', mood === 'cheer'); s.classList.toggle('sweating', mood === 'worry'); return s; };
  const shots = el('div', { className: 'shots' }, ...LOOKS.map((L, i) => el('figure', {}, apply(scene({ level: i, words, label: N[i][0], tags, guest: guest || undefined }), L.base), el('figcaption', { textContent: N[i][0] }, el('small', { textContent: N[i][1] })))));
  const who = { boss: '부장님', friend: '대학 동기', mom: '엄마', land: '집주인' };
  const cast = el('div', { className: 'cast' }, ...LOOKS.map((L, i) => el('div', {}, apply(portrait(L, { words }), L.base), N[i][0])), ...Object.entries(NPC).map(([k, L]) => el('div', {}, apply(portrait(L, { words }), L.base), who[k])));
  document.getElementById('lab').replaceChildren(el('h1', { textContent: '칭호 미리 보기 (테스트용)' }), el('p', { textContent: '캐릭터와 장소만 보는 화면이에요. 실제 배포본에는 들어가지 않아요.' }), bar, shots, cast);
}
paint();
