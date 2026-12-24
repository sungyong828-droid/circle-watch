// 파이어 생존기 — 사람 그림. 새 칭호나 찾아오는 사람을 더할 때는 LOOKS/NPC에 한 줄을 넣고,
// 없는 옷·머리·소품만 OUTFIT/HAIR/PROP에 하나씩 추가하면 된다.
// 좌표: 발바닥이 y=0, 머리 가운데가 (0,-146). 키 약 200.
import { el, g, h, mix, pa, paints, rc, st, tint, tx } from './game-svg.js';

const INK = '#33204d', SH = 'rgba(38,18,58,.14)', LT = 'rgba(255,255,255,.28)';

export const LOOKS = [
  { id: 'newbie', skin: '#f0cfb3', hair: ['messy', '#2d2336'], fit: 'suit', top: '#66708c', leg: '#454d66', shoe: '#231d2c', tie: '#9b4653', base: 'tired', bags: 1, props: [] },
  { id: 'letter', skin: '#fbd8b8', hair: ['neat', '#3a2830'], fit: 'shirt', top: '#ffffff', leg: '#3b4a78', shoe: '#2b2233', tie: '#2f6fd0', base: 'idle', props: ['letter'] },
  { id: 'manager', skin: '#fbd8b8', hair: ['comma', '#3a2830'], fit: 'cardigan', top: '#3fa27a', leg: '#a27c55', shoe: '#5b3a28', base: 'idle', props: ['glasses', 'coffee'] },
  { id: 'half', skin: '#f6cda6', hair: ['loose', '#4a3638'], fit: 'hoodie', top: '#f08542', leg: '#4f78ad', shoe: '#ffffff', base: 'happy', props: ['guitar', 'shadesUp'] },
  { id: 'fire', skin: '#e6ae7e', hair: ['beach', '#4a3638'], fit: 'aloha', top: '#ee4b55', leg: '#fff0b8', shoe: '#2fa3a0', base: 'happy', props: ['shades', 'strawhat', 'coconut'] },
];
// 찾아오는 사람들(이번 판에서는 부장님만 나온다 — 나머지는 다음 단계의 경조사·월세용)
export const NPC = {
  boss: { skin: '#f3c8a2', hair: ['boss', '#9a9aa6'], fit: 'suit', top: '#54456f', leg: '#40345a', shoe: '#231d2c', tie: '#e5ad25', base: 'idle', props: [] },
  friend: { skin: '#fbd8b8', hair: ['neat', '#8a4a28'], fit: 'suit', top: '#3c3f5c', leg: '#30334c', shoe: '#231d2c', tie: '#f08bb0', base: 'happy', props: ['boutonniere'] },
  mom: { skin: '#f8d2b2', hair: ['perm', '#4b3140'], fit: 'blouse', top: '#d3659a', leg: '#6a4f8c', shoe: '#4a2b3a', base: 'idle', props: [] },
  land: { skin: '#f3c8a2', hair: ['silver', '#d9d6e2'], fit: 'blouse', top: '#9a6536', leg: '#544a42', shoe: '#3a2a22', base: 'idle', props: ['keys'] },
};

const TOR = 'M-29 -45Q-36 -88 -23 -103Q0 -112 23 -103Q36 -88 29 -45Q0 -37 -29 -45z';
const flower = (x, y, s, c, m) => g({ transform: `translate(${x} ${y}) scale(${s})` }, [0, 72, 144, 216, 288].map((r) => h('circle', { cx: 0, cy: -3.6, r: 3, fill: c, transform: `rotate(${r})` })), h('circle', { cx: 0, cy: 0, r: 2, fill: m }));

