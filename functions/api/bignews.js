// Cloudflare Pages: /api/bignews?s= — 마지막 실적 발표 뒤 나온 큰 공시(인수·합병, 상장폐지, 큰 계약 등)만 골라 한두 문장으로 · 한국 종목은 실적 발표일 목록(earn)도
import { handleBigNews } from '../../worker/news-proxy.js';

export const onRequestGet = ({ request, waitUntil, env }) =>
  handleBigNews(new URL(request.url), caches.default, {}, { waitUntil }, env);
