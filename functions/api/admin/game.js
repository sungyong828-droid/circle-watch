// Cloudflare Pages: /api/admin/game?find=…  ·  ?hide=아이디&on=1|0 — 게임 아이디 찾아보기, 순위표에서 가리기/다시 보이기 (관리자 전용)
// 아이디를 지우지는 않는다. 가리면 다른 사람에게는 이름 대신 '가려진 아이디'로 보인다(늦어도 1분 뒤).
import { denyUnlessAdmin, json } from '../../../worker/admin-auth.js';
import { using } from '../../../worker/game-account.js';
import { admin } from '../../../worker/game-rank.js';

const NAME = /^[가-힣a-zA-Z0-9]{0,10}$/;
export async function onRequestGet({ request, env }) {
  const deny = await denyUnlessAdmin(request, env);
  if (deny) return deny;
  if (!env.GAME) return json({ ok: false, off: true });
  const p = new URL(request.url).searchParams, find = (p.get('find') || '').normalize('NFC').trim(), hide = (p.get('hide') || '').normalize('NFC');
  if (!NAME.test(find) || !NAME.test(hide)) return json({ error: 'bad request' }, 400);
  return json({ ok: true, ...(await using(env.GAME, () => admin(env.GAME, { find, hide: hide || null, on: p.get('on') === '1' }))) });
}
