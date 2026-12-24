// 소개 페이지 조회수 표(pageviews)가 없을 때만 빈 표를 만든다 — 내용은 stats/migrate-6.sql과 같다(이미 있으면 아무것도 하지 않음)
export const noPageviews = (e) => /no such table: (main\.)?pageviews/i.test(String(e?.message || e));
export async function makePageviews(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS pageviews (day TEXT NOT NULL, page TEXT NOT NULL, vid TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, page, vid))'),
    db.prepare('CREATE INDEX IF NOT EXISTS pageviews_page ON pageviews (page, day)'),
  ]);
}
