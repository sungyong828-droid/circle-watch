// 파이어 생존기 — 장소 + 사람 + 소품을 한 장면으로 합친다
import { at, draw, el, g, h, pa, rc, tx } from './game-svg.js';
import { LOOKS, NPC, person } from './game-people.js';
import { PLACES, redTags } from './game-places.js';

/**
 * 장면 하나를 화면 요소(SVG)로 만든다.
 * o = { level, words, label, guest: 'boss'…, card: '1억 → 20억', tags: 0~3 }
 */
export function scene(o) {
  const p = PLACES[o.level](o.words), look = LOOKS[o.level], two = !!o.guest;
  const w = two ? { ...p.who, x: 118, s: 1.02 } : o.card ? { ...p.who, x: 128 } : p.who;
  const me = at(w.x, w.y, w.s, person(look, { words: o.words, light: p.light }));
  const guest = two && at(276, w.y, 1.02, g({ class: 'guest-in' }, person(NPC[o.guest], { words: o.words, light: p.light, flip: true })));
  const card = o.card && g('card-pop', rc(214, 92, 168, 50, 'rgba(20,10,36,.35)', 14), rc(212, 88, 168, 50, '#ffffff', 14), pa('M212 124l-16 12l24 -4z', '#ffffff'), tx(296, 121, 22, o.card, '#c9222c'));
  const svg = draw(h('svg', { viewBox: '0 0 400 340', preserveAspectRatio: 'xMidYMax slice', role: 'img', 'aria-label': o.label || '', class: two ? 'scene two' : 'scene', 'data-level': o.level },
    g('place', p.back), o.tags ? redTags(o.tags, o.words) : null, guest, g('me', me), card, g('fore', p.front)));
  setMood(svg, look.base);
  if (two) svg.querySelector('.guest-in').setAttribute('data-mood', NPC[o.guest].base);
  return svg;
}
/** 캐릭터만(칭호 목록·테스트용 화면) */
export function portrait(look, o = {}) {
  const svg = draw(h('svg', { viewBox: o.face ? '-67 -226 134 134' : '-79 -238 158 250', role: 'img', 'aria-label': o.label || '', class: 'portrait' }, person(look, { words: o.words, flip: o.flip })));
  setMood(svg, o.mood || look.base);
  return svg;
}
export const setMood = (svg, mood) => (svg?.querySelector('.me') || svg)?.setAttribute('data-mood', mood);
export const baseMood = (level) => LOOKS[level].base;
export { LOOKS, NPC };

/** 색종이(칭호 상승) */
export function confetti(n = 46) {
  const C = ['#ffc93c', '#ff6b78', '#58c4ee', '#7bd88f', '#ffffff', '#c79bff'];
  return draw(h('svg', { viewBox: '0 0 400 340', class: 'confetti', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice' }, Array.from({ length: n }, (_, i) => {
    const x = (i * 97) % 400, r = (i * 53) % 90;
    return g({ transform: `translate(${x} -14) rotate(${r})` }, g(`bit b${i % 7}`, i % 4 ? rc(-4, -6, 8, 12, C[i % 6], 2) : el(0, 0, 5, 5, C[i % 6])));
  })));
}