// ---- 옷: 몸통(body) · 소매(sleeve: long/short) · 바지(pants: long/short)
const lapel = (L, D) => [pa('M-12 -107L0 -64L12 -107Q0 -111 -12 -107z', '#ffffff'), pa('M-12 -107L-1 -64L-12 -72L-21 -100z', mix(L.top, '#ffffff', 0.12)), pa('M12 -107L1 -64L12 -72L21 -100z', mix(L.top, '#000000', 0.1)), st('M-12 -107L-1 -64M12 -107L1 -64', D, 1.6)];
const tie = (c, tilt = 0) => g({ transform: `rotate(${tilt} 0 -106)` }, pa('M-4.5 -107h9l-2.5 7.5h-4z', mix(c, '#000000', 0.18)), pa('M-2 -99.5h4l5.5 27l-7.5 9l-7.5 -9z', c), st('M-1 -94l-3 19', LT, 1.6));
const OUTFIT = {
  suit: (L) => [pa(TOR, L.body), lapel(L, SH), tie(L.tie, L.base === 'tired' ? 9 : 0), el(5, -56, 1.8, 1.8, mix(L.top, '#000000', 0.45)), st('M-24 -62h9', SH, 2.2), st('M0 -63Q3 -50 1 -41', SH, 1.6), L.base === 'tired' && st('M-26 -80l8 3M20 -84l7 -2M-22 -52l7 -2', SH, 1.8)],
  shirt: (L) => [pa(TOR, L.body), st('M0 -100V-41', '#dfe5f1', 1.6), tie(L.tie), pa('M-15 -108L0 -99L-7 -92zM15 -108L0 -99L7 -92z', '#eef2fa'), st('M-15 -108L-7 -92L0 -99L7 -92L15 -108', '#c9d2e4', 1.4), rc(-5.5, -82, 11, 2.6, '#c9ced9', 1), rc(-28.5, -49, 57, 7, '#2b2233', 2), rc(-5, -49.5, 10, 8, '#d9b65c', 1.5)],
  cardigan: (L) => [pa(TOR, '#ffffff'), pa('M-29 -45Q-36 -88 -23 -103Q-17 -106 -11 -107Q-14 -78 -8 -41.5Q-20 -42 -29 -45z', L.body), pa('M29 -45Q36 -88 23 -103Q17 -106 11 -107Q14 -78 8 -41.5Q20 -42 29 -45z', L.body), st('M-10.5 -107Q-13.5 -78 -8 -42M10.5 -107Q13.5 -78 8 -42', mix(L.top, '#ffffff', 0.25), 3.4), [-86, -72, -58].map((y) => el(12.5, y, 2.1, 2.1, '#1f6a4c')), st('M-26 -58h11M15 -58h11', SH, 2.4), st('M-8 -104Q0 -99 8 -104', '#dfe5f1', 2)],
  hoodie: (L) => [pa('M-24 -103Q-20 -122 0 -121Q20 -122 24 -103Q0 -88 -24 -103z', mix(L.top, '#000000', 0.16)), pa(TOR, L.body), pa('M-21 -105Q0 -82 21 -105Q0 -113 -21 -105z', mix(L.top, '#000000', 0.24)), st('M-6 -95v17M6 -95v13', '#fff6e6', 2.4), el(-6, -77, 1.8, 2.4, '#fff6e6'), el(6, -81, 1.8, 2.4, '#fff6e6'), pa('M-15 -69h30l6 17Q0 -47 -21 -52z', mix(L.top, '#000000', 0.12)), st('M-29 -47Q0 -39 29 -47', mix(L.top, '#000000', 0.2), 4)],
  aloha: (L) => [pa(TOR, L.body), [[-19, -92, 1.25], [-6, -73, 1.1], [14, -86, 1.2], [-20, -60, 1.1], [19, -62, 1.25], [3, -52, 1]].map(([x, y, s]) => [pa(`M${x + 3} ${y + 2}q8 0 9 7q-8 0 -9 -7z`, '#ffb347', { opacity: 0.8 }), flower(x, y, s, '#fff1b5', '#f08542')]), pa('M-13 -107L0 -86L13 -107Q0 -111 -13 -107z', L.skin), pa('M-13 -108L0 -86L-9 -88L-20 -103zM13 -108L0 -86L9 -88L20 -103z', mix(L.top, '#ffffff', 0.16)), st('M0 -86V-41', SH, 1.6), [-74, -62, -50].map((y) => el(2.5, y, 1.6, 1.6, '#fff6e0'))],
  blouse: (L) => [pa(TOR, L.body), pa('M-12 -107Q0 -92 12 -107Q0 -111 -12 -107z', L.skin), st('M-12 -107Q0 -91 12 -107', mix(L.top, '#ffffff', 0.35), 3), st('M0 -95V-41', SH, 1.6), [-84, -70, -56].map((y) => el(0, y, 1.9, 1.9, mix(L.top, '#ffffff', 0.6)))],
};
const SHORT = new Set(['aloha']);

