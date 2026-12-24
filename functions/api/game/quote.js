// Cloudflare Pages: /api/game/quote — 게임용 시세(8초보다 묵은 값은 주지 않음)
import { gameQuote } from '../../../worker/game-api.js';

export const onRequestGet = ({ request, waitUntil }) => gameQuote(new URL(request.url), caches.default, { waitUntil });
