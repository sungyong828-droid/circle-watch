"""게임(파이어 생존기) 검색에만 쓰는 한국 추가 종목 → assets/krx-more.json

기존 assets/krx.json(관심 종목 추가 화면이 쓰는 목록)에는 우선주·ETN과 최근 상장 종목이 없다.
기존 화면의 검색 결과가 달라지지 않게 그 파일은 그대로 두고, 빠진 것만 따로 모은다.
  {"add": [[종목코드, 이름, 'KS'|'KQ', 시가총액(억원), 'E'(ETF)|'N'(ETN)|'P'(우선주)|'' , 영어 이름], ...],
   "gone": [지금은 거래소 목록에 없는 종목코드, ...]}
사용: python tools/fetch_game_kr.py   (fetch_krx.py 를 다시 돌린 뒤 함께 실행)
출처: 네이버 증권 시가총액 목록(코스피·코스닥 — 코넥스는 들어 있지 않다), 영어 이름은 Yahoo Finance
"""
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from fetch_kr_en import one as en_name  # noqa: E402
from fetch_krx import UA  # noqa: E402
import urllib.request  # noqa: E402

OUT = os.path.join(ROOT, 'assets', 'krx-more.json')
PREF = re.compile(r'우[A-C]?(\(전환\))?$|우선주')


def market(mk):
    out = []
    for page in range(1, 60):
        url = f'https://m.stock.naver.com/api/stocks/marketValue/{mk}?page={page}&pageSize=100'
        j = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read().decode('utf-8'))
        st = j.get('stocks') or []
        out += st
        if len(st) < 100:
            break
    if len(out) != j.get('totalCount', len(out)):
        sys.exit(f'{mk}: {len(out)}개만 받음(전체 {j.get("totalCount")}) — 저장하지 않음')
    return out


def main():
    base = json.load(open(os.path.join(ROOT, 'assets', 'krx.json'), encoding='utf-8'))
    en = json.load(open(os.path.join(ROOT, 'assets', 'krx-en.json'), encoding='utf-8'))
    have = {r[0] for r in base}
    old = {}
    if os.path.exists(OUT):
        old = {r[0]: r[5] for r in json.load(open(OUT, encoding='utf-8'))['add'] if r[5]}
    live, add = set(), []
    for mk, suf in (('KOSPI', 'KS'), ('KOSDAQ', 'KQ')):
        for x in market(mk):
            code, name, typ = x['itemCode'], x['stockName'].strip(), x.get('stockEndType')
            if not re.fullmatch(r'[0-9A-Z]{6}', code):
                continue
            live.add(code)
            if code in have:
                continue
            kind = 'E' if typ == 'etf' else 'N' if typ == 'etn' else 'P' if code[-1] != '0' and PREF.search(name) else ''
            cap = int(str(x.get('marketValue') or '0').replace(',', '') or 0)
            add.append([code, name, suf, cap, kind, ''])

    def fill(r):
        if r[0] in old:
            r[5] = old[r[0]]
        elif r[4] == 'P' and en.get(r[0][:5] + '0'):  # 우선주는 보통주 이름 + Pref.
            r[5] = en[r[0][:5] + '0'] + ' Pref.' + (' ' + m.group(1) if (m := re.search(r'(\d우B|우[A-C])', r[1])) and (m := re.search(r'([0-9A-C]+)', m.group(1).replace('우', ''))) else '')
        else:
            r[5] = en_name(r[0], r[2])[1] or ''
        return r

    with ThreadPoolExecutor(8) as ex:
        add = list(ex.map(fill, add))
    add.sort(key=lambda r: r[0])
    gone = sorted(have - live)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'add': add, 'gone': gone}, f, ensure_ascii=False, separators=(',', ':'))
    cnt = {k: sum(r[4] == k for r in add) for k in ('P', 'N', 'E', '')}
    print(f"추가 {len(add)}개(우선주 {cnt['P']} · ETN {cnt['N']} · ETF {cnt['E']} · 그 밖 {cnt['']}) · 영어 이름 {sum(bool(r[5]) for r in add)}개 · 목록에서 빠진 종목 {len(gone)}개 → {os.path.getsize(OUT) // 1024} KB")


if __name__ == '__main__':
    main()
