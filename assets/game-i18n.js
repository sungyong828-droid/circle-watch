// 파이어 생존기 — 문구(한국어·영어)와 숫자·시각 표시. 이 파일의 글자는 모두 화면에 '글자'로만 들어간다.
export const KO = {
  title: '파이어 생존기', gameLabel: '파이어 생존기 게임 화면', scene: '{t}의 장소', poke: '캐릭터에게 말 걸기',
  titles: ['월요병 신입', '사표 품은 대리', '눈치 안 보는 과장', '반쯤 은퇴한 부장', '파이어 성공'],
  lines: ['일은 내가 하는데 돈은 왜 없지…', '사표는 늘 가슴속에. 오늘은 아니다.', '점심시간 한 시간 반? 뭐 어때.', '회의요? 저 옥상인데요.', '월요일이 무슨 요일이었더라?'],
  me: '나', guide: '안내', boss: '부장님',
  words: { quit: '사표', deal: '평일 할인', seized: '압류' },
  introHead: '1억원으로 시작해 20억원을 모으면 파이어 성공!', first: '처음이에요', quick: '바로 시작하기', skip: '건너뛰기', next: '다음', start: '게임 시작', card: '1억 → 20억',
  intro: [['me', '하, 드디어 1억을 모았다…!'], ['me', '1억만 모으면 사는 게 달라진다더니, 바뀌는 게 없잖아?!'], ['boss', '어, 아직 안 갔네? 잘됐다. 이 보고서 급한 건 아니고, 오늘 중으로만.'], ['me', '…안 되겠다. 이 1억 굴려서 20억 만들고, 사표 던진다!'], ['guide', '실제 주식을 검색해서 지금 가격으로 사고팔아요. 전부 한 종목에 걸어도 돼요.']],
  menu: { home: '홈', trade: '주식', cal: '달력', rank: '랭킹' }, menuLabel: '게임 메뉴',
  ret: '수익률', total: '총자산', toFire: '파이어까지 {p}%', fired: '파이어 달성!',
  cash: '현금', kr: '한국장', us: '미국장', open: '열림', closed: '닫힘',
  up: '칭호 상승! {t}', down: '칭호 하락… {t}',
  hold: '보유 종목', firstBuy: '첫 주식을 사 보세요', more: '주식 더 사러 가기', noPrice: '가격을 받는 중이에요', oldPrice: '마지막으로 본 가격이에요',
  exit: '나가기', log: '최근 거래', logBuy: '샀어요', logSell: '팔았어요', logPay: '월급',
  askWhat: '오늘은 뭘 사볼까? 이름이나 종목코드로 찾아보자.', find: '종목 검색', findPh: '예: 애플, SOXL, 삼성전자', sample: '예시 종목', results: '검색 결과', moreRes: '더 보기',
  loadList: '종목 목록을 받고 있어요…', listFail: '종목 목록을 받지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.', retry: '다시 시도',
  none: '‘{q}’와 맞는 종목이 없어요. 이름 일부나 종목코드로 다시 찾아보세요.',
  why: { otc: '{n}: 미국 장외시장(OTC) 종목이라 게임에서 다루지 않아요.', konex: '{n}: 코넥스 종목이라 게임에서 다루지 않아요.', foreign: '{n}: 다른 나라 주식이라 게임에서 다루지 않아요. 한국과 미국 상장 종목만 살 수 있어요.', kind: '{n}: 우선주·워런트·채권처럼 게임에서 다루지 않는 종류이거나, 아직 목록에 없는 새 종목이에요.' },
  back: '다른 종목', live: '실시간', late: '지연', shut: '장 마감', got: '{t} 받음', lastTrade: '마지막 거래 {r} 전', today: '전일보다', refer: '참고용', extK: { pre: '프리마켓', post: '장 후', after: '장 외', nxt: '넥스트레이드' }, extNote: '참고만 하세요. 사고팔 때는 쓰지 않아요.',
  inWon: '원화로 {w}', rate: '1달러 {r}', chart: '최근 거래일 흐름', kinds: { E: 'ETF', N: 'ETN', P: '우선주' },
  holding: '보유', sh: '주', buy: '매수', sell: '매도', amount: '금액', typeIt: '직접 입력', ratio: '비율 {p}%', ratioBase: '매수는 현금, 매도는 보유 주식을 기준으로 한 비율이에요.',
  book: '호가', bookAsk: '팔려는 가격', bookBid: '사려는 가격', at: '주문 가격', atNow: '지금 가격', atReset: '지금 가격으로', nowIs: '현재', left: '매수하면 남는 현금', getw: '매도하면 받을 돈', feeNote: '수수료 0.1%를 넣어 계산했어요.', doing: '체결 중…', all: '전부', noOwn: '보유 없음', noMoney: '현금 없음',
  bookSrc: '작은 숫자는 남은 주식 수예요. 네이버 증권, {t} 받음', bookNone: '지금은 호가를 받지 못해서 현재가에서 한 칸씩 띄운 가격만 보여요. 체결은 현재가로 돼요.', bookUs: '미국 주식은 공개된 호가 자료가 없어서 현재가에서 1센트씩 띄운 가격만 보여요. 체결은 현재가로 돼요.', bookLast: '장이 닫혀 있어 마지막으로 남은 호가예요.',
  farBuy: '{l}에 팔겠다는 사람이 지금은 없어요. 가장 싸게 살 수 있는 가격은 {p}이에요.', farSell: '{l}에 사겠다는 사람이 지금은 없어요. 가장 비싸게 팔 수 있는 가격은 {p}이에요.', useIt: '{p}으로 맞추기',
  calm: '차분하게, 월세 낼 돈은 남기고.', shaky: '손이 떨린다. 그래도 간다!', allin: '{n}에 남은 현금 전부? 월세는 어떡하고…',
  bought: '{n} {w}어치 샀다! 가자!', sold: '{n} {w}어치 팔았다. 잘한 걸까?', gain: '{w} 벌었어요', loss: '{w} 잃었어요', noCash: '현금이 없다. 월급날만 기다린다…',
  block: {
    closed: '{m}이 닫혀 있어요.', notopen: '지금은 정규장 시세가 아니에요. 임시 휴장이거나 늦게 여는 날일 수 있어요.', stale: '마지막 거래가 5분 넘게 지나서 이 가격으로는 사고팔 수 없어요. 새 거래가 나오면 바로 열려요.', auction: '마감 동시호가 시간이라 새 가격이 나오지 않아요.',
    old: '새 가격을 받지 못했어요. 잠시 뒤 다시 눌러 주세요.', noprice: '이 종목의 가격을 받지 못했어요.', halt: '거래가 정지된 종목이에요.', nofx: '환율을 받지 못해서 미국 주식을 사고팔 수 없어요.', stalefx: '환율이 5분 넘게 바뀌지 않아서 미국 주식을 사고팔 수 없어요.',
    min: '1,000원부터 사고팔 수 있어요.', daily: '하루에 300번까지만 사고팔 수 있어요. 내일 다시 해 주세요.', bust: '파산한 상태예요. 다시 시작하면 사고팔 수 있어요.', broke: '남은 현금이 없어요. 가진 주식을 팔면 다시 살 수 있어요.', cash: '가진 현금보다 많아요.', none: '이 종목은 갖고 있지 않아요.', symbol: '다룰 수 없는 종목이에요.', amount: '금액을 다시 확인해 주세요.', unknown: '지금은 거래되지 않는 종목이에요.', otc: '미국 장외시장(OTC) 종목이라 게임에서 다루지 않아요.', foreign: '게임에서 다루지 않는 시장의 종목이에요.', konex: '코넥스 종목이라 게임에서 다루지 않아요.', many: '한 사람이 가질 수 있는 종목은 30개까지예요. 다른 종목을 팔면 살 수 있어요.', busy: '주문이 겹쳤어요. 다시 눌러 주세요.', moved: '그새 가격이 움직여서 고른 가격으로는 체결되지 않았어요. 호가를 다시 골라 주세요.', noask: '지금은 팔겠다는 사람이 없어서 살 수 없어요. 상한가일 수 있어요.', nobid: '지금은 사겠다는 사람이 없어서 팔 수 없어요. 하한가일 수 있어요.', slow: '너무 자주 눌렀어요. 1분 뒤에 다시 해 주세요.', off: '게임 서버가 아직 준비 중이에요.', fail: '가격을 받지 못했어요. 잠시 뒤 다시 받아 볼게요.', rest: '오늘은 많은 분이 찾아와서 게임이 잠시 쉬어요. {t}부터 다시 사고팔 수 있어요. 내 기록은 그대로 있어요.',
  },
  nextOpen: '다음에 열리는 시각: {t} ({r}\u00a0뒤)', half: '오늘은 일찍 끝나요({t})', d: '일', hh: '시간', mm: '분',
 
  foot: '가상 게임이며 투자 조언이 아니에요.', saved: '기록은 이 휴대폰의 브라우저에만 저장돼요.', home: 'Fire Portfolio로 가기', lang: 'English', test: '테스트 사이트', saveFail: '이 브라우저에는 기록을 저장할 수 없어요. 창을 닫으면 사라져요.', offline: '인터넷 연결이 끊겼어요. 연결되면 다시 받을게요.',
};
export const EN = {
  title: 'FIRE Survivor', gameLabel: 'FIRE Survivor game', scene: 'Where the {t} hangs out', poke: 'Talk to your character',
  titles: ['Monday-Blues Newbie', 'Resignation-Ready Associate', 'Unbothered Manager', 'Half-Retired Director', 'FIRE Achieved'],
  lines: ['I do all the work, so where’s all the money…', 'My resignation letter stays close to my heart. Just not today.', 'A 90-minute lunch? So what.', 'The meeting? I’m on the rooftop.', 'Wait, which day is Monday again?'],
  me: 'Me', guide: 'Guide', boss: 'Boss',
  words: { quit: 'I QUIT', deal: 'WEEKDAY DEAL', seized: 'SEIZED' },
  introHead: 'Start with ₩100M. Grow it to ₩2B and you’ve reached FIRE!', first: 'I’m new here', quick: 'Jump right in', skip: 'Skip', next: 'Next', start: 'Start the game', card: '₩100M → ₩2B',
  intro: [['me', 'Phew, I finally saved ₩100 million…!'], ['me', 'They said life changes once you hit ₩100M. Nothing’s changed?!'], ['boss', 'Oh, you’re still here? Perfect. No rush on this report, just finish it today.'], ['me', '…That’s it. I’m turning ₩100M into ₩2B and handing in my resignation!'], ['guide', 'Search real stocks and trade them at current prices. You can even bet it all on one.']],
  menu: { home: 'Home', trade: 'Stocks', cal: 'Calendar', rank: 'Ranking' }, menuLabel: 'Game menu',
  ret: 'Return', total: 'Total assets', toFire: 'FIRE progress {p}%', fired: 'FIRE achieved!',
  cash: 'Cash', kr: 'Korea', us: 'US', open: 'open', closed: 'closed',
  up: 'Title up! {t}', down: 'Title down… {t}',
  hold: 'Your stocks', firstBuy: 'Buy your first stock', more: 'Buy more stocks', noPrice: 'Getting the price', oldPrice: 'Last price we saw',
  exit: 'Exit', log: 'Recent trades', logBuy: 'Bought', logSell: 'Sold', logPay: 'Paycheck',
  askWhat: 'What should I buy today? Let me search by name or ticker.', find: 'Search stocks', findPh: 'e.g. Apple, SOXL, 005930', sample: 'Examples', results: 'Results', moreRes: 'Show more',
  loadList: 'Loading the stock list…', listFail: 'Couldn’t load the stock list. Check your connection and try again.', retry: 'Try again',
  none: 'No match for “{q}”. Try part of the name or the ticker.',
  why: { otc: '{n} trades over the counter (OTC), which this game doesn’t cover.', konex: '{n} is on KONEX, which this game doesn’t cover.', foreign: '{n} is listed in another country. You can only buy stocks listed in Korea or the US.', kind: '{n} is a type this game doesn’t cover, such as a preferred share, warrant or bond, or it’s too new to be on our list.' },
  back: 'Other stocks', live: 'Live', late: 'Delayed', shut: 'Closed', got: 'Received {t}', lastTrade: 'last trade {r} ago', today: 'vs. previous close', refer: 'For reference', extK: { pre: 'Pre-market', post: 'After hours', after: 'Off hours', nxt: 'Nextrade' }, extNote: 'For reference only. Never used for your trades.',
  inWon: '{w} in won', rate: '$1 = {r}', chart: 'Latest trading day', kinds: { E: 'ETF', N: 'ETN', P: 'Preferred' },
  holding: 'You own', sh: ' sh', buy: 'Buy', sell: 'Sell', amount: 'Amount', typeIt: 'Type it in', ratio: 'Use {p}%', ratioBase: 'Buying uses a share of your cash. Selling uses a share of what you own.',
  book: 'Order book', bookAsk: 'Asking', bookBid: 'Bidding', at: 'Order price', atNow: 'Current price', atReset: 'Use current', nowIs: 'Last', left: 'Cash left if you buy', getw: 'Cash you get if you sell', feeNote: 'Includes the 0.1% fee.', doing: 'Filling…', all: 'All', noOwn: 'None owned', noMoney: 'No cash',
  bookSrc: 'Small numbers are shares waiting. Naver Finance, received {t}', bookNone: 'The order book isn’t available right now, so these are just price steps around the last price. Orders fill at the last price.', bookUs: 'There’s no public order book for US stocks, so these are 1¢ steps around the last price. Orders fill at the last price.', bookLast: 'The market is closed. These are the last orders left.',
  farBuy: 'Nobody is selling at {l} right now. The lowest price you can buy at is {p}.', farSell: 'Nobody is buying at {l} right now. The highest price you can sell at is {p}.', useIt: 'Use {p}',
  calm: 'Easy does it. Leave some for rent.', shaky: 'My hands are shaking. Doing it anyway!', allin: 'All my cash into {n}? What about rent…',
  bought: 'Bought {w} of {n}! Let’s go!', sold: 'Sold {w} of {n}. Was that the right call?', gain: 'Made {w}', loss: 'Lost {w}', noCash: 'No cash left. Counting the days to payday…',
  block: {
    closed: 'The {m} market is closed.', notopen: 'This isn’t a regular-session price. It may be an unscheduled holiday or a late open.', stale: 'The last trade was over 5 minutes ago, so you can’t trade at this price. It unlocks as soon as a new trade comes in.', auction: 'It’s the closing auction, so no new prices are coming in.',
    old: 'Couldn’t get a fresh price. Try again in a moment.', noprice: 'Couldn’t get a price for this stock.', halt: 'Trading in this stock is halted.', nofx: 'Couldn’t get the exchange rate, so US stocks can’t be traded.', stalefx: 'The exchange rate hasn’t moved for 5 minutes, so US stocks can’t be traded.',
    min: 'Trades start at ₩1,000.', daily: 'You can trade up to 300 times a day. Try again tomorrow.', bust: 'You’re bankrupt. Start over to trade again.', broke: 'You’re out of cash. Sell something to buy again.', cash: 'That’s more cash than you have.', none: 'You don’t own this stock.', symbol: 'This stock can’t be traded here.', amount: 'Check the amount and try again.', unknown: 'This stock isn’t trading right now.', otc: 'It trades over the counter (OTC), which this game doesn’t cover.', foreign: 'It’s on a market this game doesn’t cover.', konex: 'It’s on KONEX, which this game doesn’t cover.', many: 'You can hold up to 30 stocks. Sell one to buy another.', busy: 'Two orders came in at once. Please try again.', moved: 'The price moved, so your order didn’t fill at the price you picked. Pick a price again.', noask: 'Nobody is selling right now, so you can’t buy. The stock may be at its daily limit.', nobid: 'Nobody is buying right now, so you can’t sell. The stock may be at its daily limit.', slow: 'Too many tries. Wait a minute and try again.', off: 'The game server isn’t ready yet.', fail: 'Couldn’t get the price. Trying again shortly.', rest: 'So many people played today that the game is taking a break. Trading resumes {t}. Your progress is safe.',
  },
  nextOpen: 'Opens {t} (in\u00a0{r})', half: 'Closes early today ({t})', d: 'd', hh: 'h', mm: 'm',
 
  foot: 'This is a pretend game, not investment advice.', saved: 'Your progress is saved only in this browser.', home: 'Go to Fire Portfolio', lang: '한국어', test: 'Test site', saveFail: 'This browser can’t save your progress. It will be gone when you close the tab.', offline: 'You’re offline. We’ll try again once you’re back.',
};

