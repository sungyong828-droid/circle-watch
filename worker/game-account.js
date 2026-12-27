// 파이어 생존기 — 아이디·되찾기 코드·서버 체결
// - 휴대폰은 '무엇을 얼마나'만 보낸다. 가격·잔액·수수료는 모두 여기서 정한다(돈 계산은 화면과 같은 assets/game-core.js).
// - 이메일·비밀번호·원래 IP는 받지도 저장하지도 않는다. 되찾기 코드와 로그인 표는 되돌릴 수 없는 값(해시)으로만 저장한다.
// - 저장은 사람마다 한 줄. 주문 한 번에 한 줄만 고쳐 쓰므로 부하가 작다. 판 번호(ver)가 맞을 때만 고쳐 써서 동시에 눌러도 돈이 두 번 나가지 않는다.
import { deal, okLimit } from '../assets/game-book.js';
import * as C from '../assets/game-core.js';
import { COST, clockOf, due, fixed, kstDay, lifeOf, newLife, parse, pay, refuse, sellQty, settle, until } from '../assets/game-life.js';
import { marketOf, session } from '../assets/game-market.js';
import { countOne, nextAt, specials, tally } from './game-life.js';
import { roll, veil } from './game-rank.js';
import { netOf, rude, weekOf } from './game-guard.js';

export const MAX_POS = 30; // 한 사람이 가질 수 있는 종목 수(저장 크기와 가격 요청 수를 묶어 둔다)
export const JOIN_PER_IP = 20; // 같은 인터넷에서 하루에 새로 만들 수 있는 아이디 수(회사·통신사 공용 주소를 생각해 넉넉히)
export const JOIN_PER_DAY = 3000; // 사이트 전체에서 하루에 새로 만들 수 있는 아이디 수(저장소 무료 한도 보호)
export const JOIN_PER_MIN = 40; // 사이트 전체에서 1분에 새로 만들 수 있는 아이디 수(여러 곳에서 한꺼번에 몰려올 때)
export const FIRST_PER_WEEK = 3; // 같은 인터넷·같은 종류의 브라우저에서 한 주에 정식 랭킹으로 시작할 수 있는 아이디 수. 넘으면 재도전 리그에서 시작한다
export const REPORTS_TO_HIDE = 3, REPORTS_PER_DAY = 10; // 서로 다른 인터넷의 세 사람이 신고하면 이름을 가린다
export const ORDERS_PER_DAY = 300; // 한 사람이 하루에 체결할 수 있는 횟수(자동 프로그램이 저장소 쓰기 한도를 다 쓰지 못하게)
const DEVICES = 5, DONE = 12;
const NICK = /^[가-힣a-zA-Z0-9]{2,10}$/, OID = /^[a-z0-9]{16,40}$/, TOKEN = /^[A-Za-z0-9_-]{43}$/;
const STAFF = /^(admin|administrator|operator|official|fireportfolio|운영자|운영진|관리자|공식|파이어포트폴리오)\d*$/; // 운영자로 보이는 아이디
const PHONE = /\d{7}/; // 전화번호처럼 보이는 숫자

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, nick TEXT NOT NULL, nkey TEXT NOT NULL UNIQUE, code TEXT NOT NULL UNIQUE, league INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 1, base REAL NOT NULL DEFAULT 1000, state TEXT NOT NULL, done TEXT NOT NULL DEFAULT '[]', ver INTEGER NOT NULL DEFAULT 1, born INTEGER NOT NULL, seen TEXT NOT NULL)`,
  'CREATE TABLE IF NOT EXISTS sessions (tok TEXT PRIMARY KEY, pid TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_pid ON sessions (pid)',
  'CREATE TABLE IF NOT EXISTS joins (day TEXT NOT NULL, iph TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, iph))',
  'CREATE TABLE IF NOT EXISTS boards (k TEXT PRIMARY KEY, at INTEGER NOT NULL, data TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS evs (d TEXT NOT NULL, k TEXT NOT NULL, o INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (d, k, o))',
  'CREATE TABLE IF NOT EXISTS reports (pid TEXT NOT NULL, nick TEXT NOT NULL, iph TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (pid, nick))',
  'CREATE INDEX IF NOT EXISTS reports_nick ON reports (nick)',
  'CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL)',
];
const noTable = (e) => /no such table/i.test(String(e?.message || e));
/** 표가 없으면 만들고 한 번 더 */
export async function using(db, work) {
  try { return await work(); } catch (e) { if (!noTable(e)) throw e; await db.batch(SCHEMA.map((s) => db.prepare(s))); return work(); }
}

// ---------------------------------------------------------------- 무작위 값과 해시
const b64 = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const enc = (s) => new TextEncoder().encode(s);
const sha = async (s) => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc(s))));
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // 헷갈리는 0·O·1·I·L은 뺀다(31글자 × 12자리 ≈ 59비트)
export function newCode() {
  let s = '';
  while (s.length < 12) for (const x of rand(24)) if (x < 248 && s.length < 12) s += ABC[x % 31];
  return `FIRE-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}
