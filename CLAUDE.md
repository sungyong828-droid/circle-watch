# Fire Portfolio — 작업 안내 (PC · 휴대폰 클라우드 공통)

이 저장소는 **공개**다. 개인 보유 정보·이메일·비밀번호·토큰·웹훅 주소를 코드·문서·커밋·로그에 절대 넣지 않는다.

- 실제 https://my-fire-portfolio.pages.dev · 테스트 https://test.my-fire-portfolio.pages.dev
- 사용자에게는 항상 **한국어**, 쉬운 말, 결론부터. 진행 상황도 한국어로.
- 커밋 메시지 끝: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## 구조
- `index.html` · `assets/app.js`(화면) · `assets/style.css` · `worker/news-proxy.js`(서버 기능, `functions/api/*`가 같은 코드를 씀) · `data/*.json`(손으로 확인한 값) · `i18n/extra.tsv`(영어, `한국어<TAB>영어`)
- `assets/i18n-en.js` · `assets/whatsnew.js` · `dist/`는 `python build.py`가 만든다(직접 고치지 않는다).

## 규칙
- **정확성 먼저**: 회사 소식·숫자는 공시(SEC·DART)나 회사 발표 원문에서 확인한 것만. 확인 못 하면 '확인 필요'나 기준 날짜를 보인다. 실적 뒤 큰 소식은 `data/updates.json`에 날짜·한국어·영어·원문 주소로 더한다.
- **쉽게**: 결론 먼저, 누르는 횟수 최소.
- 테스트로 AI 무료 한도를 쓰지 않고, 실제 서버 저장소(KV·D1)에 직접 쓰지 않는다. 접속을 막는 자료 제공처(Nasdaq·CBOE·MarketBeat)는 우회하지 말고 다른 공개 자료를 쓴다.
- 화면을 바꾸면 360·390·1280 폭, 한국어·영어(`?lang=en`)로 확인: `python build.py` → `node tools/devserver.mjs`(확인용 사이트, 로그인 필요 없음) → `node tools/screencheck.mjs http://localhost:8788`(크롬만 있으면 됨).
- `CHANGELOG.md`의 `## 다음 배포`에 한국어 한 줄 + `<!-- EN ... -->`. 사용자가 느끼지 못하는 수정은 끝에 `<!-- internal -->`.

## 배포 (항상 테스트 먼저)
| | PC에서 | 휴대폰·클라우드에서 (PC 꺼져 있어도 됨) |
|---|---|---|
| 테스트 | `python deploy.py test` (마지막은 `--notify`) | 작업 브랜치(`claude/…` 또는 `test`)에 push → GitHub Actions `deploy`가 올리고, 화면을 점검하고, 디스코드로 알린다. 다 끝낸 뒤 한 번만 push |
| 실제 | `python deploy.py prod --yes` → 워커가 바뀌었으면 `cd worker && npx wrangler deploy` → `assets/whatsnew.js` 커밋·push → `python indexnow.py` | 작업 브랜치를 main에 합쳐 push한 뒤 `git push origin main:release` (워커·버전 기록·태그까지 자동) |

- **실제 배포는 사용자가 "배포해줘"라고 말했을 때만.** `release` 브랜치 push도 실제 배포다.
- 결과는 `https://api.github.com/repos/<저장소>/actions/runs`(공개)에서 볼 수 있다.
- 토큰이 필요하면 사용자가 GitHub 저장소 Settings → Secrets에 직접 넣는다. 값을 묻거나 출력하지 않는다.
