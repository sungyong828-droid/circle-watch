// 게임 돈 계산 자동 테스트:  node --test tests/
import assert from 'node:assert/strict';
import test from 'node:test';
import { CONFIG, buy, canTrade, deposit, krwPrice, level, nav, newGame, previewBuy, progressPct, remember, restore, returnRate, sell, symOk, total } from '../assets/game-core.js';
import { session } from '../assets/game-market.js';
import { cleanUs, parseUs } from '../worker/us-list.js';

const NOW = Date.UTC(2026, 11, 22, 3, 0), FREE = { ...CONFIG, fee: 0 };
const Q = (p, cur = 'KRW', o = {}) => ({ p, cur, t: NOW - 1000, got: NOW, open: true, ...o });
const clock = { now: NOW, open: true }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('지시문의 끝났다고 볼 기준: +10% → 월급 받아도 +10% → 전부 투자 후 -10% → -1%, 1억 350만원', () => {
  let s = newGame(FREE, NOW), r = buy(s, { sym: '005930.KS', name: '삼성전자', amount: 100_000_000, quote: Q(100_000), clock }, FREE);
  assert.ok(r.ok); s = r.state; assert.equal(s.cash, 0);
  near(returnRate(s, { '005930.KS': Q(110_000) }), 0.1);
  r = deposit(s, 5_000_000, { '005930.KS': Q(110_000) }, null, NOW); assert.ok(r.ok); s = r.state;
  near(returnRate(s, { '005930.KS': Q(110_000) }), 0.1);
  assert.equal(total(s, { '005930.KS': Q(110_000) }), 115_000_000);
  r = buy(s, { sym: '005930.KS', amount: 5_000_000, quote: Q(110_000), clock }, FREE); assert.ok(r.ok); s = r.state;
  assert.equal(s.cash, 0);
  near(returnRate(s, { '005930.KS': Q(99_000) }), -0.01);
  assert.equal(total(s, { '005930.KS': Q(99_000) }), 103_500_000);
});
test('시작: 1억원, 기준가 1000, 좌수 10만', () => { const s = newGame(); assert.equal(s.units, 100_000); assert.equal(nav(s), 1000); assert.equal(returnRate(s), 0); assert.equal(progressPct(total(s)), 5); });
test('수수료: 살 때 0.1%, 팔 때 0.1% — 값이 그대로면 두 번 낸 만큼만 준다', () => {
  let r = buy(newGame(), { sym: 'AAPL', amount: 100_000_000, quote: Q(200, 'USD'), fx: { r: 1400, t: NOW }, clock });
  assert.ok(r.ok); assert.equal(r.fee, 99_900); assert.equal(r.state.cash, 0);
  r = sell(r.state, { sym: 'AAPL', ratio: 1, quote: Q(200, 'USD'), fx: { r: 1400, t: NOW }, clock });
  assert.ok(r.ok); assert.deepEqual(r.state.pos, {}); near(r.state.cash, 100_000_000 / 1.001 * 0.999, 2);
});
test('환율이 오르면 달러 주식의 원화 가치도 오른다', () => { const s = buy(newGame(FREE), { sym: 'SOXL', amount: 100_000_000, quote: Q(40, 'USD'), fx: { r: 1000, t: NOW }, clock }, FREE).state; near(returnRate(s, { SOXL: Q(40, 'USD') }, 1100), 0.1); });
test('소수점 주식: 1만원으로 비싼 주식도 살 수 있다', () => { const v = previewBuy(10_000, 1_175_000); assert.ok(v.qty > 0.0085 && v.qty < 0.00851); });
test('일부만 팔기: 수량·산 값이 비율대로 줄고 총자산은 수수료만 준다', () => {
  const s = buy(newGame(), { sym: '005930.KS', amount: 50_000_000, quote: Q(100_000), clock }).state, r = sell(s, { sym: '005930.KS', ratio: 0.5, quote: Q(120_000), clock });
  assert.ok(r.ok); near(r.state.pos['005930.KS'].cost, 25_000_000, 1); assert.ok(r.gain > 4_900_000);
  near(total(s, { '005930.KS': Q(120_000) }) - total(r.state, { '005930.KS': Q(120_000) }), r.fee, 2);
});
test('막아야 할 주문', () => {
  const s = newGame(), t = (o, c = clock, fx) => canTrade(Q(100, o.cur || 'KRW', o), fx, c);
  assert.equal(t({}), null); assert.equal(t({}, { now: NOW, open: false }), 'closed'); assert.equal(t({ open: false }), 'notopen');
  assert.equal(t({ t: NOW - 5 * 60_000 - 1 }), 'stale'); assert.equal(t({ t: NOW - 5 * 60_000 }), null); assert.equal(t({ got: NOW - 16_000 }), 'old');
  assert.equal(t({ halt: true }), 'halt'); assert.equal(t({ cur: 'USD' }), 'nofx'); assert.equal(t({ cur: 'USD' }, clock, { r: 1400, t: NOW - 6 * 60_000 }), 'stalefx');
  for (const p of [0, -1, NaN, Infinity, '100']) assert.equal(canTrade(Q(p), null, clock), 'noprice');
  const b = (amount, sym = '005930.KS') => buy(s, { sym, amount, quote: Q(100), clock }).why;
  assert.equal(b(100_000_001), 'cash'); assert.equal(b(999), 'min'); assert.equal(b(-5000), 'min'); assert.equal(b(1000.5), 'min'); assert.equal(b(NaN), 'min');
  assert.equal(b(5000, '<img src=x>'), 'symbol'); assert.equal(b(5000, '__proto__'), 'symbol');
  assert.equal(sell(s, { sym: 'AAPL', ratio: 1, quote: Q(1), clock }).why, 'none');
  for (const a of [0, -1, 1.5, NaN, '5000000']) assert.equal(deposit(s, a).ok, false);
});
test('칭호가 바뀌는 총자산', () => {
  for (const [t, l] of [[0, 0], [149_999_999, 0], [150_000_000, 1], [299_999_999, 1], [300_000_000, 2], [799_999_999, 2], [800_000_000, 3], [1_999_999_999, 3], [2_000_000_000, 4], [9e9, 4]]) assert.equal(level(t), l, String(t));
  assert.equal(progressPct(1_999_999_999), 99); assert.equal(progressPct(3e9), 100);
});
test('저장된 기록 읽기: 정상은 그대로, 이상한 값은 버린다', () => {
  const s = buy(newGame(), { sym: 'BRK.B', name: 'Berkshire', amount: 10_000_000, quote: Q(500, 'USD'), fx: { r: 1400, t: NOW }, clock }).state;
  assert.deepEqual(restore(JSON.stringify(s)), JSON.parse(JSON.stringify(s)));
  for (const bad of ['', '{', 'null', '[]', '{"v":2}', '{"v":1,"cash":-1,"units":1,"paidIn":1}', '{"v":1,"cash":1,"units":0,"paidIn":1}', '{"v":1,"cash":"1","units":1,"paidIn":1}']) assert.equal(restore(bad), null, bad);
  const x = restore({ v: 1, cash: 5, units: 1, paidIn: 1, pos: { '<b>': { q: 1, cost: 1, last: 1 }, AAPL: { q: 'x', cost: 1, last: 1 }, SOXL: { q: 2, cost: 1, last: 1, n: '<img onerror=alert(1)>' } }, log: [{ k: 'hack', t: 1, a: 1 }] });
  assert.deepEqual(Object.keys(x.pos), ['SOXL']); assert.equal(x.log.length, 0);
});
test('마지막으로 본 가격을 기억한다', () => { const s = buy(newGame(FREE), { sym: '005930.KS', amount: 1e8, quote: Q(100), clock }, FREE).state; assert.equal(total(remember(s, { '005930.KS': Q(150) })), 150_000_000); assert.equal(krwPrice(Q(1, 'USD'), null), null); });
test('종목 형식', () => { for (const s of ['AAPL', 'BRK.B', '005930.KS', '0254C0.KS', '00680K.KS']) assert.ok(symOk(s), s); for (const s of ['aapl', 'TOOLONG', '005930', '005930.KN', 'A/B', '../x', 'AAPL,TSLA', '', null, {}]) assert.ok(!symOk(s), String(s)); });

