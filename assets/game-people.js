// 파이어 생존기 — 사람 그림. 새 칭호나 찾아오는 사람을 더할 때는 LOOKS/NPC에 한 줄을 넣고,
// 없는 옷·머리·소품만 OUTFIT/HAIR/PROP에 하나씩 추가하면 된다.
// 좌표: 발바닥이 y=0, 머리 가운데가 (0,-146). 키 약 200. 머리는 턱(0,-110)을 기준으로 1.2배 키우고 다리는 짧게 그린다(귀여운 비율).
import { el, g, h, mix, pa, paints, rc, st, tint, tx } from './game-svg.js';

const INK = '#33204d', SH = 'rgba(38,18,58,.14)', LT = 'rgba(255,255,255,.28)';

export const LOOKS = [
  { id: 'newbie', face: 'sleepy', skin: '#f8dcc4', hair: ['messy', '#3b2f45'], fit: 'suit', top: '#66708c', leg: '#454d66', shoe: '#231d2c', tie: '#9b4653', base: 'tired', bags: 1, props: [] },
  { id: 'letter', face: 'sly', skin: '#fbd8b8', hair: ['neat', '#4a3038'], fit: 'shirt', top: '#ffffff', leg: '#3b4a78', shoe: '#2b2233', tie: '#2f6fd0', base: 'idle', props: ['letter'] },
  { id: 'manager', face: 'calm', skin: '#fbd8b8', hair: ['comma', '#5a3a34'], fit: 'cardigan', top: '#3fa27a', leg: '#a27c55', shoe: '#5b3a28', base: 'idle', props: ['glasses', 'coffee'] },
  { id: 'half', face: 'wink', skin: '#f6cda6', hair: ['loose', '#6b4636'], fit: 'hoodie', top: '#f08542', leg: '#4f78ad', shoe: '#ffffff', base: 'happy', props: ['guitar', 'shadesUp'] },
  { id: 'fire', face: 'joy', skin: '#f0bd8c', hair: ['beach', '#6b4636'], fit: 'aloha', top: '#ee4b55', leg: '#fff0b8', shoe: '#2fa3a0', base: 'happy', props: ['shades', 'strawhat', 'coconut'] },
];
// 찾아오는 사람들(이번 판에서는 부장님만 나온다 — 나머지는 다음 단계의 경조사·월세용)
export const NPC = {
  boss: { face: 'stern', skin: '#f3c8a2', hair: ['boss', '#9a9aa6'], fit: 'suit', top: '#54456f', leg: '#40345a', shoe: '#231d2c', tie: '#e5ad25', base: 'idle', props: [] },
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

// ---- 팔: 어깨(±25,-95)를 축으로 돈다. 어깨에서 손목으로 갸름하게 내려오고, hold=1이면 팔꿈치를 굽혀 소품을 가슴 앞에서 쥔다
function arm(L, side, hold, item) {
  const short = SHORT.has(L.fit), white = L.top === '#ffffff', edge = white ? '#c3cde0' : mix(L.top, '#1a0f2c', 0.3), skinEdge = mix(L.skin, '#7a3b2a', 0.3);
  const out = (c) => ({ stroke: c, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }), cuff = L.fit === 'suit' ? '#ffffff' : null;
  const sleeve = short ? 'M18 -101Q28 -104 33 -94Q37 -86 40 -77Q33 -71 24 -74Q17 -90 18 -101z' : hold ? 'M18 -101Q28 -104 33 -95Q41 -86 46 -74Q49 -60 37 -58.5L31 -59Q29 -65 31 -71L34 -72Q29 -80 22 -84Q17 -93 18 -101z' : 'M18 -101Q28 -104 33 -94Q38 -80 41.5 -64Q35 -60 28 -62Q27 -74 21 -84Q17 -93 18 -101z';
  const bare = hold ? 'M26 -84L37 -84Q43 -77 45 -70Q46 -59 36 -58L30 -59L31 -69L34 -70Q30 -78 26 -84z' : 'M26 -84L37 -84Q40 -72 41 -58Q36 -54 31 -57Q31 -72 26 -84z';
  return g({ transform: `scale(${side} 1)` }, g(`arm ${hold ? 'hold' : ''} ${side < 0 ? 'l' : 'r'}`,
    short && pa(bare, L.skin, out(skinEdge)),
    !hold && [el(35.5, -54.5, 6.2, 7, L.skin, out(skinEdge)), el(31, -56, 2.6, 4.2, L.skin), st('M33.2 -57q.6 3 -1.2 5.2', skinEdge, 1.2)],
    !hold && cuff && pa('M29 -63Q35 -60.5 41 -64.5L41.5 -60.5Q35 -57 29.5 -59.5z', cuff),
    pa(sleeve, L.top, out(edge)), short ? st('M25 -76.5Q33 -73.5 38.5 -78.5', edge, 1.4) : hold ? st('M34 -60.5Q32.5 -65 34 -70', edge, 1.4) : st('M29 -65.5Q35 -63.5 40 -67', edge, 1.4),
    hold && [g({ transform: 'translate(-12 0)' }, item), el(28, -64.5, 6.8, 6.4, L.skin, out(skinEdge)), st('M22.5 -67q4 1.2 6.5 -.4M22 -63.5q4 1.2 6.5 0M23.5 -60.3q3 1 5 .2', skinEdge, 1.2)]));
}

// ---- 머리 모양: back(얼굴 뒤) · front(얼굴 앞)
const shine = st('M-29 -174Q-16 -182 1 -181', 'rgba(255,255,255,.26)', 5);
const HAIR = {
  messy: (c) => ({ back: pa('M-46 -140Q-50 -152 -47 -162Q-55 -163 -57 -171Q-50 -170 -44 -174Q-38 -187 -24 -192Q-32 -198 -31 -207Q-23 -200 -12 -198Q-13 -207 -5 -214Q-3 -204 6 -200Q12 -207 22 -206Q16 -200 19 -193Q36 -188 43 -174Q50 -176 56 -172Q53 -165 47 -162Q50 -152 46 -140Q43 -124 32 -121H-32Q-43 -124 -46 -140z', c), front: [pa('M-45 -139C-51 -178 -30 -195 0 -195C30 -195 51 -178 45 -139Q43 -149 39 -156Q35 -150 28 -151Q31 -158 28 -166Q22 -156 12 -154Q16 -161 13 -168Q5 -157 -6 -156Q-4 -163 -8 -169Q-14 -157 -25 -153Q-23 -159 -25 -164Q-31 -158 -30 -151Q-35 -150 -39 -156Q-43 -149 -45 -139z', c), shine] }),
  neat: (c) => ({ back: pa('M-46 -142Q-51 -192 0 -195Q51 -192 46 -142Q44 -124 32 -121H-32Q-44 -124 -46 -142z', c), front: [pa('M-45 -139C-51 -178 -30 -195 0 -195C30 -195 51 -178 45 -139Q42 -152 36 -160Q22 -162 11 -172Q-4 -157 -24 -157Q-34 -157 -39 -151Q-43 -146 -45 -139z', c), pa('M8 -193Q22 -207 31 -199Q24 -198 21 -190z', c), st('M11 -172Q4 -183 -8 -188', 'rgba(255,255,255,.18)', 2.2), shine] }),
  comma: (c) => ({ back: pa('M-46 -142Q-51 -194 0 -197Q51 -194 46 -142Q44 -124 32 -121H-32Q-44 -124 -46 -142z', c), front: [pa('M-45 -139C-51 -178 -30 -195 0 -195C30 -195 51 -178 45 -139Q43 -154 34 -163Q28 -170 19 -172Q19 -157 4 -152Q9 -159 5 -168Q-8 -157 -25 -158Q-35 -157 -40 -150Q-43 -146 -45 -139z', c), shine] }),
  loose: (c) => ({ back: pa('M-47 -140Q-52 -195 0 -199Q52 -195 47 -140Q50 -133 45 -128Q38 -126 32 -132H-32Q-38 -126 -45 -128Q-50 -133 -47 -140z', c), front: [pa('M-45 -139C-51 -178 -30 -195 0 -195C30 -195 51 -178 45 -139Q44 -150 37 -158Q28 -151 17 -154Q23 -160 20 -167Q9 -154 -8 -155Q-3 -161 -6 -168Q-18 -154 -34 -156Q-42 -148 -45 -139z', c), pa('M-14 -194Q-22 -203 -31 -200Q-28 -194 -24 -189zM16 -194Q26 -201 33 -196Q30 -192 25 -188z', c), shine] }),
  beach: (c) => ({ back: pa('M-47 -140Q-50 -186 0 -190Q50 -186 47 -140Q50 -133 45 -129Q38 -128 32 -134H-32Q-38 -128 -45 -129Q-50 -133 -47 -140z', c), front: pa('M-45 -139Q-48 -170 -32 -174H32Q48 -170 45 -139Q43 -150 36 -157Q26 -150 15 -155Q4 -149 -7 -155Q-19 -149 -31 -155Q-42 -148 -45 -139z', c) }),
  boss: (c) => ({ back: pa('M-43 -138Q-48 -164 -34 -172H34Q48 -164 43 -138Q38 -132 36 -146h-72Q-38 -132 -43 -138z', c), front: [pa('M-42 -140Q-46 -164 -33 -174Q-34 -158 -38 -150zM42 -140Q46 -164 33 -174Q34 -158 38 -150z', c), st('M-26 -181Q0 -190 25 -180M-23 -176Q0 -184 23 -175', c, 1.8), el(-10, -181, 9, 3.4, 'rgba(255,255,255,.4)'), pa('M-14 -127Q-7 -134 0 -130Q7 -134 14 -127Q6 -126 0 -127.5Q-6 -126 -14 -127z', '#77778a')] }),
  perm: (c) => ({ back: [[-34, -152], [34, -152], [-38, -134], [38, -134], [-30, -172], [30, -172], [-16, -184], [16, -184], [0, -188]].map(([x, y]) => el(x, y, 15, 14, c)), front: [[-27, -168], [-13, -174], [2, -175], [16, -173], [28, -167]].map(([x, y]) => [el(x, y, 11, 9, c), st(`M${x - 5} ${y - 2}q4 -5 9 -2`, 'rgba(255,255,255,.16)', 2)]) }),
  silver: (c) => ({ back: pa('M-42 -138Q-48 -192 0 -194Q48 -192 42 -138z', c), front: [pa(`M-41 -140Q-49 -194 0 -195Q49 -194 41 -140Q39 -155 33 -163Q30 -174 10 -177Q-2 -166 -20 -167Q-34 -164 -41 -140z`, c), st('M-28 -182Q-10 -190 8 -187M-32 -174Q-14 -182 6 -180', '#ffffff', 2, { opacity: 0.6 })] }),
};

const WIDE = new Set(['messy', 'neat', 'comma', 'loose', 'beach']);

// ---- 소품: slot = back(등 뒤) · chest(가슴) · front(팔보다 앞) · hand(오른손) · face(얼굴 앞) · head(머리 위)
const shades = (y) => [pa(`M-32 ${y}h28q1 18 -13 18q-14 0 -15 -18zM32 ${y}h-28q-1 18 13 18q14 0 15 -18z`, '#241636'), pa(`M-29 ${y + 2}h12l-9 12q-3 -4 -3 -12zM7 ${y + 2}h12l-9 12q-3 -4 -3 -12z`, 'rgba(143,216,240,.5)'), st(`M-36 ${y}h72`, '#241636', 4.4)];
export const PROP = {
  letter: { slot: 'front', draw: (L, T) => [g({ transform: 'translate(-1 0) rotate(7 17 -84)' }, rc(3, -101, 31, 23, '#fffdf2', 2, { stroke: '#cdbf98', 'stroke-width': 1.3 }), st('M4 -100l14.5 9l14.5 -9', '#e2d8bb', 1.3), tx(18.5, -83.5, T.quit.length > 2 ? 10.5 : 14, T.quit, '#c9222c')), pa('M6 -81h22v12q-11 6 -22 0z', '#f4f7fc', { stroke: '#c9d2e4', 'stroke-width': 1.4 })] },
  boutonniere: { slot: 'chest', draw: () => [st('M-18 -84l2 8', '#3fa35c', 2), flower(-18, -88, 1.7, '#ffffff', '#ffc93c')] },
  glasses: { slot: 'face', draw: () => [[-18, 18].map((x) => [el(x, -136, 14.2, 13.6, 'rgba(255,255,255,.06)', { stroke: '#5a3a5c', 'stroke-width': 2.6 }), st(`M${x - 9} -141l4 -4`, 'rgba(255,255,255,.85)', 2.2)]), st('M-4 -137q4 -3 8 0M-32 -138l-9 -2M32 -138l9 -2', '#5a3a5c', 2.4)] },
  shades: { slot: 'face', draw: () => [[-18, 18].map((x) => [pa(`M${x - 15} -148Q${x} -152 ${x + 15} -148Q${x + 16} -123 ${x} -123Q${x - 16} -123 ${x - 15} -148z`, 'rgba(255,138,76,.42)', { stroke: '#d8404c', 'stroke-width': 3, 'stroke-linejoin': 'round' }), st(`M${x - 9} -143l-2 7`, 'rgba(255,255,255,.9)', 2.6), st(`M${x - 4} -144l-1 3`, 'rgba(255,255,255,.9)', 2.4)]), st('M-4 -146q4 -3 8 0M-33 -146l-9 -1M33 -146l9 -1', '#d8404c', 3)] },
  shadesUp: { slot: 'head', draw: () => g({ transform: 'translate(0 -2)' }, shades(-184)) },
  strawhat: { slot: 'head', draw: () => [el(0, -172, 63, 12.5, '#d9b355'), el(0, -174, 63, 12, '#f0d27a'), pa('M-34 -176Q-35 -214 0 -214Q35 -214 34 -176Q0 -167 -34 -176z', '#f8dd8f'), pa('M10 -213Q36 -210 34 -176Q24 -173 14 -172.5Q22 -194 10 -213z', 'rgba(150,100,30,.16)'), pa('M-34.5 -187Q0 -177 34.5 -187L34 -176Q0 -166 -34 -176z', '#ee4b55'), st('M-26 -204Q0 -198 26 -204M-31 -195Q0 -188 31 -195', 'rgba(170,120,40,.28)', 1.6), st('M-56 -174Q0 -160 56 -174', 'rgba(170,120,40,.3)', 1.6)] },
  coffee: { slot: 'hand', draw: () => [g('steam', st('M34 -104q-4 -6 0 -11M42 -104q4 -6 0 -11', '#ffffff', 2.6, { opacity: 0.8 })), pa('M25 -92h26l-4 35h-18z', '#ffffff'), pa('M41 -92h10l-4 35h-7z', SH), pa('M26 -82h24l-1.5 14h-21z', '#b0703c'), el(38, -75, 4, 4, '#f6dfc0'), rc(23, -97, 30, 6.5, '#4c2f20', 3), rc(27, -100, 22, 4, '#5b3a28', 2)] },
  coconut: { slot: 'hand', draw: () => [st('M46 -84L56 -110l7 -1', '#ffffff', 3.4), st('M46 -84L56 -110l7 -1', '#ee4b55', 1.8, { 'stroke-dasharray': '4 4' }), pa('M22 -84Q22 -52 39 -52Q57 -52 57 -84z', '#8a5a34'), pa('M44 -84Q46 -60 40 -52Q57 -53 57 -84z', SH), st('M28 -72l5 2M31 -62l5 1M46 -66l4 -2', '#6f4526', 1.8), el(39.5, -84, 17.5, 5.4, '#fff6e0'), el(39.5, -84, 12.5, 3.4, '#e9f6ee'), pa('M23 -86q9 -20 20 -6q-9 -1 -20 6z', '#ffc93c'), st('M28 -90l7 -4M27 -87l6 1', '#fff0b8', 1.4), flower(30, -86, 1.1, '#ff8fb0', '#ffc93c')] },
  guitar: { slot: 'back', draw: () => g({ transform: 'translate(-9 6) rotate(33 0 -84) scale(1.12)' }, rc(-8, -188, 16, 84, '#5b4a86', 6), rc(-11, -204, 22, 30, '#6d5aa0', 8), pa('M0 -120Q-25 -120 -25 -97Q-25 -86 -19 -80Q-35 -69 -33 -45Q-30 -18 0 -18Q30 -18 33 -45Q35 -69 19 -80Q25 -86 25 -97Q25 -120 0 -120z', '#6d5aa0'), pa('M12 -117Q25 -113 25 -97Q25 -86 19 -80Q35 -69 33 -45Q30 -18 4 -18Q26 -30 24 -56Q22 -72 11 -80Q19 -98 12 -117z', 'rgba(30,12,60,.22)'), st('M-25 -97Q-25 -86 -19 -80Q-35 -69 -33 -45Q-30 -18 0 -18Q30 -18 33 -45', '#ffb84d', 2.2), st('M-18 -95Q-13 -108 0 -109', 'rgba(255,255,255,.25)', 3), rc(-14, -50, 26, 21, '#5b4a86', 5), st('M-9 -44h16', '#ffb84d', 2.6), st('M0 -198V-122', 'rgba(255,255,255,.16)', 2)) },
  strap: { slot: 'chest', draw: () => [st('M-22 -101Q-2 -74 27 -56', '#5b4a86', 6.5), st('M-22 -101Q-2 -74 27 -56', '#ffb84d', 1.6, { 'stroke-dasharray': '3 4' })] },
  keys: { slot: 'chest', draw: () => [st('M14 -52v8', INK, 2), el(14, -38, 6, 6, 'none', { stroke: '#e5ad25', 'stroke-width': 3 }), st('M14 -32v12M14 -23h5', '#e5ad25', 3)] },
};

// ---- 얼굴: 표정마다 눈썹·눈·입을 모두 그려 두고, 화면(CSS)이 data-mood로 하나만 보여 준다
const EYE = '#2f1c3d', LIP = '#b04a55', Y = -136, X = 18;
const line = (d, w = 2.8) => st(d, LIP, w);
const grin = (w, top, bot) => [pa(`M${-w} ${top}Q0 ${top + 4} ${w} ${top}Q${w * 0.92} ${bot} 0 ${bot}Q${-w * 0.92} ${bot} ${-w} ${top}z`, '#a53a48', { stroke: '#8c2f3e', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }), pa(`M${-w * 0.8} ${top + 1.4}Q0 ${top + 4.4} ${w * 0.8} ${top + 1.4}Q${w * 0.6} ${top + 5} 0 ${top + 5.4}Q${-w * 0.6} ${top + 5} ${-w * 0.8} ${top + 1.4}z`, '#ffffff'), pa(`M${-w * 0.45} ${bot - 1.6}Q0 ${bot - 6.4} ${w * 0.45} ${bot - 1.6}Q0 ${bot + 1} ${-w * 0.45} ${bot - 1.6}z`, '#ff929c')];
// 눈: open(또렷) · half(반쯤 감음, y0=눈꺼풀 높이, tilt=처짐) · arc(웃는 눈) · tiny(당황)
const open = (x, k = 1, look = 0) => [el(x, Y, 7.8 * k, 9.4 * k, EYE), el(x, Y + 3.6 * k, 5.6 * k, 5 * k, '#8d5a74', { opacity: 0.85 }), el(x + 2.6 + look, Y - 3.8 * k, 3.2 * k, 3.6 * k, '#ffffff'), el(x - 2.8 + look, Y + 4 * k, 1.7 * k, 1.8 * k, '#ffffff', { opacity: 0.92 })];
const half = (x, y0, tilt = 0, look = 0) => { const s = Math.sign(x), a = y0 - tilt * s, b = y0 + tilt * s; return [pa(`M${x - 8} ${a}Q${x} ${y0 - 3.4} ${x + 8} ${b}Q${x + 8.6} -126.5 ${x} -126.5Q${x - 8.6} -126.5 ${x - 8} ${a}z`, EYE), el(x + look, -131, 5, 3.4, '#8d5a74', { opacity: 0.85 }), el(x + 2.6 + look, y0 + 3.6, 2.5, 2.3, '#ffffff'), el(x - 2.8 + look, -130, 1.3, 1.3, '#ffffff', { opacity: 0.9 }), st(`M${x - 9.5} ${a + 0.6}Q${x} ${y0 - 4} ${x + 9.5} ${b + 0.6}`, EYE, 2.6)]; };
const arc = (x) => st(`M${x - 8.5} -132Q${x} -145 ${x + 8.5} -132`, EYE, 3.6);
const tiny = (x) => [el(x, Y, 8.6, 9.6, '#ffffff', { stroke: EYE, 'stroke-width': 2.2 }), el(x, Y + 0.6, 3.4, 4, EYE), el(x + 1.2, Y - 1, 1.1, 1.2, '#ffffff')];
const pair = (f, ...a) => [-X, X].map((x) => g('blink', f(x, ...a)));
const BROW = { calm: 'M-24 -155Q-18 -158.5 -12 -156M24 -155Q18 -158.5 12 -156', up: 'M-25 -157Q-18 -162.5 -11 -159M25 -157Q18 -162.5 11 -159', sad: 'M-25 -152Q-18 -156 -12 -159M25 -152Q18 -156 12 -159', high: 'M-25 -159Q-18 -165 -11 -161M25 -159Q18 -165 11 -161' };
const MOODS = {
  idle: { brow: BROW.calm, eyes: () => pair(open), mouth: () => line('M-7 -121Q0 -114.5 7 -121') },
  happy: { brow: BROW.up, eyes: () => pair(open), mouth: () => grin(9.5, -123.5, -112) },
  tired: { brow: BROW.sad, eyes: () => pair(half, -138.5, 1.8), mouth: () => line('M-6 -117Q0 -122 6 -117') },
  worry: { brow: BROW.sad, eyes: () => pair(tiny), mouth: () => line('M-9 -118q3 -4 6 0t6 0t6 0') },
  wow: { brow: BROW.high, eyes: () => pair(open, 1.14), mouth: () => [el(0, -117, 5, 6.2, '#a53a48'), el(0, -114, 3.2, 2.4, '#ff929c')] },
};
// 칭호마다 다른 '평소 얼굴' — 재산이 늘수록 지침 → 속웃음 → 여유 → 장난기 → 행복
const FACES = {
  sleepy: { tired: { eyes: () => [pair(half, -137, 2.4), pa('M-30 -129q-4 5 0 7q4 -2 0 -7z', '#7ccdf5', { stroke: '#ffffff', 'stroke-width': 1.1 })], mouth: () => [line('M-7 -118.5Q-3.5 -122.5 0 -119.5Q3.5 -116.5 7 -120')] } },
  sly: { idle: { brow: 'M-25 -153Q-18 -156.5 -11 -154M25 -160Q18 -166 11 -162', eyes: () => pair(half, -141.5, 0, 2), mouth: () => line('M-6 -118.5Q4 -113.5 10 -122.5') } },
  calm: { idle: { eyes: () => pair(half, -140, 0.8), mouth: () => line('M-7.5 -119.5Q-6.5 -115.5 -3.6 -115.5Q-0.3 -115.5 0 -118.6Q0.3 -115.5 3.6 -115.5Q6.5 -115.5 7.5 -119.5', 2.5) } },
  wink: { happy: { eyes: () => [g('blink', open(-X, 1.05)), arc(X)], mouth: () => grin(11, -124, -110.5) } },
  joy: { idle: { eyes: () => pair(arc) }, happy: { brow: BROW.high, eyes: () => [-X, X].map(arc), mouth: () => grin(12, -122, -109.5) } },
  stern: { idle: { brow: 'M-26 -157Q-18 -158 -11 -152M26 -157Q18 -158 11 -152', eyes: () => pair(half, -140.5, -1.2), mouth: () => line('M-5 -115.5Q0 -118.5 5 -115.5') } },
};

function face(L, D) {
  const bc = L.hair[1] === '#d9d6e2' ? '#a9a5b8' : mix(L.hair[1], '#2a1840', 0.2), F = FACES[L.face] || {};
  const each = (f) => Object.entries(MOODS).map(([k, m]) => g('mo mo-' + k, f({ ...m, ...F[k] })));
  return [
    el(-29, -124.5, 9, 6, D.blush), el(29, -124.5, 9, 6, D.blush), L.bags && st('M-25 -122.5Q-18 -119.5 -11 -122.5M25 -122.5Q18 -119.5 11 -122.5', '#b59bbd', 2.2, { opacity: 0.75 }),
    g('brows', each((m) => st(m.brow, bc, 3))),
    g('eyes', g('eyes-open', each((m) => m.eyes())), g('eyes-smile', arc(-X), arc(X))),
    g('mouths', each((m) => m.mouth()), g('mo-talk', g('lips', el(0, -118, 5.8, 5.4, '#a53a48'), el(0, -115.6, 3.8, 2.2, '#ff929c')))),
  ];
}

const HEAD = 'M-42 -146Q-41 -188 0 -188Q41 -188 42 -146Q43 -108 0 -108Q-43 -108 -42 -146z';

/**
 * 사람 한 명.  look: LOOKS[i] 또는 NPC.*,  o.words: {quit}, o.light: { color, k } 장소의 빛, o.flip: 왼쪽 보기
 */
export function person(look, o = {}) {
  const P = paints(), T = o.words || { quit: '사표' };
  const L = { ...look, props: look.props.includes('guitar') ? [...look.props, 'strap'] : look.props };
  L.body = P.lin([[0, mix(L.top, '#ffffff', L.top === '#ffffff' ? 0 : 0.1)], [1, mix(L.top, '#1a0f2c', L.top === '#ffffff' ? 0.08 : 0.16)]]);
  const D = { blush: P.rad([[0, '#ff7d86', 0.72], [0.55, '#ff7d86', 0.42], [1, '#ff7d86', 0]]), skin: P.lin([[0, mix(L.skin, '#ffffff', 0.18)], [0.7, L.skin], [1, mix(L.skin, '#b0604a', 0.2)]]) };
  const slot = (s) => L.props.filter((p) => PROP[p].slot === s).map((p) => g('p-' + p, PROP[p].draw(L, T)));
  const H = HAIR[L.hair[0]](L.hair[1]), held = slot('hand');
  const fit = (k) => (WIDE.has(L.hair[0]) ? k : g({ transform: 'translate(0 -146) scale(1.09 1.03) translate(0 146)' }, k)); // 예전 폭으로 그린 머리는 새 얼굴 폭에 맞춘다
  let v = g(`person ${o.flip ? 'flip' : ''}`,
    g({ transform: 'scale(1 .8)' }, g('lower', legs(L))),
    g({ transform: 'translate(0 11)' }, g('upper',
      slot('back'),
      g('torso', pa('M-9 -118h18v14q-9 8 -18 0z', mix(L.skin, '#9c5a48', 0.22)), OUTFIT[L.fit](L), pa('M8 -108Q36 -102 29 -45Q22 -41 12 -40Q24 -76 8 -108z', SH), slot('chest')),
      arm(L, -1, false), arm(L, 1, held.length > 0, held), slot('front'),
      g({ transform: 'translate(0 -110) scale(1.2) translate(0 110)' }, g('head',
        fit(H.back), el(-43, -138, 6.5, 8, L.skin), el(43, -138, 6.5, 8, L.skin), st('M-45 -140q3 1 2 5M45 -140q-3 1 -2 5', mix(L.skin, '#c0604a', 0.35), 1.6),
        pa(HEAD, D.skin), face(L, D), fit(H.front), slot('face'), slot('head')),
      g('sweat', ['M55 -176q-9 12 0 17q9 -5 0 -17z', 'M-54 -160q-8 11 0 15.5q8 -4.5 0 -15.5z', 'M46 -203q-6 9 0 12.5q6 -3.5 0 -12.5z'].map((d) => pa(d, '#4db4f0', { stroke: '#ffffff', 'stroke-width': 1.6 })))))));
  if (o.light?.k) v = tint(v, o.light.color, o.light.k);
  let d = P.defs();
  if (o.light?.k) d = tint(d, o.light.color, o.light.k);
  return g({}, d, el(0, 2, 50, 8.5, '#140a24', { opacity: 0.16 }), el(0, 2, 34, 5.5, '#140a24', { opacity: 0.2 }), o.flip ? h('g', { transform: 'scale(-1 1)' }, v) : v);
}
export const MOOD_NAMES = Object.keys(MOODS);
