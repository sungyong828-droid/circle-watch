// 파이어 생존기 — 순위. 사람마다 계산하지 않고, 누군가 볼 때 오래됐으면 한 번 계산해 한 덩어리로 저장하고 모두가 함께 본다.
// - 계산은 저장소(D1) 안에서 SQL 한 문장으로 끝낸다. 서버로 옮겨 오지 않아서 사람이 많아도 서버 계산 시간이 늘지 않는다.
// - 아무도 안 보면 계산하지 않는다(예약 작업 없음). 순위를 보는 것은 저장된 덩어리를 읽을 뿐이라 로그인 확인도 하지 않는다.
import { marketOf, session } from '../assets/game-market.js';
import { settled } from '../assets/game-pace.js';
import { seasonOf } from '../assets/game-season.js';

const MIN = 60e3, LOCK_MS = 60e3, PRICE_MS = 5 * MIN;
export const MAX_SYMS = 500; // 한 번에 새로 받는 종목 수(많이 가진 순서). 나머지는 마지막으로 알던 가격
/** 다시 계산하는 간격: 장이 열렸으면 10분, 닫혔으면 30분. 사람이 많아지면 저절로 늘려 저장소 읽기를 묶어 둔다 */
export const everyMs = (n, open) => Math.max((open ? 10 : 30) * MIN, n * 300);
/** 방금 참가해 아직 순위에 없는 사람이 볼 때는 일찍. 누가 없는 아이디로 계속 불러도 하루에 읽는 줄 수는 약 170만(무료 한도 500만)을 넘지 않는다 */
export const soonMs = (n) => Math.max(15e3, n * 100);

export const BOARD_MAX = 10000; // 리그마다 순위표에 올리는 사람 수. 4만 명을 한 덩어리로 저장하면 저장 크기(2MB)와 서버 계산 시간(10ms) 한도에 걸린다
export const KEEP_DAYS = 365; // 이만큼 접속하지 않은 아이디는 시즌이 바뀔 때 지운다(개인정보 처리방침에 적은 기간)
// 총자산 = 현금 + 수량 × 원화 가격, 화면(C.total)처럼 원 단위로 반올림(?1 = { 종목: 원화 가격 }, 없으면 마지막으로 알던 가격)
const TOTAL = `ROUND(json_extract(p.state,'$.cash') + COALESCE((SELECT SUM(json_extract(j.value,'$.q') * COALESCE(json_extract(?1,'$."'||j.key||'"'), json_extract(j.value,'$.last'))) FROM json_each(p.state,'$.pos') j), 0))`;
const side = (l) => `json(COALESCE((SELECT json_group_array(json_array(nick, r, t, tries)) FROM (SELECT * FROM v WHERE league = ${l} ORDER BY r DESC, born LIMIT ${BOARD_MAX})), '[]'))`;
// 파산한 사람은 빼고, 가진 것을 모두 내서 좌수가 0인 사람은 기억해 둔 기준가로 센다
const BOARD = `WITH a AS MATERIALIZED (SELECT p.nick, p.league, p.tries, p.born, p.base, json_extract(p.state,'$.units') AS u, COALESCE(json_extract(p.state,'$.nv'), 0) AS nv, ${TOTAL} AS t0 FROM players p WHERE COALESCE(json_extract(p.state,'$.life.bust'), 0) = 0),
  v AS MATERIALIZED (SELECT nick, league, tries, born, CAST(t0 AS INTEGER) AS t, ROUND((CASE WHEN u > 0 THEN t0 / u ELSE nv END) / base - 1, 4) AS r FROM a)
  INSERT INTO boards (k, at, data) SELECT ?4, ?2, json_object('at', ?2, 'season', ?3, 'l', json_array(${side(0)}, ${side(1)})) WHERE true
  ON CONFLICT(k) DO UPDATE SET at = excluded.at, data = excluded.data`;
const REBASE = `UPDATE players AS p SET base = CASE WHEN json_extract(p.state,'$.units') > 0 AND ${TOTAL} > 0 THEN ${TOTAL} / json_extract(p.state,'$.units') ELSE COALESCE(json_extract(p.state,'$.nv'), base) END`;

const row = async (db, k) => db.prepare('SELECT at, data FROM boards WHERE k = ?1').bind(k).first();
const put = (db, k, at, data) => db.prepare('INSERT INTO boards (k, at, data) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET at = excluded.at, data = excluded.data').bind(k, at, data);
/** 한 번에 한 곳만 계산하게 잠근다. 잠근 곳이 멈춰도 1분 뒤에는 풀린다 */
async function lock(db, now) {
  await db.prepare("INSERT OR IGNORE INTO boards (k, at, data) VALUES ('lock', 0, '')").run();
  return (await db.prepare("UPDATE boards SET at = ?1 WHERE k = 'lock' AND at < ?2").bind(now, now - LOCK_MS).run()).meta.changes === 1;
}
const unlock = (db) => db.prepare("UPDATE boards SET at = 0 WHERE k = 'lock'").run();

