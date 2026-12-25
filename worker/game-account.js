// 파이어 생존기 — 아이디·되찾기 코드·서버 체결
// - 휴대폰은 '무엇을 얼마나'만 보낸다. 가격·잔액·수수료는 모두 여기서 정한다(돈 계산은 화면과 같은 assets/game-core.js).
// - 이메일·비밀번호·원래 IP는 받지도 저장하지도 않는다. 되찾기 코드와 로그인 표는 되돌릴 수 없는 값(해시)으로만 저장한다.
// - 저장은 사람마다 한 줄. 주문 한 번에 한 줄만 고쳐 쓰므로 부하가 작다. 판 번호(ver)가 맞을 때만 고쳐 써서 동시에 눌러도 돈이 두 번 나가지 않는다.
import * as C from '../assets/game-core.js';
import { marketOf, session } from '../assets/game-market.js';
import { roll } from './game-rank.js';

export const MAX_POS = 30; // 한 사람이 가질 수 있는 종목 수(저장 크기와 가격 요청 수를 묶어 둔다)
export const JOIN_PER_IP = 20; // 같은 인터넷에서 하루에 새로 만들 수 있는 아이디 수(회사·통신사 공용 주소를 생각해 넉넉히)
const DEVICES = 5, DONE = 12;
const NICK = /^[가-힣a-zA-Z0-9]{2,10}$/, OID = /^[a-z0-9]{16,40}$/, TOKEN = /^[A-Za-z0-9_-]{43}$/;
const STAFF = /^(admin|administrator|operator|official|fireportfolio|운영자|운영진|관리자|공식|파이어포트폴리오)\d*$/; // 운영자로 보이는 아이디

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, nick TEXT NOT NULL, nkey TEXT NOT NULL UNIQUE, code TEXT NOT NULL UNIQUE, league INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 1, base REAL NOT NULL DEFAULT 1000, state TEXT NOT NULL, done TEXT NOT NULL DEFAULT '[]', ver INTEGER NOT NULL DEFAULT 1, born INTEGER NOT NULL, seen TEXT NOT NULL)`,
  'CREATE TABLE IF NOT EXISTS sessions (tok TEXT PRIMARY KEY, pid TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_pid ON sessions (pid)',
  'CREATE TABLE IF NOT EXISTS joins (day TEXT NOT NULL, iph TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, iph))',
  'CREATE TABLE IF NOT EXISTS boards (k TEXT PRIMARY KEY, at INTEGER NOT NULL, data TEXT NOT NULL)',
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
  return STAFF.test(v.toLowerCase()) ? 'staff' : null;
}
const dayOf = (now) => new Date(now + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
/** base = 이번 시즌이 시작할 때(또는 참가할 때)의 기준가. 시즌 수익률 = 지금 기준가 ÷ base − 1 */
const view = (r, state) => ({ nick: r.nick, league: r.league, base: r.base ?? C.CONFIG.nav0, state });

/** 하루짜리 비밀값과 섞은 IP. 비밀값은 다음 날 지워져서 저장된 값으로 IP를 거꾸로 알아낼 수 없다 */
async function ipKey(db, ip, day) {
  let r = await db.prepare('SELECT salt FROM salts WHERE day = ?1').bind(day).first();
  if (!r) {
    await db.batch([db.prepare('DELETE FROM salts WHERE day < ?1').bind(day), db.prepare('DELETE FROM joins WHERE day < ?1').bind(day), db.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?1, ?2)').bind(day, b64(rand(24)))]);
    r = await db.prepare('SELECT salt FROM salts WHERE day = ?1').bind(day).first();
  }
  return (await sha(`${r.salt}|${ip}`)).slice(0, 16);
}
const newToken = async () => { const token = b64(rand(32)); return { token, tok: await sha(token) }; };

/** 새 아이디. had = 이 브라우저에서 예전에 만든 횟수(1 이상이면 재도전 리그) */
export async function join(db, { nick, ip, had = 0, now, bulk }) {
  const n = typeof nick === 'string' ? nick.normalize('NFC').trim() : '', bad = nickProblem(n);
  if (bad) return { ok: false, why: bad };
  return using(db, async () => {
    if (!(await roll(db, now, bulk))) return { ok: false, why: 'busy' };
    const day = dayOf(now), iph = await ipKey(db, ip, day);
    const used = await db.prepare('SELECT n FROM joins WHERE day = ?1 AND iph = ?2').bind(day, iph).first();
    if ((used?.n || 0) >= JOIN_PER_IP) return { ok: false, why: 'joins' };
    const id = b64(rand(12)), code = newCode(), { token, tok } = await newToken(), state = C.newGame(C.CONFIG, now), league = had > 0 ? 1 : 0;
    try {
      await db.batch([ // 하나라도 안 되면 모두 취소된다
        db.prepare('INSERT INTO players (id, nick, nkey, code, league, tries, state, born, seen) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)').bind(id, n, n.toLowerCase(), await codeHash(readCode(code)), league, had + 1, JSON.stringify(state), now, day),
        db.prepare('INSERT INTO sessions (tok, pid, at) VALUES (?1, ?2, ?3)').bind(tok, id, now),
        db.prepare('INSERT INTO joins (day, iph, n) VALUES (?1, ?2, 1) ON CONFLICT(day, iph) DO UPDATE SET n = n + 1').bind(day, iph),
      ]);
    } catch (e) { if (/UNIQUE/i.test(String(e?.message || e))) return { ok: false, why: 'taken' }; throw e; }
    return { ok: true, token, code, me: view({ nick: n, league }, state) };
  });
}

/** 되찾기 코드로 다른 기기에서 이어 하기. 가장 최근 기기 5대까지만 남긴다 */
export async function login(db, { code, now }) {
  const c = readCode(code);
  if (!c) return { ok: false, why: 'code' };
  return using(db, async () => {
    const r = await db.prepare('SELECT id, nick, league, base, state FROM players WHERE code = ?1').bind(await codeHash(c)).first();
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
  const r = await using(db, () => db.prepare('SELECT p.id, p.nick, p.league, p.base, p.state, p.done, p.ver, p.seen FROM sessions s JOIN players p ON p.id = s.pid WHERE s.tok = ?1').bind(tok).first());
  return r && { ...r, tok };
}
const OUT = { ok: false, why: 'auth' };
export async function me(db, { token, now, bulk }) {
  if (TOKEN.test(token || '')) await using(db, () => roll(db, now, bulk));
  const r = await who(db, token);
  if (!r) return OUT;
  const day = dayOf(now);
  if (r.seen !== day) await db.prepare('UPDATE players SET seen = ?1 WHERE id = ?2').bind(day, r.id).run(); // 하루 한 번만 적는다
  return { ok: true, me: view(r, C.restore(r.state)) };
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

// ---------------------------------------------------------------- 체결
/** body = { oid, side: 'buy'|'sell', sym, amount(살 때 원) | ratio(팔 때 0~1) }. quotesFor(syms) → { q, fx } */
export async function order(db, { token, body, now, quotesFor, bulk }) {
  const { oid, side, sym, amount, ratio } = body || {};
  if (typeof oid !== 'string' || !OID.test(oid) || (side !== 'buy' && side !== 'sell')) return { ok: false, why: 'amount' };
  if (!C.symOk(sym)) return { ok: false, why: 'symbol' };
  if (TOKEN.test(token || '') && !(await using(db, () => roll(db, now(), bulk)))) return { ok: false, why: 'busy' }; // 시즌이 막 바뀌었으면 기준가부터 맞춘다
  let r = await who(db, token);
  if (!r) return OUT;
  let quote = null, fx = null;
  for (let i = 0; i < 4; i++) {
    const state = C.restore(r.state), done = JSON.parse(r.done), before = done.find((d) => d.o === oid);
    if (!state) return { ok: false, why: 'fail' };
    if (before) return { ok: true, again: true, r: before.r, me: view(r, state) }; // 같은 주문이 두 번 오면 처음 결과만 돌려준다
    const mk = marketOf(sym);
    if (!session(mk, now()).open) return { ok: false, why: 'closed', me: view(r, state) };
    if (side === 'buy' && !state.pos[sym] && Object.keys(state.pos).length >= MAX_POS) return { ok: false, why: 'many', me: view(r, state) };
    if (!quote) {
      const Q = await quotesFor([sym]).catch(() => null);
      quote = Q?.q?.[sym]; fx = Q?.fx || null;
      if (!quote || quote.err) return { ok: false, why: quote?.err || 'fail', me: view(r, state) };
    }
    const t = now(), a = { sym, quote, fx, clock: { now: t, open: session(mk, t).open } };
    const x = side === 'buy' ? C.buy(state, { ...a, name: quote.name || sym, amount }) : C.sell(state, { ...a, ratio });
    if (!x.ok) return { ok: false, why: x.why, q: quote, fx, me: view(r, state) };
    const out = side === 'buy' ? { side, amount, qty: x.qty, fee: x.fee, price: x.price } : { side, gross: x.gross, qty: x.qty, fee: x.fee, gain: x.gain, price: x.price };
    const w = await db.prepare('UPDATE players SET state = ?1, done = ?2, ver = ver + 1 WHERE id = ?3 AND ver = ?4')
      .bind(JSON.stringify(x.state), JSON.stringify([{ o: oid, r: out }, ...done].slice(0, DONE)), r.id, r.ver).run();
    if (w.meta.changes === 1) return { ok: true, r: out, q: quote, fx, me: view(r, x.state) };
    r = await who(db, token); // 다른 기기가 먼저 주문했다 → 새 기록으로 다시 계산
    if (!r) return OUT;
  }
  return { ok: false, why: 'busy' };
}
