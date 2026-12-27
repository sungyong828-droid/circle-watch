"""공유용(Cloudflare Pages) 배포 폴더 dist 만들기.

방문자가 받는 화면 파일에서 개인 계정 이름(GitHub·Cloudflare Worker 주소)이 드러나지 않게 지운다.
공유 주소에서는 모든 데이터를 같은 주소의 /api 로 받으므로 이 주소들이 필요 없다.
사용:  python build.py  →  npx wrangler pages deploy --project-name my-fire-portfolio --branch main
"""
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')
PRIVATE = re.compile(r'sungyong828', re.I)  # 공개되면 안 되는 식별자

# 영어 사전(assets/i18n-en.js)을 먼저 새로 만든다
import subprocess
subprocess.run([sys.executable, os.path.join(ROOT, 'i18n', 'build_dict.py')], check=True)

shutil.rmtree(DIST, ignore_errors=True)
os.makedirs(os.path.join(DIST, 'data'))
for f in ['index.html', 'admin.html', 'game.html', '_headers', 'robots.txt', 'sw.js', 'manifest.webmanifest', 'offline.html']:  # sw.js: 폰 알림(푸시)만 받는 서비스 워커
    shutil.copy(os.path.join(ROOT, f), os.path.join(DIST, f))
shutil.copytree(os.path.join(ROOT, 'assets'), os.path.join(DIST, 'assets'))
for f in ['faa-joby.json', 'spcx-facts.json', 'tem-kpis.json', 'us-margin.json', 'updates.json']:
    shutil.copy(os.path.join(ROOT, 'data', f), os.path.join(DIST, 'data', f))
# 종목별 사업 현황(data/biz/*.json) — app.js의 BIZ_KEYS와 파일 목록이 같아야 화면에 나온다
shutil.copytree(os.path.join(ROOT, 'data', 'biz'), os.path.join(DIST, 'data', 'biz'))
_biz = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'data', 'biz')) if f.endswith('.json'))
_keys = re.search(r"const BIZ_KEYS = new Set\(\[([^\]]*)\]\)", open(os.path.join(ROOT, 'assets', 'app.js'), encoding='utf-8').read())
assert _keys and sorted(re.findall(r"'([^']+)'", _keys.group(1))) == _biz, ('BIZ_KEYS가 data/biz 파일 목록과 다릅니다', _biz)

# 게임(/game)의 칭호 미리 보기(/game-lab)는 테스트 사이트에만 넣는다(deploy.py test·확인용 서버가 FP_LAB=1 로 알려 준다)
LAB = os.environ.get('FP_LAB') == '1'
if LAB:
    shutil.copy(os.path.join(ROOT, 'lab', 'game-lab.html'), os.path.join(DIST, 'game-lab.html'))
    for f in ['game-lab.js', 'game-lab.css', 'game-lab-practice.js']:
        shutil.copy(os.path.join(ROOT, 'lab', f), os.path.join(DIST, 'assets', f))

# 게임 공개 스위치(worker/game-open.js): 닫혀 있으면 실제 사이트에서 홈 입구를 빼고 /game 은 '준비 중' 안내로 바꾼다. 테스트 사이트(LAB)는 항상 열어 둔다
_open = re.search(r'export const GAME_OPEN = (true|false);', open(os.path.join(ROOT, 'worker', 'game-open.js'), encoding='utf-8').read()).group(1) == 'true'
GAME_CLOSED = not _open and not LAB
if GAME_CLOSED:
    shutil.copy(os.path.join(ROOT, 'game-closed.html'), os.path.join(DIST, 'game.html'))
    _p = os.path.join(DIST, 'index.html')
    _t, _n = re.subn(r'[ \t]*<a class="game-in" id="game-in".*?</a>\r?\n', '', open(_p, encoding='utf-8').read(), flags=re.S)
    assert _n == 1, '홈의 게임 입구를 찾지 못했어요'
    open(_p, 'w', encoding='utf-8').write(_t)
    print('게임: 닫힘(실제 사이트에는 준비 중 안내만)')

