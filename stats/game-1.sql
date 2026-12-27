-- 파이어 생존기(게임) 저장소. 방문 통계와 다른 데이터베이스다. 표가 없으면 서버가 스스로 만든다(worker/game-account.js 의 SCHEMA 와 같다)
-- players: 아이디 하나에 한 줄(state = 현금·보유·기록, code = 되찾기 코드의 해시) · sessions: 로그인한 기기(해시) · joins·salts: 하루짜리 가입 수 제한 · boards: 순위표·가격·경조사 날짜 · evs: 일정마다 무엇을 골랐는지 수
CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, nick TEXT NOT NULL, nkey TEXT NOT NULL UNIQUE, code TEXT NOT NULL UNIQUE, league INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 1, base REAL NOT NULL DEFAULT 1000, state TEXT NOT NULL, done TEXT NOT NULL DEFAULT '[]', ver INTEGER NOT NULL DEFAULT 1, born INTEGER NOT NULL, seen TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (tok TEXT PRIMARY KEY, pid TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_pid ON sessions (pid);
CREATE TABLE IF NOT EXISTS joins (day TEXT NOT NULL, iph TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, iph));
CREATE TABLE IF NOT EXISTS boards (k TEXT PRIMARY KEY, at INTEGER NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS evs (d TEXT NOT NULL, k TEXT NOT NULL, o INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (d, k, o));
CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reports (pid TEXT NOT NULL, nick TEXT NOT NULL, iph TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (pid, nick));
CREATE INDEX IF NOT EXISTS reports_nick ON reports (nick);
