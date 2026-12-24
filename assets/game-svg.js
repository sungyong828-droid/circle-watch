// 파이어 생존기 — 그림 도구. 그림을 '글자'가 아니라 도형 목록으로 만들고, draw()가 화면 요소로 바꾼다.
// innerHTML을 쓰지 않으므로 종목 이름·검색어 같은 바깥 글자가 섞여도 글자로만 보인다.
const NS = 'http://www.w3.org/2000/svg';
const TAGS = new Set(['svg', 'g', 'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'ellipse', 'circle', 'rect', 'path', 'text', 'title']);

export const h = (t, a, ...k) => ({ t, a: a || {}, k: k.flat(Infinity).filter((x) => x != null && x !== false) });
export const el = (x, y, rx, ry, fill, a) => h('ellipse', { cx: x, cy: y, rx, ry, fill, ...a });
export const rc = (x, y, width, height, fill, rx = 0, a) => h('rect', { x, y, width, height, rx, fill, ...a });
export const pa = (d, fill, a) => h('path', { d, fill, ...a });
export const st = (d, stroke, w = 3, a) => h('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a });
export const g = (a, ...k) => h('g', typeof a === 'string' ? { class: a } : a, ...k);
export const at = (x, y, s, ...k) => h('g', { transform: `translate(${x} ${y}) scale(${s})` }, ...k);
export const tx = (x, y, size, text, fill, a) => h('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill, ...a }, String(text));

// 그라데이션 이름이 겹치지 않게(한 화면에 그림이 여러 장이어도) 번호를 붙인다
let seq = 0;
export function paints() {
  const list = [];
  const stops = (S) => S.map(([o, c, op]) => h('stop', { offset: o, 'stop-color': c, ...(op == null ? {} : { 'stop-opacity': op }) }));
  const add = (t, a, k) => { const id = 'fp' + ++seq; list.push(h(t, { id, ...a }, k)); return `url(#${id})`; };
  return {
    lin: (S, [x1, y1, x2, y2] = [0, 0, 0, 1]) => add('linearGradient', { x1, y1, x2, y2 }, stops(S)),
    rad: (S, [cx, cy, r] = [0.5, 0.5, 0.5]) => add('radialGradient', { cx, cy, r }, stops(S)),
    clip: (...k) => add('clipPath', {}, k),
    defs: () => h('defs', {}, list),
  };
}

// ---- 색: 장소의 빛에 맞춰 옷·피부색을 살짝 물들인다(밤 사무실은 푸르게, 옥상은 노을빛으로)
const rgb = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
export const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return A && B ? '#' + A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, '0')).join('') : a; };
export function tint(v, color, k) {
  if (typeof v === 'string' || !k) return v;
  const a = { ...v.a };
  for (const p of ['fill', 'stroke', 'stop-color']) if (typeof a[p] === 'string' && a[p][0] === '#') a[p] = mix(a[p], color, k);
  return { t: v.t, a, k: v.k.map((x) => tint(x, color, k)) };
}

export function draw(v) {
  if (typeof v === 'string') return document.createTextNode(v);
  if (!TAGS.has(v.t)) throw new Error('그릴 수 없는 요소: ' + v.t);
  const e = document.createElementNS(NS, v.t);
  for (const [k, x] of Object.entries(v.a)) if (x != null && !/^on|href|^style$/i.test(k)) e.setAttribute(k, x);
  for (const c of v.k) e.append(draw(c));
  return e;
}