function legs(L) {
  const D = mix(L.leg, '#1a0f2c', 0.2), sh = L.shoe, white = sh === '#ffffff';
  if (SHORT.has(L.fit)) return [
    pa('M-18 -34L-18 -6h11L-4 -34zM18 -34L18 -6h-11L4 -34z', L.skin), pa('M9 -34L10 -6h8V-34z', SH),
    pa('M-27 -56L-25 -25q10 4 21 1L0 -44L4 -24q11 3 21 -1L27 -56z', L.leg), pa('M4 -24q11 3 21 -1L27 -56h-12z', SH), st('M-24 -29q9 3 19 1M24 -29q-9 3 -19 1', D, 1.6),
    [-1, 1].map((s) => g({ transform: `scale(${s} 1)` }, el(-14, -4, 9, 4.5, L.skin), rc(-24, -3, 20, 5, sh, 2.5), st('M-20 -3Q-14 -12 -8 -3', mix(sh, '#000000', 0.15), 3.4)))];
  return [
    pa('M-26 -56L-23 -6h18L-1 -44L5 -6h18L26 -56z', L.leg), pa('M12 -56L15 -6h8L26 -56z', SH), pa('M-1 -44L-5 -6h-4L-4 -50z', SH), st('M-17 -52L-15 -10M17 -52L15 -10', D, 1.2, { opacity: 0.7 }),
    [-1, 1].map((s) => g({ transform: `scale(${s} 1)` }, pa('M-28 1q-3 -12 9 -13h10q6 0 6 13z', sh), pa('M-29 -1.5q12 3 26 0V2h-26z', white ? '#d5cfe0' : 'rgba(0,0,0,.28)'), white && st('M-17 -9l5 1M-18 -6l6 1', '#c9c2d6', 1.6), el(-20, -8, 5, 2, LT)))];
}

// ---- 팔: 어깨(±24,-96)를 축으로 돈다. hold=1이면 소품을 든 팔
function arm(L, side, hold, item) {
  const s = side, short = SHORT.has(L.fit), white = L.top === '#ffffff', edge = white ? '#c9d2e4' : mix(L.top, '#1a0f2c', 0.22);
  const path = hold ? 'M23 -95Q43 -90 48 -74Q49 -65 41 -63' : 'M23 -95Q43 -80 38 -59', hand = hold ? [40, -64] : [38, -54];
  const up = 'M23 -95Q36 -88 39 -77';
  return g({ transform: `scale(${s} 1)` }, g(`arm ${hold ? 'hold' : ''} ${s < 0 ? 'l' : 'r'}`,
    short ? [st(path, L.skin, 12.5), st(up, L.top, 19), st('M35 -73l8 -6', edge, 2)] : [st(path, white ? '#c9d2e4' : edge, 18), st(path, L.top, white ? 15.5 : 16), st(hold ? 'M45 -63.5L42 -63' : 'M38 -62v2', white ? '#e3e9f4' : edge, 16.5, { 'stroke-linecap': 'butt' })],
    hold && item && g({ transform: 'translate(1 -3)' }, item),
    el(hand[0], hand[1], 8.2, 7.6, L.skin), hold ? st(`M${hand[0] - 3} ${hand[1] - 4}q5 1 7 -1M${hand[0] - 4} ${hand[1]}q5 1 7 -1`, mix(L.skin, '#7a3b2a', 0.25), 1.4) : st(`M${hand[0] - 4} ${hand[1] + 3}q-1 4 2 5`, mix(L.skin, '#7a3b2a', 0.22), 1.6)));
}