app = os.path.join(DIST, 'assets', 'app.js')
s = open(app, encoding='utf-8').read()
if GAME_CLOSED:  # '홈 화면 편집' 목록에서도 뺀다
    s, _a = re.subn(r"\n    \['game', \(\) => .*?\['game-in'\].*?\],(?=\n)", '', s)
    s, _b = re.subn(r"(const DEFAULT_ORDER = \[[^\]]*)'game', ", r'\1', s)
    assert (_a, _b) == (1, 1), '홈 화면 편집 목록에서 게임을 빼지 못했어요'
s = re.sub(r"const NEWS_API = ON_PAGES \? '/api' : '[^']*';", "const NEWS_API = '/api';", s)
s = re.sub(r"const DATA_FALLBACK = '[^']*';", "const DATA_FALLBACK = '';", s)
open(app, 'w', encoding='utf-8').write(s)

hdr = os.path.join(DIST, '_headers')
h = open(hdr, encoding='utf-8').read()
h = re.sub(r'\s+https://[\w.-]*sungyong828[\w.-]*', '', h)
open(hdr, 'w', encoding='utf-8').write(h)

# 검색·공유용 소개 페이지(/about · /crcl · /joby · /spcx · /tem)와 사이트맵
import datetime
import landing
slugs = landing.build(DIST)
today = datetime.date.today().isoformat()
urls = [('', '1.0')] + [(s, '0.8') for s in slugs if s != 'feedback'] + [('daily', '0.8'), ('stablecoin', '0.9'), ('calendar', '0.8'), ('money-flow', '0.8'), ('dividend-etf', '0.8')]  # 문의 페이지는 검색에 안 내보냄 · /daily 는 서버 페이지
# /daily 서버 페이지(functions/daily)가 쓰는 틀
import json as _djson
with open(os.path.join(ROOT, 'worker', 'daily-tpl.js'), 'w', encoding='utf-8') as _f:
    _f.write('// 자동 생성(build.py ← landing.daily_template) — /daily 서버 페이지의 머리·바닥글 틀\nexport const DAILY_TPL = ' + _djson.dumps(landing.daily_template(), ensure_ascii=False) + ';\n')
lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
lines += [f'  <url><loc>{landing.SITE}{u}</loc><lastmod>{today}</lastmod><changefreq>daily</changefreq><priority>{pr}</priority></url>' for u, pr in urls]
lines += ['</urlset>', '']
with open(os.path.join(DIST, 'sitemap.xml'), 'w', encoding='utf-8') as f:
    f.write(chr(10).join(lines))
# 소개·관리자 페이지도 대시보드와 같은 style.css 버전을 쓰게 맞춘다(예전 버전이 캐시에 남아 화면이 어긋나지 않게)
sv = re.search(r'assets/style\.css\?v=(\d+)', open(os.path.join(DIST, 'index.html'), encoding='utf-8').read())
if sv:
    for fn in os.listdir(DIST):
        if fn.endswith('.html') and fn != 'index.html':
            fp = os.path.join(DIST, fn)
            t = open(fp, encoding='utf-8').read()
            t2 = re.sub(r'assets/style\.css\?v=\d+', 'assets/style.css?v=' + sv.group(1), t)
            if t2 != t:
                open(fp, 'w', encoding='utf-8').write(t2)
# 보안 문의 안내(security.txt · RFC 9116) — 연락처는 공개 블로그
wk = os.path.join(DIST, '.well-known')
os.makedirs(wk, exist_ok=True)
exp = (datetime.date.today() + datetime.timedelta(days=330)).isoformat()
with open(os.path.join(wk, 'security.txt'), 'w', encoding='utf-8') as f:
    f.write(f'Contact: https://blog.naver.com/fireportfolio\nExpires: {exp}T00:00:00.000Z\nPreferred-Languages: ko, en\nCanonical: {landing.SITE}.well-known/security.txt\n')