const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
/** ?lang= → 게임에서 고른 언어 → 휴대폰 언어 순서. 기존 사이트의 저장값(cw.*)은 읽지 않는다 */
function pick() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'ko' || q === 'en') { store.set('fpg.lang', q); return q; }
  const s = store.get('fpg.lang');
  return s === 'ko' || s === 'en' ? s : /^ko/i.test(navigator.language || '') ? 'ko' : 'en';
}
export let lang = pick();
export const isEn = () => lang === 'en';
export function setLang(l) { lang = l; store.set('fpg.lang', l); }
export const D = () => (lang === 'en' ? EN : KO);
export const T = (key, v = {}) => { let s = key.split('.').reduce((o, k) => o?.[k], D()); if (typeof s !== 'string') s = key; return s.replace(/\{(\w)\}/g, (_, k) => (v[k] == null ? '' : String(v[k]))); };
export const KEYS = { ko: KO, en: EN };

const loc = () => (isEn() ? 'en-US' : 'ko-KR');
export const num = (n, d = 0) => Number(n).toLocaleString(loc(), { maximumFractionDigits: d });
/** 1억 350만원 / ₩103.5M — 큰 금액을 짧게(내림) */
export function won(n) {
  const neg = n < 0 ? '-' : '', a = Math.floor(Math.abs(n) + 1e-6);
  if (isEn()) {
    const cut = (x, d) => (Math.floor(x * 10 ** d + 1e-9) / 10 ** d).toLocaleString('en-US', { maximumFractionDigits: d });
    return neg + '₩' + (a >= 1e9 ? cut(a / 1e9, 3) + 'B' : a >= 1e6 ? cut(a / 1e6, 2) + 'M' : a.toLocaleString('en-US'));
  }
  if (a < 1e4) return neg + num(a) + '원';
  const e = Math.floor(a / 1e8), m = Math.floor((a % 1e8) / 1e4);
  return neg + (e ? num(e) + '억' : '') + (e && m ? ' ' : '') + (m ? num(m) + '만' : '') + '원';
}
/** 100,000,000원 — 끝자리까지 */
export const wonFull = (n) => (isEn() ? '₩' + num(Math.round(n)) : num(Math.round(n)) + '원');
export const price = (p, cur) => (cur === 'KRW' ? wonFull(p) : '$' + Number(p).toLocaleString('en-US', p < 1 ? { minimumFractionDigits: 4, maximumFractionDigits: 4 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const pct = (r, d = 2) => { const x = r * 100, s = Math.abs(x) < 0.5 * 10 ** -d ? 0 : x; return (s > 0 ? '+' : s < 0 ? '−' : '') + Math.abs(s).toFixed(d) + '%'; };
export const qty = (q) => num(q, q >= 100 ? 2 : q >= 1 ? 4 : 6) + T('sh');
export const clock = (ms) => new Date(ms).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit', second: '2-digit' });
export const hm = (ms) => new Date(ms).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' });
export const dayHm = (ms, now = Date.now()) => (new Date(ms).toDateString() === new Date(now).toDateString() ? hm(ms) : new Date(ms).toLocaleString(loc(), { month: isEn() ? 'short' : 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }));
export function span(ms) {
  const m = Math.max(1, Math.round(ms / 60e3)), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60), mm = m % 60;
  return [d && d + T('d'), hh && hh + T('hh'), !d && mm && mm + T('mm')].filter(Boolean).join('\u00a0');
}