// ---- 머리 모양: back(얼굴 뒤) · front(얼굴 앞)
const cap = 'M-41 -140Q-49 -194 0 -195Q49 -194 41 -140Q39 -155 33 -163';
const shine = st('M-24 -183Q-8 -190 10 -186', 'rgba(255,255,255,.2)', 5);
const HAIR = {
  messy: (c) => ({ back: pa('M-40 -150Q-46 -186 -20 -193L-30 -206L-10 -197L-6 -213L6 -198L22 -210L21 -194Q46 -184 40 -148z', c), front: [pa(`${cap}Q30 -158 25 -160L23 -168L14 -157L8 -170L-3 -158L-9 -171L-19 -157L-24 -168L-33 -157Q-38 -152 -41 -140z`, c), pa('M-38 -178l-11 -5l9 13zM37 -176l12 -7l-8 15z', c), shine] }),
  neat: (c) => ({ back: pa('M-41 -146Q-46 -192 0 -194Q46 -192 41 -146z', c), front: [pa(`${cap}Q26 -170 12 -171Q-8 -160 -24 -163Q-34 -160 -37 -153Q-39 -148 -41 -140z`, c), st('M12 -171Q0 -184 -14 -188', 'rgba(255,255,255,.16)', 2.4), shine] }),
  comma: (c) => ({ back: pa('M-41 -146Q-47 -193 0 -195Q47 -193 41 -146z', c), front: [pa(`${cap}Q30 -170 20 -174Q16 -160 2 -156Q9 -164 6 -172Q-14 -170 -26 -161Q-36 -156 -41 -140z`, c), shine] }),
  loose: (c) => ({ back: pa('M-42 -132Q-50 -194 0 -196Q50 -194 42 -132Q36 -126 34 -140h-68Q-36 -126 -42 -132z', c), front: [pa(`M-42 -134Q-50 -196 0 -196Q50 -196 42 -134Q40 -156 32 -165Q26 -156 15 -157Q20 -163 18 -169Q4 -156 -14 -157Q-9 -163 -11 -168Q-22 -160 -32 -159Q-39 -150 -42 -134z`, c), shine] }),
  beach: (c) => ({ back: pa('M-42 -132Q-48 -188 0 -190Q48 -188 42 -132Q38 -128 36 -140h-72Q-38 -128 -42 -132z', c), front: pa('M-41 -140Q-42 -170 -30 -172H30Q42 -170 41 -140Q37 -152 32 -160Q22 -156 14 -160Q4 -154 -6 -160Q-18 -154 -30 -159Q-38 -152 -41 -140z', c) }),
  boss: (c) => ({ back: pa('M-43 -138Q-48 -164 -34 -172H34Q48 -164 43 -138Q38 -132 36 -146h-72Q-38 -132 -43 -138z', c), front: [pa('M-42 -140Q-46 -164 -33 -174Q-34 -158 -38 -150zM42 -140Q46 -164 33 -174Q34 -158 38 -150z', c), st('M-26 -181Q0 -190 25 -180M-23 -176Q0 -184 23 -175', c, 1.8), el(-10, -181, 9, 3.4, 'rgba(255,255,255,.4)'), pa('M-14 -127Q-7 -134 0 -130Q7 -134 14 -127Q6 -126 0 -127.5Q-6 -126 -14 -127z', '#77778a')] }),
  perm: (c) => ({ back: [[-34, -152], [34, -152], [-38, -134], [38, -134], [-30, -172], [30, -172], [-16, -184], [16, -184], [0, -188]].map(([x, y]) => el(x, y, 15, 14, c)), front: [[-27, -168], [-13, -174], [2, -175], [16, -173], [28, -167]].map(([x, y]) => [el(x, y, 11, 9, c), st(`M${x - 5} ${y - 2}q4 -5 9 -2`, 'rgba(255,255,255,.16)', 2)]) }),
  silver: (c) => ({ back: pa('M-42 -138Q-48 -192 0 -194Q48 -192 42 -138z', c), front: [pa(`${cap}Q30 -174 10 -177Q-2 -166 -20 -167Q-34 -164 -41 -140z`, c), st('M-28 -182Q-10 -190 8 -187M-32 -174Q-14 -182 6 -180', '#ffffff', 2, { opacity: 0.6 })] }),
};

