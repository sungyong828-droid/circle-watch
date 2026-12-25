// 파이어 생존기 — 하루 사용량 세기와 안전장치
// Cloudflare 무료 요청은 하루 10만 번이고 Fire Portfolio 전체(첫 화면 포함)가 함께 쓴다. 게임이 다 써 버려 대시보드가 멈추지 않게 게임 몫을 정해 둔다.
// 80%를 쓰면 1(모두 1분 간격으로), 다 쓰면 2(게임만 쉼). 한도는 UTC 0시(한국 오전 9시)에 다시 찬다.
export const DAILY = 50_000, SLOW_AT = 0.8;
export const SAMPLE = 20; // 20번에 한 번만 뽑아 20을 더한다 — 저장 횟수를 1/20로 줄이고도 하루 수만 번에서는 오차가 2~3% 안쪽이다
const FRESH_MS = 60_000; // 단계를 다시 확인하는 간격
export const dayOf = (now) => new Date(now).toISOString().slice(0, 10);
export const nextReset = (now) => (Math.floor(now / 864e5) + 1) * 864e5;
export const levelOf = (n) => (n >= DAILY ? 2 : n >= DAILY * SLOW_AT ? 1 : 0);

const noTable = (e) => /no such table: (main\.)?game_use/i.test(String(e?.message || e));
const make = (db) => db.prepare('CREATE TABLE IF NOT EXISTS game_use (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)').run(); // stats/migrate-7.sql 과 같다

/** 실행 공간마다 하나씩 만들어 쓴다. rnd 는 시험에서 바꿔 끼운다 */
export function budget(rnd = Math.random) {
  let known = null, asking = null; // { day, at, lv }
  const keep = (day, now, lv) => { if (!known || known.day !== day || lv >= known.lv) known = { day, at: now, lv }; else known.at = now; }; // 하루 안에서는 단계가 내려가지 않는다
  async function ask(db, now) {
    const day = dayOf(now);
    try {
      const r = await db.prepare('SELECT n FROM game_use WHERE day = ?1').bind(day).first();
      keep(day, now, levelOf(Number(r?.n) || 0));
    } catch (e) {
      // 표가 아직 없으면 쓴 적이 없는 것. 저장소가 답하지 않으면(그쪽 한도를 다 썼을 때 등) 안전하게 천천히
      keep(day, now, noTable(e) ? 0 : 1);
    }
  }
  return {
    /** 지금 단계 0·1·2. 알고 있는 값이 1분 안쪽이면 그대로, 지났으면 그 값을 먼저 쓰고 뒤에서 다시 확인한다 */
    async level(db, now, later) {
      if (!db) return 0;
      const mine = known && known.day === dayOf(now) ? known : null;
      if (mine && now - mine.at < FRESH_MS) return mine.lv;
      asking ||= ask(db, now).finally(() => { asking = null; });
      if (mine) { later(asking); return mine.lv; }
      await asking;
      return known?.day === dayOf(now) ? known.lv : 0;
    },
    /** 요청 한 번을 센다(뽑혔을 때만 저장) */
    async count(db, now) {
      if (!db || rnd() * SAMPLE >= 1) return;
      const day = dayOf(now);
      const add = () => db.prepare('INSERT INTO game_use (day, n) VALUES (?1, ?2) ON CONFLICT(day) DO UPDATE SET n = n + ?2 RETURNING n').bind(day, SAMPLE).first();
      let r;
      try { r = await add(); } catch (e) { if (!noTable(e)) return; await make(db); r = await add(); }
      if (r) keep(day, now, levelOf(Number(r.n) || 0));
    },
  };
}
