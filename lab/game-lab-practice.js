// 테스트 사이트 전용 — 장이 닫혀 있어도 사고파는 과정을 볼 수 있는 '장 열린 척' 연습.
// 실제 사이트에는 이 파일이 들어가지 않는다(build.py가 FP_LAB=1일 때만 넣고, 아니면 배포를 멈춘다).
// 가격은 마지막으로 거래된 진짜 가격에서 시작해 조금씩 흔들고, 연습 기록은 저장하지 않는다.
import { ladder, tick } from './game-book.js';

const KO = {
  off: '장이 닫혀 있어도 사고파는 과정을 볼 수 있어요.', start: '장 열린 척 해보기',
  on: '연습 중 · 장이 열린 척해요. 마지막 가격을 조금씩 흔든 가짜 시세와 가짜 호가이고, 기록은 저장되지 않아요.', up: '가격 +20%', down: '가격 −20%', end: '연습 끝내기',
};
const EN = {
  off: 'Try buying and selling even while the market is closed.', start: 'Pretend it’s open',
  on: 'Practice mode · pretending the market is open. Prices and the order book are made up from the last trade. Nothing is saved.', up: 'Price +20%', down: 'Price −20%', end: 'End practice',
};

export default function practice({ sim, quotes, isEn, e, btn, change, onPrices, targets }) {
  const raw = {}, k = {}; // raw = 서버가 준 그대로, k = 가격에 곱하는 수
  const make = (s, now) => { const q = raw[s], p = q.p * k[s]; return { ...q, p: q.cur === 'KRW' ? Math.max(1, Math.round(p / tick(p, q)) * tick(p, q)) : Math.max(0.01, Math.round(p * 100) / 100), t: now, got: now, open: true, rt: true, ext: undefined, book: undefined }; };
  const some = () => Math.ceil(Math.random() ** 2 * 9000) + 20; // 연습에서만 쓰는 지어낸 잔량
  const withBook = (q) => { if (q.cur !== 'KRW') return q; const L = ladder(q), a = L.filter((x) => x.k === 'ask').reverse(), b = L.filter((x) => x.k !== 'ask'); return { ...q, book: { a: a.map((x) => [x.p, some()]), b: b.map((x) => [x.p, some()]) } }; };
  sim.quote = (s, q, now) => { raw[s] = q; k[s] = (k[s] || 1) * (1 + (Math.random() - 0.5) * 0.004); return withBook(make(s, now)); };
  const move = (m, now = Date.now()) => { for (const s of targets()) if (raw[s] && quotes[s]) { k[s] *= m; quotes[s] = withBook(make(s, quotes[s].got || now)); } onPrices(); };
  const flip = (on) => { for (const s of Object.keys(k)) { delete k[s]; delete raw[s]; } sim.on = on; change(on); };
  return () => {
    const W = isEn() ? EN : KO;
    return e('div', { class: 'stop calm', id: 'practice' }, '🧪 ' + (sim.on ? W.on : W.off),
      sim.on ? e('div', { class: 'quick' }, targets().length > 0 && [btn(W.up, () => move(1.2), 'small'), btn(W.down, () => move(0.8), 'small')], btn(W.end, () => flip(false), 'small')) : e('div', { class: 'quick' }, btn(W.start, () => flip(true), 'small')));
  };
}
