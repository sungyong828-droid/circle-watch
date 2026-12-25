-- 게임(파이어 생존기) 하루 사용량: 날짜(UTC)별 요청 수 한 줄. 표가 없으면 서버가 처음 셀 때 스스로 만든다(worker/game-budget.js)
CREATE TABLE IF NOT EXISTS game_use (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
