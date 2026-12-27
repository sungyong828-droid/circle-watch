// 게임 공개 스위치 자동 테스트:  node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequest } from '../functions/api/game/_middleware.js';
import { GAME_OPEN, isOpen } from '../worker/game-open.js';

test('테스트 사이트는 항상 열려 있고, 실제 사이트는 스위치를 따른다', () => { assert.equal(isOpen({ GAME_LAB: '1' }), true); assert.equal(isOpen({}), GAME_OPEN); assert.equal(isOpen(undefined), GAME_OPEN); });
test('닫혀 있으면 게임 서버는 저장소를 건드리지 않고 돌려보낸다', { skip: GAME_OPEN }, async () => {
  const env = new Proxy({}, { get: (_, k) => { if (k === 'GAME' || k === 'STATS') throw new Error('저장소를 읽음'); } });
  for (const [name, method] of [['join', 'POST'], ['order', 'POST'], ['quote', 'GET'], ['rank', 'GET']]) {
    const r = await onRequest({ request: new Request('https://my-fire-portfolio.pages.dev/api/game/' + name, { method }), env, next: () => { throw new Error('안으로 들어감'); }, waitUntil() {} });
    assert.equal(r.status, 503); assert.equal((await r.json()).why, 'off');
  }
});
