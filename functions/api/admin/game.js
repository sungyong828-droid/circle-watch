// Cloudflare Pages: /api/admin/game?find=…  ·  ?hide=아이디&on=1|0 — 게임 아이디 찾아보기, 순위표에서 가리기/다시 보이기 (관리자 전용)
// 아이디를 지우지는 않는다. 가리면 다른 사람에게는 이름 대신 '가려진 아이디'로 보인다(늦어도 1분 뒤).
import { denyUnlessAdmin, json } from '../../../worker/admin-auth.js';
import { using } from '../../../worker/game-account.js';
import { DAILY } from '../../../worker/game-budget.js';
import { admin } from '../../../worker/game-rank.js';

const NAME = /^[가-힣a-zA-Z0-9]{0,10}$/;
export async function onRequestGet({ request, env }) {
  const deny = await denyUnlessAdmin(request, env);
  if (deny) return deny;
  if (!env.GAME) return json({ ok: false, off: true });
  const p = new URL(request.url).searchParams, find = (p.get('find') || '').normalize('NFC').trim(), hide = (p.get('hide') || '').normalize('NFC');
  if (!NAME.test(find) || !NAME.test(hide)) return json({ error: 'bad request' }, 400);
  const day = (ms) => new Date(Date.now() + ms).toISOString().slice(0, 10); // 게임 요청 수는 한국 오전 9시(UTC 0시), 새 아이디는 한국 0시에 새로 센다
  const [use, joins] = await Promise.all([env.STATS?.prepare('SELECT n FROM game_use WHERE day = ?1').bind(day(0)).first().catch(() => null), env.GAME.prepare("SELECT n FROM joins WHERE day = ?1 AND iph = '*'").bind(day(9 * 36e5)).first().catch(() => null)]);
  return json({ ok: true, use: use?.n || 0, max: DAILY, joins: joins?.n || 0, ...(await using(env.GAME, () => admin(env.GAME, { find, hide: hide || null, on: p.get('on') === '1' }))) });
}