// ---- 소품: slot = back(등 뒤) · chest(가슴) · front(팔보다 앞) · hand(오른손) · face(얼굴 앞) · head(머리 위)
const shades = (y) => [pa(`M-32 ${y}h28q1 18 -13 18q-14 0 -15 -18zM32 ${y}h-28q-1 18 13 18q14 0 15 -18z`, '#241636'), pa(`M-29 ${y + 2}h12l-9 12q-3 -4 -3 -12zM7 ${y + 2}h12l-9 12q-3 -4 -3 -12z`, 'rgba(143,216,240,.5)'), st(`M-36 ${y}h72`, '#241636', 4.4)];
export const PROP = {
  letter: { slot: 'front', draw: (L, T) => [g({ transform: 'translate(-1 0) rotate(7 17 -84)' }, rc(3, -101, 31, 23, '#fffdf2', 2, { stroke: '#cdbf98', 'stroke-width': 1.3 }), st('M4 -100l14.5 9l14.5 -9', '#e2d8bb', 1.3), tx(18.5, -83.5, T.quit.length > 2 ? 10.5 : 14, T.quit, '#c9222c')), pa('M6 -81h22v12q-11 6 -22 0z', '#f4f7fc', { stroke: '#c9d2e4', 'stroke-width': 1.4 })] },
  boutonniere: { slot: 'chest', draw: () => [st('M-18 -84l2 8', '#3fa35c', 2), flower(-18, -88, 1.7, '#ffffff', '#ffc93c')] },
  glasses: { slot: 'face', draw: () => [[-15.5, 15.5].map((x) => [el(x, -141, 12.8, 12.2, 'rgba(255,255,255,.22)', { stroke: INK, 'stroke-width': 2.8 }), st(`M${x - 6} -146l5 -4`, 'rgba(255,255,255,.75)', 2.2)]), st('M-3 -142q3 -3 6 0M-28 -143l-10 -2M28 -143l10 -2', INK, 2.6)] },
  shades: { slot: 'face', draw: () => shades(-150) },
  shadesUp: { slot: 'head', draw: () => g({ transform: 'translate(0 -2)' }, shades(-184)) },
  strawhat: { slot: 'head', draw: () => [el(0, -172, 63, 12.5, '#d9b355'), el(0, -174, 63, 12, '#f0d27a'), pa('M-34 -176Q-35 -214 0 -214Q35 -214 34 -176Q0 -167 -34 -176z', '#f8dd8f'), pa('M10 -213Q36 -210 34 -176Q24 -173 14 -172.5Q22 -194 10 -213z', 'rgba(150,100,30,.16)'), pa('M-34.5 -187Q0 -177 34.5 -187L34 -176Q0 -166 -34 -176z', '#ee4b55'), st('M-26 -204Q0 -198 26 -204M-31 -195Q0 -188 31 -195', 'rgba(170,120,40,.28)', 1.6), st('M-56 -174Q0 -160 56 -174', 'rgba(170,120,40,.3)', 1.6)] },
  coffee: { slot: 'hand', draw: () => [g('steam', st('M34 -104q-4 -6 0 -11M42 -104q4 -6 0 -11', '#ffffff', 2.6, { opacity: 0.8 })), pa('M25 -92h26l-4 35h-18z', '#ffffff'), pa('M41 -92h10l-4 35h-7z', SH), pa('M26 -82h24l-1.5 14h-21z', '#b0703c'), el(38, -75, 4, 4, '#f6dfc0'), rc(23, -97, 30, 6.5, '#4c2f20', 3), rc(27, -100, 22, 4, '#5b3a28', 2)] },
  coconut: { slot: 'hand', draw: () => [st('M46 -84L56 -110l7 -1', '#ffffff', 3.4), st('M46 -84L56 -110l7 -1', '#ee4b55', 1.8, { 'stroke-dasharray': '4 4' }), pa('M22 -84Q22 -52 39 -52Q57 -52 57 -84z', '#8a5a34'), pa('M44 -84Q46 -60 40 -52Q57 -53 57 -84z', SH), st('M28 -72l5 2M31 -62l5 1M46 -66l4 -2', '#6f4526', 1.8), el(39.5, -84, 17.5, 5.4, '#fff6e0'), el(39.5, -84, 12.5, 3.4, '#e9f6ee'), pa('M23 -86q9 -20 20 -6q-9 -1 -20 6z', '#ffc93c'), st('M28 -90l7 -4M27 -87l6 1', '#fff0b8', 1.4), flower(30, -86, 1.1, '#ff8fb0', '#ffc93c')] },
  guitar: { slot: 'back', draw: () => g({ transform: 'translate(-9 6) rotate(33 0 -84) scale(1.12)' }, rc(-8, -188, 16, 84, '#5b4a86', 6), rc(-11, -204, 22, 30, '#6d5aa0', 8), pa('M0 -120Q-25 -120 -25 -97Q-25 -86 -19 -80Q-35 -69 -33 -45Q-30 -18 0 -18Q30 -18 33 -45Q35 -69 19 -80Q25 -86 25 -97Q25 -120 0 -120z', '#6d5aa0'), pa('M12 -117Q25 -113 25 -97Q25 -86 19 -80Q35 -69 33 -45Q30 -18 4 -18Q26 -30 24 -56Q22 -72 11 -80Q19 -98 12 -117z', 'rgba(30,12,60,.22)'), st('M-25 -97Q-25 -86 -19 -80Q-35 -69 -33 -45Q-30 -18 0 -18Q30 -18 33 -45', '#ffb84d', 2.2), st('M-18 -95Q-13 -108 0 -109', 'rgba(255,255,255,.25)', 3), rc(-14, -50, 26, 21, '#5b4a86', 5), st('M-9 -44h16', '#ffb84d', 2.6), st('M0 -198V-122', 'rgba(255,255,255,.16)', 2)) },
  strap: { slot: 'chest', draw: () => [st('M-22 -101Q-2 -74 27 -56', '#5b4a86', 6.5), st('M-22 -101Q-2 -74 27 -56', '#ffb84d', 1.6, { 'stroke-dasharray': '3 4' })] },
  keys: { slot: 'chest', draw: () => [st('M14 -52v8', INK, 2), el(14, -38, 6, 6, 'none', { stroke: '#e5ad25', 'stroke-width': 3 }), st('M14 -32v12M14 -23h5', '#e5ad25', 3)] },
};