/** 적어 둔 코드를 띄어쓰기·소문자로 넣어도 알아본다. 모양이 틀리면 null */
export function readCode(raw) {
  const s = String(raw || '').slice(0, 60).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const c = s.length === 16 && s.startsWith('FIRE') ? s.slice(4) : s;
  return c.length === 12 && [...c].every((x) => ABC.includes(x)) ? c : null;
}
async function codeHash(c) {
  const k = await crypto.subtle.importKey('raw', enc(c), 'PBKDF2', false, ['deriveBits']);
  return b64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc('fire-game-code-v1'), iterations: 2000 }, k, 256)));
}

// ---------------------------------------------------------------- 아이디
/** 문제가 있으면 이유(short·chars·staff), 없으면 null */
export function nickProblem(v) {
  if (typeof v !== 'string' || !/^[가-힣a-zA-Z0-9]*$/.test(v)) return 'chars';
  if (!NICK.test(v)) return 'short';
  if (rude(v)) return 'rude';
  if (PHONE.test(v)) return 'phone';
  return STAFF.test(v.toLowerCase()) ? 'staff' : null;
}
const dayOf = kstDay;
/** base = 이번 시즌이 시작할 때(또는 참가할 때)의 기준가. 시즌 수익률 = 지금 기준가 ÷ base − 1 */
const view = (r, state) => ({ nick: r.nick, league: r.league, tries: r.tries || 1, base: r.base ?? C.CONFIG.nav0, state });

