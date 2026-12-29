// 게임 공개 스위치. false면 실제 사이트에서 게임을 내린다: 홈 입구·/game 화면(build.py)과 게임 서버(functions/api/game)가 함께 닫힌다.
// 테스트 사이트(GAME_LAB=1)에서는 항상 열려 있다. 저장된 아이디와 기록은 지우지 않는다.
// 내릴 때: false로 바꾸고 배포한다(2026-12-27에 한 번 내렸다가 12-29에 다시 열었다).
export const GAME_OPEN = true;
export const isOpen = (env) => GAME_OPEN || env?.GAME_LAB === '1';