// ---- 얼굴: 표정마다 눈썹·눈·입을 모두 그려 두고, 화면(CSS)이 data-mood로 하나만 보여 준다
const MOODS = {
  idle: { brow: 'M-23 -157Q-15 -161.5 -8 -158M23 -157Q15 -161.5 8 -158', mouth: () => st('M-8 -124Q0 -117 8 -124', '#a8404a', 2.8) },
  happy: { brow: 'M-23 -159Q-15 -165 -8 -161M23 -159Q15 -165 8 -161', mouth: () => [pa('M-11.5 -127Q0 -123.5 11.5 -127Q9 -112 0 -112Q-9 -112 -11.5 -127z', '#9c2f3c'), pa('M-9.5 -126Q0 -122.5 9.5 -126L8.5 -121.5Q0 -118 -8.5 -121.5z', '#ffffff'), pa('M-5 -114.5Q0 -119 5 -114.5Q0 -111.5 -5 -114.5z', '#ee7f86')] },
  tired: { brow: 'M-23 -153Q-16 -158 -9 -160M23 -153Q16 -158 9 -160', mouth: () => st('M-7 -120Q0 -126 7 -120', '#a8404a', 2.8) },
  worry: { brow: 'M-24 -155Q-17 -161 -9 -163M24 -155Q17 -161 9 -163', mouth: () => st('M-10 -121q3.5 -4 6.5 0t6.5 0t6.5 0', '#a8404a', 2.8) },
  wow: { brow: 'M-24 -162Q-16 -168 -8 -163M24 -162Q16 -168 8 -163', mouth: () => [el(0, -120, 6, 7.5, '#9c2f3c'), el(0, -116.5, 4, 3, '#ee7f86')] },
};
const eye = (x, tired) => [
  el(x, -141, 6.4, tired ? 6.8 : 8.2, '#ffffff', { opacity: 0.55 }), el(x, -141, 5.8, tired ? 6.2 : 7.8, '#2a1840'), el(x, -138.6, 4, tired ? 3 : 4.2, '#6b4a86', { opacity: 0.75 }),
  el(x + 2, -144, 2.2, 2.6, '#ffffff'), el(x - 2.2, -137.8, 1.2, 1.3, '#ffffff', { opacity: 0.85 }), st(`M${x - 6.5} ${tired ? -145.5 : -146.5}Q${x} ${tired ? -148.5 : -151.5} ${x + 6.5} ${tired ? -145.5 : -146.5}`, '#2a1840', 2.3)];