/** 누군가 가진 종목들의 원화 가격. 이미 받아 둔 확정 종가는 다시 받지 않는다. bulk(syms) → { q: { 종목: 가격 }, fx } */
async function prices(db, now, bulk) {
  const held = (await db.prepare(`SELECT j.key AS s, COUNT(*) AS c FROM players p, json_each(p.state,'$.pos') j GROUP BY j.key ORDER BY c DESC LIMIT ${MAX_SYMS}`).all()).results.map((x) => x.s);
  let old = {}; try { old = JSON.parse((await row(db, 'px'))?.data || '{}'); } catch {}
  const P = old.p || {}, need = held.filter((s) => { const x = P[s]; return !x || (session(marketOf(s), now).open ? now - x[1] > PRICE_MS : !settled(marketOf(s), { got: x[1] }, now)); });
  const got = need.length ? await bulk(need).catch(() => ({ q: {} })) : { q: {} };
  const keep = {}; for (const s of held) { const n = got.q[s]; if (n > 0) keep[s] = [n, now]; else if (P[s]) keep[s] = P[s]; }
  const fx = got.fx > 500 && got.fx < 5000 ? got.fx : old.fx || null;
  if (need.length) await put(db, 'px', now, JSON.stringify({ fx, p: keep })).run();
  const won = {}; for (const [s, [p]] of Object.entries(keep)) { if (marketOf(s) === 'KR') won[s] = p; else if (fx) won[s] = p * fx; }
  return JSON.stringify(won);
}

