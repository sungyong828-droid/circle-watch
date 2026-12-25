// 서버 부하 줄이기 자동 테스트:  node --test tests/
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { every, gap, settled } from '../assets/game-pace.js';
import { DAILY, SAMPLE, budget, levelOf, nextReset } from '../worker/game-budget.js';

const T = (s) => Date.parse(s), S = 1000, M = 60 * S;
/** 화면을 여는 순서대로 1초씩 흘려 보내며 서버를 몇 번 부르는지 센다. plan: [{ view, min, sym }] */
function play({ start, plan, hold = [], load = 0, shut = {} }) {
  let now = start, calls = 0; const q = {}, tried = {};
  for (const p of plan) {
    const opened = now, visit = now;
    for (let i = 0; i < p.min * 60; i++, now += S) {
      const need = new Map(), add = (s, w) => { const g = every(w, now - opened, load); if (!(need.get(s) <= g)) need.set(s, g); };
      if (p.view === 'stock') add(p.sym, 'stock');
      hold.forEach((s) => add(s, 'hold'));
      let any = false; const L = [];
      for (const [s, gapMs] of need) {
        const mk = /\.K[SQ]$/.test(s) ? 'KR' : 'US', open = !shut[mk], wait = gap({ mk, q: q[s], open, gapMs, visit, now }), age = s in tried ? now - tried[s] : Infinity;
        if (age >= wait) { any = true; L.push(s); } else if (age >= wait / 2) L.push(s);
      }
      if (any) { calls++; for (const s of L) { tried[s] = now; q[s] = { p: 1, got: now, open: !shut[mk_(s)] }; } }
    }
  }
  return calls;
}
const mk_ = (s) => (/\.K[SQ]$/.test(s) ? 'KR' : 'US');
const OPEN = T('2026-12-28T15:00:00Z'), SHUT = T('2026-12-26T05:00:00Z');

test('종목 화면 5분: 처음 2분은 10초마다, 그 뒤 30초마다 → 18번(예전 30번)', () => {
  const n = play({ start: OPEN, plan: [{ view: 'stock', min: 5, sym: 'AAPL' }] }); assert.ok(n >= 17 && n <= 19, String(n));
});
test('가진 종목이 있어도 보고 있는 종목과 함께 받아 요청이 늘지 않는다', () => {
  const a = play({ start: OPEN, plan: [{ view: 'stock', min: 5, sym: 'AAPL' }] }), b = play({ start: OPEN, plan: [{ view: 'stock', min: 5, sym: 'AAPL' }], hold: ['NVDA', 'TSLA'] });
  assert.ok(b - a <= 1, `${a} → ${b}`);
});
test('홈 5분은 1분마다 → 5번', () => { const n = play({ start: OPEN, plan: [{ view: 'home', min: 5 }], hold: ['AAPL', 'NVDA'] }); assert.ok(n >= 5 && n <= 6, String(n)); });
test('장이 닫혀 있으면 30분을 봐도 한 번만', () => {
  assert.equal(play({ start: SHUT, plan: [{ view: 'stock', min: 30, sym: 'AAPL' }], shut: { US: true, KR: true } }), 1);
  assert.equal(play({ start: SHUT, plan: [{ view: 'home', min: 30 }], hold: ['AAPL', '005930.KS'], shut: { US: true, KR: true } }), 1);
});
test('바쁨 단계에서는 어디서나 1분마다', () => { const n = play({ start: OPEN, plan: [{ view: 'stock', min: 5, sym: 'AAPL' }], load: 1 }); assert.ok(n <= 6, String(n)); });
test('막 끝난 장의 가격은 확정이 아니고, 10분 뒤 받은 가격은 확정, 다음 장이 열리면 다시 받는다', () => {
  const close = T('2026-12-28T06:30:00Z'); // 한국장 15:30
  assert.equal(settled('KR', { got: close + 1 * M }, close + 5 * M), false);
  assert.equal(settled('KR', { got: close + 11 * M }, close + 60 * M), true);
  assert.equal(settled('KR', { got: close + 11 * M }, close + 40 * 3600 * S), false); // 다음 거래일 장이 끝난 뒤에는 옛 가격
  assert.equal(gap({ mk: 'KR', q: { got: close + 11 * M, open: false }, open: true, gapMs: 10e3, now: close + 18 * 3600 * S }), 60e3);
});
test('못 받으면 점점 천천히, 없는 종목은 5분에 한 번', () => {
  const g = (fails) => gap({ mk: 'US', err: 'fail', open: true, gapMs: 10e3, fails, now: OPEN });
  assert.deepEqual([1, 2, 3, 9].map(g), [10e3, 20e3, 40e3, 120e3]);
  assert.equal(gap({ mk: 'US', q: { got: OPEN, open: true }, open: true, gapMs: 10e3, fails: 4, now: OPEN }), 80e3);
  assert.equal(gap({ mk: 'US', err: 'otc', open: true, gapMs: 10e3, now: OPEN }), 300e3);
});

