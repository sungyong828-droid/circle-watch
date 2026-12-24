// 게임 주소(/api/game/*) 전용 요청 제한 — 위쪽 functions/api/_middleware.js 의 공통 보호(같은 사이트만·분당 300회)에 더해 더 좁게 막는다.
// 화면을 열어 두면 10초에 한 번이라 한 사람은 분당 20회 안쪽이다. 같은 인터넷(회사·카페)을 여럿이 써도 되게 여유를 둔다.
const PER_MIN = { quote: 90, us: 10, why: 20 };

export async function onRequest({ request, next, waitUntil }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
  const name = new URL(request.url).pathname.split('/')[3] || '', max = PER_MIN[name];
  if (!max) return new Response('not found', { status: 404 });
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  try {
    const key = new Request(`https://ratelimit.internal/game/${name}/${encodeURIComponent(ip)}/${Math.floor(Date.now() / 60000)}`);
    const hit = await caches.default.match(key), n = (hit ? Number(await hit.text()) || 0 : 0) + 1;
    if (n > max) return new Response(JSON.stringify({ error: 'slow down' }), { status: 429, headers: { 'content-type': 'application/json; charset=utf-8', 'retry-after': '30' } });
    waitUntil(caches.default.put(key, new Response(String(n), { headers: { 'cache-control': 'public, max-age=120' } })));
  } catch {}
  return next();
}
