# Fire Portfolio 업데이트 기록

실제 사이트(https://my-fire-portfolio.pages.dev)에 배포할 때마다 한 줄씩 쌓이는 기록이에요.

- **버전 이름**: `v연.월.일-그날 몇 번째` (예: `v2026.10.05-1`). GitHub 저장소의 **Tags**에서 같은 이름으로 그 시점 코드를 볼 수 있어요.
- **이 버전 보기**: Cloudflare가 배포마다 남겨 두는 고정 주소예요. 그때 화면을 그대로 열어 볼 수 있어요(블로그 캡처용). 이 주소에서는 방문 집계를 하지 않고, 화면 위에 TEST 표시가 떠요.
- 공개 '업데이트 소식' 페이지(/updates)에는 v2026.10.05-1 이후의 새 기능·화면 변경만 나가요. 줄 끝에 `<!-- internal -->`를 붙인 항목과 그 전 기록은 이 파일에만 남아요.
- 배포는 `python deploy.py test`로 먼저 확인한 뒤 `python deploy.py prod`로 올려요. prod 배포 때 아래 **다음 배포** 칸이 새 버전 이름으로 바뀌고 태그가 붙어요.

## 다음 배포

<!-- 다음 실제 배포에 들어갈 변경을 여기에 적는다. 비워 두면 커밋 제목으로 채운다. -->

## v2026.12.31-1 — 2026-12-31

[이 버전 보기](https://52cff2af.my-fire-portfolio.pages.dev) · 커밋 `8596ee5`

- 홈의 '파이어 생존기' 카드에 참가한 아이디의 시즌 수익률이 지금 가격으로 보여요(전에는 참가한 뒤에도 0.0%로 멈춰 있었어요) <!-- EN The FIRE Survivor card on Home now shows your joined ID's season return at current prices. It used to stay at 0.0% after you joined. -->

## v2026.12.29-1 — 2026-12-29

[이 버전 보기](https://cfecb8eb.my-fire-portfolio.pages.dev) · 커밋 `0ef7067`

- 새 화면 '파이어 생존기'(/game): 가상의 1억원으로 실제 미국·한국 주식과 ETF를 사고팔아 20억원을 모으는 모의투자 게임. 총자산에 따라 칭호·옷·장소가 바뀌어요. 혼자 하면 기록은 휴대폰 브라우저에만 저장돼요 <!-- EN New: 'FIRE Survivor' (/game), a pretend trading game. Start with a pretend ₩100M, trade real US and Korean stocks and ETFs, and aim for ₩2B. Your title, outfit and scene change with your total assets. Solo progress is saved only in your browser. -->
- 홈의 '퇴사까지·배당금·세금' 아래에 게임 입구 추가: 하던 기록이 있으면 내 칭호와 수익률이 보이고, '홈 화면 편집'에서 옮기거나 숨길 수 있어요 <!-- EN Added a game shortcut on Home below FIRE · Dividends · Tax. If you have a saved game it shows your title and return. Move or hide it in Customize Home. -->
- 파이어 생존기 랭킹: 이메일·비밀번호 없이 아이디만 정하면 모두 1억원에서 시작해 시즌 수익률로 겨뤄요. 되찾기 코드를 적어 두면 다른 휴대폰에서도 이어서 할 수 있어요 <!-- EN FIRE Survivor ranking: pick an ID (no email or password), start at ₩100M like everyone else, and compete on season return. Keep your recovery code to continue on another phone. -->
- 파이어 생존기 달력: 랭킹에 참가하면 매달 25일 월급이 들어오고 1일에 월세를 내요. 한 달에 한 번 깜짝 경조사도 생겨요. 안 내면 평판이 떨어지거나 빨간딱지가 붙고, 세 장이 모이면 파산하고, 같은 아이디로 재도전 리그에서 다시 시작해요. 다른 사람들이 무엇을 골랐는지도 볼 수 있어요 <!-- EN FIRE Survivor calendar: once you join the ranking, your paycheck arrives on the 25th and rent is due on the 1st, plus one surprise life event a month. Skip a payment and you lose reputation or get a red tag; three red tags means bankruptcy, and you can start over with the same ID in the comeback league. You can also see what everyone else chose. -->
- 게임 아이디와 기록은 '내 아이디 관리'에서 직접 지울 수 있고, 개인정보 처리방침과 이용 안내에 게임 내용을 추가했어요 <!-- EN You can delete your game ID and data yourself under Manage my ID, and the privacy policy and terms now cover the game. -->
- 파이어 생존기 주문 화면을 실제 주식 앱처럼 바꿨어요. 왼쪽에서 가격을 고르고, 금액이나 비율을 정한 뒤 '매수' '매도'를 누르면 돼요. 살 때도 팔 때도 그 순간의 현재가로 체결돼요 <!-- EN FIRE Survivor orders now work like a real trading app: pick a price on the left, set an amount or percentage, then tap Buy or Sell. Orders fill at the current price. -->
- 파이어 생존기 왼쪽 위에 '나가기'를 추가해 Fire Portfolio로 바로 돌아올 수 있어요 <!-- EN Added an Exit button at the top left of FIRE Survivor to go straight back to Fire Portfolio. -->
- 파이어 생존기 첫 화면과 이야기에서는 아래 메뉴를 숨겨 처음 온 사람이 이야기를 놓치지 않게 했고, 헷갈리던 '연습 도구'를 없앴어요 <!-- EN The bottom menu now stays hidden on FIRE Survivor's title and story screens so newcomers don't skip the story by accident, and the confusing practice tools are gone. -->
- 게임을 실제 사이트에 다시 공개: worker/game-open.js 스위치를 켬. 한국 주식도 늦은 호가 대신 현재가로 체결(순위가 불공정해지는 문제 해결) <!-- internal -->

## v2026.12.27-2 — 2026-12-27

[이 버전 보기](https://5423951a.my-fire-portfolio.pages.dev) · 커밋 `0a06c94`

- 게임(파이어 생존기)을 실제 사이트에서 잠시 내림: 홈 입구·/game·게임 서버를 닫고 업데이트 소식에서도 숨김. 기록 저장소는 그대로. 12월 28일 점검 뒤 worker/game-open.js 스위치로 다시 연다 <!-- internal -->

## v2026.12.27-1 — 2026-12-27

[이 버전 보기](https://1cd93a10.my-fire-portfolio.pages.dev) · 커밋 `df9b191`

- 관리자 화면에서 불편한 게임 아이디를 순위표에서 가릴 수 있게 추가 <!-- internal -->
- 게임 악용 막기: 돌려 쓴 욕설 거르기, 순위표에서 신고(세 사람이면 자동으로 이름 가림), 같은 인터넷·브라우저의 정식 랭킹 참가 한 주 세 번, 몰릴 때 새 참가부터 멈춤, 관리자 화면에 오늘 사용량 <!-- internal -->

## v2026.12.25-5 — 2026-12-25

[이 버전 보기](https://1c20c75b.my-fire-portfolio.pages.dev) · 커밋 `eda8ef2`

- USDC 화면의 달러 스테이블코인 목록이 정해 둔 11개 대신 공급량 상위 15개를 자동으로 보여 줘요. 새로 커진 코인도 알아서 들어와요 <!-- EN The dollar stablecoin list now shows the 15 largest by supply automatically, so fast-growing coins appear on their own. -->

## v2026.12.25-4 — 2026-12-25

[이 버전 보기](https://290b9a90.my-fire-portfolio.pages.dev) · 커밋 `48c025d`

- USDC 화면의 달러 스테이블코인 목록이 공급량이 많은 순서로 나와요. 공급량이 바뀌면 순서도 바로 따라 바뀌어요 <!-- EN The dollar stablecoin list on the USDC tab is now ranked by supply, and the order updates as supply changes. -->

## v2026.12.25-3 — 2026-12-25

[이 버전 보기](https://f0dc4a1a.my-fire-portfolio.pages.dev) · 커밋 `3467c95`

- 뉴스 화면 맨 위에 '이슈 한눈에'가 생겼어요. 모든 종목의 최근 2주 기사를 실적, 계약, 규제 같은 이슈별로 묶고 지금 상태를 한 줄로 보여 줘요 <!-- EN The News tab now opens with an “at a glance” card for every stock: the last two weeks of stories grouped by topic, with a one-line status. -->
- 영어 기사 제목의 한국어 번역과 한 줄 요약이 다시 나와요 <!-- EN Korean translations of headlines and one-line summaries are back. -->
- 뉴스에서 소송 참가자 모집 광고와 시세 페이지를 걸러내고, 남의 회사 보도자료를 '공식 발표'에서 제외 <!-- internal -->
- AI 모델(qwen3-30b)이 11/20 종료돼 요약·번역이 멈췄던 문제 수정, 모델이 종료되면 다음 모델로 자동 전환 <!-- internal -->

## v2026.12.25-2 — 2026-12-25

[이 버전 보기](https://430d3921.my-fire-portfolio.pages.dev) · 커밋 `7013f03`

- 홈의 '퇴사까지'가 바로 보여요. 마지막 시세로 먼저 계산해 보여 주고, 새 시세가 오면 바꿔요 <!-- EN Road to FIRE now shows right away on the home screen, using the last prices first and updating when new ones arrive. -->
- 종목을 6개 넘게 추가하면 일부 시세가 비어 '퇴사까지'가 계산되지 않던 문제 수정(서버가 한 번에 물어볼 수 있는 수를 넘김) <!-- internal -->
- 아래 '지금 종목'에 CRCA를 골라도 CRCL로 나오던 표시 수정 <!-- internal -->

## v2026.12.25-1 — 2026-12-25

[이 버전 보기](https://ae72eb5f.my-fire-portfolio.pages.dev) · 커밋 `045ad79`

- 새로고침할 때마다 '국채 금리를 받지 못했어요'라고 뜨던 문제 수정(서버가 모은 금리를 사용) <!-- internal -->
- 시세 제공처(Nasdaq)가 응답하지 않을 때 '퇴사까지' 시세가 늦게 뜨던 문제 개선, 한국 보유 종목은 저장된 가격을 먼저 보여 주기 <!-- internal -->

## v2026.12.24-2 — 2026-12-24

[이 버전 보기](https://f5efad5a.my-fire-portfolio.pages.dev) · 커밋 `dac39b5`

- 관리자 화면: '이번 주 요약'이 SQLITE_ERROR로 안 나오던 문제 수정(소개 페이지 조회 표가 없어도 나머지 분석은 보이게, 표가 없으면 빈 표를 스스로 만들기) · 인기 종목을 '최근 30일 / 전체 기간'으로 골라 보기 <!-- internal -->
- 오류 수정: 인터넷이 끊겼을 때 안내 화면의 앱 아이콘이 깨져 보이던 문제 <!-- internal -->

## v2026.12.24-1 — 2026-12-24

[이 버전 보기](https://f12b4c82.my-fire-portfolio.pages.dev) · 커밋 `0e35028`

- 관리자 화면: 맨 위에 '이번 주 요약'(방문이 왜 늘고 줄었는지·다시 오는 비율·잘 남는 유입 경로), 새 방문자가 자리 잡는 비율, 방문자 구성, 유입 경로별·첫날 쓴 화면별 재방문, 처음 온 주별 재방문 표 추가(새로 모으는 개인 정보 없음) <!-- internal -->
- 방문 통계: 예시 포트폴리오만 본 기기를 '보유 종목 입력'으로 세던 문제 수정 · 짧은 유입 이름(dc·naver·x)을 SNS·커뮤니티로 분류 · 네이버·다음·구글 점검 로봇 제외 <!-- internal -->

## v2026.12.23-2 — 2026-12-23

[이 버전 보기](https://e3f95b28.my-fire-portfolio.pages.dev) · 커밋 `5930623`

- 오류 수정: 미국 종목 가격 시각이 가끔 '2026-12-23T12:07:37.000Z'처럼 보이던 문제 · 인터넷이 끊겼을 때 '다시 시도'가 눌리지 않던 문제 · 장 마감 뒤 3개월 차트 등에서 마지막 하루가 빠지던 문제 <!-- internal -->

## v2026.12.23-1 — 2026-12-23

[이 버전 보기](https://147fa709.my-fire-portfolio.pages.dev) · 커밋 `c1735d4`

- 최근 큰 소식을 종목 뉴스 화면과 홈 요약에 모았어요. 인수·합병, 상장폐지, 큰 계약처럼 중요한 공시가 나오면 자동으로 들어가고, 서클·스페이스X·삼성전자 등 13개 종목은 원문을 확인한 소식도 함께 보여 줘요. <!-- EN Recent big news now sits in each stock's News tab and the Home summary. Major filings such as mergers, delistings and large contracts are added automatically, and 13 stocks also show items checked against the originals. -->
- 가격 차트에 실적 발표일을 E로 표시하고, 차트 아래에 지난 실적 때 주가가 얼마나 움직였는지 보여 줘요. <!-- EN Price charts now mark earnings days with an E, and a line below shows how the stock moved on past earnings. -->
- 홈의 '올해 내 투자 결산'을 오른쪽 위 ×로 닫을 수 있어요. 닫으면 계속 숨겨지고, 다시 보고 싶으면 '홈 화면 편집'에서 되돌려요. <!-- EN You can now close the year-in-review card with ×. It stays hidden, and you can bring it back from “Customize Home”. -->
- 영어 이름·티커로 종목을 찾을 때 검색이 안 되던 문제를 고쳤어요. <!-- EN Searching stocks by English name or ticker works again. -->
- 비어 있던 기관 보유 비율·증권사 목표가·내부자 거래·다음 실적 발표 예상일이 다시 보여요. 회사가 아직 발표하지 않은 날짜는 짐작한 날짜라고 알려 드려요. <!-- EN Institutional ownership, analyst targets, insider trades and the next earnings date are showing again. Dates the company has not confirmed are marked as estimates. -->
- 목표가 알림: Nasdaq 자료가 막혀도 다른 자료로 확인해 보냄 · 옵션 자료(CBOE)가 막히면 '옵션 없음'이라고 잘못 말하지 않고 카드를 숨김 <!-- internal -->
- 공시 요약이 덜 만들어졌을 때 쉬지 않고 8번 연달아 부르던 문제 수정 · 옵션 카드에 '502'만 보이던 문제 수정 · 조비·아처 비교 종목에서 이름이 바뀐 BLDE를 EVEX로 교체 · 확인용 서버 tools/devserver.mjs · 예시 화면(PC 폭)에서 유명 투자자 카드가 계속 로딩이던 문제 수정 <!-- internal -->
- GitHub Actions 배포(PC 없이 테스트·실제 배포), 화면 자동 점검 도구(tools/screencheck.mjs), 저장소 CLAUDE.md 추가 <!-- internal -->

## v2026.11.22-4 — 2026-11-22

[이 버전 보기](https://bcc1b99f.my-fire-portfolio.pages.dev) · 커밋 `1f1af73`

- 차트 가격표(천장·바닥·평단·목표·지금 가격)가 차트를 가리지 않게 오른쪽 가격축 폭을 가장 긴 가격표에 맞춤(afterFit) <!-- internal -->

- 직접 추가한 종목(NVDA·SOXL 등)이 내 종목 목록과 홈 위쪽에서 'N'·'S' 같은 글자로만 보이던 문제를 고쳤어요. 이제 검색할 때처럼 실제 로고로 보여요. <!-- EN Stocks you added (NVDA, SOXL and more) sometimes showed just a letter instead of their logo in My stocks and at the top of Home; they now show the real logo, as in search. -->

- 차트를 누르면 뜨던 말풍선 대신, 차트 바로 위 한 줄에 그 날의 시가·고가·저가·종가·거래량이 나와요. 차트를 가리지 않고, 누른 곳에는 세로 점선과 가격표만 보여요. <!-- EN Tapping the chart no longer pops a box over it — the candle's open, high, low, close and volume show in a line just above the chart, with a crosshair and price tag on the chart. -->
- 종목 관리와 홈 화면 편집에서 ▲▼로 순서를 바꿀 때 목록이 맨 위로 튀지 않아요. <!-- EN Reordering with ▲▼ in Manage stocks and Customize Home no longer jumps back to the top. -->

- 차트 위에 한 줄 요약이 생겼어요: 천장까지 몇 %, 평단 회복까지 몇 %, 바닥까지 몇 %를 한눈에 볼 수 있어요. 아래에 받쳐 줄 가격대가 없으면 '1년 최저 근처'처럼 알려 줘요. <!-- EN A one-line summary now sits above the chart: how far to the ceiling, to break even and to the floor. If there is no support level below, it tells you (e.g. near 1-year low). -->
- 차트 오른쪽 끝에 지금 가격 가격표가 붙어요(오르면 빨강, 내리면 파랑). <!-- EN The current price now has its own tag at the right edge of the chart. -->
- 떨어지는 종목이 '삼각 수렴'이나 '저항선 돌파'로 잘못 나오던 추세 판단을 고쳤어요. 이제 하락 추세로 바르게 보여요. <!-- EN Fixed falling stocks sometimes being labelled as a triangle or a breakout; they now show as a downtrend. -->

## v2026.11.22-3 — 2026-11-22

[이 버전 보기](https://45351fd1.my-fire-portfolio.pages.dev) · 커밋 `1d40b66`

- 차트의 천장·바닥 가격대, 내 평단, 목표가 선 오른쪽 끝에 가격표(예: 천장 $52.10)가 붙어 몇 달러인지 바로 보여요. <!-- EN Floor/ceiling levels, your average cost and target lines now carry a price tag at the right edge (e.g. Ceiling $52.10). -->

## v2026.11.22-2 — 2026-11-22

[이 버전 보기](https://d1de46ac.my-fire-portfolio.pages.dev) · 커밋 `73d04c3`

- 차트에 내 평단(실선)과 목표가(보라 점선)를 함께 그려요. 범례에서 지금 수익률과 목표가까지 남은 %를 바로 볼 수 있어요. <!-- EN Charts now show your average cost (solid line) and target price (purple dashed line), with your P/L and distance to target in the legend. -->
- 홈 종목 칸에 3개월 추세 화살표(↗ 오름 · ↘ 내림 · → 옆걸음)가 붙어요. <!-- EN Home stock tiles show a 3-month trend arrow (↗ up · ↘ down · → sideways). -->
- 내 종목 알림에 52주 신고가·신저가, 거래량 급증(평소의 3배 이상)이 추가됐어요. <!-- EN Alerts for your stocks now include 52-week highs/lows and volume spikes (3× normal or more). -->
- 바이낸스에 24시간 선물이 있는 미국 종목은 모두 바이낸스 가격으로 밤낮·주말 없이 움직여요(NVDA·TSLA·SOXL 등). <!-- EN US stocks with a 24-hour Binance contract (NVDA, TSLA, SOXL and more) now update around the clock, weekends included. -->
- 두 손가락 확대·이동이 더 부드러워졌어요. <!-- EN Pinch zoom and panning are smoother. -->

## v2026.11.22-1 — 2026-11-22

[이 버전 보기](https://2a01f830.my-fire-portfolio.pages.dev) · 커밋 `40027de`

- 🧭 가격 차트 위에 '추세 한눈에'가 생겼어요. 1개월·3개월·1년 추세(상승·하락·횡보 등)와 이동평균 정배열·역배열을 한 줄로 바로 보여 줘요.
<!-- EN Price charts now open with "Trend at a glance": the 1-month, 3-month and 1-year trend plus whether the moving averages are stacked up or down -->
- 〰️ 차트에 주요 가격대(노란 점선)가 생겼어요. 여러 번 닿고 돌아선 가격 중 지금 가격 바로 아래(바닥)와 바로 위(천장)를 보여 주고, '가격대' 버튼으로 켜고 끌 수 있어요.
<!-- EN Charts show key price levels (yellow dotted): the floor just below and the ceiling just above the current price, where the price turned several times. Toggle with "Levels" -->
- 🔔 내 종목에 추세 신호가 생기면 사이트에 들어왔을 때 알려 줘요. 3개월 지지선 이탈·저항선 돌파, 이동평균 정배열·역배열 전환이 생긴 날 알림함과 안내 메시지로 보여 줘요.
<!-- EN Trend alerts for your stocks: when one falls below its 3-month support, breaks above resistance, or its moving averages flip, you'll see it in 🔔 when you open the site -->
- 🤏 두 손가락으로 차트를 벌리고 좁히는 확대·축소가 훨씬 부드러워졌어요. 천천히 벌려도 손가락을 따라 커지고, 손가락 사이에 있던 캔들이 그대로 그 자리에 머물러요.
<!-- EN Pinch-to-zoom on charts is much smoother: it follows your fingers even when you pinch slowly, and the candles between your fingers stay put -->
- 🕒 밤·주말에 서클·스페이스X처럼 24시간 거래되는 종목의 등락률이 마지막 정규장 종가(주말이면 금요일 종가) 기준으로 맞게 나와요. 그동안은 그 전날(목요일) 종가와 비교해서 금요일 등락분까지 함께 들어가 있었어요.
<!-- EN At night and on weekends, the daily change for 24-hour names like Circle and SpaceX now uses the latest regular-session close (Friday's close on weekends) instead of the close before it -->
- 시세(Nasdaq) 장 마감(Closed) 때 secondaryData가 없으면 regularClose = 지금 가격(예전엔 현재가−변동 = 그 전날 종가) · bnDay 기준: 정규장 중 prevClose, 그 밖에는 regularClose · CRCA 추정도 같은 기준 · 두 손가락 확대를 touch 이벤트로(시작 구간 기준 절대 배율, preventDefault) <!-- internal -->

## v2026.11.21-1 — 2026-11-21

[이 버전 보기](https://2caae9e5.my-fire-portfolio.pages.dev) · 커밋 `2fc11c9`

- 📈 가격 차트에 추세선이 자동으로 그려져요. 고점들을 잇는 저항선(초록 점선)과 저점들을 잇는 지지선(빨강 점선)을 그리고, 차트 위에 '상승 추세·하락 추세·횡보·삼각 수렴'과 '저항선 돌파·지지선 이탈', 지금 가격에서 지지선·저항선까지 몇 %인지 보여 줘요. '추세선' 버튼으로 켜고 끌 수 있어요.
<!-- EN Price charts now draw trendlines automatically: resistance (green dashed) along the highs and support (red dashed) along the lows, with a label above the chart — uptrend, downtrend, sideways or narrowing, plus breakouts — and how far the price is from each line. Toggle them with the "Trendlines" button -->
- 🗓️ 가격 차트에 '전체' 기간이 생겼어요. 상장 이후 모든 기간을 월봉으로(상장한 지 3년이 안 된 종목은 주봉으로) 볼 수 있어요.
<!-- EN Price charts get an "All" range: the whole history since listing in monthly candles (weekly for stocks listed less than 3 years ago) -->
- 🔍 가격 차트를 확대·축소할 수 있어요. ＋/－ 버튼이나 두 손가락으로 벌리고 좁혀서 크기를 바꾸고, 확대한 상태에서 옆으로 밀면 지난 구간을 볼 수 있어요. 추세선도 보이는 구간에 맞춰 다시 그려요. 두 번 누르거나 '원래대로'를 누르면 처음 화면으로 돌아가요.
<!-- EN Zoom into price charts: use the ＋/－ buttons or pinch, then swipe sideways to look back. Trendlines redraw for the visible stretch. Double-tap or press "Reset" to go back -->
- 추세선: 봉우리·골짜기(좌우 k봉, k=봉 수/18) + 최근 k봉의 최고·최저 → 가장 높은 고점(낮은 저점) 이후 점들의 위·아래 볼록 껍질 마지막 변, 기울기 ÷ 가격 범위 15% 기준으로 판단 · /api/chart r=all(Yahoo max를 받아 toBars로 묶음: 3년 이상 월봉·아니면 주봉 — Yahoo가 종목마다 월·주·일 간격을 섞어 줌), 차트 캐시 키 ohlc4 <!-- internal -->
- 추세선이 이미 만난 경우(지지선 > 저항선) 꼭짓점까지만 긋고 꼭짓점 기준 돌파·이탈로 표시 · 한국 종목 '1일' 차트를 한국 날짜로 자름(미국 날짜로 잘라 오후 1시간만 보이던 문제) · 꼭대기가 최근 k봉 안이면 꼭대기 뒤 모든 봉으로 저항선(하이닉스 전체 저항선 +178% 문제) · 종목 확인(knownSym)에 Yahoo 시세 확인 추가(ETF가 SEC 목록에 없어 테스트에서 '알 수 없는 종목'), 캐시 키 symok v=3 <!-- internal -->

## v2026.11.19-2 — 2026-11-19

[이 버전 보기](https://7d78999e.my-fire-portfolio.pages.dev) · 커밋 `954f825`

- 💼 유명 투자자: 투자자 목록이 묶음(유명 투자자 / 기관·국부펀드·연기금)마다 신고 금액이 큰 순서로 정렬돼요. 주식 분할한 종목은 분할을 반영해 늘림·줄임을 계산해요(예: 노르웨이 국부펀드 KLAC '+696%' → 실제로는 20% 줄임, 무바달라 APH '−12%' → 실제로는 56% 줄임). 늘림·줄임은 주가가 아니라 보유 주식 수 기준이라는 설명도 넣었어요.
<!-- EN Gurus: the investor list is now sorted by reported value within each group (famous investors / institutions & funds). Share changes now account for stock splits (e.g. Norway's fund on KLAC: shown as +696%, actually trimmed 20%); the note now says changes are in number of shares, not price -->
- 13F: 상위 종목에 이번·지난 분기 주식 수(sh·ps) 저장 → Yahoo 분할 기록(3일 캐시)으로 두 분기 말 사이 분할 비율 반영(주식 수나 주당 가격이 1.4배 넘게 바뀐 종목만 확인, 지난 금액 pv 저장), CUSIP만 바뀐 같은 티커는 '신규+전량 매도' 대신 한 종목으로, 형식 바뀜(ver 3)으로 전체 다시 수집 <!-- internal -->

## v2026.11.19-1 — 2026-11-19

[이 버전 보기](https://b44c8d7e.my-fire-portfolio.pages.dev) · 커밋 `938eeb5`

- 🆕 앤트로픽(ANT)이 11월 19일 Nasdaq에 상장했어요. 종목 추가 화면 맨 위 '새로 상장한 종목'에서 바로 넣을 수 있고, 종목 화면에서 공모가($83) 대비 몇 % 올랐는지 보여 줘요. 가격은 바이낸스 24시간 가격이라 미국 장이 닫혀 있을 때도 움직임을 볼 수 있어요.
<!-- EN Anthropic (ANT) listed on Nasdaq on Nov 19. Add it straight from "Newly listed" at the top of Manage stocks; its page shows the change vs. the $83 IPO price, using the 24-hour Binance price so you can follow it even while the US market is closed -->
- 🔧 CRCA 등 일부 종목 가격이 가끔 비어 보이던 문제를 고쳤어요.
<!-- EN Fixed prices (e.g. CRCA) sometimes showing blank -->
- 🔧 일부 종목의 '비싼가 싼가(밸류에이션)'·손익계산서·공시 요약·사업 현황이 11월 16일 무렵부터 새로 바뀌지 않거나, TSLA 같은 종목이 가끔 '알 수 없는 종목'으로 나오던 문제를 고쳤어요.
<!-- EN Fixed valuation, income statement, filing summaries and business updates for some stocks not refreshing since around Nov 16, and well-known stocks like TSLA sometimes showing as "unknown stock" -->
- 시세: Nasdaq이 동시 요청 중 1~3종목을 빈손으로 주던 것을 → 못 받은 종목만 0.3초 뒤 재시도, 그래도 없으면 Yahoo 시세(장전·장후 포함)로 대체 · 그래도 비면 실제로 받은 지 30분 안의 직전 값만 유지(since, 서버·화면 모두) · 늦게 도착한 오래된 응답은 무시 <!-- internal -->
- SEC CIK 찾기: browse-edgar(count=1 거절·웹페이지 응답으로 바뀜) → SEC 공식 company_tickers.json(하루 한 번), 실패로 저장된 빈 CIK 캐시 버림(v=2) · 종목 확인(knownSym): Nasdaq이 빈손이면 SEC 목록으로 한 번 더, '없는 종목'은 1시간→10분만 기억 <!-- internal -->

## v2026.11.17-1 — 2026-11-17

[이 버전 보기](https://2442cab2.my-fire-portfolio.pages.dev) · 커밋 `cb6c608`

- 💼 홈 › 시장에 '유명 투자자' 탭이 생겼어요. 워런 버핏·피터 틸·빌 애크먼·캐시 우드 등 유명 투자자 17명과 국민연금·한국은행·한국투자공사·노르웨이 국부펀드·사우디 국부펀드 등 기관 12곳이 분기마다 SEC에 신고하는 13F 보고서로 어떤 종목을 얼마나 담았는지 원 그래프와 비중(%)으로 보여 줘요. 목록에서 고르면 어떤 사람·기관인지 짧은 소개도 나오고, 지난 분기 대비 신규·늘림·줄임·전량 매도, 내 관심 종목을 담은 투자자도 보여 줘요. 종목 화면의 기관 보유 현황에도 그 종목을 가진 유명 투자자·기관이 나와요.
<!-- EN New "Gurus" tab under Home › Market: see what 17 famous investors (Warren Buffett, Peter Thiel, Bill Ackman, Cathie Wood…) and 12 institutions (Korea's National Pension Service, Norway's wealth fund, Saudi PIF…) hold, from their quarterly SEC 13F filings — a donut chart with % weights, a short profile of each, and new, added, trimmed and sold-out positions vs. last quarter. It also lists who owns your watchlist stocks, and each stock's institutional-holders card now shows the famous investors and funds holding it -->
- 13F: 수집기 collector/gurus.mjs(SEC EDGAR 13F-HR·수정본 반영, 천 달러 단위로 적는 회사 보정, CUSIP→티커는 OpenFIGI·state에 저장, 3시간마다 확인·제출 번호 같으면 재사용) → data/gurus.json · /api/gurus(10분 캐시) · 탭을 열 때만 받음 <!-- internal -->
- 영어 화면 어색한 문구 수정: 'Prior (시각) vs' → 'vs previous (시각)', 공매도 'vs prior trading day', 목표가 '+x% vs price $y' <!-- internal -->

## v2026.11.15-1 — 2026-11-15

[이 버전 보기](https://580af0e0.my-fire-portfolio.pages.dev) · 커밋 `d18f848`

- ⚡ 실적 AI 요약과 '회사 약속' 카드가 훨씬 빨리 떠요(2~3초 → 거의 바로). 처음 여는 화면의 데이터도 절반 가까이 줄였어요.
<!-- EN The earnings AI summary and the company-promises card now load almost instantly (down from 2–3 seconds), and the first screen downloads about half as much data -->
- 속도: /api/earnsum·/api/promises 완성 응답 저장(readyCache: 10분/30분 뒤 뒤에서 갱신, 대기·확인 중·번역 전 응답은 저장 안 함, 예약 작업은 저장 없이 직접 생성) · /api/data 15분 기록을 최근 26시간치만(623KB→287KB) · 바이낸스 같은 요청 3초 안 한 번만 <!-- internal -->

- 🛠️ 관리자: 소개·검색용 페이지(/stablecoin · /daily · /calendar · /money-flow · /dividend-etf 등)를 연 횟수를 페이지별·날짜별로 집계해 '소개·검색 페이지 조회' 표(오늘·7일·30일·신규)와 날짜별 CSV로 보여 줌. 익명 방식 그대로(기기 무작위 ID · 페이지 이름만). /daily/날짜 페이지의 유입 경로가 '직접 방문'으로 빠지던 것도 'page-daily'로 바로잡음. 적용 전에 `stats/migrate-6.sql` 한 번 실행 필요 <!-- internal -->
- 🛠️ 관리자: '날짜별' 표에 FOMC 결정 날·서클 주간 공시 기준일을 표시하고 '이벤트 날 평균 vs 평소 날 평균'(방문·신규·영어 비율) 한 줄 추가. 날짜별 영어 화면 비율, 업데이트 소식 카드가 보인 기기 → '전체 보기'를 누른 기기 수(하루 한 번), '많이 쓰는 화면·기능'(최근 7일)을 다시 보여 줌. 소개 페이지도 화면 언어를 기록(대시보드 언어가 우선). CSV에 같은 열 추가. 수집기: 지난 35일 안의 FOMC 날짜도 함께 내보냄 <!-- internal -->

## v2026.11.13-2 — 2026-11-13

[이 버전 보기](https://04983927.my-fire-portfolio.pages.dev) · 커밋 `3eb6915`

- 🔮 서클 실적 탭 맨 위에 '이번 분기 미리보기'가 생겼어요. 날마다 USDC 유통량과 국채 금리로 이번 분기 준비금 이자수익을 추정해서, 실적 발표 전에 전분기보다 늘지 줄지 미리 볼 수 있어요(지난 분기 오차도 함께 보여 줘요).
<!-- EN Circle's Earnings tab now opens with "This quarter so far": an estimate of this quarter's reserve income built from daily USDC supply and T-bill rates, so you can see before the report whether it is tracking above or below last quarter (with how close the method got in past quarters) -->
- 💰 준비금 이자수익 카드에 코인베이스 등 파트너 몫을 뺀 '서클 몫'과 다음 FOMC 금리 결정 날짜(한국 시간)를 넣었어요.
<!-- EN The reserve income card now shows Circle's share after Coinbase and other partners, plus the date of the next Fed rate decision -->
- 📈 스테이블코인 카드에 USDC 점유율 추이 그래프를 넣었어요.
<!-- EN The stablecoin card now has a chart of USDC's market share over time -->
- 🔔 USDC가 하루에 10억 달러 넘게 발행·소각되거나 1년 최고치를 찍으면 알림함에 알려 줘요.
<!-- EN The notification bell now flags days when more than $1B of USDC is minted or burned, and when supply hits a 1-year high -->
- 💵 USDC 카드의 서클 공시 유통량에 지난주 공시 대비 변화가 함께 나와요(매주 기록이 쌓이면서 보여요).
<!-- EN The weekly Circle disclosure note on the USDC card now shows the change from the previous week once a second week is recorded -->
- 수집기: 13주 국채 금리를 2025-06부터 모두 보관(분기 추정용), 전체 달러 스테이블코인 일별 기록·서클 주간 공시 유통량·연준 FOMC 일정을 함께 수집. 실적 데이터에 서클 유통·거래 비용(매출 − 영업비용 − 영업이익 − 기타 원가, SEC 값) 추가 <!-- internal -->

## v2026.11.13-1 — 2026-11-13

[이 버전 보기](https://1c162b0d.my-fire-portfolio.pages.dev) · 커밋 `1e67262`

- 📈 서클·스페이스X·템퍼스의 실시간 등락률을 '전날 종가 대비'로 바꿨어요. 보유 현황·증권사 앱과 같은 숫자가 나와요(가격은 그대로 24시간 실시간).
<!-- EN The live change % for Circle, SpaceX and Tempus is now measured against the previous close — the same number your holdings and brokerage apps show (the price itself is still live around the clock) -->
- 💵 USDC 카드에 서클 공식 사이트의 공시 유통량(주 1회)을 함께 보여 줘요. 실시간 숫자와 왜 조금 다른지도 적어 뒀어요.
<!-- EN The USDC card now also shows the weekly "in circulation" figure from Circle's website, with a note on why it differs slightly from the live number -->
- 🎯 옵션 카드 맨 위에 결론 한 줄이 생겼어요. "옵션 시장은 11/20까지 ±8% 안에서 움직일 걸로 봐요"처럼 숫자 표를 읽기 전에 바로 알 수 있어요.
<!-- EN The options card now opens with a one-line takeaway — the move the market expects by the nearest expiry and where calls and puts are piled up -->
- 📰 서클 뉴스 '전체'에서 코인 업계 뉴스는 하루 4건만 보여요. 쏟아지는 코인 기사에 밀리던 서클 소식·공시가 먼저 보여요(나머지는 '암호화폐' 탭).
<!-- EN Circle's "All" news list now shows only 4 crypto-industry stories a day, so Circle news and filings are no longer buried (the rest is under the Crypto filter) -->
- 💰 '비싼가 싼가'·경쟁사 비교가 금융주에서도 맞게 나와요. 소파이·슈왑·마스터카드·JP모건처럼 숫자가 틀리거나 비어 있던 종목을 고쳤어요.
<!-- EN "Cheap or expensive?" and the peer table are now correct for financial stocks (SoFi, Schwab, Mastercard, JPMorgan and others that showed wrong or missing figures) -->
<!-- internal --> - 밸류에이션 정확성: 주주총회 안내문(DEF 14A)에 단위가 틀리게 붙은 숫자 제외(SCHW 4분기 순이익 −64억 → 25억, PER 87.9 → 14.9), 금융사 매출은 전체 순매출 기준(SOFI PSR 32.9 → 4.3, JPM 매출 없음 → 있음), 순이익 항목이 다른 회사 보완(MA PER 없음 → 33.7), 16년 전 주식 수를 쓰던 V는 값을 비움(PER 8.4는 틀린 값), 지분 일부만 상장된 회사(IBKR)는 PSR 숨김
<!-- internal --> - 뉴스 제목 번역에 이름 표기 검사: Nvidia가 '네이버', Binance가 '빔인스'로 옮겨진 번역은 버리고 원문 제목을 보여 줌(요청에 표기 사전도 같이 넣음)
<!-- internal --> - 뉴스 제목 번역 금액 검사: "$270M"을 '27억 달러'로 옮긴 번역(실제 2.7억)은 버림
<!-- internal --> - 한동안 아무도 안 본 뒤 처음 열면 서버가 저장해 둔 몇 시간 전 시세를 먼저 주던 것 → 화면이 4초 뒤 새 값으로 한 번 더 받음
<!-- internal --> - 매출원가가 없는 회사(증권사·은행)는 뜻 없는 '매출총이익률 100%' 대신 순이익률 표시 · '매출 100원' 막대에서 영업 밖 수익이 있을 때 '순이익'이 두 번 나오던 이름 정리 · 사업 현황 자동 요약 EPS를 실적 카드와 같은 값으로 · 내 수익률 카드에서 모두 내렸을 때 '가장 덜 내린 종목'
<!-- internal --> - 영어 실적 요약이 만들어지지 않던 문제: 추가 기능 AI 몫(250)이 매일 오전에 바닥나 번역을 못 했음 → 번역은 420까지 허용. 코인 업계 뉴스 요약은 하루 사용량 150 이후엔 서클 관련 기사만(제목 번역은 계속)
<!-- internal --> - 한국 재무 자동 갱신(dart-sync) 고침: 접속이 끊기면 통째로 실패하던 것 → 그 회사만 건너뛰고 다음에 다시, 받은 만큼은 바로 반영, 지난 분기는 받아 둔 값 재사용(요청 500번 → 80번), 4개씩 동시에(1분 300번 제한), DART가 응답을 끊으면 20번 실패 뒤 멈춤

## v2026.11.09-1 — 2026-11-09

[이 버전 보기](https://2ceafdf8.my-fire-portfolio.pages.dev) · 커밋 `e24a31f`

- 🌐 영어 화면에서도 실적 AI 요약과 컨퍼런스콜 핵심이 영어로 나와요.
<!-- EN Earnings AI summaries and earnings-call highlights now appear in English on the English screen -->
<!-- internal --> - 실적 EPS를 회사 발표문 표의 희석 EPS로 먼저 보여 주고, 나스닥 값이 다르면 '조정 EPS'로 따로 표시(애플 2.10 vs 2.05)
<!-- internal --> - 많이 보는 종목(사이트 인기 종목 + 자주 찾는 44개)의 사업별 매출·핵심 지표를 서버가 미리 만들어 둠 — 30분마다 2종목 확인, 한 번에 하나만 생성, AI 하루 한도 안에서만

## v2026.11.08-1 — 2026-11-08

[이 버전 보기](https://1764624f.my-fire-portfolio.pages.dev) · 커밋 `6f5e543`

- ✈️ 조비 FAA 인증 현황을 3분기 주주서한(11/4) 숫자로 바꿨어요. 1~3단계 모두 완료, 마지막 5단계는 Joby 25%·FAA 14%예요. FAA 조종사 인증 비행은 2027년 상반기 예정이에요.
<!-- EN Joby's FAA certification card now uses the Q3 letter (Nov 4): Stages 1–3 are complete and Stage 5 is at 25% (Joby) / 14% (FAA). For-credit TIA flights with FAA pilots are expected in 1H 2027 -->
- 📊 '사업 현황'에 3분기 실적을 넣었어요: 테슬라·알파벳·팔란티어·리커전·삼성전자·SK하이닉스·현대차·기아·현대글로비스, 그리고 템퍼스. 플러그파워는 예비 실적을 먼저 보여 줘요.
<!-- EN Business snapshots now include Q3 results for Tesla, Alphabet, Palantir, Recursion, Samsung Electronics, SK hynix, Hyundai, Kia, Hyundai Glovis and Tempus. Plug Power shows its preliminary numbers for now -->
- 📊 '사업 현황'이 이제 새 분기 실적을 스스로 정리해요. 실적 발표가 나오면 서버가 공시·회사 발표문을 읽어 매출·영업이익과 주요 소식을 바로 보여 주고, 'AI 정리' 표시를 붙여요. 직접 추가한 다른 종목도 발표문에서 사업별 매출과 핵심 지표(인도량·가입자·이익률 등)를 찾아 보여 줘요. 숫자는 발표문에 그대로 있는 것만 써요.
<!-- EN Business snapshots now update themselves: when a company reports a new quarter, the server reads its filing or press release and shows revenue, operating income and key news right away, marked as AI-summarized. Stocks you add yourself now get a business mix and key metrics (deliveries, subscribers, margins and more) picked from their releases too. Only numbers found in the release are used -->
<!-- internal --> - 조비 주주서한 차트 모양이 바뀌어 인증 수치를 자동으로 못 읽던 문제 수정(서버)

## v2026.11.05-3 — 2026-11-05

[이 버전 보기](https://2dfb9a0f.my-fire-portfolio.pages.dev) · 커밋 `1b73091`

<!-- internal --> - 영어 화면에서 일부 설명(애널리스트·기관 보유·뉴스 요약 제목·신용 용어)이 반쯤 번역되던 문제 수정
- 🎙️ 한국 종목도 실적 발표 뒤 '컨퍼런스콜 핵심'을 보여 줘요. 한국 회사는 녹취록을 공개하지 않아 경영진 발언 뉴스로 AI가 정리하고, 뉴스가 늘면 다시 정리해요.
<!-- EN Korean stocks now get an "Earnings call" summary too — built from news on management's comments, since Korean companies don't publish transcripts -->
- 🌐 영어 화면에서 한국 종목 이름이 영어로 나와요(예: 삼성전자 → Samsung Electronics).
<!-- EN In English mode, Korean stocks now show their English names (e.g. Samsung Electronics) -->
<!-- internal --> - 실적 발표 직후 Nasdaq이 예상 EPS를 실제 값처럼 넣어 두는 동안(10일 안) 그 값을 실적 표·알림에 쓰지 않게
<!-- internal --> - AI 요약 문장 끝을 해요체로 맞춤(가끔 '~합니다'로 나오던 것)
<!-- internal --> - 영어 화면 '새로 업데이트됐어요' 카드가 항목마다 한 줄씩 적은 영어 설명(EN 주석)을 못 읽어 한국어로 나오던 문제 수정

## v2026.11.05-2 — 2026-11-05

[이 버전 보기](https://1eba5149.my-fire-portfolio.pages.dev) · 커밋 `f83bfeb`

- 🔧 화면을 다듬고 작은 문제를 고쳤어요.
<!-- internal --> - 업데이트 소식 갱신
<!-- internal --> - 기본 한국 종목 실적 요약은 추가 종목 AI 상한에 막히지 않게

## v2026.11.05-1 — 2026-11-05

[이 버전 보기](https://32ab5e69.my-fire-portfolio.pages.dev) · 커밋 `f8b22c4`

- 옆으로 밀 때 화면이 손가락을 따라 움직이고, 넘어갈 탭 이름이 옆에서 들어와요(처음 한 번은 살짝 움직여 알려 줘요)
<!-- EN Swiping now moves the screen with your finger and shows the next tab's name sliding in (with a one-time hint) -->
- 마지막 탭(뉴스)에서 더 밀면 Home으로, Home에서 반대로 밀면 뉴스로 돌아가요
<!-- EN Swiping past the last tab (News) wraps around to Home, and the other way too -->
- AI 요약(실적 3줄 요약·컨퍼런스콜·공시 요약)을 서버가 30분마다 미리 만들어 둬요 — 종목을 열 때 '요약 만드는 중'이 보이지 않고, 준비된 요약만 나타나요
<!-- EN AI summaries (earnings, earnings calls, filings) are now prepared in advance every 30 minutes, so you no longer see "writing the summary" when opening a stock -->
- 속보 알림을 닫기 쉬워졌어요: 큰 '닫기' 버튼, 위·옆으로 밀기, 카드 바깥 누르기 모두 닫혀요
<!-- EN Breaking-news alerts are easier to dismiss: a bigger Close button, swipe up or sideways, or tap outside -->
- 한국 재무 자동 받기가 시간 제한 전에 스스로 멈추고 다음 날 이어 받도록 <!-- internal -->

## v2026.11.04-1 — 2026-11-04

[이 버전 보기](https://4e8ad7c4.my-fire-portfolio.pages.dev) · 커밋 `c301df4`

- 화면을 좌우로 밀어서 아래 탭(Home · 차트 · 실적 · 뉴스)을 넘길 수 있어요
<!-- EN Swipe left or right to move between the bottom tabs (Home · Chart · Earnings · News) -->
- 실적 요약 아래에 '🎙️ 컨퍼런스콜 핵심'이 붙어요 — 회사 전망(가이던스)·경영진이 강조한 점·걱정거리를 녹취록 요점으로 정리하고, 녹취록이 나오기 전엔 뉴스로 먼저 보여 줘요
<!-- EN An "Earnings call" section now follows the earnings summary — guidance, management highlights and concerns from the call transcript (news first, until the transcript is out) -->
- 실적 요약의 EPS를 화면과 같은 기준(Finviz)으로 맞췄어요 <!-- internal -->
- 영어 화면에서 AI 요약(한국어)이 단어마다 엉뚱하게 바뀌던 문제를 고쳤어요 <!-- internal -->

- 실적 발표 직후에도 '실적 3줄 요약'이 보도자료 기준 최신 분기로 나와요(애플·AMD처럼 숫자 정리가 늦은 종목도)
<!-- EN Earnings 3-line summaries now appear right after the release, using the press-release quarter even when official figures lag -->
- 요약 문장 다듬기: 뉴스에 없는 내용은 줄을 비우고, 앞이 잘린 문장은 걸러요 <!-- internal -->
- DART 하루 요청 한도에 걸리면 바로 멈추고 기존 값을 지키도록 <!-- internal -->

## v2026.11.03-4 — 2026-11-03

[이 버전 보기](https://667904d6.my-fire-portfolio.pages.dev) · 커밋 `4e70277`

- 🇰🇷 한국 종목 잠정 실적 반영: 회사가 금감원 DART에 '영업(잠정)실적'을 공시하면 3시간 안에 돈의 흐름·실적 AI 요약·사업 현황이 새 분기로 바뀌어요(분기보고서보다 한 달쯤 빨라요). 잠정 실적이라는 표시와 함께 보여 줘요.
<!-- internal --> tools/dart_prelim.py + .github/workflows/dart-prelim.yml(3시간마다, 공시 서식 표 해석 · 회사가 적은 증감율로 검산 · 연결 우선 · 정정 처리) → KV krprelim:<0~31 칸> · 서버 krIstmt/한국 earnsum이 네이버보다 새 분기면 잠정 실적 사용 · 워커 배포 필요
<!-- EN
- Korean preliminary results: when a company files preliminary earnings with DART, the money flow, AI earnings summary and business snapshot switch to the new quarter within 3 hours (about a month before the quarterly report), marked as preliminary.
-->

## v2026.11.03-3 — 2026-11-03

[이 버전 보기](https://f2043440.my-fire-portfolio.pages.dev) · 커밋 `c268b29`

- 🇰🇷 한국 종목도 실적 AI 요약이 자동으로 만들어져요: 네이버 증권에 새 분기 실적이 올라오면 매출·영업이익 증감과 관련 뉴스로 3줄 요약을 만들고, 실적 탭 맨 위(일주일)와 사업 현황 '분기별 주요 소식'에 남겨요.
<!-- internal --> earnsum 한국 경로(handleKrEarnSum: 네이버 분기 실적 + 한국 뉴스, krseen 첫 발견일 = 발표일, 분기 말 100일 넘으면 새로 안 만듦) · krinfo 본 종목 KV krwatch · 3시간 크론 fillKrSums(4개씩 순환) · 워커 배포 필요
<!-- EN
- Korean stocks now get an automatic AI earnings summary too: when Naver Finance posts a new quarter, a 3-line summary of revenue and operating income changes plus related news appears at the top of the earnings tab (for a week) and in "What happened each quarter".
-->

## v2026.11.03-2 — 2026-11-03

[이 버전 보기](https://5040cf63.my-fire-portfolio.pages.dev) · 커밋 `14d1036`

- 🗂️ 사업 현황의 '분기별 주요 소식'이 자동으로 쌓여요: 실적이 나오면 하루 뒤 AI가 발표 숫자와 뉴스로 요약을 만들어 분기마다 남겨요(직접 정리한 13개 종목 밖의 미국 종목도).
- 📜 이용 안내·면책(/terms)과 개인정보 처리방침(/privacy) 페이지를 만들고, 화면 맨 아래에 데이터 출처·AI 요약·상표에 대한 안내를 더했어요.
- 📱 앱 준비: 홈 화면·앱 아이콘을 안드로이드 모양에 맞게 다듬고, 인터넷이 끊겼을 때 빈 화면 대신 안내가 나와요.
<!-- internal --> earnsum 응답에 hist(KV bizhl:<종목>, 최근 8분기) · 워커 3시간 크론 fillEarnSums(발표 18시간~6일, 한 번에 4개) · manifest id·maskable·192 아이콘·start_url ?ref=app · sw.js 이동 실패 시 offline.html · 서비스 워커 상시 등록(로드 4초 뒤) · 워커 배포 필요
<!-- EN
- "What happened each quarter" now builds up automatically: a day after each release, AI writes a summary from the reported numbers and news and keeps it per quarter — for US stocks beyond the 13 hand-checked ones too.
- New Terms & disclaimer (/terms) and Privacy policy (/privacy) pages, plus a note at the bottom about data sources, AI summaries and trademarks.
- App-ready: icons shaped for Android home screens, and an offline notice instead of a blank screen when there is no connection.
-->

## v2026.11.03-1 — 2026-11-03

[이 버전 보기](https://811b58d1.my-fire-portfolio.pages.dev) · 커밋 `614ed4c`

- 📊 실적 발표 직후에도 실적 카드가 바로 새 분기로 바뀌어요(SEC 분기보고서·Nasdaq 표가 며칠 늦어도 발표문 숫자로 먼저 채움).
<!-- EN
- Right after a release the earnings card switches to the new quarter, using the earnings release before the 10-Q and Nasdaq tables catch up.
-->
- 서버: Nasdaq이 잠깐 응답하지 않으면 EPS 예상·발표일을 직전 값으로 유지(빈 채로 며칠 남던 문제) · 실적 공시 직후 발표문을 못 읽으면 20분 뒤 다시 읽고 알림 목록(earnlive)의 매출·순이익도 채움 · 워커 배포 필요 <!-- internal -->

## v2026.10.31-2 — 2026-10-31

[이 버전 보기](https://e4f799ba.my-fire-portfolio.pages.dev) · 커밋 `cee8580`

- 🔎 실적 숫자 정확성 점검: 회사 회계 기준 EPS와 시장 예상과 비교하는 '조정 EPS'를 나눠 보여 줘요(일회성 이익이 큰 분기에 두 값이 크게 달라요). 회계연도가 다른 회사(애플·엔비디아 등)의 분기가 두 번 나오거나 분기 이름이 한 칸 밀리던 문제, 애플 최근 1년 매출이 부풀려져 PSR이 낮게 나오던 문제를 고쳤어요. 적자 회사의 돈의 흐름에 순손실과 영업 밖 손익도 함께 나와요.
<!-- internal --> secQuarterly 반기 역산 시 35일 안 분기 있으면 만들지 않음(secq v=3) · buildEarnings 분기 말일 20일 안 합치기(canon), Nasdaq EPS → epsAdj(swr4) · qLabel 말일−45일 · 100원 막대 최대 잔여 반올림 · 스페이스X 지난 보호예수 문구 · AI 실적 요약 지침 강화(earnsum2)
<!-- EN
- Earnings accuracy pass: reported (GAAP) EPS and the "adjusted EPS" used against estimates are now shown separately; fixed duplicate quarters and shifted quarter names for companies with non-calendar fiscal years (Apple, NVIDIA…), and Apple's trailing revenue that made its P/S look too low. Loss-making companies' money flow now also shows net loss and non-operating items.
-->

## v2026.10.31-1 — 2026-10-31

[이 버전 보기](https://ceef82aa.my-fire-portfolio.pages.dev) · 커밋 `6155f4d`

- 워커: 데이터 멈춤 디스코드 알림(⚠️ 데이터 확인 필요) 끔 — 멈추면 조용히 수집만 깨우고 결과를 KV kick:last에 기록 · 워커 배포 필요 <!-- internal -->
- 💸 **돈의 흐름**(새 기능): 실적 탭에서 '매출 100원이 어디로 갔나'(원가 40원 · 연구개발 16원 … 순이익 21원)를 막대 하나로 먼저 보여 주고, 그 아래 흐름도로 매출이 원가·영업비용·세금으로 나가고 얼마가 순이익으로 남는지 단계별로 보여 줘요. 남은 돈(이익)은 초록, 나간 돈(비용)은 항목마다 다른 색이에요.
- 📢 실적 발표가 나오면 바로 반영돼요: 서버가 5분마다 미국 SEC의 새 실적 공시를 확인해서, 내 종목 실적이 나오면 실적 숫자와 흐름도를 곧바로 새로 받아요(휴대폰·PC를 켜 두지 않아도). 실적 알림을 켠 종목은 폰 알림과 🔔 알림 목록에도 '매출·순이익'이 함께 와요.
- 💸 적자 회사도 돈의 흐름이 나와요: '매출 + 영업손실 → 쓴 돈 → 어디에 썼나'로 왜 적자인지 보여 주고, 맨 위에 '비용이 매출의 몇 배 · 가장 큰 비용'을 한 줄로 알려 줘요. 평가이익이 큰 회사(비트코인 보유 등)는 한 줄씩 목록으로 보여 줘요.
- 💸 한국 종목도 돈의 흐름이 나와요: 실적이 나오면 네이버 증권 분기 실적(매출·영업이익·순이익)으로 바로 보여 주고, 금감원 DART 분기보고서가 나오면 매출원가·판관비·법인세까지 나눠 보여 줘요.
<!-- internal --> tools/dart_sync.py(PC, 매주 월) → fnlttSinglAcntAll 최근 분기 손익(새 보고서만, tools/cache/dart_is.json) → KV iskr:<칸> · 서버 krIstmt: DART가 최신이면 DART, 아니면 네이버
- 📊 종목의 실적 탭에서 '실적' 카드가 맨 위로 올라왔어요. 실적이 나오면 사업 현황의 '분기별 주요 소식' 맨 위에 새 분기 숫자와 요약이 자동으로 붙고, 실적 카드의 AI 3줄 요약은 발표 뒤 일주일만 보여요.
- 🔥 퇴사까지 탭의 '보유 정보 수정'이 맨 위로 올라왔어요(추가 매수 뒤 바로 고칠 수 있게).
- 📈 차트를 눌러 뜬 설명 상자는 차트 밖을 누르면 닫혀요.
- '10-Q 원문(10/29)' 같은 링크가 중간에서 줄바꿈되지 않게, 종목 칩의 '실적' 표시와 좁은 화면의 숫자·표 제목이 칸을 넘지 않게 정리했어요.
<!-- internal --> 워커 cron(*/5) earnWatch: EDGAR 최신 8-K 목록 + 발표일 ±1일 종목은 회사별 목록 → 2.02 공시면 보도자료 손익계산서 해석(표·글자 흐름 둘 다, 검산·1년 전 매출 대조 통과분만) → KV istmt3:/earnlive · /istmt(없으면 Nasdaq 분기 손익) · /earnlive?s=내 종목만 · 감시 목록 KV earnwatch(실적을 본 미국 종목 30일) · 워커 배포 필요
<!-- EN
- Where the money went (new): the earnings tab shows where every $100 of revenue went (cost, R&D, marketing… and what's left as profit) in one bar, then a step-by-step flow chart from revenue to net income. Profit is green; each cost has its own color.
- New earnings show up right away: the server checks SEC filings every 5 minutes, so when one of your stocks reports, the numbers and the flow chart refresh on their own — no need to keep your phone or PC on. Stocks with earnings alerts also get a push with revenue and net income.
- The earnings card now sits at the top of a stock's earnings tab. New results are added automatically to "What happened each quarter", and the AI summary on the earnings card stays for a week after the release.
- "Edit holdings" is now at the top of the FIRE tab.
- Korean stocks get the flow too: right after results from Naver Finance (revenue, operating and net income), then split into cost of sales, SG&A and tax once the DART quarterly report is out.
- Loss-making companies now get the flow too: revenue + operating loss → total costs → where it went, with a one-line reason (costs as a multiple of revenue and the biggest cost).
- Tapping outside a chart closes its info bubble.
- Short links like "10-Q filing (10/29)" no longer break across lines, and the earnings tag, numbers and table headers fit on narrow screens.
-->

## v2026.10.27-4 — 2026-10-27

[이 버전 보기](https://0dc74775.my-fire-portfolio.pages.dev) · 커밋 `a65370c`

- 🆚 경쟁사 표에서 종목을 누르면 그 종목 화면이 바로 열려요(관심 종목에 없으면 추가돼요).
- 🔔 실적 발표 전날·당일 카드에 '이번에 확인할 회사 약속'이 함께 나와요.
- 첫 화면을 막던 로고 목록(약 30KB)을 따로 받게 해 처음 열 때 조금 더 빨라졌어요. <!-- internal -->
- 💰 한국 종목도 '비싼가 싼가'가 나와요(금감원 DART 분기 재무 기준).
<!-- internal --> tools/dart_sync.py(PC 작업 스케줄러, 매주 월) → KV valkr:<칸> · 서버는 KV + Yahoo 주가. DART가 Cloudflare 접속을 막아 서버에서 직접 부르지 않음.
<!-- EN
- Korean stocks now get "Cheap or expensive?" too (quarterly financials from DART).
- Tap a ticker in the competitor table to open that stock (it is added to your list if needed).
- The earnings-eve card now lists the company promises to check this time.
-->

## v2026.10.27-3 — 2026-10-27

[이 버전 보기](https://22647739.my-fire-portfolio.pages.dev) · 커밋 `116607a`

- 📋 '한눈에 보기'를 접으면 제목과 펼치기 버튼만 남아요(처음엔 접힌 상태). 펼친 상태는 기억해요.
<!-- EN
- "At a glance" now folds down to just its title and a Show button (folded by default); your choice is remembered.
-->

## v2026.10.27-2 — 2026-10-27

[이 버전 보기](https://a204a259.my-fire-portfolio.pages.dev) · 커밋 `6c99458`

- 💰 **비싼가 싼가**(새 기능): 실적 탭에서 지금 주가가 그 회사의 지난 몇 년(PER, 적자면 PSR)과 비교해 싼 편인지 비싼 편인지 막대 하나로 보여 줘요. 한눈에 보기에도 한 줄 나와요.
- 🆚 **경쟁사와 비교**(새 기능): 같은 업종 회사 4곳과 1년 주가·매출 성장·PER·PSR을 한 표로 비교해요.
- 🔍 **왜 움직였나**(새 기능): 가격 차트 아래에 최근 3개월 중 크게 오르내린 날이 나오고, 누르면 그날 뉴스를 보여 줘요.
<!-- internal --> /api/valuation(SEC companyfacts + Yahoo 주봉 5년, 분할 반영 시가총액) · /api/movenews(구글 뉴스 after:/before:) — 둘 다 AI 없음. runAI 하루 사용량 상한(AI_UNITS_PER_DAY 500, 추가 종목은 250에서 먼저 멈춤).
<!-- EN
- Cheap or expensive? (new): the earnings tab shows where today's PER (or PSR when loss-making) sits within the company's own last few years.
- vs competitors (new): one table comparing 1-year price change, sales growth, PER and PSR with four same-industry companies.
- Why did it move? (new): below the price chart, the biggest daily moves of the last 3 months — tap one to see that day's news.
-->
- 📋 '기업 한눈에 보기'를 접을 수 있어요: 처음엔 두 줄(사업·주가)만 보이고 'n개 더 보기'로 펼쳐요. 펼친 상태는 기억해요. 차트까지 덜 내려가도 돼요.
<!-- EN
- "At a glance" now starts folded to two lines (business and price); tap "Show more" to open it. Your choice is remembered, so the chart sits higher on the screen.
-->

## v2026.10.27-1 — 2026-10-27

[이 버전 보기](https://ae5336d1.my-fire-portfolio.pages.dev) · 커밋 `69e7f8e`

- 화면 위 '일부 데이터 지연'·'일부 항목 실패' 경고를 없앴어요. 맨 위에는 'n분 전 업데이트'만 보여요. <!-- internal -->
- ⚡ 다시 열 때 더 빨라요: 화면 파일을 폰에 저장해 두고, 바뀐 파일만 새로 받아요. <!-- internal -->
<!-- internal --> build.py: assets 바로 아래 js·css·json 주소에 ?v=<내용 해시> 자동 부착 + _headers에 1년 immutable 캐시 · index.html에 cdn.jsdelivr.net preconnect.
<!-- EN
- Removed the "Some data delayed" / "Some items failed" notes from the top bar. <!-- internal -->
- Faster repeat visits: page files are kept on your phone and only changed files are downloaded again. <!-- internal -->
-->

## v2026.10.25-6 — 2026-10-25

[이 버전 보기](https://bec320c5.my-fire-portfolio.pages.dev) · 커밋 `593892c`

- 📋 **기업 한눈에 보기**(새 기능): 종목을 고르면 첫 화면 맨 위에 그 회사가 무엇으로 돈을 버는지, 지금 주가 위치(52주 범위·과열 여부), 최근 실적, 다음 실적 발표일, 애널리스트 목표가, 업황, 최근 소식이 한 줄씩 정리돼요. 줄을 누르면 자세한 카드로 바로 가요.
- 🗂️ 실적 탭을 '무엇으로 돈을 버나 → 회사별 핵심 지표 → 실적 → 회사 약속 → 업황 → 공시 요약' 순서로 정리했어요.
- 줄바꿈 정리: 360·390 폭 한국어·영어 전 화면과 공개 페이지를 검사해, 단어 가운데에서 줄이 바뀌던 증권사·내부자 이름 칸을 고쳤어요(tools/wrapcheck.js). <!-- internal -->
<!-- internal --> renderGlance()/glanceRows(): 기존 자료만(AI 없음), 자료 없는 줄 숨김 · 1년 전 매출 500만 달러 미만·±300% 넘으면 % 대신 금액 · BUILTIN 4종목 회사 설명은 GL_ABOUT · index.html view-searn 카드 순서 변경.
<!-- EN
- Company at a glance (new): the first screen of every stock now starts with what the company does, where the price sits (52-week range, RSI), latest results, next earnings date, analyst targets, the industry and the latest news. Tap a line to jump to the details.
- The earnings tab now reads business → key metrics → results → promises → industry → filings.
-->

## v2026.10.25-5 — 2026-10-25

[이 버전 보기](https://8953b8d0.my-fire-portfolio.pages.dev) · 커밋 `b13730e`

- 고배당 ETF 키트에서 SCHD 제외(분배율 약 3.9%, 배당성장 ETF) · 워커 경로 허용 목록에 /semi·/bigtech·/etfkit 추가 <!-- internal -->

## v2026.10.25-4 — 2026-10-25

[이 버전 보기](https://a75e6d1c.my-fire-portfolio.pages.dev) · 커밋 `ac5b285`

- 🔬 **반도체 업황**(새 기능): 삼성전자·SK하이닉스·마이크론·엔비디아 같은 반도체 종목을 고르면 D램 현물가, 미국 반도체지수·마이크론·엔비디아·TSMC 흐름, '이 업종은 이걸 보세요'를 한 카드로 보여 줘요. 홈에는 한 줄 요약이 뜨고, 누르면 실적 탭의 카드로 가요. D램 가격은 오늘부터 매일 기록해서 1개월 변화가 채워져요.
- 🏢 **빅테크 점검**(새 기능): 구글·마이크로소프트·아마존·메타·애플 등을 고르면 4대 클라우드 회사의 분기 AI·데이터센터 투자액(SEC 공시)과 1년 전 대비, 나스닥100·빅테크 주가 흐름, 볼 점을 보여 줘요.
- 💸 **고배당 ETF 점검**(새 기능): MSTY·JEPI·SCHD 같은 고배당 ETF(분배율 6% 넘는 미국 ETF 포함)를 고르면 3개월·6개월·1년 동안 '주가 + 받은 분배금 = 총수익'과 분배금이 줄고 있는지를 보여 줘요. 분배금을 받고도 원금이 줄었는지 한눈에 볼 수 있어요.
- 업종 키트 빅테크: /bigtech SEC companyconcept YTD→분기(quarterlyFromYtd) MSFT·GOOGL·AMZN(ProductiveAssets)·META + Yahoo ^NDX 등 · 고배당 ETF: /etfkit?s= Yahoo 1y+events=div → etfReturns(총수익 단순 합, 재투자 없음)·distTrend <!-- internal -->
- 업종 키트 1호(반도체): /semi(워커·Pages) DRAMeXchange 현물가 파싱 + Yahoo ^SOX·MU·NVDA·TSM, KV semi:hist 하루 1회 · 앱 SEMI_MEM/SEMI_ALL, c-kit(실적 탭)·kit-line(홈) · 워커 배포 필요 <!-- internal -->
<!-- EN
- Big Tech check (new): AI and data-center spending by Microsoft, Alphabet, Amazon and Meta from their SEC filings, plus Nasdaq-100 and Big Tech stock moves.
- High-yield ETF check (new): for ETFs like MSTY, JEPI or SCHD, see price change + payouts = total return over 3, 6 and 12 months, and whether payouts are shrinking.
- Chip industry check (new): pick a chip stock (Samsung, SK hynix, Micron, NVIDIA and more) to see DRAM spot prices, the US semiconductor index with Micron, NVIDIA and TSMC, and what to watch, in one card. Home shows a one-line summary that opens the card.
-->

## v2026.10.25-3 — 2026-10-25

[이 버전 보기](https://24c92fe9.my-fire-portfolio.pages.dev) · 커밋 `ca61f80`

- 🔧 화면을 다듬고 작은 문제를 고쳤어요.
<!-- internal --> - Regenerate whatsnew after prod deploy
<!-- internal --> - Fix line breaks: scenario classes collided with week card, EN Call label, EN big won amounts
<!-- internal --> - Reword two Korean subtitles that broke before a particle
<!-- internal --> - News: fix Korean headline translation (read AI reasoning field, numbered-line format)

## v2026.10.25-2 — 2026-10-25

[이 버전 보기](https://0104d9cf.my-fire-portfolio.pages.dev) · 커밋 `be1d5dc`

- 📌 **오늘 한 줄**을 더 간단하게: 오늘(주말엔 지난 거래일) 내 자산이 얼마나 움직였는지만 보여 줘요. 보유 정보가 없으면 보이지 않아요.
- 줄바꿈 정리: 퇴사 시나리오 카드 클래스(sc-*)가 주간 요약 카드와 겹쳐 뉴스 제목이 좁은 칸에 끊기던 문제 → fsc-* 로 분리 · 영어 보기 옵션 표 "Call" 한 글자 끊김 · 영어 보기 큰 원화 금액(₩1,000,000,000)을 ₩1.0B 처럼 줄여 두 칸 표에서 끊기지 않게 <!-- internal -->
- 영어 기사 제목 번역이 10/23부터 한 번도 저장되지 않던 문제: Workers AI가 JSON 모양 답을 content 대신 reasoning 칸에 넣어 줘서 못 읽음 → 번호 줄("1. 제목") 형식으로 받고 reasoning·JSON 배열도 읽음(parseTitleList) · 예전 실패 횟수 kf는 무시하고 tf로 다시 셈 · 한글 뒤에 영문이 붙은 번역은 버림 · 워커 배포 필요 <!-- internal -->
<!-- EN
- Today in one line is simpler: it now shows only how much your holdings moved today (last session on weekends), and hides if you have no holdings.
-->

## v2026.10.25-1 — 2026-10-25

[이 버전 보기](https://1844f3b9.my-fire-portfolio.pages.dev) · 커밋 `68760e5`

- 📌 **오늘 한 줄**(새 기능): 홈 맨 위에 오늘 내 자산이 얼마나 움직였는지와 가장 많이 오른·내린 종목을 한 줄로 보여 줘요. 보유 정보가 없으면 관심 종목 기준이에요. 홈 화면 편집에서 숨길 수 있어요.
- 🎯 **퇴사 시점 시나리오**(새 기능): 퇴사까지 화면에서 지금 평가금액과 매달 더 넣는 돈이 연 4%·7%·10%로 불어날 때 언제 목표에 닿는지 나란히 보여 줘요. 매달 50만원을 더 넣으면 얼마나 빨라지는지도 알려 줘요.
- 📲 **폰 알림**(새 기능): 🔔 알림함에서 켜면 앱을 닫아 둬도 목표가 도달·실적 발표일을 폰 알림으로 받아요. 서버에는 목표가와 종목 이름만 보내요(보유 수량·평단은 안 보내요). 아이폰은 홈 화면에 추가한 앱에서 켤 수 있어요.
- 💾 **백업 파일 저장·불러오기**: 보유 정보·관심 종목·메모·설정을 파일로 저장해 두고 언제든 다시 불러올 수 있어요(기존 '다른 기기로 옮기기' 아래).
- ⚠️ 체인·공급량 데이터 수집이 멈추면 위쪽에 '일부 데이터 지연'이 떠요. 누르면 어떤 기록이 언제부터 멈췄는지 보여 줘요.
- ⚡ 첫 화면이 더 빨리 떠요(같은 내용의 카드는 다시 그리지 않음).
- 워커: 15분마다 서버 데이터 멈춤 감시 → ALERT_WEBHOOK 비밀값이 있으면 디스코드 알림(25분 이어질 때, 12시간마다 다시, 복구 알림) · 5분마다(2-59/5) 웹 푸시 cron pushTick(VAPID_JWK 필요) · /api/push 구독 KV push:<id> 90일 · sw.js(푸시 전용, fetch 캐시 없음)+manifest · card() 같은 html이면 다시 쓰지 않음(캔버스 제외)·base() 스냅샷 정렬 메모·ssExpanded 폭 캐시 · 워커 배포 필요 · 비밀값: node tools/setup_secrets.mjs push|alert <!-- internal -->
<!-- EN
- Today in one line (new): the top of Home shows how much your holdings moved today plus the top and bottom stock (watchlist if you have no holdings). Hide it in Customize Home.
- When can I retire? (new): in FIRE, see when today's value plus monthly savings would reach your goal at 4%, 7% and 10% a year, side by side, and how much sooner ₩500k more a month gets you there.
- Phone alerts (new): turn them on from the 🔔 to get target-price and earnings-day alerts even with the app closed. Only target prices and tickers go to the server. On iPhone, add the app to your Home Screen first.
- Backup file: save your holdings, watchlist, memos and settings to a file and restore them anytime.
- If on-chain or supply data stops updating, a "Some data delayed" note appears at the top; tap it to see what is stale.
- Home loads faster.
-->

## v2026.10.23-4 — 2026-10-23

[이 버전 보기](https://d411f0d0.my-fire-portfolio.pages.dev) · 커밋 `d53cb31`

- 🇰🇷 **해외 뉴스 제목을 한국어로**: 영어 기사는 한국어로 옮긴 제목을 크게, 영어 원문은 그 아래 작게 보여 줘요. 내 종목 뉴스·키워드 속보·실적 소식·주간 요약 모두 같아요. 본문을 읽는 한 줄 요약보다 훨씬 가볍게 번역해서, 요약이 아직 없는 기사도 제목은 한국어로 보여요.
<!-- internal --> worker translateTitles(): SUM_MODEL로 제목 최대 25개를 JSON 배열 한 번에, sums:SYM 같은 항목에 k(번역)·kf(실패 수) 저장(추가 KV 쓰기 없음), 요약보다 먼저 · 앱 ttl()/ttlEn(), 필터 정규식은 원문 title 그대로 · 워커 배포 필요.
<!-- EN
- English news headlines get a Korean translation in Korean view (original shown small underneath).
-->

## v2026.10.23-3 — 2026-10-23

[이 버전 보기](https://74b62932.my-fire-portfolio.pages.dev) · 커밋 `5fdbb7b`

- 📊 **내 수익률 vs 시장**(새 기능): 퇴사까지 화면에서 지금 보유 종목을 그대로 들고 있었다면 1개월·3개월·6개월·1년·올해 동안 얼마나 올랐는지 S&P500(원화 환산)·코스피와 한 그래프로 비교해요. "S&P500보다 ○%p 앞서요"가 맨 위에 바로 보여요.
- 🔔 **알림함**(새 기능): 오른쪽 위 종 버튼에 목표가 도달·실적 발표·배당 입금·새 공시를 최근 7일치 모아 보여 줘요. 새 소식 개수가 숫자로 뜨고, 누르면 그 화면으로 바로 가요.
- 📢 **실적 발표 카드**: 내 종목이 오늘·내일 실적을 발표하거나 방금 발표했으면 홈 맨 위에 자동으로 떠요. EPS 예상 상회·하회와 주가 반응이 한 줄로 보이고, 누르면 그 종목 실적 화면으로 가요.
- 🎁 **연말 결산**(12월~1월 중순 자동): 올해 내 종목 수익률, 올해의 종목, 받은 배당, 퇴사 진행률, 연말정산 환급을 한 장으로 보여 주고 이미지로 공유할 수 있어요.
- 🔗 공개 페이지(ETF 세금 비교·적립식·배당 ETF 비교·경제 일정·빚투 지표·성과급·퇴사 계산기)를 카카오톡·SNS에 공유하면 페이지마다 다른 미리보기 이미지가 보여요.
<!-- internal --> benchCalc(): /chart r=3m(일봉 1년) 종목·^GSPC·^KS11·KRW=X, 날짜 맞춰 앞 값 채움 · notiItems()/cw.notiSeen(30일) · renderSeason()=earnDay() 모든 WATCH · renderRecap() ?recap=1 미리보기 · tools/og_pages.py → assets/og-*.png, ssr fill({og}).
<!-- EN
- My return vs the market (new): in FIRE, replay your current holdings over 1M/3M/6M/1Y/YTD and compare with the S&P 500 (in KRW) and KOSPI on one chart.
- Notifications (new): the bell at the top collects target hits, earnings, dividend payments and new filings from the last 7 days; tap one to jump there.
- Earnings card: when your stocks report today or tomorrow, or just reported, a card appears at the top of Home with beat/miss and the stock's move.
- Year in review (Dec to mid-Jan): this year's return, best stock, dividends, FIRE progress and tax refund on one shareable page.
- Each public page now has its own link preview image.
-->

## v2026.10.23-2 — 2026-10-23

[이 버전 보기](https://67317106.my-fire-portfolio.pages.dev) · 커밋 `ff101b8`

- ⚠️ **Arc DEX 거래액 급증 표시**: 24시간 거래액이 평소(최근 7일 중간값)의 3배를 넘으면 "급증, 확인 중" 안내가 떠요. 실제 거래가 몰린 건지 집계 오류인지 함께 지켜볼 수 있어요.
- 스테이블코인 표 EURC 1일·7일·30일 증감률을 유로 단위 일별 기록으로 계산(DefiLlama 목록 값은 달러 환산이라 환율 변동이 섞임, 차이 0.1~0.2%p). <!-- internal -->
- 워커 5분 예약 실행에서 15분마다 latest.json이 14분 넘게 묵었으면 GitHub 수집(workflow_dispatch)을 깨움. GH_TOKEN 비밀값 필요. <!-- internal -->
- 화면: 실시간 갱신 때 중계 서버의 USDC 외 공급량 기록이 수집기 기록보다 짧으면 더 최근까지 있는 쪽을 쓰도록(워커에서 CoinGecko가 막혀 USYC가 10/14에서 끊기던 문제). <!-- internal -->
<!-- EN
- Arc DEX volume spike notice: if 24-hour volume exceeds 3× the usual level (7-day median), a "spike, checking" note appears so you can tell whether it's real trading or a counting error.
-->

## v2026.10.23-1 — 2026-10-23

[이 버전 보기](https://fd2dea03.my-fire-portfolio.pages.dev) · 커밋 `52be1d4`

- 서버 수집: DefiLlama가 USYC 기록을 멈추면서(10/14) USDC·EURC 공급량 추이까지 함께 갱신이 멈추던 문제 수정. USYC는 10/15부터 CoinGecko 유통 수량(시가총액÷가격)으로 이어 붙임. <!-- internal -->

## v2026.10.19-5 — 2026-10-19

[이 버전 보기](https://1cb16110.my-fire-portfolio.pages.dev) · 커밋 `ffd7af7`

- 🌗 **다크·라이트 모드**(새 기능): 오른쪽 위 달·해 버튼으로 밝은 화면과 어두운 화면을 바꿀 수 있어요. 고른 모드는 이 기기에 기억돼요.
- 🧮 **물타기·불타기 계산기**(새 기능): 종목 시세 탭에서 "이 가격에 몇 주 더 사면 평단이 얼마?"를 바로 계산해요. 보유 정보가 있으면 수량·평단이 미리 채워지고, 목표 평단까지 몇 주가 필요한지도 알려 줘요.
- 📝 **투자 메모**(새 기능): 종목마다 산 이유·팔 기준을 적어 두면, 실적 발표 카드에서 다시 보여 줘요. 메모는 이 기기에만 저장돼요.
- 📅 **주간 요약 확장**: '이번 주 내 포트폴리오'를 월요일까지 볼 수 있고(월요일엔 '지난주'), 내 종목 주요 소식 3개가 함께 나와요. 보유 정보 없이 관심 종목만 있어도 보여요.
<!-- EN
- Dark & light mode (new): switch with the moon/sun toggle at the top right. Your choice is remembered on this device.
- Average-down calculator (new): on a stock's price tab, see your new average cost if you buy more at a given price. Your holdings fill it in automatically, and it tells you how many shares it takes to reach a target average.
- Investment memo (new): jot down why you bought a stock and when you'd sell; it shows up again on the earnings-day card. Saved only on this device.
- Weekly summary, extended: 'My week in review' now stays through Monday ('Last week' on Mondays) and includes up to 3 key news items for your stocks. It also shows for watchlist-only users.
-->

## v2026.10.19-4 — 2026-10-19

[이 버전 보기](https://55aa1736.my-fire-portfolio.pages.dev) · 커밋 `a5010e3`

- 🗂️ **새 소식·공시 요약 바로가기 정리**: 실적 보고서·내부자 거래 바로가기를 좁은 두 줄 버튼 대신 나란히 놓인 두 칸 타일로 바꿔, 무엇인지·언제인지·어디로 가는지 한눈에 보여요.
- ✅ **Arc TVL은 확인된 값만**: DefiLlama 값이 하루 새 30% 넘게 튀면 집계 오류일 수 있어 바로 반영하지 않고 직전 확정값을 보여 줘요. 그 수준이 사흘 이어지면 그때 반영해요.
<!-- internal --> 10/19: DefiLlama Arc TVL 529M→796M(+50%) — 거의 전부 Uniswap V4(Arc) 4.3M→271M(10/17·18 데이터 빈 뒤), 같은 기간 거래액은 하루 ~6M 그대로 → 집계 변화로 판단. cleanArcTvl()(collector·app 같은 규칙): 마지막 ±30% 급변 뒤 일별 값 3개 미만이면 보류, 스냅샷 tvl도 보류값으로. 사용자: "참고만하세요가 아니라 정확한 데이터만을 항상 반영해야지".
<!-- EN
- Tidier shortcuts in the news & filings summary: the earnings-report and insider-filing links are now two side-by-side tiles showing what, when and where they go.
- Arc TVL shows confirmed values only: if DefiLlama's figure jumps more than 30% in a day it may be a data error, so the last confirmed value is shown until the new level holds for 3 days.
-->

## v2026.10.19-3 — 2026-10-19

[이 버전 보기](https://c497d75c.my-fire-portfolio.pages.dev) · 커밋 `06292de`

- 📳 **화면 떨림 해결**: '퇴사까지' 화면을 내려 둔 채 있으면 실시간 시세가 바뀔 때마다 화면이 위아래로 떨리던 문제를 고쳤어요. 종목별 실적 화면(약속 추적이 새로 확인될 때)에서 생기던 같은 떨림도 함께 없어졌어요. <!-- internal -->
<!-- internal --> icons.js: 이모지→아이콘 교체를 rAF(다음 프레임)에서 queueMicrotask(같은 프레임)로. 실시간 렌더(scheduleLivePaint가 rAF 안에서 renderFire)마다 이모지 상태가 한 프레임 그려져 문서 높이가 16px씩 오르내림. 390폭 자동 측정: 퇴사까지·배당·성과급·홈·종목별 모든 탭 높이 변화 0.

## v2026.10.19-2 — 2026-10-19

[이 버전 보기](https://23fbfe08.my-fire-portfolio.pages.dev) · 커밋 `8912e71`

- 📅 **스페이스X 실적 발표일 확정 반영**: 나스닥 보도자료에 없는 회사도 회사 공식 소식에서 확정 발표일을 찾아요. 스페이스X 3분기 실적이 예상일(11/3) 대신 확정일 10/20로 보여요.
- 🤖 **AI 요약이 하루 종일 멈추지 않게**: 뉴스 한 줄 요약과 '왜 움직였나' 브리핑이 AI를 덜 쓰도록 바꾸고, 하루 한도가 바닥나면 그날은 쉬었다가 다음 날 오전 9시 이후 못 한 요약을 다시 만들어요(전에는 한도가 바닥난 시간대의 기사는 영영 요약되지 않았어요).
- 🧾 **'일부 항목 실패' 표시 줄이기**: SEC 공시 목록을 휴대폰에서 직접 못 받을 때 서버가 받아 둔 목록이 있으면 실패로 표시하지 않아요.
- 🏷️ **종목 칩의 '실적' 표시 새 디자인**: 칩 위로 튀어나와 잘려 보이던 빨간 '실적' 표시를 등락률 옆 작은 태그로 바꿨어요. 발표 당일엔 점이 깜빡이고, 발표 직후엔 회색으로 바뀌어요.
- 🌐 **영어 화면 다듬기**: 종목 검색칸 안내 문구를 영어로 바꾸고, '많이 추가한 종목'의 한국 종목을 영어 이름(예: SK hynix)으로 보여 줘요.
<!-- internal --> runAI(): 4006이면 UTC 하루 동안 aiout 플래그, 요약 실패(f) 미집계·12시간 뒤 재시도 · 기사 본문 1,800→1,100자 · briefSym·시장 한 줄 → SUM_MODEL · buildEarnings(sym, origin): 공식 뉴스 캐시에서 announcedEarningsDate · /lookup?q=000660.KS → Yahoo 영어 이름. AI 사용량(GraphQL): 요약이 대부분, 10/19 저녁 소진.
<!-- EN
- SpaceX earnings date confirmed: companies not on Nasdaq's press-release feed now get their confirmed date from official company news — SpaceX Q3 shows Oct 20 instead of the estimated Nov 3.
- AI summaries keep running all day: news one-liners and 'why it moved' briefs use less AI, and when the daily limit runs out they pause and catch up after 9am KST the next day (articles from that window used to stay unsummarized).
- Fewer 'Some items failed' warnings: if the phone can't reach SEC directly but the server already has the filings list, it's no longer shown as a failure.
- New earnings tag on stock chips: the clipped red badge is now a small tag next to the daily change — the dot pulses on earnings day and turns grey right after the release.
- English screen polish: the stock search hint is now in English, and Korean stocks in 'Popular with other users' show English names (e.g. SK hynix).
-->

## v2026.10.19-1 — 2026-10-19

[이 버전 보기](https://3765e9c7.my-fire-portfolio.pages.dev) · 커밋 `5eb66cd`

- 🔥 **많이 추가한 종목에 한국 종목명 표시**: '다른 사람들이 많이 추가한 종목'에서 한국 종목이 숫자 코드 대신 종목명(예: 삼성전자)으로 보이고, 아래에 코스피·코스닥과 코드가 함께 나와요.
- 🎯 **약속 추적에 진행 소식 반영**: 실적 발표 뒤 회사 보도자료에 완료·지연뿐 아니라 실제 진행 소식(예: 시범 비행 시작)이 나오면 '📰 진행 소식'으로 링크와 함께 보여 줘요. 새로 확인하는 동안에도 이전에 확인한 결과가 그대로 보여요.
<!-- internal --> popular: krName()으로 이름 채움 · promiseUpdates(): status on 허용(done 항목 하향 금지), KV promupd4 + promupd-last 폴백(AI 한도 소진 때 이전 결과 유지). 사용자 요청 10/19: JOBY 텍사스 eIPP(9/10 시작)가 '9월 예정'으로 남아 있었음.
<!-- EN
- Most-added stocks show Korean company names: Korean stocks in 'Most added by others' now show the company name instead of the numeric code, with the market and code underneath.
- Promise tracker shows progress news: when a company press release after the earnings release reports real progress (e.g. a first test flight), it now appears as '📰 Progress' with a link. Earlier results stay visible while a new check runs.
-->

## v2026.10.18-4 — 2026-10-18

[이 버전 보기](https://714dbf01.my-fire-portfolio.pages.dev) · 커밋 `87533fc`

- 🎯 **약속 추적을 더 정확하게**: 실적 발표 뒤에 나온 회사 보도자료도 확인해서, 완료가 분명할 때만 ✅로 바꾸고 근거 보도자료 링크를 함께 보여 줘요. 확인 못 한 항목에는 '○/○ 발표 기준'을 붙이고, 기한이 지났는데 확인이 안 된 약속은 '⏰ 기한 지남 · 확인 필요'로 보여 줘요.
<!-- internal --> promiseUpdates(): 지난 발표 이후 Nasdaq 보도자료 제목 → AI가 done/late만, 근거 제목은 목록과 글자 그대로 일치해야 채택, 새 약속은 최신 발표 뒤 보도자료로만 · promDueEnd() 기한 해석 · KV promises4·promupd3. 사용자 지적: Arc 메인넷(9/16 출시)이 '진행 중'으로 나왔음.
<!-- EN
- More accurate promise tracker: it now also checks the company's press releases after the earnings release, marks a promise done only when a release clearly says so (with a link), labels unchecked items with the release date, and flags past-due promises as 'Past due · unconfirmed'.
-->

## v2026.10.18-3 — 2026-10-18

[이 버전 보기](https://70d1afdf.my-fire-portfolio.pages.dev) · 커밋 `fd2fedf`

- 📅 **퇴사 예상 달성일**: '진행률 기록'이 14일 넘게 쌓이면 최근 기록의 속도로 "지금 속도면 ○○년 ○월쯤"을 보여 줘요. 퇴사까지 카드 위쪽에도 한 줄로 나와요(주가에 따라 크게 달라지는 어림값이에요).
<!-- internal --> fireEta(): 최근 180일 평가금액(v) 로그 회귀 → 오늘 값에서 목표까지 일수, 현재 목표 금액 기준 · 하락 추세·50년 초과는 날짜 숨김.
- 🔔 **조비 실적(11/4 예상) 준비**: 조비가 주주서한 없이 짧은 실적 공시만 내도 FAA 인증 단계 % 자동 반영이 멈추지 않게 고쳤어요. 영어 화면의 실적 발표 카드·분기 이름(Q3 2026)도 자연스럽게 다듬었어요.
<!-- internal --> worker checkFacts: 99.x 첨부 없는 2.02 8-K는 faa 덮어쓰지 않음(2026-02-02 사례) — 워커 배포 필요 · parseFaaChart 과거 5개 서한 통과 확인 · qLabelLong EN · INFO.earnday EN.
- 🎯 **회사 약속 추적**(새 기능): 실적 탭에서 회사가 지난 실적 발표 때 한 약속(가이던스·출시·승인 등)이 이번 발표에서 ✅지켜졌는지, ⏳진행 중인지, ⚠️늦어졌는지 AI가 SEC 원문으로 확인해 보여 줘요. 이번에 새로 한 약속도 따로 모아 둬요. 관심 종목으로 추가한 미국 종목에서도 돼요.
- 📄 **미국 공시 한국어 요약**(새 기능): 최근 8-K·10-Q·10-K 공시를 하나씩 한국어 3줄로 정리하고 원문 링크를 달았어요.
<!-- internal --> worker handlePromises(/promises, 최근 2개 2.02 8-K 첨부 보도자료 → JSON, KV promises2:SYM:acc 150일) · handleFileSum(/filesum, 8-K 본문+첨부 / 10-Q·10-K MD&A, KV filesum3:SYM:acc 200일, 요청당 2건 생성) · 첨부 이름이 ex99가 아니어도 인식(서클) · 사용자 추가 종목은 takeAiBudget · functions/api/filesum.js·promises.js.
<!-- EN
- Estimated FIRE date: once 'Progress history' has 14+ days, it shows "At this pace: ~Mar 2029" from your recent pace, also as a line on the FIRE card (a rough estimate that swings with stock prices).
- Earnings prep for Joby: FAA certification stage % keeps auto-updating even if a short earnings filing comes without a shareholder letter. The English earnings-day card and quarter names (Q3 2026) read naturally now.
- Promise tracker (new): on the Earnings tab, AI reads the last two earnings releases on SEC and shows whether last quarter's promises (guidance, launches, approvals) were done, are on track or slipped — plus the new promises. Works for any US stock you add.
- SEC filings summarized (new): recent 8-K, 10-Q and 10-K filings in 3 lines each (in Korean) with links to the originals.
-->

## v2026.10.18-2 — 2026-10-18

[이 버전 보기](https://a3c12836.my-fire-portfolio.pages.dev) · 커밋 `81225bb`

- 🎨 **아이콘을 새로 바꿨어요**: 화면 곳곳의 이모지를 같은 모양의 선 아이콘으로 바꾸고, 카드 제목·홈 칸·탭에는 색 타일을 입혀 앱처럼 깔끔하게 보이게 했어요. 기기마다 다르게 보이던 이모지 대신 어디서나 똑같이 선명하게 보여요.
<!-- internal --> assets/icons.js(Lucide 0.460.0 ISC, 60개 · 화면 글자의 이모지를 SVG로 바꿈, MutationObserver) · i18n engine 이모지 뺀 키 추가 · 공유 이미지 제목 이모지 제거 · 국기 → US/KR 배지.
<!-- EN
- New icons: emoji across the app are replaced with a consistent line-icon set, with color tiles on card titles, Home tiles and tabs — crisp and identical on every device.
-->

## v2026.10.18-1 — 2026-10-18

[이 버전 보기](https://b07806ee.my-fire-portfolio.pages.dev) · 커밋 `a4b7d94`

- 📱 **홈이 짧아졌어요**: 휴대폰에서 시장 개요·공포탐욕·자금 동향을 탭 하나로 묶고, 고른 종목의 핵심 지표·현재 상황 요약은 버튼으로 펼쳐 보게 해서 스크롤이 절반 아래로 줄었어요. 홈 화면 편집도 칸이 흔들리지 않게 정리했어요.
- 🧭 **아래 탭이 더 알기 쉽게**: 탭 바로 위에 '지금 종목' 줄(종목 이름·가격)이 생겨서, 차트·실적·뉴스가 어느 종목 화면인지 바로 보여요. 줄을 누르면 다른 종목으로 바꿀 수 있어요(보던 화면 종류는 그대로).
- 📈 **시장 개요 칸을 누르면 차트**: S&P500·나스닥·코스피·원달러 환율 등을 누르면 1일~5년 캔들 차트(이동평균·거래량), 기간 등락, 52주 범위와 쉬운 설명을 볼 수 있어요.
- 🧾 홈 세 번째 칸이 **세금**으로 바뀌었어요(예상 양도세·절세 계좌 마감 D-day). 양도세 계산은 '수익/손실'을 고르고 올해 실현 금액 하나만 넣으면 돼요.
<!-- internal --> /chart 에 시장 지수·환율 허용(MARKET_CHART, 워커 배포 필요) · #mkt 화면 · mktab/hsmore/mksym/mkrange 설정 · taxCfg {pl, amt}(예전 gain/loss 자동 변환) · 홈 구역 fg/flow → market 하나로.
<!-- EN
- Shorter Home on phones: market overview, fear & greed and money flow share one tabbed card, and the selected stock's key metrics & summary open with a button.
- Clearer bottom bar: a 'Viewing' row (stock name and price) sits right above the tabs, so it's clear which stock the chart, earnings and news tabs show. Tap it to switch stocks and stay on the same kind of screen.
- Tap any market overview tile (S&P 500, Nasdaq, KOSPI, USD/KRW…) for a 1D–5Y candlestick chart (moving averages, volume), period change, 52-week range and a plain-language explainer.
- The third Home tile is now Tax (estimated gains tax, account deadline). The gains tax calculator takes one amount with a gain/loss switch.
-->

## v2026.10.17-4 — 2026-10-17

[이 버전 보기](https://4f6f2191.my-fire-portfolio.pages.dev) · 커밋 `a97fe09`

- 🏦 **절세 계좌 한도 트래커**(Fire · 🧾 세금): 올해 ISA·연금저축·IRP에 넣은 돈을 적으면 남은 한도와, 연말까지 채우면 연말정산에서 더 돌려받는 세금, 마감 D-day를 보여줘요.
- 💸 **금융소득 2천만원 게이지**(Fire · 🧾 세금): 올해 받은·받을 배당(세전)과 이자를 더해 종합과세 기준까지 얼마나 남았는지 보여줘요. 배당금 탭의 보유 종목이 자동으로 들어가요.
- ⚖️ **리밸런싱 도우미**(Fire · 퇴사까지): 목표 비중과 이번 달 넣을 돈을 정하면 어떤 종목을 몇 주 사야 비중이 맞는지 알려줘요. 팔지 않고 사기만 해서 맞춰요.
- 🔗 **계산 조건 링크 공유**: 적립식 시뮬레이터·미국 ETF 세금 비교의 조건을 링크 하나로 보내면 받은 사람도 같은 조건으로 열어 볼 수 있어요. 세금 비교 결과는 이미지로도 공유돼요.
- 🔍 검색으로 바로 볼 수 있는 '배당 ETF 비교' 페이지를 열었어요(SCHD·JEPI·JEPQ·TIGER 미국배당다우존스 등 배당률·월배당 매일 갱신).
- ⚡ 앱 파일을 줄여 첫 화면이 조금 더 빨리 떠요.
<!-- internal --> build.py esbuild minify(dist/assets *.js·*.css, npx 캐시의 esbuild, 없으면 건너뜀) · functions/dividend-etf.js(/api/dividends, 6시간 캐시) · cw.acct·cw.fininc·cw.rebal(기기 옮기기 포함) · #grow&g= / #etftax&e= 링크.
<!-- EN
- Tax-saving account limits (FIRE · Tax): ISA, pension and IRP contributions this year, limit left, extra refund if you fill it, and the year-end deadline.
- ₩20M financial income gauge (FIRE · Tax): this year's dividends (before tax) and interest against the comprehensive-tax threshold.
- Rebalancing helper (FIRE): set target weights and this month's money to see which stocks to buy and how many shares — no selling.
- Share calculator inputs as a link (monthly investing simulator and US ETF tax comparison); the tax comparison can also be shared as an image.
- New public page: dividend ETF comparison (SCHD, JEPI, JEPQ, Korea-listed US dividend ETFs), updated daily.
- Smaller app files for a faster first load.
-->

## v2026.10.17-3 — 2026-10-17

[이 버전 보기](https://3ee62549.my-fire-portfolio.pages.dev) · 커밋 `00ca079`

- 📈 **적립식 배당 시뮬레이터**(Fire · 배당금 · 📈 적립식): 여러 종목을 비중대로 매달 사 모으면 N년 뒤 평가금액과 한 달 배당이 얼마인지 그래프로 보여줘요. 종목은 검색해서 10개까지 넣을 수 있고, 배당 성장률은 종목마다 실제 최근 5년 기록으로 자동 계산해요. 배당 재투자·세후, 월배당 100만원 넘는 시점까지 알려주고, 결과를 이미지로 공유할 수 있어요.
- 🧮 **미국 ETF 세금 비교**(Fire · 🧾 세금): 같은 S&P500 ETF를 미국 직투·국내 상장·ISA·연금저축으로 샀을 때 세금을 떼고 남는 돈을 나란히 비교해요. 양도세 탭 이름이 '세금'으로 바뀌었어요.
- 🇰🇷 **한국 종목 실적·배당 일정**: 이번 주 일정에 내 한국 종목의 실적 발표일과 배당 일정이 함께 나오고, 한국 종목 실적 카드에 다음 실적 발표일(D-day)이 보여요.
- 🔍 검색으로 바로 볼 수 있는 '미국 ETF 세금 비교'·'적립식 배당 시뮬레이터' 페이지를 열었어요.
<!-- internal --> /calendar?kr=&macro=0(네이버 earnings·dividends, ≤41일, 캐시 v=2) · cw.grow·cw.etax(기기 옮기기 포함) · #grow·#etftax 주소 · /etf-tax·/grow 소개 페이지.
<!-- EN
- Monthly investing simulator (FIRE · Dividends · Monthly): mix up to 10 stocks by weight and see value and monthly dividends N years out, with each stock's actual 5-year dividend growth, image sharing, reinvestment, after-tax, and when monthly dividends pass ₩1M.
- US ETF tax comparison (FIRE · Tax): what you keep after tax buying the same S&P 500 ETF in the US, as a Korea-listed ETF, in an ISA or in a pension account.
- Korean stocks: earnings and dividend dates in This week's schedule, and the next earnings date on Korean earnings cards.
- New public pages: US ETF tax comparison and the monthly investing simulator.
-->

## v2026.10.17-2 — 2026-10-17

[이 버전 보기](https://87d09c76.my-fire-portfolio.pages.dev) · 커밋 `cb4b1ed`

- 🧾 **해외주식 양도세 절세 계산기**(Fire · 양도세 탭): 올해 실현 손익으로 예상 세금을 보여주고, 250만원 공제를 다 쓰려면 어떤 종목을 몇 주 익절하면 되는지, 손실 종목을 팔면 세금이 얼마나 줄어드는지, 올해 매도 마감일까지 알려줘요.
- 🥧 **내 포트폴리오 비중·환율 효과**: 퇴사까지 화면에 종목별 비중 도넛과 한 종목 쏠림 경고, 미국 주식 손익을 '주가로 번 돈'과 '환율로 번 돈'으로 나눠 보여줘요.
- 🤖 **실적 발표 AI 3줄 요약**: 실적이 나오면 매출·EPS 예상 대비, 회사 전망, 볼 점을 AI가 3줄로 정리해 실적 카드에 보여줘요(발표 뒤 10일).
- 🇺🇸 **미국 신용잔고**: 시장 자금 동향에 미국판 빚투 지표(FINRA, 1997년부터)를 더했어요.
- 🔍 검색으로 바로 볼 수 있는 '이번 주 경제 일정'·'빚투 지표' 페이지를 열었어요(사이트 맨 아래 링크).
<!-- internal --> /api/earnsum(KV earnsum:SYM:Q, 근거 부족 시 2시간) · /calendar·/money-flow Pages 함수 · data/us-margin.json + /flow us(FINRA 페이지 12개월) · cw.tax.
<!-- EN
- Capital gains tax planner (FIRE · Tax tab): estimated tax, how much to realize tax-free within the ₩2.5M deduction, savings from selling losers, and this year's sell-by date.
- Portfolio mix donut with concentration warning, and US-stock gains split into stock price vs. exchange rate.
- AI three-line earnings summary on earnings cards for 10 days after a report.
- US margin debt (FINRA, since 1997) added to Market money flow.
- New public pages: this week's economic calendar and the margin-debt gauge.
-->

## v2026.10.17-1 — 2026-10-17

[이 버전 보기](https://05f188ad.my-fire-portfolio.pages.dev) · 커밋 `8cd7f91`

- 🔧 퇴사까지·배당금에 넣은 종목(예: CRCA)이 내 종목 '보유' 폴더에 바로 보여요.
- 📈 애널리스트 의견에 '목표가 상향·하향·유지'까지 더 최근 의견이 보여요(MarketBeat 자료를 함께 써요).
- 🔧 옵션 시장 심리·애널리스트 의견이 하루 지난 값으로 보이던 문제를 고쳤어요. 이미 만기된 옵션은 빼고 계산하고, 카드에 언제 기준 자료인지도 표시해요.
<!-- internal --> swr maxStaleSec(옵션 3h·애널리스트 12h: 오래된 값이면 최대 9초 기다려 새로 받음) · CBOE cdn-api.cboe.com 직접(307 리다이렉트) · 만기(21:00Z) 지난 옵션 제외 · cw.heldAdded.
<!-- EN
- Stocks in your FIRE / dividend holdings (e.g. CRCA) now appear in the Holdings folder.
- Analyst ratings now include price-target raises, cuts and reiterations (MarketBeat added).
- Options sentiment and analyst views no longer show day-old data; expired options are excluded and each card shows when it was updated.
-->

## v2026.10.15-3 — 2026-10-15

[이 버전 보기](https://beabfbad.my-fire-portfolio.pages.dev) · 커밋 `fc2b517`

<!-- internal --> 이번 주 일정: 한 주 한 번 → 하루 한 번(cw.schedDay). 사용자 안내는 v2026.10.15-2 항목에 합침.

## v2026.10.15-2 — 2026-10-15

[이 버전 보기](https://d6b964ac.my-fire-portfolio.pages.dev) · 커밋 `1eaa865`

- 📅 홈 맨 위에 **이번 주 일정**: CPI·PPI·FOMC 금리 결정·고용보고서 같은 주요 경제지표(한국 시간)와 내 종목 실적 발표·배당 입금일을 날짜별로 보여줘요. 하루에 한 번(그날 처음 들어왔을 때) 떠요(토·일에는 다음 주 일정). 대신 '다시 오셨네요' 알림은 뺐어요.
<!-- internal --> /api/calendar(네이버 증권 marketCalendars events/search, economicIndicators, CAL_PICK 화이트리스트) · cw.schedWeek · since 카드 제거(방문 기록은 주간 리포트용으로 유지).
<!-- EN
- This week on Home: key economic releases (CPI, PPI, FOMC, jobs report — Korea time) plus your stocks' earnings and dividend dates, shown once a day. The "welcome back" card is gone.
-->

## v2026.10.15-1 — 2026-10-15

[이 버전 보기](https://e0f542f2.my-fire-portfolio.pages.dev) · 커밋 `2bc3645`

- 🔧 새로고침할 때 '일부 항목 실패'가 뜨던 문제를 고쳤어요(USDC·USYC 발행량 기록).
<!-- internal --> DefiLlama stablecoincharts?stablecoin=237(USYC)이 빈 응답 → /api/series 전체 502. /stablecoin/{id} tokens로 대신 받고, EURC·USYC 실패는 빈 기록으로 처리.
<!-- EN
- Fixed the "some items failed" message on refresh (USDC · USYC supply history).
-->

## v2026.10.14-1 — 2026-10-14

[이 버전 보기](https://caa543a9.my-fire-portfolio.pages.dev) · 커밋 `f03e404`

- 💸 **시장 자금 동향**: 홈에 '빚투(신용융자)·대기 자금(고객예탁금)·오늘 누가 샀는지(개인·외국인·기관)'로 본 국내 증시 분위기가 생겼어요. 과열이면 '위험위험해 보여요'처럼 알려 주고, 자세히 보기에서 각 차트가 무슨 뜻인지 쉽게 설명해요.
- 📁 **내 종목을 폴더(탭)로 정리**: '관심 종목'·'눈여겨볼 종목'처럼 이름을 붙인 폴더를 만들고 종목을 나눠 담을 수 있어요. '보유' 폴더는 퇴사까지·배당금에 넣은 종목으로 자동으로 채워지고, 종목 줄은 한 줄로 옆으로 넘기다가 '모두 보기'로 펼쳐요.
- 👀 **예시 포트폴리오로 둘러보기**: 처음 오셨다면 예시 보유 종목으로 모든 화면을 먼저 구경할 수 있어요(내 정보엔 저장 안 돼요). 홈 맨 위 '3단계 시작 안내'로 바로 내 대시보드를 만들 수 있어요.
- 🧩 **홈 화면 편집**: 홈 맨 아래 버튼으로 구역 순서를 바꾸거나 안 보는 구역을 숨기고, 아래 탭의 USDC·Arc도 숨길 수 있어요.
- 📅 **주간 리포트**: 금요일 저녁부터 주말 동안 홈에 '이번 주 내 포트폴리오'(수익률·진행률·많이 오른/내린 종목·받은 배당·다음 주 일정)가 뜨고, 이미지로 공유할 수 있어요.
- 🎯 **목표가 알림**: 종목 주가 카드에서 목표가를 정해 두면, 도달했을 때 알려 주고 홈에도 보여줘요.
<!-- internal --> 폴더 cw.watch.folders · 데모 sessionStorage cw.demo(?demo=1, DEMO_BLOCK 저장 막음) · cw.homeLayout · cw.pxDay(주간 리포트용 일별 가격) · cw.targets · 주간 리포트 ?week=1로 강제 표시.
<!-- EN
- Market money flow: Korean market mood from margin loans, investor deposits and who bought today, with a heat verdict and plain-language chart guide.
- Organize My stocks into named folders (tabs); a Holdings folder fills itself, and the stock row scrolls sideways with a Show all toggle.
- New here? Look around with a sample portfolio first (nothing saved), plus a three-step start guide on Home.
- Customize Home: reorder or hide sections, and hide the USDC · Arc tabs.
- Weekly review on weekends: return, progress, top movers, dividends and next week's schedule, shareable as an image.
- Target price alerts from any stock's price card.
-->

## v2026.10.13-2 — 2026-10-13

[이 버전 보기](https://93389834.my-fire-portfolio.pages.dev) · 커밋 `778d926`

- 👋 **다시 들어오면 홈 맨 위에 '지난 방문 이후 바뀐 것'**: 퇴사까지 평가금액 변화, 많이 움직인 내 종목, 들어온 배당, 새 공시, 이번 주 실적 발표·배당 입금 일정을 한눈에 보여줘요.
- 🎉 **퇴사 목표 달성 축하**: 진행률이 5%·10%·20%…100%를 넘으면 축하 화면이 뜨고, 바로 이미지로 공유할 수 있어요.
- 🗳️ **실적 예측 투표**: 실적 발표 전에 '예상보다 좋을까?'에 익명으로 투표하고, 발표 뒤 실제 결과와 내 예측이 맞았는지 보여줘요.
- 🔄 **다른 기기로 옮기기**: 보유 종목·배당 종목·관심 종목을 짧은 코드나 QR로 새 폰·PC에 옮길 수 있어요. 코드로 암호화해서 10분만 보관하고, 받으면 바로 지워요.
<!-- internal --> 홈 c-since(cw.visit, 3시간 쉬면 새 방문) · cw.fireMile · /api/vote·/api/move(D1 votes·moves, stats/migrate-5.sql, 테스트 주소 투표는 't:' 키) · assets/move.js(AES-GCM, qrcode-generator@1.4.4 jsdelivr) · _middleware POST 허용 추가.
<!-- EN
- Welcome back: the top of Home shows what changed since your last visit — FIRE value, your biggest movers, dividends paid, new filings and this week's earnings and payouts.
- Milestone celebrations when your FIRE progress passes 5%, 10%, 20%… with one-tap image sharing.
- Earnings prediction poll: vote anonymously before a report and see the result and whether you called it.
- Move to another device: copy your holdings, dividend stocks and watchlist to a new phone or PC with a short code or QR (encrypted, kept 10 minutes).
-->

## v2026.10.13-1 — 2026-10-13

[이 버전 보기](https://3c530804.my-fire-portfolio.pages.dev) · 커밋 `6e41971`

- 📥 **보유 종목을 한 번에 넣기**: 증권 앱 '보유 종목(잔고)' 화면 캡처나 CSV 파일을 고르면 종목·수량·평단을 읽어서 퇴사까지·배당금에 함께 반영해요. CSV를 직접 만들 때는 종목·수량·평균단가 세 칸이면 되고, 종목 칸에는 티커·종목코드·종목명 중 하나만 넣으면 돼요. 읽은 값은 반영 전에 확인하고 고칠 수 있고, 사진·파일은 이 기기 안에서만 읽어요.
- 🔍 관심 종목에 없는 종목도 **검색해서 바로 보유 종목으로** 넣을 수 있어요(미국·한국 모두).
<!-- internal --> assets/hold-import.js(버튼 누를 때만 import) · 한글 OCR 데이터 assets/ocr/lang/kor.traineddata.gz(1.6MB, @tesseract.js-data/kor 4.0.0_best_int) · 거래 내역이 있는 배당 종목은 차이만큼 오늘 거래를 더함 · 사용 비트 'hold'.
<!-- EN
- Import holdings at once: pick a screenshot of your broker's holdings screen or a CSV file, and shares and average cost fill in for both Road to FIRE and Dividends. A homemade CSV needs just stock, shares and average cost, where stock can be a ticker, Korean code or name. Review before applying; files are read on your device only.
- Search any US or Korean stock and add it to your holdings, even if it isn't in your watchlist.
-->

## v2026.10.12-1 — 2026-10-12

[이 버전 보기](https://596580c4.my-fire-portfolio.pages.dev) · 커밋 `8051c7c`

- ⚡ 처음 들어올 때 '최신 값 받는 중'이 훨씬 빨리 끝나요. 주가·뉴스·실적 같은 핵심 값만 먼저 받고, 느린 외부 자료(스테이블코인·체인 지표)는 서버가 15분마다 모아 둔 값을 바로 써요.
<!-- internal --> SYNC_SETS.boot에서 SLOW_PARTS(stables·cirbtc·dex·tvl·lending·accounts·activity·cctp·rates) 제외, data.json이 20분 넘게 묵었을 때만 bootSlow()가 뒤에서 조용히 받음.
<!-- EN
- First load finishes much faster: core prices, news and earnings first; slow third-party stats come from the server's 15-minute snapshot.
-->

## v2026.10.11-2 — 2026-10-11

[이 버전 보기](https://edd606e4.my-fire-portfolio.pages.dev) · 커밋 `abb40e7`

- 📤 퇴사까지·배당금·성과급 결과를 **이미지 카드로 저장·공유**할 수 있어요. 기본은 '금액 가리기'라 퍼센트만 보이고, 원하면 금액도 넣을 수 있어요.
- 🏢 **사업 현황이 훨씬 많은 종목으로**: S&P 500 전체와 미국 상장사 대부분, 한국 시가총액 상위 100개와 요즘 화제인 종목까지 실적 탭 맨 위에 회사 소개와 최근 분기 매출·영업이익·순이익·현금 흐름을 보여줘요(회사 공시 재무제표 자동 정리, 매주 갱신). 한 번 본 종목은 다음에 기다리지 않고 바로 떠요.
<!-- internal --> 매주 월 06:00 KST GitHub Actions(.github/workflows/biz-auto.yml)가 biz_auto.py 실행 → Cloudflare API로 KV 갱신(Secrets: CLOUDFLARE_API_TOKEN·CLOUDFLARE_ACCOUNT_ID·DISCORD_WEBHOOK_URL). 회사 소개 모음 tools/biz_desc/.
<!-- internal --> tools/biz_auto.py → KV(bizauto:us:<128칸>, bizauto:kr) · /api/biz · 앱은 13개 손정리(data/biz) 우선, 나머지는 자동. 본 종목 30개 localStorage 캐시(cw.bizCache).
- 📄 **종목별 실적·사업 현황 페이지**가 생겼어요(예: 삼성전자·테슬라·팔란티어). 검색에서 바로 찾아 들어와 핵심 숫자와 분기별 소식을 볼 수 있어요.
<!-- internal --> /sitemap-daily.xml(KV daily:index로 그때그때 생성, robots.txt 등록) · publish-daily.mjs가 새 날짜를 IndexNow로 알림 · indexnow.py에 종목 페이지 추가
<!-- EN
- Save or share your FIRE, dividend and bonus results as an image card (amounts hidden by default).
- Business snapshots now cover the S&P 500, most U.S. listed companies and Korea's top 100 (auto-compiled from filings, refreshed weekly).
- New per-stock earnings & business pages (Samsung Electronics, Tesla, Palantir and more).
-->

## v2026.10.11-1 — 2026-10-11

[이 버전 보기](https://f4890858.my-fire-portfolio.pages.dev) · 커밋 `25cd02e`

- 💰 배당금 탭을 **내 배당금**과 **포트폴리오 짜보기** 두 보기로 나눴어요. 내 배당금에서는 맨 위의 '배당 종목 수정'으로 종목을 넣고 바로 아래에서 결과와 배당 캘린더를 봐요.
- 📂 '더 보기'로 펼치면 '접기' 버튼이 펼친 내용 맨 아래로 내려가요.
<!-- EN
- The Dividends tab is now split into **My dividends** and **Plan a portfolio**, with "Edit holdings" at the top.
- "Show more" sections now have the Collapse button at the bottom of the expanded list.
-->

## v2026.10.10-7 — 2026-10-10

[이 버전 보기](https://3e049363.my-fire-portfolio.pages.dev) · 커밋 `41e7c1b`

- 🧭 '현재 상황 요약'에서 긍정·주의·중립을 눌러 그 항목만 골라 볼 수 있어요. 목록은 앞의 4개만 펼쳐 두고 나머지는 '더 보기'로 접어 둬요.
<!-- EN
- Filter the summary by Positive / Watch / Neutral, with longer lists folded under "Show more".
-->

## v2026.10.10-6 — 2026-10-10

[이 버전 보기](https://842c0521.my-fire-portfolio.pages.dev) · 커밋 `0021b35`

<!-- internal --> 10/10 하루 동안 나간 v2026.10.10-1~-5의 사용자용 정리본(앞 버전들의 공개 항목은 internal로 돌림)
**새 기능**
- 🏢 **종목별 사업 현황**: 많이 추가된 13개 종목(테슬라·알파벳·팔란티어·팔로알토·플러그파워·리커전·퍼보 에너지·세이프 하버, 삼성전자·SK하이닉스·현대차·기아·현대글로비스)의 실적 탭 맨 위에서 사업별 매출 비중, 회사마다 중요한 숫자, 최근 5개 분기 흐름, 분기별 주요 소식과 회사 전망을 한눈에 봐요.
- 🌡️ **과매수·과매도 표시**: 모든 종목의 가격 차트 아래에 RSI(14일) 점수와 구간, 20일 평균선 대비, 52주 범위 중 위치를 보여줘요.
- 📈 **1년 차트**: 가격 추이에 1년 보기가 생겼어요(서클·스페이스X·템퍼스 포함).
- 🔍 **미국 주식 한글 검색**: '테슬라', '엔비디아', '팔란티어'처럼 한글로 찾아도 나오고, '슈드(SCHD)'·'제피(JEPI)' 같은 ETF 별명도 알아들어요.
- 📅 **배당 캘린더**: 배당금 탭에서 앞으로 3개월 동안 언제 얼마가 들어오는지 지급일 기준으로 보여줘요(확정·예상 구분).
- 🎯 **목표 월배당 역산**: 배당 포트폴리오 짜보기에서 "한 달에 ○○만원 받으려면 얼마가 필요할까?"를 계산해요.
- 🏝️ **퇴사 후 생활비, 배당으로 될까?**: 한 달 생활비를 넣으면 배당이 얼마나 덮는지, 4% 법칙 기준 필요 자산을 보여줘요.
- 🧬 **템퍼스 사업 현황** · ✈️ **조비 진척 타임라인**: 템퍼스는 사업 비중·분기 실적·진척을, 조비는 인증·비행·상업 운항 소식을 시간순으로 모았어요.
- 🪙 **스테이블코인 한눈에**(/stablecoin) · 💵 **오늘의 스테이블코인**(/daily): 스테이블코인 시장 전체와 USDC·서클 소식을 정리한 페이지가 생겼어요.

**개선**
- 📰 뉴스 화면을 '새 소식 · 공시 요약'으로 가볍게 정리하고, 실적 보고서(10-Q·10-K 원문)는 실적 탭에서 보도록 옮겼어요.
- 📣 홈 맨 아래 '돼용의 투자 채널'에서 네이버 블로그(새 주소)·인스타그램·X(@myfireportfolio)로 바로 갈 수 있어요.
<!-- EN
- 🏢 **Business snapshots** for 13 popular stocks (Tesla, Alphabet, Palantir, Samsung Electronics, SK hynix and more): revenue mix, key metrics, five quarters and highlights.
- 🌡️ **Overbought/oversold gauge** (RSI 14) under every price chart, plus a **1-year** chart view.
- 🔍 Search U.S. stocks by Korean name, a **dividend calendar**, a **monthly dividend goal** calculator and a **life-after-quitting** check.
- 🪙 New pages: **Stablecoins at a glance** (/stablecoin) and the **Stablecoin Daily** archive (/daily). Follow along on Instagram and X (@myfireportfolio).
-->

## v2026.10.10-5 — 2026-10-10

[이 버전 보기](https://be945122.my-fire-portfolio.pages.dev) · 커밋 `3467641`

<!-- internal --> - Instagram and X links: home card, footers, about page, sameAs; count SNS clicks
<!-- internal --> - SNS card: handle on its own line
<!-- internal --> - One channel card: Naver blog, Instagram, X with market/CRCL/JOBY copy
<!-- internal --> - Channel card full width on desktop

## v2026.10.10-4 — 2026-10-10

[이 버전 보기](https://4477fa9f.my-fire-portfolio.pages.dev) · 커밋 `5208353`

<!-- internal --> - 📈 가격 추이에 **1년** 보기가 생겼어요(서클·스페이스X·템퍼스도). 바이낸스 선물은 상장한 지 1년이 안 돼서 1년은 실제 주가 주봉으로 보여줘요.
<!-- internal --> - 🌡️ 가격 차트 아래에 **과매수·과매도** 표시가 생겼어요: RSI(14일) 점수와 구간(과매도·중립·과매수), 20일 평균선보다 얼마나 위·아래인지, 52주 범위 중 위치를 한눈에 봐요.
<!-- internal --> - 📰 뉴스 화면의 '공시 · 발표 한눈에'를 '새 소식 · 공시 요약'으로 가볍게 정리했어요. 실적 보고서는 Earnings 탭에서(실적 카드에 10-Q·10-K 원문 링크), 내부자 거래는 종목 탭에서 보도록 바로가기를 달았어요.
<!-- internal --> - 📝 돼용 블로그 주소가 https://blog.naver.com/fireportfolio 로 바뀌어서, 홈·푸터·소개 페이지의 블로그 링크를 모두 새 주소로 바꿨어요.
<!-- internal --> - ⚡ 새로고침이 빨라졌어요: 같은 계산을 반복하지 않고, 지금 안 보는 화면의 차트는 그 화면을 열 때 그려요(휴대폰 기준 새로고침 화면 작업 약 3분의 1로).

## v2026.10.10-3 — 2026-10-10

[이 버전 보기](https://831a0e7e.my-fire-portfolio.pages.dev) · 커밋 `8e27cf5`

<!-- internal --> - 인기 종목 13개에 '사업 현황' 카드가 생겼어요(실적 탭 맨 위): 테슬라·알파벳·팔란티어·팔로알토·플러그파워·리커전·퍼보 에너지·세이프 하버, 삼성전자·SK하이닉스·현대차·기아·현대글로비스. 회사가 직접 낸 실적 발표문에서 확인한 사업별 매출 비중, 핵심 지표(테슬라 인도량, 팔란티어 미국 기업 매출, 삼성 반도체 영업이익 등), 최근 5개 분기 막대, 분기별 주요 소식과 회사 전망을 한 화면에 모았어요. 실적 뒤에 나온 소식(테슬라 3분기 인도량, 삼성전자 3분기 잠정 실적 등)도 '최근'으로 함께 보여줘요.
<!-- internal --> - 미국 종목도 한글 이름으로 찾을 수 있어요: 종목 추가·포트폴리오 짜보기 검색창에 '테슬라', '엔비디아', '팔란티어'처럼 쳐도 나오고, '슈드(SCHD)'·'제피(JEPI)' 같은 ETF 별명도 알아들어요. 배당·Fire 입력칸에 '테슬라'라고 써도 TSLA로 바뀌어요.
<!-- internal --> 한글 검색 = /api/lookup이 네이버 증권 자동완성(ac.stock.naver.com)에서 미국 종목만 골라 반환, 영문 회사명은 '추가' 때 티커로 다시 찾음. 별명 목록 KR_US_ALIAS.
<!-- internal --> data/biz/<종목>.json + app.js BIZ_KEYS(build.py가 목록 일치 검사). 새 분기는 확인 후 손으로 추가.

## v2026.10.10-2 — 2026-10-10

[이 버전 보기](https://5552188a.my-fire-portfolio.pages.dev) · 커밋 `51c72ce`

<!-- internal --> - English view: translate new cards (calendar, life costs, goal calc, Joby timeline, Tempus)
<!-- internal --> - English: shorter dividend-calendar subtitle

## v2026.10.10-1 — 2026-10-10

[이 버전 보기](https://a19e7e6c.my-fire-portfolio.pages.dev) · 커밋 `ea2ff73`

<!-- internal --> **새 기능**
<!-- internal --> - 💵 **오늘의 스테이블코인 기록**(/daily): 매일 아침 USDC 유통량·점유율, 서클(CRCL) 주가·공매도, 그날의 주요 뉴스를 날짜별 페이지로 쌓아요. 인스타그램·X(@myfireportfolio)에 올리는 카드와 같은 내용이에요.
<!-- internal --> - 🪙 **스테이블코인 한눈에**(/stablecoin): 달러 스테이블코인 전체 시가총액, USDT·USDC 점유율과 발행사 순위, USDC 1년 추이, 체인별 분포, 서클이 USDC로 돈을 버는 구조를 한 페이지에 정리했어요.
<!-- internal --> - 🧬 **템퍼스 사업 현황**: 템퍼스(TEM) 실적 탭에 진단·데이터 사업 비중, 분기 매출과 조정 EBITDA 추이, 종양 검사 증가율·MRD 검사 건수, 분기별 진척(FDA 승인·제약사 계약 등)을 모았어요. 새 실적 발표가 나오면 자동으로 반영돼요.
<!-- internal --> - 🎯 **목표 월배당 역산**: 배당 포트폴리오 짜보기 결과 아래에 "한 달에 ○○만원 받으려면 얼마가 필요할까?"를 지금 고른 종목·비중 그대로 계산해요.
<!-- internal --> - 📅 **배당 캘린더**: 배당금 탭에서 앞으로 3개월 동안 언제 얼마가 들어올지 지급일 기준 달력으로 보여줘요(확정·예상 구분, 가까운 4건만 펼쳐 두고 나머지는 접어 둬요).
<!-- internal --> - 🏝️ **퇴사 후 생활비, 배당으로 될까?**: 퇴사까지 탭에 한 달 생활비를 넣으면 배당이 생활비를 얼마나 덮는지, 4% 법칙 기준 필요 자산, 배당만으로 생활하려면 필요한 금액을 보여줘요.
<!-- internal --> - ✈️ **조비 진척 타임라인**: 조비 실적 탭에 인증·비행·상업 운항·생산·협력 소식을 시간순으로 모았어요(회사 보도자료 자동 분류 + 주요 이정표).

## v2026.10.09-5 — 2026-10-09

[이 버전 보기](https://c3739d8f.my-fire-portfolio.pages.dev) · 커밋 `ffc1889`

**개선**
- 📊 **ETF 정보 정상화**: MSTY·SPY·SCHD·JEPI 같은 ETF를 내 종목에 추가하면 현재가가 비어 있던 문제를 고쳤어요. ETF는 실적 대신 **분배금 기록**(분배율·분배 주기·최근 분배금·다음 배당락)을 보여주고, ETF에 없는 기관 보유·애널리스트·내부자 카드는 숨겨요.
- 🩳 BRK.B처럼 점(.)이 들어간 종목의 공매도 비율도 나오게 했어요.

<!-- EN
- 📊 ETFs (MSTY, SPY, SCHD, JEPI…) now show live prices and a payout history (yield, frequency, latest payout, next ex-date) instead of company earnings.
- 🩳 Short-volume data now works for class shares like BRK.B.
-->

## v2026.10.09-4 — 2026-10-09

[이 버전 보기](https://65c756b5.my-fire-portfolio.pages.dev) · 커밋 `13430b6`

**개선**
- 📅 **실적 발표일 자동 확정**: 회사가 보도자료로 실적 발표일을 알리면(예: 서클 11월 4일) 예상일 대신 그 날짜를 '확정'으로 바로 보여줘요.
- 🧮 배당 포트폴리오: 대표 종목 목록을 정리했어요(추가 전후로 줄이 흔들리지 않게). '계산하기'를 누르면 결과가 있는 곳으로 내려가고, **↺ 초기화**로 넣은 종목을 한 번에 지울 수 있어요.
- 🔍 종목 관리 창을 닫으면 검색칸이 비워져요.

<!-- EN
- 📅 Earnings dates switch to the confirmed date as soon as the company announces it.
- 🧮 Dividend planner: tidier suggestion list, scrolls to results after Calculate, and a Reset button.
-->

## v2026.10.09-3 — 2026-10-09

[이 버전 보기](https://a4827565.my-fire-portfolio.pages.dev) · 커밋 `de51b53`

- 🛠️ 관리자: 인기 종목을 종목명(미국·한국)으로, 유입 채널(검색·블로그·SNS) 요약과 블로그 글별 유입, 검색 노출 점검(사이트맵·RSS) 추가, '많이 쓰는 화면' 제거, '새로 시작' 표시를 '비교 기록 없음'으로. <!-- internal -->

## v2026.10.09-2 — 2026-10-09

[이 버전 보기](https://293d2f22.my-fire-portfolio.pages.dev) · 커밋 `61fad2e`

**새 기능**
- 💼 **성과급 계산기 소개 페이지**(/bonus): 삼성전자 OPI·TAI, SK하이닉스 PS·PI 계산 방법과 자주 묻는 질문. 누르면 계산기로 바로 열려요.
- 🧮 **배당 포트폴리오 계산기 소개 페이지**(/portfolio): "이 돈이면 한 달 배당 얼마?"를 계산하는 방법과 자주 묻는 질문.

**개선**
- 🔎 검색 결과에 보이는 사이트 설명을 지금 기능(한국 주식·배당·성과급·퇴사 계산기)에 맞게 바꿨어요. <!-- internal -->
- 📡 업데이트 소식 RSS(/rss.xml)를 만들어 네이버에 새 소식이 더 빨리 수집되게 했어요. <!-- internal -->

## v2026.10.09-1 — 2026-10-09

[이 버전 보기](https://aed18b6a.my-fire-portfolio.pages.dev) · 커밋 `006e420`

**새 기능**
- 🔄 **당겨서 새로고침**: 화면 맨 위에서 아래로 쭉 당기면 모든 데이터를 새로 받아요. 홈 화면에 추가한 앱에서도 돼요.
- 🇰🇷 **시장 개요에 한국 시장**: 코스피·코스닥(실시간), 원·달러 환율, 그리고 밤사이 한국 증시 분위기를 보여주는 EWY(미국 상장 한국 ETF)와 한국 장 상태.
- 🔍 **배당 포트폴리오 종목 검색**: '종목 찾아 추가'에서 티커나 종목명을 치면 바로 목록이 떠서 골라 넣어요. 한국 종목은 코드 대신 종목명으로 보여요.
- 📈 **대표 배당 종목 배당률**: 월배당·고배당·커버드콜·국내 배당 목록에 종목마다 최근 1년 배당률을 함께 보여줘요.
- 🔔 **속보 알림 새 디자인**: 키워드 속보가 화면 위에 큼직한 카드로 떠요. 누르면 기사, 여러 건이면 '더 보기'로 모아 봐요.

**개선**
- 📱 한국 종목(특히 이름이 긴 ETF)을 추가했을 때 제목·퇴사까지 보유 종목·배당 표가 깨지던 화면을 정리했어요.
- 📄 한국 종목 애널리스트 리포트를 휴대폰에서 누르면 리서치 목록이 아니라 그 리포트 원문으로 바로 열려요.
- 🔢 숫자 칸에 0이 있을 때 숫자를 치면 앞의 0이 자동으로 지워져요. 포트폴리오 비중은 1% 단위(정수)로 넣어요.
- 😱 공포·탐욕 세부 지표 설명 문장을 끝까지 알기 쉽게 다듬었어요.
- 💱 펀딩비가 8시간마다 정산되는 비율이라는 걸 함께 표시해요.
- 📰 뉴스가 거의 없는 한국 ETF 때문에 위에 '일부 항목 실패'가 뜨던 문제를 고쳤어요.

<!-- EN
- 🔄 **Pull to refresh** from the top of any screen (works in the home-screen app too).
- 🇰🇷 **Korea in Market overview**: KOSPI/KOSDAQ (live), USD/KRW and EWY for an overnight read.
- 🔍 **Dividend planner search**: type a ticker or name and pick from the list; Korean stocks show by name.
- 📈 Past-year yield shown for each suggested dividend stock.
- 🔔 Redesigned breaking-news alert card.
- 📱 Fixed broken layouts with long Korean ETF names; research reports open directly on mobile; leading zeros removed in number fields.
-->

## v2026.10.08-1 — 2026-10-08

[이 버전 보기](https://5589f85c.my-fire-portfolio.pages.dev) · 커밋 `8b4aa3a`

**새 기능**
- 🇰🇷 **한국 주식·ETF 추가**: 종목 추가에서 회사명(예: "삼성", "데일리커버드콜")이나 종목코드(005930)로 코스피·코스닥 종목과 ETF를 찾아 넣을 수 있어요. 실시간 시세(원)·차트·뉴스에 투자 지표(PER·PBR·배당수익률·목표주가), 외국인·기관·개인 매매, 애널리스트 의견·리포트, 분기 실적까지 보여줘요.
- 🔥 **퇴사까지·배당금에 한국 종목**: 삼성전자, 국내 커버드콜 ETF 같은 한국 종목도 넣어 원으로 계산해요(배당소득세 15.4%).
- 💼 **성과급 계산기**: Fire의 세 번째 탭. 삼성전자(OPI·TAI)·SK하이닉스(PS·PI) 성과급과 세금·4대보험을 뗀 실수령액을 계산해요.
- 🧮 **배당 포트폴리오 짜보기**: 투자금과 종목·비중을 넣으면 현재가로 몇 주를 살 수 있는지, 1년·한 달 배당이 얼마인지 계산해요. 월배당·고배당·커버드콜·국내 배당 종목을 설명과 함께 골라 넣고, 비중 합계도 바로 알려줘요.
- 🎉 **업데이트 알림**: 새 기능이 생기면 홈 맨 위에서 한 번 알려 줘요. 전체 기록은 '업데이트 소식' 페이지에서.

**개선**
- 🏠 홈 위쪽을 퇴사까지 · 배당금 · 성과급 세 칸으로.
- 🏷️ 종목 로고 약 1만 개로 확대(미국 주식·ETF, 한국 코스피·코스닥).
- 🔄 사이트를 처음 열 때 공포·탐욕 지수 등 모든 데이터를 최신으로 새로 받아요.
- 🔍 종목 검색칸의 글자를 다 지워도 입력칸이 닫히지 않아요.
- 🔥 홈에 퇴사까지·배당금·성과급 칸이 생겨 오른쪽 위 Fire 버튼은 뺐어요.
- 🌐 영어 화면에서도 한국 종목 이름은 그대로, 원화 금액은 ₩(조·억 → T·B)로 보여줘요.
- 🔒 문의 API(/api/feedback)에 읽기 요청이 오면 화면 대신 "허용 안 됨(405)"으로 답하도록. <!-- internal -->

<!-- EN
- 🇰🇷 **Korean stocks & ETFs**: search KOSPI/KOSDAQ by name or 6-digit code — live price (KRW), chart, news, key metrics, investor flows, analyst views and quarterly results.
- 🔥 Korean stocks can now be added to the FIRE and dividend tabs (in KRW, 15.4% dividend tax).
- 💼 **Bonus calculator**: a third Fire tab estimating Samsung (OPI·TAI) and SK hynix (PS·PI) bonuses after tax and social insurance.
- 🧮 **Dividend portfolio planner**: enter an amount, tickers and weights to see how many shares you can buy and the yearly/monthly dividends.
- 🎉 **Update notice**: new features are announced once at the top of Home.
- 🏷️ About 10,000 logos (US stocks, ETFs and Korean stocks); fresh data on first load; search box no longer closes when cleared.
-->

## v2026.10.05-2 — 2026-10-05

[이 버전 보기](https://cc443e0b.my-fire-portfolio.pages.dev) · 커밋 `4e0709e`

**개선**
- 🔒 문의 API(/api/feedback)에 읽기 요청이 오면 화면 대신 "허용 안 됨(405)"으로 답하도록. <!-- internal -->

## v2026.10.05-1 — 2026-10-05

[이 버전 보기](https://5841d789.my-fire-portfolio.pages.dev) · 커밋 `6262e31`

**새 기능**
- 🏠 **공포·탐욕 지수**(Home, 시장 개요 아래): 미국 주식(CNN Fear & Greed)과 코인(Crypto Fear & Greed)을 반원 게이지로 나란히. 전일·1주·1개월·1년 전 비교와 추이선, CNN을 이루는 7개 세부 지표(시장 모멘텀·주가 강도·시장 폭·풋/콜 비율·VIX·안전자산 선호·정크본드 수요)의 점수와 실제 값.
- 🏦 **기관 추정 평단**: 기관 보유 목록에 기관별 `평단≈`, 최근 분기에 기관이 새로 산 주식의 평균 매입가와 지금 주가 대비 수익률, 상위 기관 가중 평균 평단(13F 주식 수 변화 × 분기 평균 거래가로 추정).
- 💬 **문의·개선 제안 페이지**(/feedback): 사이트 맨 아래 링크. 보낸 글은 관리자 페이지에서만 봐요. 도배 방지(10분 3건·하루 8건, 같은 글 7일 중복 금지 등).
- 💡 **쉬운 설명**: 카드 제목 옆 `💡 설명`을 누르면 처음 보는 사람도 이해할 수 있는 설명이 펼쳐져요(USDC·Arc 화면 전체, 공매도, 기관 보유, 공포·탐욕). USDC·Arc 화면 맨 위에는 "서클은 어떻게 돈을 버나요?", "Arc는 뭔가요?" 소개.

**개선**
- 📉 **공매도 비율 바로잡기**: FINRA 원본과 숫자가 정확히 같음을 확인. 다만 이 비율은 '장외 거래 중' 비중이라 이름을 바꾸고, **그날 전체 거래량 대비 비율**(예: 63.5% → 전체 대비 약 26.5%)과 공매도 잔고의 발행 주식 대비 %를 함께 표시.
- 💵 **USDC·Arc 값 검증**: 서클 공식 API·미 재무부·DefiLlama·Arc 탐색기 값과 일치 확인. 스테이블코인 비교표의 USDC도 서클 공식 유통량으로 통일.
- 📱 **줄바꿈 정리**: 한국어 단어가 중간에서 끊기지 않게, 긴 기관·증권사 이름은 "…" 대신 두 줄로, 날짜·"기준"이 따로 떨어지지 않게.

## v2026.10.04-9 — 2026-10-04

[이 버전 보기](https://8a53658e.my-fire-portfolio.pages.dev) · 커밋 `d1d86bf`

- 🔥 **많이 추가한 종목**: 종목 추가 창에 "다른 사람들이 많이 추가한 종목"(최근 30일, 3명 이상) — 누르면 바로 추가. 관리자 페이지에는 전체 인기 종목 순위.
- 🖼️ 배당금 계산기 소개 페이지(/dividend) 전용 공유 미리보기 이미지.

## v2026.10.04-8 — 2026-10-04

[이 버전 보기](https://30eb2afd.my-fire-portfolio.pages.dev) · 커밋 `4171c0b`

- 🔎 **검색용 소개 페이지**: /dividend(배당금 계산기), /fire(퇴사 계산기), /en(영어 소개).
- 📊 **관리자 페이지 확장**: 지난주 대비 증감, 시간대별 방문, 많이 쓰는 화면·기능, 화면 오류 모음, 서비스 상태 확인, 유입 추적 링크 만들기, CSV 내려받기.
- 🔒 **보안 강화**: 관리자 키 8회 오류 시 30분 잠금, 방문 수 부풀리기 방지, AI 요약 사용량 상한, 뉴스 서버 호출 제한, security.txt.
- 예전 GitHub 주소의 사본은 새 주소로 이동.

## v2026.10.04-7 — 2026-10-04

[이 버전 보기](https://e6fbc729.my-fire-portfolio.pages.dev) · 커밋 `64868c6`

- 📷 **거래 내역 사진으로 넣기**: 증권 앱(도미노 등) 거래 화면 캡처를 고르면 매수·매도 기록을 이 기기 안에서 읽어 자동 입력. 종목마다 따로 거래 내역 관리, 고른 연도로 날짜 고정.
- 🎨 **디자인 새로 고침**: Pretendard 숫자 서체, 둥근 카드, 유리 느낌 머리·탭.
- 🏷️ S&P 500 종목 로고, 한국 밖에서 들어오면 영어로 시작, 관리자 새로고침 버튼·이 기기 집계 제외, 테스트 환경.
- 뉴스 키워드 형광 표시 제거.

## v2026.10.04-6 — 2026-10-04

[이 버전 보기](https://0edbb268.my-fire-portfolio.pages.dev) · 커밋 `51e3ac2`

- 💰 매주 배당(MSTY 등)까지 빠짐없이 계산, 지급일 추정 개선, Home에 '퇴사까지 · 배당금' 두 칸.

## v2026.10.04-5 — 2026-10-04

[이 버전 보기](https://425e92fc.my-fire-portfolio.pages.dev) · 커밋 `39e40d3`

- Fire 화면을 **🔥 퇴사까지 | 💰 배당금** 탭으로 나눔, 매수일은 선택(비우면 오늘).

## v2026.10.04-4 — 2026-10-04

[이 버전 보기](https://16bb6fde.my-fire-portfolio.pages.dev) · 커밋 `1f3a205`

- 💰 **배당금 계산기** 첫 버전: 지금까지 받은 배당금, 원금 회수율, 월별·연도별 배당, YOC, 다음 배당일, 세후 15%.

## v2026.10.04-3 — 2026-10-04

[이 버전 보기](https://ea26f2fc.my-fire-portfolio.pages.dev) · 커밋 `2af48b1`

- 네이버 서치어드바이저 소유 확인.

## v2026.10.04-2 — 2026-10-04

[이 버전 보기](https://6b2d0f93.my-fire-portfolio.pages.dev) · 커밋 `7201330`

- 🏠 새 주소 **my-fire-portfolio.pages.dev**로 이사. 예전 주소는 자동으로 넘어오고, 쓰던 보유 정보·관심 종목도 옮겨 줌.

## v2026.10.04-1 — 2026-10-04

[이 버전 보기](https://55ab491b.my-fire-portfolio.pages.dev) · 커밋 `8617f26`

- 🔥 **Fire Portfolio**로 이름을 바꾸고 새 아이콘(불꽃 + 성장 그래프).

---

## 그 전 기록 (Circle Watch → Yong's Portfolio 시절)

이때는 다른 주소(circle-watch.pages.dev → yongs-portfolio.pages.dev)였고, 따로 버전 이름을 붙이지 않았어요.

- **10/04** 홍보 준비: 검색·공유 태그, 소개 페이지(/about·/crcl·/joby·/spcx·/tem), 사이트맵, 공유 버튼, 익명 방문 집계와 관리자 페이지, 한국어/영어 전환.
- **10/03** 속도 개선(저장된 화면 즉시 표시), 증권사별 의견·옵션 심리·실적 당일 모드, 관심 종목 추가, 시장 개요·키워드 속보, 차트 이동평균·거래량.
- **09/29** Yong's Portfolio로 확장: 조비(FAA 인증 진행률)·스페이스X(보호예수)·템퍼스 AI, 기관 보유, 뉴스 AI 한 줄 요약, 실시간 체결가, 캔들 차트.
- **09/28** 🔥 Fire 탭(보유 주식 기준 퇴사 목표 진행률) 추가.
- **09/27** 뉴스·공시 실시간 중계, 공유용 주소, 보안 헤더.
- **09/26** **Circle Watch** 시작: 서클(CRCL) 주가·USDC·Arc 모니터링 대시보드, 휴대폰 중심 화면.