// ---- 서버: 진짜 SQL을 메모리 저장소에서 돌린다(실제 저장소에는 쓰지 않는다)
function fakeD1() {
  const db = new DatabaseSync(':memory:'), log = { reads: 0, writes: 0, down: false };
  const one = (sql, args) => { if (log.down) throw new Error('D1_ERROR: exceeded'); if (/^SELECT/.test(sql)) log.reads++; else log.writes++; const used = [...new Set(sql.match(/\?\d/g) || [])].length; return db.prepare(sql).get(...args.slice(0, used)); };
  return { log, db, prepare: (sql) => ({ bind: (...a) => ({ first: async () => one(sql, a) ?? null }), run: async () => { db.exec(sql); } }) };
}
const now = T('2026-12-28T01:00:00Z'), later = (p) => p;
test('사용량 단계: 80%에서 천천히, 100%에서 쉼. 한국 오전 9시에 다시 찬다', () => {
  assert.deepEqual([0, DAILY * 0.8 - 1, DAILY * 0.8, DAILY - 1, DAILY].map(levelOf), [0, 0, 1, 1, 2]);
  assert.equal(new Date(nextReset(now)).toISOString(), '2026-12-29T00:00:00.000Z');
});
test('표가 없으면 스스로 만들고, 뽑힌 요청만 저장하며, 3만 번을 세면 오차가 작다', async () => {
  let x = 7; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
  const D = fakeD1(), b = budget(rnd);
  assert.equal(await b.level(D, now, later), 0);
  for (let i = 0; i < 30000; i++) await b.count(D, now);
  const n = D.db.prepare('SELECT n FROM game_use').get().n;
  assert.ok(Math.abs(n / 30000 - 1) < 0.08, String(n)); assert.ok(D.log.writes < 30000 / SAMPLE * 1.1, String(D.log.writes));
});
test('다 쓰면 쉬고, 단계 확인은 1분에 한 번만, 다음 날에는 다시 연다', async () => {
  const D = fakeD1(); D.db.exec(`CREATE TABLE game_use (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0); INSERT INTO game_use VALUES ('2026-12-28', ${DAILY - 10})`);
  const b = budget(() => 0);
  assert.equal(await b.level(D, now, later), 1);
  for (let i = 0; i < 500; i++) await b.level(D, now + i, later);
  assert.equal(D.log.reads, 1);
  await b.count(D, now + 600); assert.equal(await b.level(D, now + 700, later), 2);
  assert.equal(await b.level(D, nextReset(now) + 5, later), 0);
});
test('저장소가 답하지 않으면 멈추지 않고 천천히, 저장소가 없으면(테스트 사이트) 세지 않는다', async () => {
  const D = fakeD1(); D.log.down = true;
  assert.equal(await budget(() => 0).level(D, now, later), 1);
  await budget(() => 0).count(D, now);
  assert.equal(await budget().level(null, now, later), 0);
});