/** 하루짜리(day) 또는 한 주짜리('w'+월요일) 비밀값과 섞은 IP. 비밀값은 기간이 지나면 지워져서 저장된 값으로 IP를 거꾸로 알아낼 수 없다 */
async function ipKey(db, ip, day) {
  let r = await db.prepare('SELECT salt FROM salts WHERE day = ?1').bind(day).first();
  if (!r) {
    await db.batch([...['salts', 'joins'].map((t) => db.prepare(`DELETE FROM ${t} WHERE day < ?1 AND (day >= 'w') = (?1 >= 'w')`).bind(day)), db.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?1, ?2)').bind(day, b64(rand(24)))]);
    r = await db.prepare('SELECT salt FROM salts WHERE day = ?1').bind(day).first();
  }
  return (await sha(`${r.salt}|${ip}`)).slice(0, 16);
}
const newToken = async () => { const token = b64(rand(32)); return { token, tok: await sha(token) }; };

/** 새 아이디. had = 이 브라우저에서 예전에 만든 횟수(1 이상이면 재도전 리그) */
export async function join(db, { nick, ip, ua = '', had = 0, now, bulk }) {
  const n = typeof nick === 'string' ? nick.normalize('NFC').trim() : '', bad = nickProblem(n);
  if (bad) return { ok: false, why: bad };
  return using(db, async () => {
    if (!(await roll(db, now, bulk))) return { ok: false, why: 'busy' };
    const day = dayOf(now), week = 'w' + weekOf(day), net = netOf(ip), iph = await ipKey(db, net, day), min = '*' + (Math.floor(now / 6e4) % 1440); // '*' = 오늘 모두, '*분' = 이번 1분
    const used = Object.fromEntries((await db.prepare("SELECT iph, n FROM joins WHERE day = ?1 AND iph IN (?2, '*', ?3)").bind(day, iph, min).all()).results.map((x) => [x.iph, x.n]));
    if ((used[iph] || 0) >= JOIN_PER_IP) return { ok: false, why: 'joins' };
    if ((used['*'] || 0) >= JOIN_PER_DAY) return { ok: false, why: 'full' };
    if ((used[min] || 0) >= JOIN_PER_MIN) return { ok: false, why: 'busy' };
    // 저장값을 지워 가며 정식 랭킹에 새로 오르는 것을 줄인다. 브라우저 표시를 지워도 같은 인터넷·브라우저 종류면 한 주에 세 번까지만
    const sig = had > 0 ? '' : await ipKey(db, `${net}|${String(ua).slice(0, 300)}`, week), many = !!sig && ((await db.prepare('SELECT n FROM joins WHERE day = ?1 AND iph = ?2').bind(week, sig).first())?.n || 0) >= FIRST_PER_WEEK;
    if (many) had = 1;
    const tick = (d, k) => db.prepare('INSERT INTO joins (day, iph, n) VALUES (?1, ?2, 1) ON CONFLICT(day, iph) DO UPDATE SET n = n + 1').bind(d, k);
    const id = b64(rand(12)), code = newCode(), { token, tok } = await newToken(), state = { ...C.newGame(C.CONFIG, now), life: newLife(day) }, league = had > 0 ? 1 : 0;
    try {
      await db.batch([ // 하나라도 안 되면 모두 취소된다
        db.prepare('INSERT INTO players (id, nick, nkey, code, league, tries, state, born, seen) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)').bind(id, n, n.toLowerCase(), await codeHash(readCode(code)), league, had + 1, JSON.stringify(state), now, day),
        db.prepare('INSERT INTO sessions (tok, pid, at) VALUES (?1, ?2, ?3)').bind(tok, id, now),
        tick(day, iph), tick(day, '*'), tick(day, min), ...(league ? [] : [tick(week, sig)]),
      ]);
    } catch (e) { if (/UNIQUE/i.test(String(e?.message || e))) return { ok: false, why: 'taken' }; throw e; }
    return { ok: true, token, code, ...(many ? { many } : {}), had: had + 1, me: view({ nick: n, league, tries: had + 1 }, state) };
  });
}

/** 되찾기 코드로 다른 기기에서 이어 하기. 가장 최근 기기 5대까지만 남긴다 */
export async function login(db, { code, now }) {
  const c = readCode(code);
  if (!c) return { ok: false, why: 'code' };
  return using(db, async () => {
    const r = await db.prepare('SELECT id, nick, league, tries, base, state FROM players WHERE code = ?1').bind(await codeHash(c)).first();
    if (!r) return { ok: false, why: 'nocode' };
    const { token, tok } = await newToken();
    await db.batch([
      db.prepare('INSERT INTO sessions (tok, pid, at) VALUES (?1, ?2, ?3)').bind(tok, r.id, now),
      db.prepare('DELETE FROM sessions WHERE pid = ?1 AND tok NOT IN (SELECT tok FROM sessions WHERE pid = ?1 ORDER BY at DESC LIMIT ?2)').bind(r.id, DEVICES),
    ]);
    return { ok: true, token, me: view(r, C.restore(r.state)) };
  });
}

/** 로그인 표로 사람 찾기 */
async function who(db, token) {
  if (!TOKEN.test(token || '')) return null;
  const tok = await sha(token);
  const r = await using(db, () => db.prepare('SELECT p.id, p.nick, p.league, p.tries, p.base, p.state, p.done, p.ver, p.seen FROM sessions s JOIN players p ON p.id = s.pid WHERE s.tok = ?1').bind(tok).first());
  return r && { ...r, tok };
}
const OUT = { ok: false, why: 'auth' };
/** 접속하지 않은 동안 밀린 월급·월세·경조사를 정산한다. 할 일이 없으면 저장도 가격 요청도 하지 않는다 */
async function fresh(db, token, r, now, bulk) {
  for (let i = 0; r && i < 4; i++) {
    const state = C.restore(r.state);
    if (!state || lifeOf(state).bust) return { r, news: [] };
    const sp = await using(db, () => specials(db, lifeOf(state).upto, kstDay(clockOf(state, now))));
    if (!due(state, now, sp)) return { r, news: [] };
    const V = await prices(state, bulk), x = settle(state, now, sp, V), s = JSON.stringify(x.state);
    if ((await db.prepare('UPDATE players SET state = ?1, ver = ver + 1 WHERE id = ?2 AND ver = ?3').bind(s, r.id, r.ver).run()).meta.changes === 1) {
      const T = x.news.filter((v) => ['auto', 'tag', 'rep'].includes(v.k)).map((v) => [v.id, v.k === 'auto' ? 0 : 2]);
      if (T.length) await using(db, () => tally(db, T)).catch(() => {});
      return { r: { ...r, state: s, ver: r.ver + 1 }, news: x.news };
    }
    r = await who(db, token);
  }
  return { r, news: [] };
}
/** 가진 종목의 지금 가격(낸 돈만큼 좌수를 정확히 줄이려고). 못 받으면 마지막으로 알던 가격으로 */
async function prices(state, bulk) {
  const S = Object.keys(state.pos), B = S.length && bulk ? await bulk(S).catch(() => null) : null;
  return { q: Object.fromEntries(Object.entries(B?.q || {}).map(([s, p]) => [s, { p, cur: C.isKr(s) ? 'KRW' : 'USD' }])), fx: B?.fx || null };
}
export async function me(db, { token, now, bulk }) {
  if (TOKEN.test(token || '')) await using(db, () => roll(db, now, bulk));
  const { r, news } = await fresh(db, token, await who(db, token), now, bulk);
  if (!r) return OUT;
  const day = dayOf(now);
  if (r.seen !== day) await db.prepare('UPDATE players SET seen = ?1 WHERE id = ?2').bind(day, r.id).run(); // 하루 한 번만 적는다
  return { ok: true, me: view(r, C.restore(r.state)), news };
}
export async function logout(db, { token }) {
  if (TOKEN.test(token || '')) { const tok = await sha(token); await using(db, () => db.prepare('DELETE FROM sessions WHERE tok = ?1').bind(tok).run()); }
  return { ok: true };
}
/** 새 되찾기 코드. 옛 코드는 바로 못 쓰게 되고 다른 기기는 모두 나간다 */
export async function recode(db, { token }) {
  const r = await who(db, token);
  if (!r) return OUT;
  const code = newCode();
  await db.batch([
    db.prepare('UPDATE players SET code = ?1 WHERE id = ?2').bind(await codeHash(readCode(code)), r.id),
    db.prepare('DELETE FROM sessions WHERE pid = ?1 AND tok <> ?2').bind(r.id, r.tok),
  ]);
  return { ok: true, code };
}

/** 아이디와 기록을 모두 지운다. 실수로 누르지 않게 아이디를 직접 적어야 한다. 순위표와 지난 시즌 기록에서도 이름을 뺀다 */
export async function remove(db, { token, body }) {
  const r = await who(db, token);
  if (!r) return OUT;
  if (typeof body?.nick !== 'string' || body.nick.normalize('NFC').trim() !== r.nick) return { ok: false, why: 'mismatch' };
  await using(db, () => db.batch([
    db.prepare('DELETE FROM reports WHERE pid = ?1 OR nick = ?2').bind(r.id, r.nick),
    db.prepare('DELETE FROM sessions WHERE pid = ?1').bind(r.id),
    db.prepare('DELETE FROM players WHERE id = ?1').bind(r.id),
    db.prepare("UPDATE boards SET at = CASE WHEN k = 'now' THEN at + 1 ELSE at END, data = replace(data, ?1, '[\"\",') WHERE k = 'now' OR k GLOB 's[0-9]*'").bind(`["${r.nick}",`), // 아이디는 한글·영문·숫자뿐이라 그대로 찾아도 된다. at을 바꿔서 순위표를 기억해 둔 곳들도 1분 안에 새로 읽게 한다
  ]));
  return { ok: true };
}

/** 불편한 아이디 신고. 만든 지 하루가 지난 아이디만, 한 사람이 같은 아이디를 한 번만. 서로 다른 인터넷의 세 사람이 신고하면 이름을 가린다(관리자가 괜찮다고 한 아이디는 빼고) */
export async function report(db, { token, body, ip, now, lab = false }) {
  const r = await who(db, token), n = typeof body?.nick === 'string' ? body.nick.normalize('NFC') : '';
  if (!r) return OUT;
  if (!NICK.test(n) || n === r.nick) return { ok: false, why: 'gone' };
  return using(db, async () => {
    const x = await db.prepare('SELECT (SELECT born FROM players WHERE id = ?1) AS born, (SELECT nick FROM players WHERE nkey = ?2) AS nick, (SELECT COUNT(*) FROM reports WHERE pid = ?1 AND at > ?3) AS n').bind(r.id, n.toLowerCase(), now - 864e5).first();
    if (x.nick !== n) return { ok: false, why: 'gone' };
    if (!lab && now - x.born < 864e5) return { ok: false, why: 'early' };
    if (x.n >= REPORTS_PER_DAY) return { ok: false, why: 'many' };
    const y = await db.prepare('INSERT OR IGNORE INTO reports (pid, nick, iph, at) VALUES (?1, ?2, ?3, ?4)').bind(r.id, n, await ipKey(db, netOf(ip), dayOf(now)), now).run();
    if (!y.meta.changes) return { ok: false, why: 'dup' };
    if (((await db.prepare('SELECT COUNT(DISTINCT iph) AS n FROM reports WHERE nick = ?1').bind(n).first())?.n || 0) >= REPORTS_TO_HIDE) await veil(db, n);
    return { ok: true };
  });
}

// ---------------------------------------------------------------- 체결
/** body = { oid, side: 'buy'|'sell', sym, amount(살 때 원) | ratio(팔 때 0~1), limit(고른 호가, 없으면 지금 가격) }. quotesFor(syms) → { q, fx }
 *  살 때는 가장 싼 '팔겠다는 가격', 팔 때는 가장 비싼 '사겠다는 가격'으로 체결한다. 고른 가격보다 불리하면 체결하지 않는다. 가격은 늘 서버가 받은 것만 쓴다 */
export async function order(db, { token, body, now, quotesFor, bulk }) {
  const { oid, side, sym, amount, ratio, limit = null } = body || {};
  if (typeof oid !== 'string' || !OID.test(oid) || (side !== 'buy' && side !== 'sell') || !okLimit(limit)) return { ok: false, why: 'amount' };
  if (!C.symOk(sym)) return { ok: false, why: 'symbol' };
  if (TOKEN.test(token || '') && !(await using(db, () => roll(db, now(), bulk)))) return { ok: false, why: 'busy' }; // 시즌이 막 바뀌었으면 기준가부터 맞춘다
  let r = (await fresh(db, token, await who(db, token), now(), bulk)).r;
  if (!r) return OUT;
  let quote = null, fx = null;
  for (let i = 0; i < 4; i++) {
    const state = C.restore(r.state), done = JSON.parse(r.done), before = done.find((d) => d.o === oid);
    if (!state) return { ok: false, why: 'fail' };
    if (before) return { ok: true, again: true, r: before.r, me: view(r, state) }; // 같은 주문이 두 번 오면 처음 결과만 돌려준다
    if (lifeOf(state).bust) return { ok: false, why: 'bust', me: view(r, state) };
    const mk = marketOf(sym), day = dayOf(now()), od = state.od?.d === day ? state.od.n : 0;
    if (od >= ORDERS_PER_DAY) return { ok: false, why: 'daily', me: view(r, state) };
    if (!session(mk, now()).open) return { ok: false, why: 'closed', me: view(r, state) };
    if (side === 'buy' && !state.pos[sym] && Object.keys(state.pos).length >= MAX_POS) return { ok: false, why: 'many', me: view(r, state) };
    if (!quote) {
      const Q = await quotesFor([sym]).catch(() => null);
      quote = Q?.q?.[sym]; fx = Q?.fx || null;
      if (!quote || quote.err) return { ok: false, why: quote?.err || 'fail', me: view(r, state) };
    }
    const t = now(), clock = { now: t, open: session(mk, t).open }, bad = C.canTrade(quote, fx, clock), D = deal(side, quote, limit);
    if (bad || D.why) return { ok: false, why: bad || (D.why === 'far' ? 'moved' : side === 'buy' ? 'noask' : 'nobid'), q: quote, fx, me: view(r, state) };
    const a = { sym, quote: { ...quote, p: D.p }, fx, clock };
    const x = side === 'buy' ? C.buy(state, { ...a, name: quote.name || sym, amount }) : C.sell(state, { ...a, ratio });
    if (!x.ok) return { ok: false, why: x.why, q: quote, fx, me: view(r, state) };
    x.state.od = { d: day, n: od + 1 };
    const out = side === 'buy' ? { side, amount, qty: x.qty, fee: x.fee, price: x.price } : { side, gross: x.gross, qty: x.qty, fee: x.fee, gain: x.gain, price: x.price };
    const w = await db.prepare('UPDATE players SET state = ?1, done = ?2, ver = ver + 1 WHERE id = ?3 AND ver = ?4')
      .bind(JSON.stringify(x.state), JSON.stringify([{ o: oid, r: out }, ...done].slice(0, DONE)), r.id, r.ver).run();
    if (w.meta.changes === 1) return { ok: true, r: out, q: quote, fx, me: view(r, x.state) };
    r = await who(db, token); // 다른 기기가 먼저 주문했다 → 새 기록으로 다시 계산
    if (!r) return OUT;
  }
  return { ok: false, why: 'busy' };
}

// ---------------------------------------------------------------- 달력의 할 일
/** body = { how: 'pay'|'sell'|'no'|'again'|'next', id, sym(sell), oid(sell) }. lab: 테스트 사이트에서만 '다음 일정으로' */
export async function event(db, { token, body, now, quotesFor, bulk, lab = false }) {
  const { how, id, sym, oid } = body || {}, x = parse(typeof id === 'string' ? id : '');
  if (!['pay', 'sell', 'no', 'again', 'next'].includes(how) || (['pay', 'sell', 'no'].includes(how) && !x) || (how === 'next' && !lab)) return { ok: false, why: 'fail' };
  if (how === 'sell' && (!C.symOk(sym) || typeof oid !== 'string' || !OID.test(oid))) return { ok: false, why: 'symbol' };
  if (TOKEN.test(token || '') && !(await using(db, () => roll(db, now(), bulk)))) return { ok: false, why: 'busy' };
  let r = await who(db, token);
  for (let i = 0; i < 4; i++) {
    const f = await fresh(db, token, r, now(), bulk); r = f.r;
    if (!r) return OUT;
    const state = C.restore(r.state), done = JSON.parse(r.done);
    if (!state) return { ok: false, why: 'fail' };
    const L = lifeOf(state), save = async (s, d = done) => (await db.prepare('UPDATE players SET state = ?1, done = ?2, ver = ver + 1 WHERE id = ?3 AND ver = ?4').bind(JSON.stringify(s), JSON.stringify(d.slice(0, DONE)), r.id, r.ver).run()).meta.changes === 1;
    const no = (why, more = {}) => ({ ok: false, why, ...more, me: view(r, state), news: f.news });
    if (how === 'again') { // 파산한 사람만: 같은 아이디로 재도전 리그에서 1억원부터
      if (!L.bust) return no('gone');
      const t = now(), s = { ...C.newGame(C.CONFIG, t), ...(state.od ? { od: state.od } : {}), life: { ...newLife(kstDay(clockOf(state, t))), ...(L.ahead ? { ahead: L.ahead } : {}) } }, base = C.CONFIG.nav0;
      if ((await db.prepare("UPDATE players SET state = ?1, done = '[]', league = 1, tries = tries + 1, base = ?2, ver = ver + 1 WHERE id = ?3 AND ver = ?4").bind(JSON.stringify(s), base, r.id, r.ver).run()).meta.changes === 1) return { ok: true, me: view({ ...r, league: 1, tries: (r.tries || 1) + 1, base }, s) };
    } else if (how === 'next') {
      if (L.bust) return no('bust');
      const t = now(), go = await using(db, () => nextAt(db, state, t, { untils: L.todo.map((v) => until(parse(v).d)), fixed })), s = { ...state, life: { ...L, ahead: Math.round((L.ahead || 0) + go - clockOf(state, t) + 60e3) } };
      if (await save(s)) return me(db, { token, now: t, bulk });
    } else {
      const before = how === 'sell' && done.find((d) => d.o === oid);
      if (before) return { ok: true, again: true, ...before.r, me: view(r, state) };
      if (L.bust) return no('bust');
      if (!L.todo.includes(id)) return no('gone');
      let y, out = {}, V = null, q = null, fx = null;
      if (how === 'no') y = refuse(state, id);
      else if (how === 'pay') { if (state.cash < COST[x.kind]) return no('short'); V = await prices(state, bulk); y = pay(state, id, V, now()); } else {
        if (state.cash >= x.a) return no('enough');
        if (!state.pos[sym]) return no('none');
        const mk = marketOf(sym);
        if (!session(mk, now()).open) return no('closed');
        const Q = await quotesFor([sym]).catch(() => null); q = Q?.q?.[sym]; fx = Q?.fx || null;
        if (!q || q.err) return no(q?.err || 'fail');
        const t = now(), px = C.krwPrice(q, fx?.r), n = sellQty(state, sym, x.a - state.cash, px), z = C.sell(state, { sym, ratio: Math.min(1, n / state.pos[sym].q), quote: q, fx, clock: { now: t, open: session(mk, t).open } });
        if (!z.ok) return no(z.why, { q, fx });
        out = { sold: { sym, qty: z.qty, price: z.price, gross: z.gross, gain: z.gain } };
        if (z.state.cash >= x.a) { V = await prices(z.state, bulk); V.q[sym] = q; if (q.cur !== 'KRW') V.fx = fx.r; y = pay(z.state, id, V, t, { o: 1 }); } else y = { ok: true, state: z.state, more: true }; // 이 종목을 다 팔아도 모자라면 남은 것을 또 고르게 한다
      }
      if (!y.ok) return no(y.why, { q, fx });
      out = { ...out, paid: how !== 'no' && !y.more, more: !!y.more, tag: !!y.tag, bust: !!y.bust };
      if (await save(y.state, how === 'sell' ? [{ o: oid, r: out }, ...done] : done)) {
        if (!y.more) await using(db, () => tally(db, [[id, how === 'no' ? 2 : how === 'sell' ? 1 : 0]])).catch(() => {});
        return { ok: true, ...out, n: y.more ? null : await countOne(db, id).catch(() => null), me: view(r, y.state), news: f.news, ...(q ? { q, fx } : {}) };
      }
    }
    r = await who(db, token); // 다른 기기가 먼저 바꿨다 → 새 기록으로 다시
  }
  return { ok: false, why: 'busy' };
}
/** 테스트 사이트에서 앞서 간 사람의 기록(달력 날짜를 맞추려고) */
export const labState = async (db, token) => { const r = await who(db, token); return r && C.restore(r.state); };
