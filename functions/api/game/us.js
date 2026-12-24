// Cloudflare Pages: /api/game/us — 미국 종목 목록(하루 한 번 새로 받음)
import { gameUs } from '../../../worker/game-api.js';

export const onRequestGet = ({ waitUntil }) => gameUs(caches.default, { waitUntil });