function face(L, D) {
  const tired = L.bags, bc = mix(L.hair[1], '#2a1840', 0.25);
  return [
    g('brows', Object.entries(MOODS).map(([k, m]) => g('mo mo-' + k, st(m.brow, bc === '#d9d6e2' ? '#a9a5b8' : bc, 3.2)))),
    g('eyes', g('eyes-open', g('blink', eye(-15.5, tired)), g('blink', eye(15.5, tired))), g('eyes-smile', st('M-22 -139Q-15.5 -148 -9 -139M22 -139Q15.5 -148 9 -139', '#2a1840', 3.2))),
    tired && st('M-22 -131.5Q-15.5 -127.5 -9 -131.5M22 -131.5Q15.5 -127.5 9 -131.5', '#a888a8', 2.4, { opacity: 0.85 }),
    el(-27, -128, 8.5, 5.4, D.blush), el(27, -128, 8.5, 5.4, D.blush), st('M-1.5 -131.5q2 1.5 3.5 0', mix(L.skin, '#8a3b2a', 0.4), 2),
    g('mouths', Object.entries(MOODS).map(([k, m]) => g('mo mo-' + k, m.mouth())), g('mo-talk', g('lips', el(0, -121, 6.2, 5.6, '#9c2f3c'), el(0, -118.5, 4, 2.2, '#ee7f86')))),
  ];
}

const HEAD = 'M-39 -150Q-39 -187 0 -187Q39 -187 39 -150Q39 -128 25 -117Q13 -109 0 -109Q-13 -109 -25 -117Q-39 -128 -39 -150z';

/**
 * 사람 한 명.  look: LOOKS[i] 또는 NPC.*,  o.words: {quit}, o.light: { color, k } 장소의 빛, o.flip: 왼쪽 보기
 */
export function person(look, o = {}) {
  const P = paints(), T = o.words || { quit: '사표' };
  const L = { ...look, props: look.props.includes('guitar') ? [...look.props, 'strap'] : look.props };
  L.body = P.lin([[0, mix(L.top, '#ffffff', L.top === '#ffffff' ? 0 : 0.1)], [1, mix(L.top, '#1a0f2c', L.top === '#ffffff' ? 0.08 : 0.16)]]);
  const D = { blush: P.rad([[0, '#f26d6d', 0.55], [1, '#f26d6d', 0]]), skin: P.lin([[0, mix(L.skin, '#ffffff', 0.18)], [0.7, L.skin], [1, mix(L.skin, '#b0604a', 0.2)]]) };
  const slot = (s) => L.props.filter((p) => PROP[p].slot === s).map((p) => g('p-' + p, PROP[p].draw(L, T)));
  const H = HAIR[L.hair[0]](L.hair[1]), held = slot('hand');
  let v = g(`person ${o.flip ? 'flip' : ''}`,
    g('lower', legs(L)),
    g('upper',
      slot('back'),
      g('torso', pa('M-9 -118h18v14q-9 8 -18 0z', mix(L.skin, '#9c5a48', 0.22)), OUTFIT[L.fit](L), pa('M8 -108Q36 -102 29 -45Q22 -41 12 -40Q24 -76 8 -108z', SH), slot('chest')),
      arm(L, -1, false), arm(L, 1, held.length > 0, held), slot('front'),
      g('head',
        H.back, el(-40, -141, 6.5, 8.5, L.skin), el(40, -141, 6.5, 8.5, L.skin), st('M-42 -143q3 1 2 5M42 -143q-3 1 -2 5', mix(L.skin, '#8a3b2a', 0.3), 1.6),
        pa(HEAD, D.skin), pa('M18 -183Q39 -178 39 -150Q39 -128 25 -117Q18 -112 10 -110Q32 -126 30 -152Q29 -172 18 -183z', 'rgba(120,50,60,.08)'),
        face(L, D), H.front, slot('face'), slot('head')),
      g('sweat', [['M49 -178q-9 12 0 17q9 -5 0 -17z'], ['M-51 -166q-8 11 0 15.5q8 -4.5 0 -15.5z'], ['M41 -201q-6 9 0 12.5q6 -3.5 0 -12.5z']].map(([d]) => pa(d, '#4db4f0', { stroke: '#ffffff', 'stroke-width': 1.6 })))));
  if (o.light?.k) v = tint(v, o.light.color, o.light.k);
  let d = P.defs();
  if (o.light?.k) d = tint(d, o.light.color, o.light.k);
  return g({}, d, el(0, 2, 50, 8.5, '#140a24', { opacity: 0.16 }), el(0, 2, 34, 5.5, '#140a24', { opacity: 0.2 }), o.flip ? h('g', { transform: 'scale(-1 1)' }, v) : v);
}
export const MOOD_NAMES = Object.keys(MOODS);
