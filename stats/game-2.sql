-- 게임 저장소 3단계(순위·시즌). 이미 만들어 둔 저장소에 한 번만 실행한다. 새 저장소는 game-1.sql(또는 서버의 자동 생성)에 이미 들어 있다
ALTER TABLE players ADD COLUMN tries INTEGER NOT NULL DEFAULT 1;
ALTER TABLE players ADD COLUMN base REAL NOT NULL DEFAULT 1000;
CREATE TABLE IF NOT EXISTS boards (k TEXT PRIMARY KEY, at INTEGER NOT NULL, data TEXT NOT NULL);
