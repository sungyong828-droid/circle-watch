// 관리자 페이지: 방문자 통계 (/api/admin/stats, 관리자 키가 있어야 응답)
// 관리자 키는 이 기기의 브라우저에만 저장한다.
(() => {
  'use strict';
  const KEY = 'cw.adminKey';
  const main = document.getElementById('adm-main');
  const myVid = () => {
    let v = store.get('cw.vid');
    if (!/^[a-z0-9]{16,40}$/.test(v || '')) { v = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 24); store.set('cw.vid', v); }
    return v;
  };
  // 새로고침 버튼: 대시보드와 같은 표시(돌기 → ✓ 또는 !)
  const btn = document.getElementById('refresh');
  let btnTimer = null;
  const btnState = (s) => { clearTimeout(btnTimer); btn.classList.remove('loading', 'done', 'fail'); if (s) btn.classList.add(s); btn.disabled = s === 'loading'; if (s === 'done' || s === 'fail') btnTimer = setTimeout(() => btnState(null), 1600); };
  const act = document.getElementById('adm-act');
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: (k) => { try { localStorage.removeItem(k); } catch {} },
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (n) => new Intl.NumberFormat('ko-KR').format(n || 0);
  let regionName = (c) => c;
  try { const dn = new Intl.DisplayNames(['ko'], { type: 'region' }); regionName = (c) => (c && c !== '?' ? dn.of(c) || c : '알 수 없음'); } catch {}
  const md = (day) => { const [, m, d] = day.split('-'); return `${+m}/${+d}`; };
  const wd = (day) => '일월화수목금토'[new Date(day + 'T12:00:00+09:00').getUTCDay()];

  function loginForm(msg = '') {
    act.hidden = true;
    main.innerHTML = `<section class="card adm-login">
        <h2>관리자 확인</h2>
        <p class="adm-dim">Cloudflare에 설정한 관리자 키(ADMIN_KEY)를 입력하세요. 이 기기의 브라우저에만 저장돼요.</p>
        <form id="adm-form" autocomplete="off">
          <input id="adm-key" type="password" autocomplete="current-password" placeholder="관리자 키" aria-label="관리자 키" required>
          <button type="submit" class="btn-primary">확인</button>
        </form>
        ${msg ? `<p class="adm-err">${esc(msg)}</p>` : ''}
      </section>`;
    document.getElementById('adm-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const k = document.getElementById('adm-key').value.trim();
      if (!k) return;
      store.set(KEY, k);
      load(true);
    });
    document.getElementById('adm-key').focus();
  }

  const api = (path) => fetch(path, { headers: { 'x-admin-key': store.get(KEY) || '' }, cache: 'no-store' });
  async function load(first = false, quiet = false) {
    const key = store.get(KEY);
    if (!key) { loginForm(); return; }
    if (!quiet) btnState('loading');
    const t0 = Date.now();
    let r, j;
    try {
      // 관리자 기기는 처음 로그인할 때 방문 집계에서 뺀다(지난 기록까지 — 아래에서 바꿀 수 있음)
      if (first && store.get('cw.noCount') == null) { await api(`/api/admin/exclude?vid=${myVid()}&on=1`); store.set('cw.noCount', 'true'); }
      r = await api(`/api/admin/stats?vid=${myVid()}`);
      j = await r.json();
    } catch { btnState('fail'); main.innerHTML = '<p class="adm-err">통계를 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>'; return; }
    if (r.status === 401) { btnState(null); store.del(KEY); loginForm(j.message || '관리자 키가 맞지 않아요.'); return; }
    if (!r.ok) { btnState(null); store.del(KEY); loginForm(j.message || '통계를 불러오지 못했어요.'); return; }
    // 예전 방식(이 기기에만 '집계 안 함' 저장)으로 켜 둔 기기는 서버 제외 목록에도 맞춰 넣는다
    if (j.me && !j.me.excluded && store.get('cw.noCount') === 'true') {
      try { await api(`/api/admin/exclude?vid=${myVid()}&on=1`); r = await api(`/api/admin/stats?vid=${myVid()}`); j = await r.json(); } catch {}
    }
    [j.events, j.insight] = await Promise.all([loadEvents(), loadInsight(!quiet)]);
    render(j, quiet);
    if (!quiet) { await new Promise((ok) => setTimeout(ok, Math.max(0, 600 - (Date.now() - t0)))); btnState('done'); } // 너무 빨라도 도는 모습이 보이게
  }

  function bars(days, today) {
    // 최근 30일(빈 날은 0)
    const by = Object.fromEntries(days.map((d) => [d.day, d]));
    const list = [];
    const t = new Date(today + 'T12:00:00+09:00').getTime();
    for (let i = 29; i >= 0; i--) { const day = new Date(t - i * 86400000 + 9 * 3600000).toISOString().slice(0, 10); list.push(by[day] || { day, visitors: 0, views: 0, newbies: 0 }); }
    const max = Math.max(1, ...list.map((d) => d.views));
    const W = 600, H = 150, bw = W / list.length;
    const rect = list.map((d, i) => {
      const hv = (d.views / max) * (H - 18), hu = (d.visitors / max) * (H - 18), x = i * bw + 2;
      return `<g><title>${md(d.day)}(${wd(d.day)}) 방문자 ${d.visitors} · 조회 ${d.views} · 신규 ${d.newbies}</title>
        <rect x="${x}" y="${H - hv}" width="${bw - 4}" height="${hv}" rx="2" class="b-v"/>
        <rect x="${x}" y="${H - hu}" width="${bw - 4}" height="${hu}" rx="2" class="b-u"/></g>`;
    }).join('');
    const ticks = list.map((d, i) => (i % 5 === 4 || i === 0 ? `<text x="${i * bw + bw / 2}" y="${H + 14}" text-anchor="middle">${md(d.day)}</text>` : '')).join('');
    return `<svg class="adm-chart" viewBox="0 -4 ${W} ${H + 22}" preserveAspectRatio="none" role="img" aria-label="최근 30일 방문자">${rect}${ticks}</svg>`;
  }

  const delta = (a, b) => {
    if (!b) return a ? '<em class="nb" title="비교할 그 전 7일 기록이 없어서 증감률(▲▼%)을 계산할 수 없어요. 기록이 쌓이면 자동으로 바뀌어요.">비교 기록 없음</em>' : '';
    const p = Math.round(((a - b) / b) * 100);
    return `<em class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)}%</em>`;
  };
  function hourBars(hours) {
    const by = Object.fromEntries((hours || []).map((h) => [h.h, h.n]));
    const list = Array.from({ length: 24 }, (_, h) => by[h] || 0);
    const max = Math.max(1, ...list), W = 480, H = 90, bw = W / 24;
    const peak = list.indexOf(Math.max(...list));
    return `<svg class="adm-chart adm-hours" viewBox="0 -4 ${W} ${H + 20}" preserveAspectRatio="none" role="img" aria-label="시간대별 방문">
      ${list.map((n, h) => `<g><title>${h}시 · ${n}명</title><rect x="${h * bw + 2}" y="${H - (n / max) * (H - 6)}" width="${bw - 4}" height="${(n / max) * (H - 6)}" rx="2" class="${h === peak && n ? 'b-u' : 'b-v'}"/></g>`).join('')}
      ${[0, 6, 12, 18, 23].map((h) => `<text x="${h * bw + bw / 2}" y="${H + 14}" text-anchor="middle">${h}시</text>`).join('')}</svg>
      <p class="adm-dim">처음 연 시각(한국 시간) 기준 · 가장 많은 때 <b>${list[peak] ? `${peak}시` : '–'}</b> — 블로그·SNS 글은 이 시간 조금 전에 올리면 좋아요.</p>`;
  }
  // 서비스 상태: 사이트가 쓰는 데이터 API를 이 화면에서 직접 불러 본다
  const HEALTH = [
    ['/api/data', '대시보드 기본 데이터'], ['/api/quote', '실시간 시세'], ['/api/market', '시장 개요'], ['/api/news?s=CRCL', '뉴스·AI 요약'],
    ['/api/earnings?s=CRCL', '실적'], ['/api/dividends?s=SCHD', '배당 기록'], ['/api/chart?s=CRCL&r=1d', '차트'],
    ['/api/krquote?s=005930.KS', '한국 시세(네이버)'], ['/api/krinfo?s=005930.KS', '한국 종목 정보'], ['/api/feargreed', '공포·탐욕 지수'],
    ['/api/lookup?q=SCHD', '종목 검색'], ['/api/popular', '인기 종목(공개)'],
  ];
  let healthHtml = '';
  async function runHealth() {
    const box = document.getElementById('adm-health');
    if (!box) return;
    box.innerHTML = HEALTH.map(([u, name], i) => `<li id="hl-${i}"><span>${esc(name)}</span><em class="hl-wait">확인 중…</em></li>`).join('');
    await Promise.all(HEALTH.map(async ([u], i) => {
      const t0 = performance.now();
      let ok = false, note = '';
      try {
        const r = await fetch(u, { cache: 'no-store' });
        const txt = await r.text();
        let j = null; try { j = JSON.parse(txt); } catch {}
        ok = r.ok && !j?.error;
        note = r.ok ? (j?.error ? String(j.error).slice(0, 40) : '') : `HTTP ${r.status}`;
      } catch (e) { note = '연결 실패'; }
      const ms = Math.round(performance.now() - t0);
      const li = document.getElementById('hl-' + i);
      if (li) li.lastElementChild.outerHTML = `<em class="${ok ? (ms > 4000 ? 'hl-slow' : 'hl-ok') : 'hl-bad'}">${ok ? (ms > 4000 ? '느림' : '정상') : '문제'} · ${ms >= 1000 ? (ms / 1000).toFixed(1) + '초' : ms + 'ms'}${note ? ' · ' + esc(note) : ''}</em>`;
    }));
    healthHtml = box.innerHTML;
  }
  const SITE = 'https://my-fire-portfolio.pages.dev/';
  function refLink() {
    const name = (document.getElementById('adm-ref')?.value || '').trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9가-힣._-]/g, '').slice(0, 40);
    const page = document.getElementById('adm-ref-page')?.value || '';
    const out = document.getElementById('adm-ref-out');
    if (!out) return;
    if (!name) { out.innerHTML = '<span class="adm-dim">이름을 넣으면 링크가 만들어져요.</span>'; return; }
    const url = `${SITE}${page}?ref=${encodeURIComponent(name)}`;
    out.innerHTML = `<code>${esc(url)}</code><button type="button" class="btn-ghost sm" data-copy="${esc(url)}">복사</button>`;
  }
  function downloadCsv(j) {
    const ev = j.events || {};
    const rows = [['날짜', '방문자', '신규', '조회수', 'IP 수', '영어', '한국어', '소식 카드 보임', '소식 전체 보기', '이벤트'],
      ...j.days.map((d) => [d.day, d.visitors, d.newbies, d.views, d.ips, d.en || 0, d.ko || 0, d.wnSeen || 0, d.wn || 0, (ev[d.day] || []).map((e) => e.k).join(' ')])];
    const blob = new Blob(['\ufeff' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `fire-portfolio-visits-${j.today}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  // 소개·검색용 페이지 조회(최근 30일): 페이지마다 오늘 · 7일 · 30일 조회수(기기 수)와 30일 신규
  const PAGE_NAME = { stablecoin: '스테이블코인 한눈에', daily: '오늘의 스테이블코인', calendar: '이번 주 경제 일정', 'money-flow': '빚투 지표', 'dividend-etf': '배당 ETF 비교', about: '사이트 소개', en: '영어 소개', updates: '업데이트 소식', dividend: '배당금 계산기', portfolio: '배당 포트폴리오 계산기', grow: '적립식 배당 시뮬레이터', 'etf-tax': '미국 ETF 세금 비교', bonus: '성과급 계산기', fire: '퇴사 계산기', crcl: '서클(CRCL)', joby: '조비(JOBY)', spcx: '스페이스X(SPCX)', tem: '템퍼스 AI(TEM)', feedback: '문의·개선 제안' };
  function pagesHtml(rows, today, land) {
    const go = Object.fromEntries((land || []).map((x) => [x.page, x]));
    if (!rows) return '<p class="adm-dim">아직 페이지별 기록 표가 없어요. <code>stats/migrate-6.sql</code>을 한 번 적용하면 그때부터 쌓여요.</p>';
    if (!rows.length) return '<p class="adm-dim">아직 기록이 없어요. 소개·검색용 페이지를 누가 열면 여기에 쌓여요.</p>';
    const from7 = new Date(Date.parse(today + 'T12:00:00+09:00') - 6 * 86400000 + 9 * 3600000).toISOString().slice(0, 10);
    const by = {};
    for (const r of rows) {
      const g = (by[r.page] ||= { page: r.page, t: [0, 0], w: [0, 0], m: [0, 0], nb: 0 });
      g.m[0] += r.views; g.m[1] += r.devices; g.nb += r.newbies || 0;
      if (r.day >= from7) { g.w[0] += r.views; g.w[1] += r.devices; }
      if (r.day === today) { g.t[0] += r.views; g.t[1] += r.devices; }
    }
    const list = Object.values(by).sort((a, b) => b.m[0] - a.m[0]);
    const cell = ([v, d]) => `<td>${nf(v)}${v ? ` <small class="adm-dim">${nf(d)}대</small>` : ''}</td>`;
    return `<div class="div-scroll"><table class="adm-tbl adm-pages"><thead><tr><th>페이지</th><th>오늘</th><th>7일</th><th>30일</th><th>신규</th><th>대시보드도 엶</th></tr></thead>
      <tbody>${list.map((g) => `<tr><td>${esc(PAGE_NAME[g.page] || g.page)}</td>${cell(g.t)}${cell(g.w)}${cell(g.m)}<td>${nf(g.nb)}</td><td>${pctOf(go[g.page]?.app, go[g.page]?.n)}</td></tr>`).join('')}</tbody></table></div>
      <div class="adm-row"><span class="adm-dim">대시보드도 엶 = 처음 온 날 이 페이지를 본 기기 중 그날 대시보드도 연 비율(최근 4주, 어느 쪽을 먼저 열었는지는 알 수 없어요) · 조회수(기기 수) · 신규 = 그날 처음 온 기기가 연 경우(최근 30일). 기기 수는 날마다 따로 센 합이에요.</span><button type="button" class="btn-ghost sm" id="adm-pages-csv">날짜별 CSV</button></div>`;
  }
  // 이벤트 날(주간 지표 비교용): FOMC 결정 발표일 · 서클 주간 공시 기준일 — 대시보드와 같은 /api/data 에서 읽는다(30분 동안 다시 안 읽음)
  let evCache = null, evAt = 0;
  async function loadEvents() {
    if (evCache && Date.now() - evAt < 30 * 60000) return evCache;
    try {
      const d = await (await fetch('/api/data', { cache: 'no-store' })).json();
      const E = {}, ISO = /^\d{4}-\d{2}-\d{2}$/;
      const add = (day, k, label) => { if (!(E[day] ||= []).some((x) => x.k === k)) E[day].push({ k, label }); };
      // FOMC 결정은 미국 동부 오후 2시 = 한국 다음 날 새벽 3~4시 → 한국 날짜로 하루 뒤
      for (const m of d.fomc || []) if (ISO.test(m.d || '')) add(new Date(Date.parse(m.d + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10), 'fomc', 'FOMC');
      for (const p of d.disclosed || []) if (ISO.test(p.asOf || '')) add(p.asOf, 'disc', '서클 공시');
      evCache = E; evAt = Date.now();
    } catch { evCache ||= {}; }
    return evCache;
  }
  const USE_NAME = { home: '홈', crcl: '서클 주가', earn: '서클 실적', usdc: 'USDC', arc: 'Arc', news: '뉴스', fire: '🔥 퇴사 계산', div: '🔥 배당', sprice: '종목 주가', searn: '종목 실적', snews: '종목 뉴스', fireSet: '보유 종목 입력(퇴사)', divSet: '보유 종목 입력(배당)', watch: '관심 종목 추가', ocr: '캡처로 불러오기', share: '공유', blog: '블로그 링크', bonus: '🔥 성과급 계산', divsim: '배당 포트폴리오 시뮬', kr: '한국 종목', sns: 'SNS 링크', hold: '보유 가져오기', whatsnew: "업데이트 소식 '전체 보기'", wnseen: '업데이트 소식 카드 보임', demo: '예시 포트폴리오 보기' };
  // 날짜별 표 + '이벤트 날 평균 vs 평소 날 평균'(오늘은 하루가 안 끝나 평균에서 뺀다)
  function daysHtml(j) {
    const ev = j.events || {}, by = Object.fromEntries(j.days.map((d) => [d.day, d]));
    const t = new Date(j.today + 'T12:00:00+09:00').getTime(), list = [];
    for (let i = 29; i >= 0; i--) { const day = new Date(t - i * 86400000 + 9 * 3600000).toISOString().slice(0, 10); list.push(by[day] || { day, visitors: 0, newbies: 0, views: 0 }); }
    const enPct = (en, ko) => (en + ko ? Math.round((en / (en + ko)) * 100) + '%' : '–');
    const avg = (L) => {
      const n = L.length || 1, en = L.reduce((a, d) => a + (d.en || 0), 0), ko = L.reduce((a, d) => a + (d.ko || 0), 0);
      return { n: L.length, v: L.reduce((a, d) => a + d.visitors, 0) / n, nb: L.reduce((a, d) => a + d.newbies, 0) / n, en, ko };
    };
    const past = list.slice(0, -1), E = avg(past.filter((d) => ev[d.day])), N = avg(past.filter((d) => !ev[d.day]));
    const f1 = (x) => x.toLocaleString('ko-KR', { maximumFractionDigits: 1 });
    const side = (lbl, A) => `<span>${lbl} <b>${A.n}일</b> 평균 방문 <b>${f1(A.v)}</b> · 신규 ${f1(A.nb)} · 영어 ${enPct(A.en, A.ko)}</span>`;
    const cmp = E.n
      ? `<p class="adm-evcmp">${side('📅 이벤트 날', E)} ${delta(E.v, N.v)}<br>${side('평소 날', N)}</p>`
      : '<p class="adm-dim">최근 30일 안에 표시할 이벤트 날이 아직 없어요. 지난 FOMC 날짜는 수집기가 새 규칙으로 돌기 시작한 뒤부터 보여요.</p>';
    const badge = (day) => (ev[day] || []).map((e) => `<em class="adm-ev adm-ev-${e.k}">${esc(e.label)}</em>`).join('');
    const rows = list.slice(-14).reverse().map((d) => `<tr${ev[d.day] ? ' class="is-ev"' : ''}><td>${md(d.day)} (${wd(d.day)})${d.day === j.today ? ' <small class="adm-dim">오늘</small>' : ''} ${badge(d.day)}</td><td>${nf(d.visitors)}</td><td>${nf(d.newbies)}</td><td>${nf(d.views)}</td><td>${enPct(d.en || 0, d.ko || 0)}</td><td>${nf(d.wnSeen)} → ${nf(d.wn)}</td></tr>`).join('');
    return `${cmp}
      <div class="div-scroll"><table class="adm-tbl adm-days"><thead><tr><th>날짜</th><th>방문자</th><th>신규</th><th>조회</th><th>영어</th><th>소식 보임 → 클릭</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="adm-dim">이벤트 날 = FOMC 금리 결정 발표 날(한국 시간 새벽이라 미국 날짜보다 하루 뒤) · 서클 주간 공시 기준일(공시 페이지의 'As of' 날짜 — 실제로 올라온 날과 하루 이틀 다를 수 있어요). 평균은 최근 30일 중 오늘을 뺀 날로 계산해요. 영어 = 그날 화면 언어가 영어인 기기 비율. 소식 = 업데이트 소식 카드가 보인 기기 → '전체 보기'를 누른 기기.</p>`;
  }
  function downloadPagesCsv(j) {
    const rows = [['날짜', '페이지', '기기', '조회수', '신규'], ...(j.pages || []).map((p) => [p.day, p.page, p.devices, p.views, p.newbies])];
    const blob = new Blob(['﻿' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `fire-portfolio-pages-${j.today}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  let lastStats = null;
  // 게임 아이디: 누를 때만 불러온다. 순위표에서 가리기만 하고 지우지는 않는다
  let gameL = null, gameQ = '';
  function gameHtml(msg = '') {
    const typed = document.getElementById('adm-game-q'); if (typed) gameQ = typed.value.trim(); // 1분마다 새로 그려도 적던 글자를 남긴다
    if (!gameL) return `<p class="adm-dim">${esc(msg) || '불편한 아이디를 가리고, 오늘 게임 사용량을 볼 수 있어요. 세 사람이 신고한 아이디는 저절로 가려져요.'}</p><div class="adm-row"><button type="button" class="btn-ghost sm" data-game="load">아이디 목록 보기</button></div>`;
    return `<div class="adm-row"><input id="adm-game-q" type="search" maxlength="10" placeholder="아이디 찾기" aria-label="아이디 찾기" value="${esc(gameQ)}"><button type="button" class="btn-ghost sm" data-game="load">찾기</button></div>
      <p class="adm-dim">오늘 게임 사용량 <b class="${gameL.use >= gameL.max * 0.8 ? 'down' : ''}">${Math.round((gameL.use / gameL.max) * 100)}%</b> (${nf(gameL.use)} / ${nf(gameL.max)}) · 오늘 새 아이디 ${nf(gameL.joins)}개${gameL.use >= gameL.max * 0.8 ? ' · 많이 몰려서 새 참가를 잠시 멈췄어요' : ''}</p>
      <p class="adm-dim">모두 ${nf(gameL.n)}명 · 가린 아이디 ${nf(gameL.hidden.length)}개 · 신고가 많은 순서로 50개까지 보여요.${msg ? ' ' + esc(msg) : ''}</p>
      ${gameL.list.length ? `<ul class="adm-list">${gameL.list.map((x) => `<li><span><b>${x.reports ? `🚩 신고 ${nf(x.reports)} · ` : ''}${esc(x.nick)}</b> <small class="adm-dim">${x.league ? '재도전 리그' : '정식 랭킹'} · ${nf(x.tries)}번째 · 마지막 접속 ${esc(md(x.seen))}</small></span><button type="button" class="btn-ghost sm" data-game="${x.hidden ? 'show' : 'hide'}" data-nick="${esc(x.nick)}">${x.hidden ? '다시 보이기' : '가리기'}</button>${x.reports && !x.hidden ? `<button type="button" class="btn-ghost sm" data-game="show" data-nick="${esc(x.nick)}">괜찮음</button>` : ''}</li>`).join('')}</ul>` : '<p class="adm-dim">찾는 아이디가 없어요.</p>'}`;
  }
  async function gameAct(b) {
    const k = b.dataset.game, q = document.getElementById('adm-game-q'); if (q) gameQ = q.value.trim();
    b.disabled = true; let msg = '';
    try {
      const j = await (await api('/api/admin/game?find=' + encodeURIComponent(gameQ) + (k === 'load' ? '' : `&hide=${encodeURIComponent(b.dataset.nick)}&on=${k === 'hide' ? 1 : 0}`))).json();
      if (j.ok) { gameL = j; if (k !== 'load') msg = k === 'hide' ? '가렸어요. 1분 안에 순위표에 반영돼요.' : '괜찮은 아이디로 표시했어요. 신고가 다시 모여도 저절로 가려지지 않아요.'; } else msg = j.off ? '게임 저장소가 아직 연결되지 않았어요.' : j.message || '한글·영문·숫자로 찾아 주세요.';
    } catch { msg = '불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.'; }
    const box = document.getElementById('adm-game-body'); if (box) box.innerHTML = gameHtml(msg);
  }

  // 고객 문의(/feedback)
  const FB_KIND = { idea: ['💡', '개선 제안'], bug: ['🐞', '오류·숫자'], question: ['❓', '질문'], etc: ['💬', '기타'] };
  const VIEW_NAME = { home: '홈', crcl: '서클 주가', earn: '서클 실적', usdc: 'USDC', arc: 'Arc', news: '뉴스', fire: 'Fire', sprice: '종목 주가', searn: '종목 실적', snews: '종목 뉴스', app: '대시보드' };
  let fbFilter = 'new';
  function feedbackHtml(list, cnt) {
    const c = cnt || {};
    const rows = (list || []).filter((f) => fbFilter === 'all' || f.status === fbFilter);
    const tabs = [['new', `새 글 ${nf(c.new)}`], ['done', `처리함 ${nf(c.done)}`], ['all', '전체']];
    return `<div class="fb-tabs" role="group" aria-label="문의 보기">${tabs.map(([k, l]) => `<button type="button" class="btn-ghost sm" data-fbf="${k}" aria-pressed="${k === fbFilter}">${l}</button>`).join('')}</div>
      ${rows.length ? `<ul class="fb-list">${rows.map((f) => {
        const [ic, kl] = FB_KIND[f.kind] || FB_KIND.etc;
        const when = new Date(f.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        return `<li class="fb-${f.status}"><div class="fb-meta"><span class="fb-kind">${ic} ${kl}</span><small>${esc(when)}${f.page ? ` · ${esc(VIEW_NAME[f.page] || f.page)}에서` : ''}${f.lang === 'en' ? ' · 영어' : ''}</small></div>
          <p class="fb-msg">${esc(f.msg)}</p>
          ${f.contact ? `<p class="fb-contact">연락처: <b>${esc(f.contact)}</b></p>` : ''}
          <div class="fb-act">${f.status === 'new' ? `<button type="button" class="btn-ghost sm" data-fbid="${f.id}" data-fbs="done">✓ 처리 완료</button>` : `<button type="button" class="btn-ghost sm" data-fbid="${f.id}" data-fbs="new">새 글로 되돌리기</button>`}
            <button type="button" class="btn-ghost sm fb-hide" data-fbid="${f.id}" data-fbs="hidden">숨기기</button></div></li>`;
      }).join('')}</ul>` : `<p class="adm-dim">${fbFilter === 'new' ? '✅ 새로 들어온 문의가 없어요.' : '아직 문의가 없어요.'}</p>`}
      <p class="adm-dim">방문자는 대시보드 맨 아래 <b>💬 문의·개선 제안</b>에서 글을 남겨요. 도배를 막으려고 한 사람(IP·기기)당 10분에 3건·하루 8건, 사이트 전체 하루 150건까지만 받고, 같은 내용은 7일 동안 다시 받지 않아요. '숨기기'는 목록에서만 빼고 지우지는 않아요.</p>`;
  }
  // 종목 이름: 한국은 assets/krx.json, 미국은 /api/lookup — 한 번 찾은 이름은 이 기기에 저장
  const KR_SYM = /^[0-9A-Z]{6}\.(KS|KQ)$/;
  let symNames = {};
  try { symNames = JSON.parse(store.get('cw.admNames') || '{}') || {}; } catch {}
  let krxP = null;
  const cleanName = (n) => String(n || '').replace(/\s+(Common Stock|Ordinary Shares|Class [A-Z]\b.*|American Depositary.*)$/i, '').replace(/,?\s+(Inc|Corp|Corporation|Ltd|Limited|Holdings?|plc|Co|N\.V|S\.A)\.?$/i, '').trim();
  async function resolveNames(syms) {
    const miss = syms.filter((s) => !symNames[s]);
    if (!miss.length) return false;
    const kr = miss.filter((s) => KR_SYM.test(s)), us = miss.filter((s) => !KR_SYM.test(s));
    if (kr.length) {
      krxP ||= fetch('assets/krx.json?v=2').then((r) => r.json()).catch(() => []);
      const L = await krxP;
      for (const s of kr) { const r = L.find((x) => `${x[0]}.${x[2]}` === s); if (r) symNames[s] = r[1]; }
    }
    await Promise.all(us.slice(0, 30).map(async (s) => {
      try { const j = await (await fetch(`/api/lookup?q=${encodeURIComponent(s)}`)).json(); const m = (j.results || []).find((x) => x.symbol === s); if (m?.name) symNames[s] = cleanName(m.name); } catch {}
    }));
    store.set('cw.admNames', JSON.stringify(symNames));
    return true;
  }
  // 인기 종목: 최근 30일 ↔ 전체(고른 쪽은 이 기기에 기억)
  let pickAll = store.get('cw.admPickAll') === 'true';
  function picksCard(j) {
    const tabs = [[false, '최근 30일'], [true, '전체 기간']];
    return `<div class="fb-tabs" role="group" aria-label="인기 종목 기간">${tabs.map(([v, l]) => `<button type="button" class="btn-ghost sm" data-pickall="${v}" aria-pressed="${v === pickAll}">${l}</button>`).join('')}</div>
      ${pickAll ? picksHtml(j.picksAll, j.pickDevicesAll, true) : picksHtml(j.picks, j.pickDevices)}
      <p class="adm-dim">${pickAll ? '전체 기간 = 집계를 시작한 뒤 종목을 추가한 모든 기기. 요즘 안 오는 기기도 세고, 방문자가 뺀 종목은 빠져요.' : '최근 30일 = 30일 안에 방문한 기기에 담겨 있는 종목이에요.'}</p>`;
  }
  function picksHtml(rows, dev, all) {
    if (!rows?.length) return '<p class="adm-dim">아직 기록이 없어요. 방문자가 관심 종목을 추가하면 여기에 쌓여요.</p>';
    const max = rows[0].n || 1, krN = rows.filter((r) => KR_SYM.test(r.sym)).length;
    return `<ol class="adm-picks">${rows.map((r, i) => { const kr = KR_SYM.test(r.sym), nm = symNames[r.sym]; return `<li><em>${i + 1}</em><span class="pk-n"><b>${esc(nm || (kr ? r.sym.slice(0, 6) : r.sym))}</b><small>${kr ? '🇰🇷 ' + r.sym.slice(0, 6) + (r.sym.endsWith('.KQ') ? ' 코스닥' : ' 코스피') : '🇺🇸 ' + esc(r.sym)}</small></span><i style="width:${Math.max(4, (r.n / max) * 100)}%"></i><span>${nf(r.n)}대${r.week ? `<small>이번 주 ${nf(r.week)}</small>` : ''}${all || r.n >= 3 ? '' : '<small>비공개</small>'}</span></li>`; }).join('')}</ol>
      <p class="adm-dim">종목을 추가한 기기 ${nf(dev)}대 기준 · 미국 ${nf(rows.length - krN)}종목 · 한국 ${nf(krN)}종목.${all ? '' : " 3대 이상인 종목만 방문자 화면(종목 추가 창)의 '많이 추가한 종목'에 보여요 — 블로그 글감으로 써 보세요."}</p>`;
  }
  // 유입 채널: 유입 경로(다른 사이트 주소나 ?ref= 이름)를 검색·블로그·SNS 등으로 묶는다
  const CHANNELS = [
    ['search-g', '🔎 구글 검색', (s) => /(^|\.)google\./.test(s)],
    ['search-n', '🔎 네이버 검색', (s) => /(^|\.)search\.naver\.com$/.test(s)],
    ['search-o', '🔎 기타 검색(Bing·다음)', (s) => /bing\.|duckduckgo|daum\.net|yahoo\.|ecosia|zum\.com/.test(s)],
    ['blog', '📝 블로그', (s) => /^blog|blog\.naver\.com$|tistory|brunch|velog|medium/.test(s)],
    ['social', '💬 SNS·커뮤니티', (s) => /^(dc|naver|x|reddit|discord|youtube)$|^(share|insta|sns|kakao|x-|tw|thread|cafe|comm)|kakao|instagram|facebook|threads|t\.co$|twitter|x\.com|band\.us|cafe\.naver|dcinside|clien|ppomppu|fmkorea|ruliweb|theqoo|reddit|youtube/.test(s)],
    ['page', '📄 소개 페이지 → 앱', (s) => /^page-/.test(s)],
    ['direct', '🔗 직접 방문', (s) => s === '직접 방문'],
    ['etc', '🌐 기타 사이트·링크', () => true],
  ];
  const chanOf = (ref) => { const s = String(ref || '').toLowerCase(); return CHANNELS.find(([, , f]) => f(s)); };
  function channelsHtml(rows) {
    if (!rows?.length) return '<p class="adm-dim">아직 기록이 없어요.</p>';
    const by = {};
    for (const r of rows) { const c = chanOf(r.ref); const g = (by[c[0]] ||= { label: c[1], n: 0, newbies: 0, refs: [] }); g.n += r.n; g.newbies += r.newbies || 0; g.refs.push(r); }
    const list = CHANNELS.map(([k]) => [k, by[k]]).filter(([, g]) => g).sort((a, b) => b[1].n - a[1].n);
    const tot = list.reduce((a, [, g]) => a + g.n, 0) || 1;
    const blog = (by.blog?.refs || []).slice(0, 8), search = ['search-g', 'search-n', 'search-o'].reduce((a, k) => a + (by[k]?.n || 0), 0);
    return `<ul class="adm-list adm-chan">${list.map(([, g]) => `<li><span>${esc(g.label)}</span><i style="width:${Math.max(3, (g.n / tot) * 100)}%"></i><b>${nf(g.n)}</b><small>신규 ${nf(g.newbies)}</small></li>`).join('')}</ul>
      <p class="adm-dim">직접 방문 = 주소 입력·즐겨찾기·홈 화면 앱. 최근 30일 방문(하루 한 기기 1회) 중 검색으로 들어온 방문 <b>${nf(search)}</b> · ${Math.round((search / tot) * 100)}%. 검색 등록·새 소개 페이지 효과는 여기 '검색' 줄이 늘어나는지로 확인해요.</p>
      ${blog.length ? `<h3 class="adm-h3">블로그 글별 <small>?ref= 이름 · 블로그 주소</small></h3><ul class="adm-list adm-chan">${blog.map((r) => `<li><span>${esc(r.ref)}</span><i style="width:${Math.max(3, (r.n / (blog[0].n || 1)) * 100)}%"></i><b>${nf(r.n)}</b><small>신규 ${nf(r.newbies)}</small></li>`).join('')}</ul>` : ''}`;
  }
  // 검색 노출 점검: 사이트맵·RSS를 이 화면에서 직접 읽어 본다
  async function runSeo() {
    const box = document.getElementById('adm-seo-chk');
    if (!box) return;
    const chk = async (u, fn) => { try { const r = await fetch(u, { cache: 'no-store' }); const t = await r.text(); const d = new DOMParser().parseFromString(t, 'application/xml'); if (d.querySelector('parsererror')) return ['bad', 'XML 형식 오류']; return fn(d); } catch { return ['bad', '불러오지 못함']; } };
    const [sm, rss] = await Promise.all([
      chk('sitemap.xml', (d) => { const n = d.getElementsByTagName('url').length; return n ? ['ok', `주소 ${n}개`] : ['bad', '주소 없음']; }),
      chk('rss.xml', (d) => { const it = d.getElementsByTagName('item'); return it.length ? ['ok', `${it.length}건 · 최신 "${(it[0].getElementsByTagName('title')[0]?.textContent || '').slice(0, 36)}"`] : ['bad', '항목 없음']; }),
    ]);
    box.innerHTML = [['사이트맵(sitemap.xml)', sm], ['RSS(rss.xml)', rss]].map(([n, [k, t]]) => `<li><span>${n}</span><em class="${k === 'ok' ? 'hl-ok' : 'hl-bad'}">${k === 'ok' ? '정상' : '문제'} · ${esc(t)}</em></li>`).join('');
  }
  function seoHtml() {
    const L = (href, t) => `<a class="btn-ghost sm" href="${href}" target="_blank" rel="noopener">${t}</a>`;
    return `<ul class="adm-health" id="adm-seo-chk"><li><span>사이트맵·RSS</span><em class="hl-wait">확인 중…</em></li></ul>
      <div class="adm-links">${L('https://search.google.com/search-console', '구글 Search Console')}${L('https://searchadvisor.naver.com/console/board', '네이버 서치어드바이저')}${L('https://www.bing.com/webmasters', 'Bing 웹마스터')}${L(SITE + 'sitemap.xml', '사이트맵')}${L(SITE + 'rss.xml', 'RSS')}</div>
      <p class="adm-dim">새 소개 페이지를 만들면: 구글은 'URL 검사 → 색인 생성 요청'(하루 요청 수 제한 있음), 네이버는 '요청 → 웹 페이지 수집'. 업데이트 소식 RSS는 네이버 '요청 → RSS 제출'에 한 번만 등록하면 이후 자동으로 가져가요. 배포할 때마다 IndexNow(네이버·Bing)로 새 주소를 자동 알려요.</p>`;
  }

  const listHtml = (rows, label, fmt = (x) => x) => {
    const tot = rows.reduce((s, r) => s + r.n, 0) || 1;
    return rows.length
      ? `<ul class="adm-list">${rows.map((r) => `<li><span>${esc(fmt(r[label]))}</span><i style="width:${Math.max(3, (r.n / tot) * 100)}%"></i><b>${nf(r.n)}</b></li>`).join('')}</ul>`
      : '<p class="adm-dim">아직 기록이 없어요.</p>';
  };

  // ---------------------------------------------------------------- 📌 분석(/api/admin/insight): 방문 수가 아니라 '남는 사람'을 본다
  // 비율은 기기가 적으면 우연에 크게 흔들린다 → FEW대 미만은 %를 쓰지 않고 '몇 대 중 몇 대'로, 결론 문장은 ENOUGH대 이상일 때만
  const FEW = 10, ENOUGH = 20;
  const ratio = (a, n) => (n ? (a || 0) / n : 0);
  const pctOf = (a, n) => (!n ? '–' : n < FEW ? `<small>${nf(n)}대 중 ${nf(a)}대</small>` : `${Math.round(ratio(a, n) * 100)}%`);
  const pp = (a, n, b, m) => { if (n < ENOUGH || m < ENOUGH) return ''; const d = Math.round(ratio(a, n) * 100) - Math.round(ratio(b, m) * 100); return d ? `<em class="${!sure(a, n, b, m) ? 'nb0' : d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}%p</em>` : '<em class="nb0">그대로</em>'; };
  // 두 비율의 차이가 우연으로 보기 어려운지(두 비율 z 검정). z = 1.64 약 90% · 1.96 95% · 2.33 98%
  // 여러 개를 늘어놓고 가장 큰 것을 고를 때는 우연히 튀는 게 나오기 쉬워 더 엄하게 본다
  const sure = (a, n, b, m, z = 1.64) => { if (n < ENOUGH || m < ENOUGH) return false; const p = (a + b) / (n + m), se = Math.sqrt(p * (1 - p) * (1 / n + 1 / m)); return se > 0 && Math.abs(a / n - b / m) / se > z; };
  const WHERE = { home: '홈', crcl: '서클 주가 화면', earn: '서클 실적 화면', usdc: 'USDC 화면', arc: 'Arc 화면', news: '서클 뉴스 화면', fire: '퇴사 계산 화면', div: '배당 화면', sprice: '종목 주가 화면', searn: '종목 실적 화면', snews: '종목 뉴스 화면', fireSet: '퇴사 계산에 종목 입력', divSet: '배당에 종목 입력', watch: '관심 종목 추가', ocr: '캡처로 불러오기', share: '공유하기', blog: '블로그 링크', bonus: '성과급 계산기', divsim: '배당 포트폴리오 시뮬', kr: '한국 종목 추가', sns: 'SNS 링크', hold: '보유 종목 가져오기', demo: '예시 포트폴리오 보기' };
  const chanRows = (refs) => {
    const by = {};
    for (const r of refs || []) { const c = chanOf(r.ref), g = (by[c[0]] ||= { k: c[0], label: c[1], n: 0, setup: 0, ret: 0 }); g.n += r.n; g.setup += r.setup || 0; g.ret += r.ret || 0; }
    return Object.values(by).sort((a, b) => b.n - a.n);
  };
  // 새 방문자가 다시 오는 데 도움이 된 화면: 첫날 쓴 사람과 안 쓴 사람의 차이가 뚜렷한 것부터(방문자가 고른 게 아닌 항목은 뺌)
  const featRows = (F) => (F || []).filter((x) => WHERE[x.k] && x.k !== 'home').map((x) => ({ ...x, d: ratio(x.ret, x.n) - ratio(x.oret, x.on), ok: sure(x.ret, x.n, x.oret, x.on, 2.33) }));
  function insightLines(I, mixed) {
    const L = [], W = I.week || {}, N = I.now || {}, P = I.prev || {}, add = (t, s, h = '') => L.push([t, s, h]);
    // ① 방문자 수와 그 이유
    if (W.n || W.pn) {
      const d = (W.n || 0) - (W.pn || 0), big = W.pn >= ENOUGH && Math.abs(d) / W.pn >= 0.1;
      const parts = [['새로 온 기기', (W.new || 0) - (W.pnew || 0)], ['계속 오는 기기', (W.stay || 0) - (W.pstay || 0)], ['오랜만에 온 기기', (W.back || 0) - (W.pback || 0)]].filter((x) => x[1] * d > 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
      add(big ? (d > 0 ? 'good' : 'bad') : 'flat', `방문 기기 <b>${nf(W.n)}대</b>, 그 전 7일(${nf(W.pn)}대)${big ? `보다 <b>${Math.round((Math.abs(d) / W.pn) * 100)}% ${d > 0 ? '늘었어요' : '줄었어요'}</b>.` : '과 비슷해요.'}`,
        big && parts[0] ? `${parts[0][0]}가 ${nf(Math.abs(parts[0][1]))}대 ${d > 0 ? '늘어난' : '줄어든'} 영향이 가장 커요.` : '');
    }
    // ② 다시 오는 비율
    if (N.n >= ENOUGH) {
      const s = sure(N.ret, N.n, P.ret, P.n);
      add(s ? (ratio(N.ret, N.n) > ratio(P.ret, P.n) ? 'good' : 'bad') : 'flat', `새로 온 100명 중 <b>${Math.round(ratio(N.ret, N.n) * 100)}명</b>이 7일 안에 다시 왔어요.`, P.n >= ENOUGH ? `그 전 4주는 100명 중 ${Math.round(ratio(P.ret, P.n) * 100)}명${s ? '' : ' · 우연일 수 있는 정도의 차이예요'}.` : '');
    } else add('wait', `다시 오는 비율은 새 방문자가 ${ENOUGH}대 이상 모이면 알려 드려요.`, `지금 ${nf(N.n)}대.`);
    // ③ 많이 데려온 곳 · 많이 남은 곳
    const C = chanRows(I.refs), top = C[0], best = C.filter((c) => c.n >= ENOUGH).sort((a, b) => ratio(b.ret, b.n) - ratio(a.ret, a.n))[0];
    if (top && top.n >= ENOUGH && best) {
      if (best.k !== top.k && sure(best.ret, best.n, top.ret, top.n, 1.96)) add('tip', `가장 많이 데려온 곳은 <b>${esc(top.label)}</b>(${nf(top.n)}대), 가장 잘 남는 곳은 <b>${esc(best.label)}</b>예요.`, `다시 온 비율 ${Math.round(ratio(top.ret, top.n) * 100)}% 대 ${Math.round(ratio(best.ret, best.n) * 100)}%. ${esc(best.label)} 쪽에 더 힘을 써 볼 만해요.`);
      else add('flat', `새 방문자를 가장 많이 데려온 곳은 <b>${esc(top.label)}</b>(${nf(top.n)}대)예요.`, `그중 ${Math.round(ratio(top.ret, top.n) * 100)}%가 다시 왔어요.`);
    }
    // ④ 다시 오게 만드는 화면
    const f = featRows(I.features).filter((x) => x.ok && x.d > 0 && !(mixed && /^(fire|div)Set$/.test(x.k))).sort((a, b) => b.d - a.d)[0];
    if (f) add('tip', `첫날 쓴 것 중 차이가 가장 큰 건 <b>${esc(WHERE[f.k])}</b>예요. 쓴 사람은 ${Math.round(ratio(f.ret, f.n) * 100)}%, 안 쓴 사람은 ${Math.round(ratio(f.oret, f.on) * 100)}%가 다시 왔어요.`, '처음 온 사람 눈에 더 잘 띄게 두거나, 홍보 글의 첫 링크로 써 볼 만해요.');
    return L;
  }
  const LINE_IC = { good: ['▲', 'il-good', '좋아짐'], bad: ['▼', 'il-bad', '나빠짐'], flat: ['–', '', '큰 변화 없음'], tip: ['💡', '', '참고'], wait: ['⏳', '', '모으는 중'] };
  function insightHtml(I) {
    if (!I) return '';
    if (I.error) return `<section class="card"><h2>📌 이번 주 요약</h2><p class="adm-err">분석을 불러오지 못했어요. 새로고침을 눌러 다시 해 보세요. <small>${esc(I.message || I.error)}</small></p></section>`;
    const R = I.range, W = I.week || {}, N = I.now || {}, P = I.prev || {}, span = (a, b) => `${md(a)}~${md(b)}`;
    const mixed = !I.demoSince || I.demoSince > R.M0; // 예시 보기를 따로 세기 전 기록이 섞인 구간
    const mixNote = mixed ? ` '내 종목을 넣음'은 ${I.demoSince ? `${md(I.demoSince)} 전` : '지금까지'} 기록에 예시 포트폴리오만 본 사람도 섞여 있어 <b>실제보다 높아요</b>.` : '';
    const steps = [['app', '대시보드를 열었다', '소개 페이지만 보고 나간 사람은 빠져요'], ['look', '홈 말고 다른 화면도 봤다', '차트·실적·뉴스·배당·계산기 등'], ['setup', '내 종목을 넣었다', '퇴사 계산·배당·관심 종목 중 하나라도'], ['ret', '7일 안에 다시 왔다', '가장 중요한 숫자예요']];
    const PART = { week: '이번 주 방문자', now: '새 방문자', prev: '이전 기간 비교', refs: '유입 경로', used: '쓴 화면', kinds: '기기·언어', cohort: '주별', freq: '방문 횟수', meta: '집계 시작일' }, lost = Object.keys(I.failed || {}).filter((k) => k !== 'landing');
    const lines = insightLines(I, mixed), C = chanRows(I.refs), F = featRows(I.features).filter((x) => x.n >= FEW && x.on >= FEW).sort((a, b) => b.d - a.d);
    const mix = [['new', '새로 온', W.new, W.pnew], ['stay', '계속 오는', W.stay, W.pstay], ['back', '오랜만에 온', W.back, W.pback]];
    const FB = ['하루만 온 기기', '2~3일', '4~9일', '10일 이상(단골)'], fr = FB.map((l, b) => ({ l, ...(I.freq || []).find((x) => x.b === b) })), frT = fr.reduce((a, x) => a + (x.n || 0), 0), frD = fr.reduce((a, x) => a + (x.days || 0), 0);
    const co = {}; for (const r of I.cohort || []) (co[r.wk] ||= {})[r.k] = r.n;
    const WK = [1, 2, 3, 4, 5], off = (n) => new Date(Date.parse(R.Y + 'T00:00:00Z') - n * 86400000).toISOString().slice(0, 10);
    const coRows = Object.keys(co).map(Number).filter((w) => w >= 1 && co[w][0]).sort((a, b) => a - b);
    const heat = (a, n) => (n < FEW ? '' : ` style="background:color-mix(in srgb, var(--c-teal) ${Math.min(60, Math.round(ratio(a, n) * 100))}%, transparent)"`);
    const refs = (I.refs || []).filter((r) => r.n >= 3).slice(0, 25);
    return `<section class="card adm-sum"><h2>📌 이번 주 요약 <small>어제까지 7일(${span(R.A, R.Y)}) · 새 방문자는 최근 4주</small></h2>
        ${lines.length ? `<ul class="adm-lines">${lines.map(([t, s, h]) => `<li class="${LINE_IC[t][1]}"><i role="img" aria-label="${LINE_IC[t][2]}">${LINE_IC[t][0]}</i><div><p>${s}</p>${h ? `<small>${h}</small>` : ''}</div></li>`).join('')}</ul>` : '<p class="adm-dim">아직 비교할 기록이 없어요.</p>'}${lost.length ? `<p class="adm-err">일부 분석(${lost.map((k) => PART[k] || k).join(' · ')})을 불러오지 못했어요. 아래에서 비어 보여도 기록이 없는 게 아니에요. <small>${esc(I.failed[lost[0]])}</small></p>` : ''}</section>
      <div class="adm-2">
        <section class="card"><h2>새 방문자는 얼마나 자리 잡나 <small>${span(R.M0, R.M1)}에 처음 온 ${nf(N.n)}대</small></h2>
          ${N.n ? `<ol class="adm-steps">${steps.map(([k, t, h]) => `<li><div><b>${t}</b><small>${h}</small></div><span>${pctOf(N[k], N.n)} ${pp(N[k], N.n, P[k], P.n)}</span><i><u style="width:${Math.round(ratio(N[k], N.n) * 100)}%"></u></i></li>`).join('')}</ol>` : '<p class="adm-dim">이 기간에 처음 온 기기가 없어요.</p>'}
          <p class="adm-dim">처음 온 뒤 7일이 다 지난 기기만 세요. ▲▼는 그 전 4주와의 차이이고, 회색이면 우연일 수 있는 정도예요.${mixNote}</p></section>
        <section class="card"><h2>이번 주에 누가 왔나 <small>${nf(W.n)}대</small></h2>
          ${W.n ? `<div class="adm-mix" role="img" aria-label="${mix.map(([, l, n]) => `${l} ${n || 0}대`).join(', ')}">${mix.filter((x) => x[2]).map(([k, , n]) => `<i class="mx-${k}" style="flex-grow:${n}"></i>`).join('')}</div>
          <ul class="adm-mixl">${mix.map(([k, l, n, p]) => `<li><i class="mx-${k}"></i><span>${l}</span><b>${nf(n)}</b><small>지난주 ${nf(p)}</small></li>`).join('')}<li class="gone"><i></i><span>이번 주엔 안 온</span><b>${nf(W.gone)}</b><small>지난주 ${nf(W.pgone)}</small></li></ul>` : '<p class="adm-dim">이번 주 방문이 없어요.</p>'}
          <p class="adm-dim">계속 오는 = 지난주에도 온 기기 · 오랜만에 온 = 전에 왔지만 지난주엔 안 온 기기 · 안 온 = 지난주엔 왔는데 이번 주엔 안 온 기기.</p>
          <h3 class="adm-h3">얼마나 자주 오나 <small>최근 4주 ${nf(frT)}대</small></h3>
          <ul class="adm-list">${fr.map((x) => `<li><span>${x.l}</span><i style="width:${x.n ? Math.max(3, ratio(x.n, frT) * 100) : 0}%"></i><b>${nf(x.n)}</b></li>`).join('')}</ul>
          ${fr[3].n && frD ? `<p class="adm-dim">단골 ${nf(fr[3].n)}대가 전체 방문의 <b>${Math.round(ratio(fr[3].days, frD) * 100)}%</b>를 차지해요.</p>` : ''}</section>
      </div>
      <section class="card"><h2>어디서 온 사람이 남나 <small>${span(R.M0, R.M1)}에 처음 온 기기</small></h2>
        ${C.length ? `<div class="div-scroll"><table class="adm-tbl adm-pages"><thead><tr><th>처음 들어온 곳</th><th>새 방문자</th><th>내 종목 넣음</th><th>다시 옴</th></tr></thead><tbody>${C.map((c) => `<tr><td>${esc(c.label)}</td><td>${nf(c.n)}</td><td>${pctOf(c.setup, c.n)}</td><td><b>${pctOf(c.ret, c.n)}</b></td></tr>`).join('')}</tbody></table></div>
        ${refs.length ? `<details class="adm-more" data-k="refs"><summary>글·사이트별로 보기</summary><div class="div-scroll"><table class="adm-tbl adm-pages"><thead><tr><th>유입 이름</th><th>새 방문자</th><th>내 종목 넣음</th><th>다시 옴</th></tr></thead><tbody>${refs.map((r) => `<tr><td>${esc(PAGE_NAME[r.ref.replace(/^page-/, '')] && /^page-/.test(r.ref) ? `소개: ${PAGE_NAME[r.ref.slice(5)]}` : r.ref)}</td><td>${nf(r.n)}</td><td>${pctOf(r.setup, r.n)}</td><td><b>${pctOf(r.ret, r.n)}</b></td></tr>`).join('')}</tbody></table></div></details>` : ''}` : '<p class="adm-dim">아직 기록이 없어요.</p>'}
        <p class="adm-dim">많이 데려온 곳과 잘 남는 곳은 다를 수 있어요. ${ENOUGH}대가 안 되는 줄은 참고만 하세요.${mixNote}</p></section>
      <section class="card"><h2>무엇을 쓴 사람이 다시 오나 <small>첫날 쓴 화면·기능별</small></h2>
        ${F.length ? `<div class="div-scroll"><table class="adm-tbl adm-pages"><thead><tr><th>첫날 쓴 것</th><th>쓴 사람</th><th>쓰면 다시 옴</th><th>안 쓰면</th></tr></thead><tbody>${F.map((x) => `<tr><td>${esc(WHERE[x.k])}${x.ok ? ` <em class="adm-ev${x.d > 0 ? ' ev-ok' : ''}">차이 뚜렷</em>` : ''}</td><td>${nf(x.n)}</td><td><b>${pctOf(x.ret, x.n)}</b></td><td>${pctOf(x.oret, x.on)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="adm-dim">쓴 기기와 안 쓴 기기가 ${FEW}대씩 모이면 비교가 나와요.</p>`}
        <p class="adm-dim">대시보드를 연 새 방문자끼리 비교해요. '차이 뚜렷' 표시가 없으면 우연일 수 있어요. 원래 관심이 많은 사람이 여러 화면을 쓰는 면도 있어서, 그 화면 덕분에 다시 왔다고 단정할 수는 없어요.${mixed ? ` '종목 입력' 두 줄에도 예시만 본 사람이 섞여 있어요.` : ''}</p></section>
      <section class="card"><h2>처음 온 주별로 얼마나 남나 <small>그 주에 처음 온 기기 중 다시 온 비율</small></h2>
        ${coRows.length ? `<div class="div-scroll"><table class="adm-tbl adm-pages adm-co"><thead><tr><th>처음 온 주</th><th>기기</th>${WK.map((k) => `<th>${k}주 뒤</th>`).join('')}</tr></thead><tbody>${coRows.map((w) => `<tr><td>${span(off(w * 7 + 6), off(w * 7))}</td><td>${nf(co[w][0])}</td>${WK.map((k) => (k > w ? '<td class="na">·</td>' : `<td${heat(co[w][k] || 0, co[w][0])}>${co[w][0] < FEW ? nf(co[w][k] || 0) + '대' : Math.round(ratio(co[w][k] || 0, co[w][0]) * 100) + '%'}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="adm-dim">처음 온 뒤 한 주가 지난 기기가 생기면 표가 나와요.</p>'}
        <p class="adm-dim">1주 뒤 = 처음 온 다음 날부터 7일 사이. 아래로 갈수록 오래된 주예요. 같은 칸끼리 비교해 위쪽(최근) 숫자가 더 크면 예전보다 사람이 더 잘 남는다는 뜻이에요. · = 아직 기간이 안 지남.</p></section>
      <h2 class="adm-div">자세한 기록</h2>`;
  }
  let insCache = null, insAt = 0;
  async function loadInsight(force) {
    if (!force && insCache && !insCache.error && Date.now() - insAt < 30 * 60000) return insCache; // 자동 새로고침(1분)마다 다시 계산하지 않는다
    try { const r = await api('/api/admin/insight'); if (r.status === 401) return null; insCache = await r.json(); } catch { insCache = { error: '연결 실패' }; }
    insAt = Date.now();
    return insCache;
  }

  let refDraft = null;
  function render(j, quiet = false) {
    act.hidden = false;
    const ri = document.getElementById('adm-ref');
    refDraft = ri ? { name: ri.value, page: document.getElementById('adm-ref-page')?.value || '' } : refDraft;
    if (quiet && document.activeElement?.closest?.('.adm-ref')) return; // 링크 이름을 입력하는 중이면 자동 새로고침으로 덮지 않는다
    const today = j.days.find((d) => d.day === j.today) || { visitors: 0, views: 0, newbies: 0 };
    const yd = j.days.at(-1)?.day === j.today ? j.days.at(-2) : j.days.at(-1);
    const dev = Object.fromEntries((j.devices || []).map((d) => [d.device, d.n]));
    const devTot = (dev.m || 0) + (dev.d || 0) || 1;
    const me = j.me || {};
    const excluded = me.excluded ?? store.get('cw.noCount') === 'true';
    const lg = Object.fromEntries((j.langs || []).map((x) => [x.lang, x.n]));
    const langPct = Math.round(((lg.en || 0) / ((lg.en || 0) + (lg.ko || 0) || 1)) * 100);
    const fails = j.authFails || [], failN = fails.reduce((a, f) => a + f.n, 0), lockedNow = fails.some((f) => f.locked);
    lastStats = j;
    const opened = new Set([...main.querySelectorAll('details[open][data-k]')].map((d) => d.dataset.k)); // 펼쳐 둔 칸은 자동 새로고침 뒤에도 그대로
    main.innerHTML = `
      <section class="adm-kpis">
        <div class="card k"><span>오늘 방문자</span><b>${nf(today.visitors)}</b><small>신규 ${nf(today.newbies)} · 어제 ${nf(yd?.visitors)}</small></div>
        <div class="card k"><span>오늘 조회수</span><b>${nf(today.views)}</b><small>페이지를 연 횟수</small></div>
        <div class="card k"><span>지금 보는 중</span><b>${nf(j.liveNow)}</b><small>최근 5분 안에 연 기기</small></div>
        <div class="card k"><span>최근 7일</span><b>${nf(j.week)} ${delta(j.week, j.prevWeek)}</b><small>지난 7일 ${nf(j.prevWeek)} · 재방문 ${nf(j.returning)}</small></div>
        <div class="card k"><span>누적 방문자</span><b>${nf(j.total.visitors)}</b><small>${j.total.since ? `${esc(j.total.since)}부터` : '집계 시작 전'} · 조회 ${nf(j.total.views)}</small></div>
        <div class="card k"><span>휴대폰 비율</span><b>${Math.round(((dev.m || 0) / devTot) * 100)}%</b><small>최근 7일 · PC ${nf(dev.d)} · 영어 화면 ${langPct}%</small></div>
      </section>
      ${insightHtml(j.insight)}
      <section class="card">
        <h2>최근 30일 <small class="adm-leg"><i class="u"></i>방문자 <i class="v"></i>조회수</small></h2>
        ${bars(j.days, j.today)}
        <div class="adm-row"><span class="adm-dim">최근 7일 신규 ${nf(j.weekNew)} ${delta(j.weekNew, j.prevWeekNew)} · 지난 7일 신규 ${nf(j.prevWeekNew)}</span><button type="button" class="btn-ghost sm" id="adm-csv">CSV 내려받기</button></div>
      </section>
      <section class="card" id="adm-fb"><h2>💬 고객 문의 · 개선 제안 ${j.feedbackCount?.new ? `<em class="fb-badge">새 글 ${nf(j.feedbackCount.new)}</em>` : ''}</h2><div id="adm-fb-body">${feedbackHtml(j.feedback, j.feedbackCount)}</div></section>
      <section class="card" id="adm-game"><h2>🎮 게임 아이디 <small>파이어 생존기 랭킹</small></h2><div id="adm-game-body">${gameHtml()}</div></section>
      <section class="card"><h2>인기 종목 <small>관심 종목에 새로 추가한 종목</small></h2><div id="adm-picks">${picksCard(j)}</div></section>
      <div class="adm-2">
        <section class="card"><h2>유입 채널 <small>최근 30일 · 어디서 들어왔나</small></h2>${channelsHtml(j.refs30)}</section>
        <section class="card"><h2>검색 노출 <small>구글·네이버 등록 점검</small></h2>${seoHtml()}</section>
      </div>
      <section class="card"><h2>소개·검색 페이지 조회 <small>최근 30일 · 페이지를 연 횟수</small></h2>${pagesHtml(j.pages, j.today, j.insight?.landing)}</section>
      <div class="adm-2">
        <section class="card"><h2>시간대별 방문 <small>최근 7일</small></h2>${hourBars(j.hours)}</section>
        <section class="card"><h2>서비스 상태 <small>지금 이 화면에서 확인</small></h2><ul class="adm-health" id="adm-health"></ul>
          <div class="adm-row"><span class="adm-dim">데이터가 안 나오는 곳이 있으면 여기서 먼저 확인해요.</span><button type="button" class="btn-ghost sm" id="adm-health-run">다시 확인</button></div></section>
      </div>
      <section class="card"><h2>유입 추적 링크 만들기</h2>
        <p class="adm-dim">블로그 글·SNS마다 다른 이름을 붙인 링크를 쓰면 아래 '유입 경로'에서 어디서 몇 명이 왔는지 따로 보여요.</p>
        <div class="adm-ref"><input id="adm-ref" placeholder="예: blog-msty, insta-1004" maxlength="40" autocomplete="off" aria-label="유입 이름">
          <select id="adm-ref-page" aria-label="열 페이지"><option value="">대시보드</option><option value="dividend">배당금 계산기 소개</option><option value="portfolio">배당 포트폴리오 계산기 소개</option><option value="bonus">성과급 계산기 소개</option><option value="fire">퇴사 계산기 소개</option><option value="updates">업데이트 소식</option><option value="about">사이트 소개</option><option value="en">영어 소개</option><option value="crcl">서클 소개</option></select></div>
        <div class="adm-ref-out" id="adm-ref-out"></div>
      </section>
      <div class="adm-2">
        <section class="card"><h2>오늘 어디서 왔나</h2>${listHtml(j.refsToday, 'ref')}</section>
        <section class="card"><h2>신규 방문 유입 경로 <small>최근 7일</small></h2>${listHtml(j.refs7, 'ref')}</section>
        <section class="card"><h2>국가 <small>최근 7일</small></h2>${listHtml(j.countries, 'country', regionName)}</section>
        <section class="card"><h2>많이 쓰는 화면·기능 <small>최근 7일 · 그날 한 번이라도 연 기기</small></h2>${listHtml(j.uses || [], 'k', (k) => USE_NAME[k] || k)}</section>
      </div>
      <section class="card"><h2>날짜별 <small>최근 14일 · 이벤트 날 표시</small></h2>${daysHtml(j)}</section>
      <div class="adm-2">
        <section class="card"><h2>화면 오류 <small>최근 7일 · 방문자 화면에서 난 오류</small></h2>
          ${(j.errors || []).length ? `<ul class="adm-errs">${j.errors.map((e) => `<li><code>${esc(e.msg)}</code><small>${nf(e.n)}회 · ${e.days}일 · 마지막 ${esc(new Date(e.last_at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }))}</small></li>`).join('')}</ul>` : '<p class="adm-dim">✅ 최근 7일 동안 보고된 오류가 없어요.</p>'}
        </section>
        <section class="card"><h2>보안 <small>최근 7일</small></h2>
          <p class="adm-sec ${failN ? (lockedNow ? 'bad' : 'warn') : 'ok'}">${failN ? `⚠️ 관리자 키를 틀린 시도 <b>${nf(failN)}회</b> (IP ${nf(fails.reduce((a, f) => a + f.ips, 0))}곳)${lockedNow ? ' · 지금 잠긴 IP 있음' : ''}` : '✅ 관리자 키를 틀린 시도가 없어요.'}</p>
          ${fails.length ? `<ul class="adm-list adm-plain">${fails.map((f) => `<li><span>${md(f.day)} (${wd(f.day)})</span><span class="adm-dim">${nf(f.ips)}곳 · 마지막 ${esc(new Date(f.last_at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }))}</span><b>${nf(f.n)}</b></li>`).join('')}</ul>` : ''}
          <p class="adm-dim">키를 ${j.lockRule?.fails || 8}번 틀린 IP는 ${j.lockRule?.minutes || 30}분 동안 잠겨요. 본인이 아닌데 시도가 많으면 관리자 키를 새로 바꿔 주세요(Cloudflare 비밀값).</p>
          <ul class="adm-checks">
            <li>✅ 보유 정보·관심 종목은 서버에 없음(각 기기 브라우저에만)</li>
            <li>✅ 다른 사이트에서 API 끌어다 쓰기 차단 · IP당 분당 호출 제한</li>
            <li>✅ 보안 헤더(CSP·HSTS·클릭재킹 차단) · 관리자 페이지 검색 노출·캐시 안 함</li>
            <li>✅ 추가 종목 AI 요약 하루 상한(사용량 폭주 방지)</li>
          </ul>
        </section>
      </div>
      <section class="card adm-set">
        <h2>이 기기</h2>
        <label class="chk"><input type="checkbox" id="adm-nocount" ${excluded ? 'checked' : ''}> 이 기기에서 연 방문은 집계하지 않기</label>
        <p class="adm-me">${excluded ? '✅ 통계에서 <b>빠져 있어요</b>' : '⚠️ 통계에 <b>포함돼요</b>'} · 이 기기 방문 기록 ${nf(me.days)}일 · ${nf(me.views)}회${me.last ? ` (마지막 ${md(me.last)})` : ''}${j.excludedDevices ? ` · 통계에서 뺀 기기 ${nf(j.excludedDevices)}대` : ''}<br><small>체크하면 이 기기의 <b>지난 기록까지</b> 위 숫자에서 바로 빠지고, 앞으로의 방문도 기록하지 않아요. 휴대폰·PC는 각각 다른 기기라 기기마다 이 화면에서 한 번씩 체크해 주세요.</small></p>
        <p class="note">방문자 = 하루 동안 사이트를 연 기기 수(한국 시간 기준). 같은 사람도 휴대폰·PC는 따로 세고, 브라우저 저장소를 지우면 새 방문자로 셉니다. 유입 경로는 블로그 등 다른 사이트의 주소, 또는 링크 끝의 <b>?ref=이름</b> 값이에요. 예: <code>https://my-fire-portfolio.pages.dev/?ref=blog</code> · 기준 시각 ${esc(new Date(j.at).toLocaleString('ko-KR'))}</p>
      </section>`;
    for (const d of main.querySelectorAll('details[data-k]')) d.open = opened.has(d.dataset.k);
    document.getElementById('adm-csv')?.addEventListener('click', () => downloadCsv(j));
    document.getElementById('adm-pages-csv')?.addEventListener('click', () => downloadPagesCsv(j));
    document.getElementById('adm-health-run')?.addEventListener('click', runHealth);
    document.getElementById('adm-ref')?.addEventListener('input', refLink);
    document.getElementById('adm-ref-page')?.addEventListener('change', refLink);
    if (refDraft) { document.getElementById('adm-ref').value = refDraft.name; document.getElementById('adm-ref-page').value = refDraft.page; }
    refLink();
    if (quiet && healthHtml) document.getElementById('adm-health').innerHTML = healthHtml; else runHealth(); // 자동 새로고침 때는 지난 확인 결과 유지
    runSeo();
    resolveNames([...new Set([...(j.picks || []), ...(j.picksAll || [])].map((r) => r.sym))]).then((changed) => { const el = document.getElementById('adm-picks'); if (changed && el) el.innerHTML = picksCard(j); });
    document.getElementById('adm-nocount').addEventListener('change', async (ev) => {
      const on = ev.target.checked;
      ev.target.disabled = true;
      store.set('cw.noCount', on ? 'true' : 'false');
      btnState('loading');
      try { const t0 = Date.now(); await api(`/api/admin/exclude?vid=${myVid()}&on=${on ? 1 : 0}`); await load(false, true); await new Promise((ok) => setTimeout(ok, Math.max(0, 600 - (Date.now() - t0)))); btnState('done'); } catch { btnState('fail'); }
    });
  }

  btn.addEventListener('click', () => load());
  main.addEventListener('click', async (ev) => {
    const pk = ev.target.closest('[data-pickall]');
    if (pk && lastStats) { pickAll = pk.dataset.pickall === 'true'; store.set('cw.admPickAll', String(pickAll)); document.getElementById('adm-picks').innerHTML = picksCard(lastStats); document.querySelector(`[data-pickall="${pickAll}"]`)?.focus(); return; }
    const ff = ev.target.closest('[data-fbf]');
    if (ff) { fbFilter = ff.dataset.fbf; const box = document.getElementById('adm-fb-body'); if (box && lastStats) box.innerHTML = feedbackHtml(lastStats.feedback, lastStats.feedbackCount); return; }
    const ga = ev.target.closest('[data-game]');
    if (ga) { gameAct(ga); return; }
    const fa = ev.target.closest('[data-fbid]');
    if (fa) {
      if (fa.dataset.fbs === 'hidden' && !confirm('이 문의를 목록에서 숨길까요? (지우지는 않아요)')) return;
      fa.disabled = true;
      try { await api(`/api/admin/feedback?id=${fa.dataset.fbid}&status=${fa.dataset.fbs}`); await load(false, true); } catch { fa.disabled = false; }
      return;
    }
    const b = ev.target.closest('[data-copy]');
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = '✓ 복사됨'; } catch { b.textContent = '복사 실패'; }
    setTimeout(() => { b.textContent = '복사'; }, 1500);
  });
  document.getElementById('adm-logout').addEventListener('click', () => { store.del(KEY); loginForm('로그아웃했어요.'); });
  load();
  setInterval(() => { if (!document.hidden && store.get(KEY)) load(false, true); }, 60000);
})();
