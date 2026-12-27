// 게임 공개 스위치. false면 실제 사이트에서 게임을 내린다: 홈 입구·/game 화면(build.py)과 게임 서버(functions/api/game)가 함께 닫힌다.
// 테스트 사이트(GAME_LAB=1)에서는 항상 열려 있다. 저장된 아이디와 기록은 지우지 않는다.
// 다시 열 때: true로 바꾸고, CHANGELOG에서 'GAME-PAUSED' 표시를 지운 뒤 배포한다.
export const GAME_OPEN = false;
export const isOpen = (env) => GAME_OPEN || env?.GAME_LAB === '1';