const dayAgo = (now, n) => new Date(now + 9 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
const doneSeason = new WeakMap(); // 저장소마다: 이 실행 공간이 확인을 끝낸 시즌
/** 시즌이 바뀌었으면: 지난 시즌 순위를 확정해 남기고, 모두의 기준가를 지금으로 맞춘다. 주문·가입 전에도 부른다. 다른 곳이 처리 중이면 false */
export async function roll(db, now, bulk) {
  const S = seasonOf(now);
  if (doneSeason.get(db) === S) return true;
  const cur = await row(db, 'season');
  if (cur && cur.at >= S) { doneSeason.set(db, S); return true; }
  if (!(await lock(db, now))) return false;
  try {
    const again = await row(db, 'season'); // 잠그는 사이에 다른 곳이 끝냈을 수 있다
    if (!again) await put(db, 'season', S, '').run();
    else if (again.at < S) {
      const won = await prices(db, now, bulk);
      await db.batch([db.prepare(BOARD).bind(won, now, again.at, 's' + again.at), db.prepare(REBASE).bind(won), put(db, 'season', S, ''),
        db.prepare('DELETE FROM sessions WHERE pid IN (SELECT id FROM players WHERE seen < ?1)').bind(dayAgo(now, KEEP_DAYS)), db.prepare('DELETE FROM players WHERE seen < ?1').bind(dayAgo(now, KEEP_DAYS)), db.prepare('DELETE FROM boards WHERE k = ?1').bind('s' + (S - 5)), db.prepare('DELETE FROM reports WHERE at < ?1').bind(now - 90 * 864e5),
        db.prepare(BOARD).bind(won, now, S, 'now')]); // 모두 되거나 모두 안 되거나
    }
    doneSeason.set(db, S);
  } finally { await unlock(db); }
  return true;
}
async function compute(db, now, bulk) {
  if (!(await roll(db, now, bulk)) || !(await lock(db, now))) return false;
  try { await db.prepare(BOARD).bind(await prices(db, now, bulk), now, seasonOf(now), 'now').run(); return true; } finally { await unlock(db); }
}

const memo = new WeakMap(); // 저장소마다: 풀어 둔 순위표(실행 공간의 메모리)
/** 저장된 순위표. 1분에 한 번만 저장소를 확인한다 */
async function board(db, now, fresh) {
  const m = memo.get(db);
  if (m && !fresh && now - m.seen < MIN) return m.b;
  const r = await db.prepare("SELECT at, CASE WHEN at = ?1 THEN NULL ELSE data END AS data FROM boards WHERE k = 'now'").bind(m?.b?.at || 0).first();
  const b = !r ? null : r.data == null ? m.b : JSON.parse(r.data);
  const hid = new Set(JSON.parse((await row(db, 'hid'))?.data || '[]')); // 관리자가 가린 아이디
  if (b) b.hid = hid;
  memo.set(db, { seen: now, b });
  return b;
}
/** 같은 수익률이면 같은 순위 */
const placed = (L) => { let n = 0; return L.map((x, i) => { if (!i || x[1] !== L[i - 1][1]) n = i + 1; return [n, ...x]; }); };
const find = (b, nick) => { for (const l of [0, 1]) { const i = b.l[l].findIndex((x) => x[0] === nick); if (i >= 0) return { l, i }; } return null; };

/** 순위 화면에 줄 것: 리그마다 위에서 10명, 내 앞뒤 2명씩. later(p): 답을 준 뒤 이어서 할 일 */
export async function rank(db, { nick, now, bulk, later }) {
  const open = session('KR', now).open || session('US', now).open;
  let b = await board(db, now);
  if (nick && b && !find(b, nick) && now - b.at > soonMs(b.l[0].length + b.l[1].length)) b = await board(db, now, true); // 다른 곳에서 이미 새로 계산했는지 먼저 본다
  const n = b ? b.l[0].length + b.l[1].length : 0, age = b ? now - b.at : Infinity, stale = !b || b.season !== seasonOf(now);
  const missing = nick && b && !find(b, nick);
  const every = everyMs(n, open);
  if (stale || age > every * 3 || (missing && age > soonMs(n))) { if (await compute(db, now, bulk).catch(() => false)) b = await board(db, now, true); } // 많이 오래됐으면 새로 계산한 뒤 보여 준다
  else if (age > every) later(compute(db, now, bulk).catch(() => {})); // 지금 것을 먼저 보여 주고 뒤에서 새로 계산한다
  if (!b) return { at: now, season: seasonOf(now), n: [0, 0], top: [[], []], me: null };
  const f = nick ? find(b, nick) : null, out = { at: b.at, season: b.season, n: b.l.map((L) => L.length), top: b.l.map((L) => placed(L.slice(0, 10))), me: null };
  if (f) { const L = b.l[f.l], from = Math.max(0, f.i - 2), first = L.findIndex((x) => x[1] === L[f.i][1]); const base = placed(L.slice(0, f.i + 3)); out.me = { league: f.l, n: first + 1, i: f.i, near: base.slice(from), from }; }
  const veil = (x) => (b.hid?.has(x[1]) && x[1] !== nick ? [x[0], '', ...x.slice(2)] : x); // 가린 아이디는 이름 없이 순위만 보낸다(본인에게는 그대로)
  out.top = out.top.map((L) => L.map(veil)); if (out.me) out.me.near = out.me.near.map(veil);
  return out;
}

const names = async (db, k) => JSON.parse((await row(db, k))?.data || '[]'), keep = (db, k, L) => put(db, k, 0, JSON.stringify([...new Set(L)].slice(-2000)));
/** 신고가 모인 아이디의 이름을 가린다. 관리자가 괜찮다고 한 아이디('fine')는 그대로 둔다 */
export async function veil(db, nick) {
  if ((await names(db, 'fine')).includes(nick)) return;
  await keep(db, 'hid', [...(await names(db, 'hid')), nick]).run(); memo.delete(db);
}

/** 관리자 화면: 신고가 많은 순서, 그다음 새로 만든 순서대로(또는 찾은) 아이디와 가렸는지 */
export async function admin(db, { find: q = '', hide = null, on = false }) {
  if (hide) { // 가리기 / 다시 보이기(= 괜찮은 아이디로 확인: 그동안의 신고를 지우고, 다시 신고가 모여도 저절로 가려지지 않는다)
    const [h, f] = [await names(db, 'hid'), await names(db, 'fine')], less = (L) => L.filter((x) => x !== hide);
    await db.batch([keep(db, 'hid', on ? [...h, hide] : less(h)), keep(db, 'fine', on ? less(f) : [...f, hide]), ...(on ? [] : [db.prepare('DELETE FROM reports WHERE nick = ?1').bind(hide)])]); memo.delete(db);
  }
  const hid = await names(db, 'hid');
  const H = new Set(hid), key = q.toLowerCase(), L = (await db.prepare('SELECT nick, league, tries, born, seen, (SELECT COUNT(*) FROM reports r WHERE r.nick = p.nick) AS reports FROM players p WHERE ?1 = \'\' OR instr(nkey, ?1) > 0 ORDER BY reports DESC, born DESC LIMIT 50').bind(key).all()).results;
  const n = await db.prepare('SELECT COUNT(*) AS n FROM players').first();
  return { n: n?.n || 0, hidden: hid, list: L.map((x) => ({ ...x, hidden: H.has(x.nick) })) };
}
