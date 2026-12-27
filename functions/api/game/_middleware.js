// 게임 주소(/api/game/*) 전용 요청 제한 — 위쪽 functions/api/_middleware.js 의 공통 보호(같은 사이트만·분당 300회)에 더해 더 좁게 막는다.
// 화면을 열어 두면 10초에 한 번이라 한 사람은 분당 20회 안쪽이다. 같은 인터넷(회사·카페)을 여럿이 써도 되게 여유를 둔다.
import { budget, nextReset } from '../../../worker/game-budget.js';
import { isOpen } from '../../../worker/game-open.js';
import { netOf } from '../../../worker/game-guard.js';
import { PROD_HOST } from '../../../worker/site-headers.js';

const PER_MIN = { quote: 90, us: 10, why: 40, me: 30, rank: 30, cal: 30, order: 40, event: 40, join: 8, login: 8, logout: 10, code: 3, delete: 5, report: 10 };
const PER_DAY = 8000; // 한 인터넷(IP)이 하루에 쓸 수 있는 게임 요청. 한 사람은 하루 종일 켜 둬도 약 2천 번이고, 한 곳이 게임 몫(하루 5만)을 혼자 다 쓰지 못하게 한다
const WRITES = new Set(['order', 'event', 'join', 'login', 'logout', 'code', 'delete', 'report']); // POST로만 받는 것

// 세는 법: 숫자 하나를 여럿이 읽고 고쳐 쓰면 한꺼번에 몰릴 때 서로 덮어써서 덜 세게 된다(실제로 1분에 130번이 다 통과했다).
// 그래서 실행 공간마다 자기 칸(4칸 중 하나)에 메모리로 정확히 세어 적고, 다른 칸의 수를 더한다. 같은 데이터센터 안에서만 합쳐지는 간이 제한이다.
const SLOTS = 4, mine = new Map();
let slot = -1;
const keyOf = (name, ip, min, i) => new Request(`https://ratelimit.internal/game2/${name}/${encodeURIComponent(ip)}/${min}/${i}`);
async function count(name, ip, waitUntil, span = 60000) {
  if (slot < 0) slot = Math.floor(Math.random() * SLOTS);
  const min = Math.floor(Date.now() / span), k = `${name}|${ip}|${min}`;
  if (mine.size > 4000) mine.clear(); // 메모리 보호
  const nth = (mine.get(k) || 0) + 1; mine.set(k, nth); // 몇 번째 요청인지는 여기서 정한다(한꺼번에 몰려도 앞의 것은 통과하게)
  const seen = await Promise.all(Array.from({ length: SLOTS }, async (_, i) => { const r = await caches.default.match(keyOf(name, ip, min, i)).catch(() => null); return r ? Number(await r.text()) || 0 : 0; }));
  const own = Math.max(nth, seen[slot]);
  mine.set(k, Math.max(mine.get(k) || 1, own));
  waitUntil(caches.default.put(keyOf(name, ip, min, slot), new Response(String(mine.get(k)), { headers: { 'cache-control': `public, max-age=${(span / 1000) * 2}` } })).catch(() => {}));
  return own + seen.reduce((a, n, i) => (i === slot ? a : a + n), 0);
}

const use = budget();
// 하루 사용량은 실제 사이트에서만 센다(테스트 사이트는 실제 저장소에 쓰지 않는다). localhost는 내 컴퓨터의 임시 저장소다
const COUNTED = new Set([PROD_HOST, 'localhost']);

export async function onRequest({ request, env, next, waitUntil }) {
  if (!isOpen(env)) return new Response(JSON.stringify({ ok: false, why: 'off', error: 'closed' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); // 게임을 내려 둔 동안: 저장소를 읽지도 쓰지도 않는다
  const url = new URL(request.url), name = url.pathname.split('/')[3] || '', max = Object.hasOwn(PER_MIN, name) ? PER_MIN[name] : 0;
  if (!max || url.pathname.split('/').length > 4) return new Response('not found', { status: 404 });
  const allow = WRITES.has(name) ? ['POST'] : ['GET', 'HEAD'];
  if (!allow.includes(request.method)) return new Response('Method Not Allowed', { status: 405, headers: { allow: allow.join(', ') } });
  const ip = netOf(request.headers.get('cf-connecting-ip')), [n, d] = await Promise.all([count(name, ip, waitUntil).catch(() => 0), count('day', ip, waitUntil, 864e5).catch(() => 0)]);
  const db = COUNTED.has(url.hostname) ? env.STATS : null, now = Date.now();
  waitUntil(use.count(db, now).catch(() => {})); // 돌려보내는 요청도 무료 한도를 쓰므로 함께 센다
  if (n > max || d > PER_DAY) return new Response(JSON.stringify({ error: 'slow down' }), { status: 429, headers: { 'content-type': 'application/json; charset=utf-8', 'retry-after': '30' } });
  // 게임 몫의 80%를 쓰면 화면이 천천히 받게 알리고, 다 쓰면 게임만 쉰다(대시보드는 그대로)
  const lv = await use.level(db, now, waitUntil).catch(() => 0);
  if (lv >= 2) return new Response(JSON.stringify({ error: 'rest', until: nextReset(now) }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'retry-after': String(Math.ceil((nextReset(now) - now) / 1000)) } });
  if (lv && name === 'join') return new Response(JSON.stringify({ ok: false, why: 'full' }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); // 많이 몰린 날은 새 참가를 먼저 멈춰서 이미 하던 사람을 지킨다
  const res = await next();
  if (!lv) return res;
  const out = new Response(res.body, res);
  out.headers.set('x-game-load', String(lv));
  return out;
}
