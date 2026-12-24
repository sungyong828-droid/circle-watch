// Cloudflare Pages: /api/admin/insight — 방문 기록에서 '의미'를 뽑은 분석 (관리자 전용)
// 새로 모으는 것은 없다. visits(하루 × 기기)에 이미 있는 값으로 다시 오는 비율·남는 유입 경로·방문자 구성을 계산한다.
// 오늘은 하루가 안 끝나 모든 비교에서 빼고 '어제까지'로 자른다. 제외 목록(excluded)의 기기는 뺀다.
import { denyUnlessAdmin, json, kstDay } from '../../../worker/admin-auth.js';
import { USE_BITS } from '../../../worker/use-bits.js';

const DAY = 86400000;
const addDay = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const maskOf = (...k) => k.reduce((a, x) => a | (1 << USE_BITS.indexOf(x)), 0);
const SETUP = maskOf('fireSet', 'divSet', 'watch'); // 내 종목을 넣음(퇴사 계산 · 배당 · 관심 종목)
const LOOK = maskOf('crcl', 'earn', 'usdc', 'arc', 'news', 'fire', 'div', 'sprice', 'searn', 'snews', 'bonus', 'divsim', 'ocr', 'hold'); // 홈 말고 다른 화면·기능을 씀
const DEMO = maskOf('demo');
export const COHORT_WEEKS = 8;

// 날짜 구간: Y = 어제 · 이번 주(A) = 어제까지 7일 · 그 전 7일(B) · 그 전전 7일(C)
// 새 방문자 분석은 '처음 온 뒤 7일이 다 지난' 기기만: M = 최근 28일치 · P = 그 앞 28일치
export function ranges(today) {
  const Y = addDay(today, -1);
  return { Y, A: addDay(Y, -6), B: addDay(Y, -13), C: addDay(Y, -20), M1: addDay(Y, -7), M0: addDay(Y, -34), P1: addDay(Y, -35), P0: addDay(Y, -62), F0: addDay(Y, -27), W0: addDay(Y, -(COHORT_WEEKS * 7 - 1)) };
}

const EX = 'vid NOT IN (SELECT vid FROM excluded)';
const FIRST = `f AS (SELECT vid, MIN(day) AS d0 FROM visits WHERE ${EX} GROUP BY vid)`;
// n = 구간 안에 처음 온 기기와 첫날 기록 · w = 그 뒤 7일 동안 한 일
const NEWB = `WITH ${FIRST},
  n AS (SELECT f.vid, f.d0, v.ref, v.used, v.device, v.lang FROM f JOIN visits v ON v.vid = f.vid AND v.day = f.d0 WHERE f.d0 BETWEEN ?1 AND ?2),
  w AS (SELECT n.vid, MAX(x.day > n.d0) AS ret, MAX((x.used & ${SETUP}) != 0) AS setup, MAX((x.used & ${LOOK}) != 0) AS look, MAX(x.used != 0) AS app
        FROM n JOIN visits x ON x.vid = n.vid AND x.day BETWEEN n.d0 AND date(n.d0, '+7 day') GROUP BY n.vid)`;
const SUMS = 'COUNT(*) AS n, SUM(w.app) AS app, SUM(w.look) AS look, SUM(w.setup) AS setup, SUM(w.ret) AS ret';

