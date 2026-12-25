// Cloudflare Pages: /api/game/me(GET) · join · login · logout · code · order(POST) — 아이디와 서버 체결. 자세한 규칙은 worker/game-account.js
import { join, login, logout, me, order, recode } from '../../../worker/game-account.js';
import { quotesFor } from '../../../worker/game-api.js';

const YEAR = 400 * 86400;
const json = (o, status = 200, cookies = []) => { const r = new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); for (const c of cookies) r.headers.append('set-cookie', c); return r; };
const cookie = (k, v, age) => `${k}=${v}; Path=/api/game; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`; // 화면 코드도 읽을 수 없고, 다른 사이트에서 온 요청에는 붙지 않는다
const readCookie = (req, k) => (req.headers.get('cookie') || '').split(/;\s*/).find((x) => x.startsWith(k + '='))?.slice(k.length + 1) || '';
const IN = 'fpg_in', HAD = 'fpg_had';

export async function onRequest({ request, env, params, waitUntil }) {
  const act = params.act, db = env.GAME, now = Date.now(), token = readCookie(request, IN);
  if (!db) return json({ ok: false, why: 'off' }, 503); // 게임 저장소가 연결되지 않은 곳
  try {
    if (act === 'me') { const r = await me(db, { token, now }); return json(r, 200, !r.ok && token ? [cookie(IN, '', 0)] : []); }
    let body = {};
    if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json({ ok: false, why: 'fail' }, 415);
    const raw = await request.text();
    if (raw.length > 1000) return json({ ok: false, why: 'fail' }, 413);
    try { body = JSON.parse(raw); } catch { return json({ ok: false, why: 'fail' }, 400); }
    if (!body || typeof body !== 'object') return json({ ok: false, why: 'fail' }, 400);
    if (act === 'join') {
      if (token && (await me(db, { token, now })).ok) return json({ ok: false, why: 'already' });
      const { token: t, ...r } = await join(db, { nick: body.nick, ip: request.headers.get('cf-connecting-ip') || 'unknown', again: readCookie(request, HAD) === '1', now });
      return json(r, 200, r.ok ? [cookie(IN, t, YEAR), cookie(HAD, '1', YEAR)] : []);
    }
    if (act === 'login') { const { token: t, ...r } = await login(db, { code: body.code, now }); return json(r, 200, r.ok ? [cookie(IN, t, YEAR), cookie(HAD, '1', YEAR)] : []); }
    if (act === 'logout') return json(await logout(db, { token }), 200, [cookie(IN, '', 0)]);
    if (act === 'code') return json(await recode(db, { token }));
    if (act === 'order') return json(await order(db, { token, body, now: Date.now, quotesFor: (s) => quotesFor(s, caches.default, { waitUntil }) }));
  } catch (e) { console.error('game', act, String(e?.message || e).slice(0, 120)); return json({ ok: false, why: 'fail' }, 500); }
  return json({ ok: false, why: 'fail' }, 404);
}
