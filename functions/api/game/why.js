// Cloudflare Pages: /api/game/why — 검색에 안 나온 이유
import { gameWhy } from '../../../worker/game-api.js';

export const onRequestGet = ({ request, waitUntil }) => gameWhy(new URL(request.url), caches.default, { waitUntil });