# 앱의 '새로 업데이트됐어요' 카드(CHANGELOG 다음 배포 칸 또는 최근 버전) → assets/whatsnew.js
import json as _wjson
wn = landing.whatsnew()
for d in (os.path.join(ROOT, 'assets'), os.path.join(DIST, 'assets')):
    with open(os.path.join(d, 'whatsnew.js'), 'w', encoding='utf-8') as f:
        f.write('// 자동 생성(build.py ← CHANGELOG.md) — 직접 고치지 말 것\n')
        f.write('window.__WHATSNEW = ' + _wjson.dumps(wn, ensure_ascii=False) + ';\n')
ix = os.path.join(DIST, 'index.html')  # 알림 내용이 바뀔 때마다 새로 받게
t = open(ix, encoding='utf-8').read()
open(ix, 'w', encoding='utf-8').write(re.sub(r'assets/whatsnew\.js\?v=\w+', 'assets/whatsnew.js?v=' + (wn['id'] if wn else '0'), t))
# IndexNow(네이버·Bing 등에 새 페이지 알림) 소유 확인 파일
key = open(os.path.join(ROOT, 'indexnow.key'), encoding='utf-8').read().strip()
with open(os.path.join(DIST, key + '.txt'), 'w', encoding='utf-8') as f:
    f.write(key)

# 첫 화면(/)은 Functions(functions/index.js)가 보내므로 _headers 의 "/*" 보안 헤더를 JS로도 만들어 둔다
def site_headers(text):
    out, on = {}, False
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        if not line.startswith((' ', '\t')):
            on = line.strip() == '/*'
            continue
        if on and ':' in line:
            k, v = line.strip().split(':', 1)
            out[k.strip()] = v.strip()
    return out
import json as _json
hdrs = site_headers(open(hdr, encoding='utf-8').read())
with open(os.path.join(ROOT, 'worker', 'site-headers.js'), 'w', encoding='utf-8') as f:
    f.write('// 자동 생성(build.py) — _headers 의 "/*" 보안 헤더. functions/index.js 가 첫 화면 응답에 붙인다.\n')
    f.write("export const PROD_HOST = 'my-fire-portfolio.pages.dev';\n")
    f.write('export const SITE_HEADERS = ' + _json.dumps(hdrs, ensure_ascii=False, indent=2) + ';\n')

# 화면 파일 줄이기(esbuild minify): 주석·공백·긴 변수 이름을 줄여 첫 로딩을 가볍게. esbuild가 없으면 건너뛴다(원본 그대로 배포)
def _esbuild():
    import glob
    c = [f for base in (os.path.join(os.environ.get('LOCALAPPDATA', ''), 'npm-cache'), os.path.expanduser('~/.npm'))
         for f in glob.glob(os.path.join(base, '_npx', '*', 'node_modules', 'esbuild', 'bin', 'esbuild'))]
    return max(c, key=os.path.getmtime) if c else None
_esb = _esbuild()
_min = [os.path.join(DIST, 'assets', f) for f in sorted(os.listdir(os.path.join(DIST, 'assets'))) if f.endswith(('.js', '.css'))]
if _esb and _min:
    _before = sum(os.path.getsize(f) for f in _min)
    # 리눅스(GitHub·클라우드)에서는 이 파일이 실행 파일 자체라 node 없이 바로 돌린다
    _run = [_esb] if open(_esb, 'rb').read(4) == b'\x7fELF' else ['node', _esb]
    r = subprocess.run([*_run, *_min, '--minify', '--charset=utf8', '--log-level=warning', '--allow-overwrite', '--outdir=' + os.path.join(DIST, 'assets')], capture_output=True, text=True, encoding='utf-8', errors='replace')  # 경고문의 한글이 잘려 와도 멈추지 않게
    if r.stderr.strip():
        print('minify 경고: ' + r.stderr.strip()[:600])
    if r.returncode != 0:
        sys.exit('minify 실패: ' + (r.stderr or r.stdout)[:2000])
    print(f'minify: {_before // 1024} KB → {sum(os.path.getsize(f) for f in _min) // 1024} KB')