const kst = (s) => Date.parse(s + '+09:00'), iso = (ms) => new Date(ms).toISOString().slice(0, 16);
test('장 시간: 휴장일·조기 마감·서머타임', () => {
  assert.equal(session('KR', kst('2026-12-24T09:00:00')).open, true); assert.equal(session('KR', kst('2026-12-24T08:59:00')).open, false); assert.equal(session('KR', kst('2026-12-24T15:30:00')).open, false);
  assert.equal(iso(session('KR', kst('2026-12-24T21:00:00')).next), iso(kst('2026-12-28T09:00:00'))); // 성탄절·주말 건너뛰기
  assert.equal(iso(session('KR', kst('2026-12-30T16:00:00')).next), iso(kst('2027-01-04T10:00:00'))); // 연말 휴장·새해 첫날 10시
  const e = session('US', kst('2026-12-24T23:40:00')); assert.ok(e.open && e.half); assert.equal(iso(e.closes), iso(kst('2026-12-25T03:00:00')));
  assert.equal(session('US', kst('2026-12-25T03:00:00')).open, false); assert.equal(iso(session('US', kst('2026-12-25T03:00:00')).next), iso(kst('2026-12-28T23:30:00')));
  assert.equal(iso(session('US', kst('2027-07-05T12:00:00')).next), iso(kst('2027-07-06T22:30:00'))); // 독립기념일 대체 휴장 + 서머타임
});
test('미국 목록: 시험용·워런트·우선주·채권은 빼고 ETF·BRK.B는 넣는다', () => {
  const a = 'Symbol|Security Name|x\nAAPL|Apple Inc. - Common Stock|Q|N|N|100|N|N\nZVZZT|NASDAQ TEST STOCK|G|Y|N|100|N|N\nABCW|Abc - Warrant|S|N|N|100|N|N\nADAMG|Adamas - 9.125% Senior Notes Due 2030|S|N|N|100|N|N\nFile Creation Time: 1|||||||';
  const b = 'ACT Symbol|x\nBRK.B|Berkshire Hathaway Inc. New Common Stock|N|BRK.B|N|100|N|BRK.B\nABR$D|Arbor 6.375% Preferred|N|x|N|100|N|x\nSOXL|Direxion Daily Semiconductor Bull 3X ETF|P|SOXL|Y|100|N|SOXL';
  assert.deepEqual(parseUs(a, b), [['AAPL', 'Apple Inc.', 'NASDAQ'], ['BRK.B', 'Berkshire Hathaway Inc.', 'NYSE'], ['SOXL', 'Direxion Daily Semiconductor Bull 3X ETF', 'NYSE Arca', 1]]);
  assert.equal(cleanUs('ATA Creativity Global - American Depositary Shares, each representing two common shares'), 'ATA Creativity Global');
});
