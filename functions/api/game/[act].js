// Cloudflare Pages: /api/game/me·rank·cal(GET) · join · login · logout · code · order · event · delete · report(POST) — 아이디, 서버 체결, 순위, 달력. 자세한 규칙은 worker/game-account.js
import { event, join, labState, login, logout, me, nickProblem, order, recode, remove, report, using } from '../../../worker/game-account.js';
import { calendar } from '../../../worker/game-life.js';
import { rank } from '../../../worker/game-rank.js';
import { bulkPrices, quotesFor } from '../../../worker/game-api.js';

const YEAR = 400 * 86400;
const json = (o, status = 200, cookies = []) => { const r = new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); for (const c of cookies) r.headers.append('set-cookie', c); return r; };
const cookie = (k, v, age) => `${k}=${v}; Path=/api/game; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`; // 화면 코드도 읽을 수 없고, 다른 사이트에서 온 요청에는 붙지 않는다
const readCookie = (req, k) => (req.headers.get('cookie') || '').split(/;\s*/).find((x) => x.startsWith(k + '='))?.slice(k.length + 1) || '';
const LAB = (env) => env.GAME_LAB === '1'; // 테스트 사이트에만 있는 설정(wrangler.toml [env.preview.vars])
const IN = 'fpg_in', HAD = 'fpg_had';

export async function onRequest({ request, env, params, waitUntil }) {
  const act = params.act, db = env.GAME, now = Date.now(), token = readCookie(request, IN);
  if (!db) return json({ ok: false, why: 'off' }, 503); // 게임 저장소가 연결되지 않은 곳
  try {
    if (act === 'me') { const r = await me(db, { token, now, bulk: bulkPrices }); return json(r, 200, !r.ok && token ? [cookie(IN, '', 0)] : []); }
    if (act === 'rank') { // 순위는 모두에게 보이는 것이라 로그인하지 않아도 된다. ?n=아이디 → 그 사람 앞뒤
      const n = (new URL(request.url).searchParams.get('n') || '').normalize('NFC').slice(0, 10);
      return json({ ok: true, ...(await using(db, () => rank(db, { nick: nickProblem(n) ? '' : n, now, bulk: bulkPrices, later: waitUntil }))) });
    }
    if (act === 'cal') { // 달력도 모두에게 같다. 테스트 사이트에서만 '다음 일정으로' 앞서 간 사람의 날짜에 맞춘다
      const st = LAB(env) && token ? await labState(db, token) : null;
      return json({ ok: true, ...(LAB(env) ? { lab: true } : {}), ...(await using(db, () => calendar(db, now, st))) });
    }
    let body = {};
    if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json({ ok: false, why: 'fail' }, 415);
    const raw = await request.text();
    if (raw.length > 1000) return json({ ok: false, why: 'fail' }, 413);
    try { body = JSON.parse(raw); } catch { return json({ ok: false, why: 'fail' }, 400); }
    if (!body || typeof body !== 'object') return json({ ok: false, why: 'fail' }, 400);
    if (act === 'join') {
      if (token && (await me(db, { token, now, bulk: bulkPrices })).ok) return json({ ok: false, why: 'already' });
      const had = Math.min(98, Math.max(0, parseInt(readCookie(request, HAD), 10) || 0, Number.isInteger(body.had) ? body.had : 0)); // 쿠키만 지운 경우: 화면 저장값에 남은 수도 본다
      const { token: t, ...r } = await join(db, { nick: body.nick, ip: request.headers.get('cf-connecting-ip') || 'unknown', ua: request.headers.get('user-agent') || '', had, now, bulk: bulkPrices });
      return json(r, 200, r.ok ? [cookie(IN, t, YEAR), cookie(HAD, String(r.had), YEAR)] : []);
    }
    if (act === 'login') { const { token: t, ...r } = await login(db, { code: body.code, now }); return json(r, 200, r.ok ? [cookie(IN, t, YEAR), ...(readCookie(request, HAD) ? [] : [cookie(HAD, '1', YEAR)])] : []); }
    if (act === 'logout') return json(await logout(db, { token }), 200, [cookie(IN, '', 0)]);
    if (act === 'code') return json(await recode(db, { token }));
    if (act === 'delete') { const r = await remove(db, { token, body }); return json(r, 200, r.ok ? [cookie(IN, '', 0)] : []); }
    if (act === 'report') return json(await report(db, { token, body, ip: request.headers.get('cf-connecting-ip') || 'unknown', now, lab: LAB(env) }));
    if (act === 'event') return json(await event(db, { token, body, now: Date.now, bulk: bulkPrices, lab: LAB(env), quotesFor: (s) => quotesFor(s, caches.default, { waitUntil }) }));
    if (act === 'order') return json(await order(db, { token, body, now: Date.now, bulk: bulkPrices, quotesFor: (s) => quotesFor(s, caches.default, { waitUntil }, s[0]) })); // 주문은 호가까지 보고 체결한다
  } catch (e) { console.error('game', act, String(e?.message || e).slice(0, 120)); return json({ ok: false, why: 'fail' }, 500); }
  return json({ ok: false, why: 'fail' }, 404);
}