export function queries(today) {
  const R = ranges(today);
  return {
    week: [`WITH ${FIRST}, s AS (SELECT v.vid, f.d0, MAX(v.day >= ?1) AS a, MAX(v.day >= ?2 AND v.day < ?1) AS b, MAX(v.day < ?2) AS c
              FROM visits v JOIN f ON f.vid = v.vid WHERE v.day BETWEEN ?3 AND ?4 GROUP BY v.vid)
            SELECT SUM(a) AS n, SUM(a AND d0 >= ?1) AS new, SUM(a AND b) AS stay, SUM(a AND NOT b AND d0 < ?1) AS back, SUM(b AND NOT a) AS gone,
              SUM(b) AS pn, SUM(b AND d0 >= ?2) AS pnew, SUM(b AND c) AS pstay, SUM(b AND NOT c AND d0 < ?2) AS pback, SUM(c AND NOT b) AS pgone FROM s`, R.A, R.B, R.C, R.Y],
    now: [`${NEWB} SELECT ${SUMS} FROM n JOIN w ON w.vid = n.vid`, R.M0, R.M1],
    prev: [`${NEWB} SELECT ${SUMS} FROM n JOIN w ON w.vid = n.vid`, R.P0, R.P1],
    refs: [`${NEWB} SELECT COALESCE(n.ref, '직접 방문') AS ref, ${SUMS} FROM n JOIN w ON w.vid = n.vid GROUP BY 1 ORDER BY n DESC LIMIT 300`, R.M0, R.M1],
    used: [`${NEWB} SELECT n.used AS used, COUNT(*) AS n, SUM(w.ret) AS ret FROM n JOIN w ON w.vid = n.vid WHERE n.used > 0 GROUP BY 1`, R.M0, R.M1],
    kinds: [`${NEWB} SELECT 'd:' || COALESCE(n.device, '?') AS k, ${SUMS} FROM n JOIN w ON w.vid = n.vid GROUP BY 1
             UNION ALL SELECT 'l:' || COALESCE(n.lang, '?') AS k, ${SUMS} FROM n JOIN w ON w.vid = n.vid GROUP BY 1`, R.M0, R.M1],
    // 처음 온 주(wk: 0 = 가장 최근 7일) × 몇 주 뒤(k: 0 = 온 날, 1 = 1~7일 뒤 …)
    cohort: [`WITH ${FIRST} SELECT CAST((julianday(?2) - julianday(f.d0)) / 7 AS INTEGER) AS wk, CAST((julianday(v.day) - julianday(f.d0) + 6) / 7 AS INTEGER) AS k, COUNT(DISTINCT v.vid) AS n
              FROM f JOIN visits v ON v.vid = f.vid WHERE f.d0 BETWEEN ?1 AND ?2 AND v.day <= ?2 GROUP BY 1, 2`, R.W0, R.Y],
    freq: [`SELECT CASE WHEN d >= 10 THEN 3 WHEN d >= 4 THEN 2 WHEN d >= 2 THEN 1 ELSE 0 END AS b, COUNT(*) AS n, SUM(d) AS days
            FROM (SELECT vid, COUNT(*) AS d FROM visits WHERE day BETWEEN ?1 AND ?2 AND ${EX} GROUP BY vid) GROUP BY 1`, R.F0, R.Y],
    // 처음 온 날 소개 페이지를 본 기기 중 그날 대시보드도 연 기기(어느 쪽을 먼저 열었는지는 기록에 없음)
    landing: [`WITH ${FIRST} SELECT p.page, COUNT(*) AS n, SUM(v.used != 0) AS app FROM pageviews p JOIN f ON f.vid = p.vid AND f.d0 = p.day
               JOIN visits v ON v.vid = p.vid AND v.day = p.day WHERE p.day BETWEEN ?1 AND ?2 GROUP BY 1`, R.F0, R.Y],
    // since = 기록 시작일 · demoSince = '예시 보기'를 따로 세기 시작한 날(그 전에는 예시만 본 기기도 '종목 넣음'에 섞여 있음)
    meta: [`SELECT MIN(day) AS since, MIN(CASE WHEN (used & ${DEMO}) != 0 THEN day END) AS demoSince FROM visits`],
  };
}

// 화면·기능마다: 처음 온 날 쓴 기기(n·ret)와 안 쓴 기기(on·oret)의 다시 온 비율 비교
export function featureRows(rows) {
  const N = rows.reduce((a, r) => a + r.n, 0), T = rows.reduce((a, r) => a + r.ret, 0);
  return USE_BITS.map((k, i) => {
    const h = rows.filter((r) => (r.used >> i) & 1), n = h.reduce((a, r) => a + r.n, 0), ret = h.reduce((a, r) => a + r.ret, 0);
    return { k, n, ret, on: N - n, oret: T - ret };
  }).filter((x) => x.n);
}

export async function onRequestGet({ request, env }) {
  const deny = await denyUnlessAdmin(request, env);
  if (deny) return deny;
  const today = kstDay(), Q = queries(today), keys = Object.keys(Q), out = {};
  const run = ([sql, ...a]) => env.STATS.prepare(sql).bind(...a);
  // 하나가 실패해도 나머지는 보여 준다: 묶음(batch)은 하나만 틀려도 전부 실패하므로, 실패하면 하나씩 다시 묻는다.
  // landing은 pageviews 표(stats/migrate-6.sql)가 있어야 해서 늘 따로 묻는다(표가 없으면 null → 화면에서 '–')
  const core = keys.filter((k) => k !== 'landing'), failed = {};
  const one = async (k) => { try { out[k] = (await run(Q[k]).all()).results || []; } catch (e) { out[k] = null; failed[k] = String(e?.message || e).slice(0, 160); } };
  const landing = one('landing');
  try {
    const res = await env.STATS.batch(core.map((k) => run(Q[k])));
    core.forEach((k, i) => { out[k] = res[i].results || []; });
  } catch { await Promise.all(core.map(one)); }
  await landing;
  if (core.every((k) => failed[k])) return json({ error: 'query', message: failed[core[0]] }, 500);
  return json({
    at: new Date().toISOString(), today, range: ranges(today), failed, week: out.week?.[0] || {}, now: out.now?.[0] || {}, prev: out.prev?.[0] || {},
    refs: out.refs || [], features: featureRows(out.used || []), kinds: out.kinds || [], cohort: out.cohort || [], freq: out.freq || [], landing: out.landing, ...(out.meta?.[0] || {}),
  });
}