else:
    print('minify 건너뜀(esbuild 없음)')

# 화면 파일 오래 저장(캐시): assets 바로 아래 js·css·json을 가리키는 주소마다 ?v=<내용 해시>를 붙이고,
# 그 파일들은 1년 동안 저장하게 한다. 내용이 바뀌면 해시(주소)도 바뀌어 새 파일을 받는다(?v= 손으로 올릴 필요 없음).
import hashlib
_AD = os.path.join(DIST, 'assets')
_top = sorted(f for f in os.listdir(_AD) if f.endswith(('.js', '.css', '.json')) and os.path.isfile(os.path.join(_AD, f)))
_ref = re.compile(r'(?<![\w-])(assets/|\./)(' + '|'.join(map(re.escape, _top)) + r')(?:\?v=[\w.-]*)?(?![\w.-])')  # ./ = app.js의 import('./move.js')
_pages = [os.path.join(dp, f) for dp, _, fs in os.walk(DIST) for f in fs if f.endswith('.html')]
_tpl = os.path.join(ROOT, 'worker', 'daily-tpl.js')  # /daily 서버 페이지 틀도 같은 주소를 쓰게
def _hash(f):
    return hashlib.sha256(open(os.path.join(_AD, f), 'rb').read()).hexdigest()[:10]
for _ in range(6):  # 파일끼리 서로 가리키면(app.js → i18n-en.js 등) 해시가 자리 잡을 때까지 반복
    _h = {f: _hash(f) for f in _top}
    changed = False
    for p in [os.path.join(_AD, f) for f in _top] + _pages + [_tpl]:
        me = os.path.basename(p) if os.path.dirname(p) == _AD else None
        t = open(p, encoding='utf-8').read()
        t2 = _ref.sub(lambda m: m.group(0) if m.group(2) == me else f'{m.group(1)}{m.group(2)}?v={_h[m.group(2)]}', t)
        if t2 != t:
            open(p, 'w', encoding='utf-8', newline='').write(t2)
            changed = True
    if not changed:
        break
else:
    sys.exit('캐시 주소(?v=해시)가 자리 잡지 않았어요 — assets 파일끼리 서로 가리키는지 확인')
with open(hdr, 'a', encoding='utf-8') as f:
    f.write('\n# 화면 파일: 주소에 내용 해시(?v=)가 붙어 있어 1년 저장(build.py가 자동으로 붙임)\n')
    for fn in _top:
        f.write(f'/assets/{fn}\n  Cache-Control: public, max-age=31536000, immutable\n')
print(f'캐시 주소: {len(_top)}개 파일에 내용 해시 적용')

# 게임 테스트용 화면·샘플이 실제 배포본에 섞이면 멈춘다
if any(f.startswith('game-sample') or ('game-lab' in f and not LAB) for _, _, fs in os.walk(DIST) for f in fs):
    sys.exit('배포 폴더에 게임 테스트용 파일이 들어갔어요')

# 최종 확인: dist 어디에도 개인 식별자가 남아 있으면 배포하지 않는다
leaks = []
for dp, _, files in os.walk(DIST):
    for f in files:
        p = os.path.join(dp, f)
        try:
            if PRIVATE.search(open(p, encoding='utf-8', errors='ignore').read()):
                leaks.append(os.path.relpath(p, DIST))
        except OSError:
            pass
if leaks:
    sys.exit('개인 식별자가 남아 있어요: ' + ', '.join(leaks))
print('dist 준비 완료 (개인 식별자 없음)')
