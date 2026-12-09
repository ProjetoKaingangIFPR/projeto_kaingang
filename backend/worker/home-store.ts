import type { HomeData } from "./home-schema";

const SLOT = "published";

export async function loadHome(db: D1Database): Promise<HomeData | null> {
  const row = await db
    .prepare("SELECT data FROM home_pages WHERE slot = ?")
    .bind(SLOT)
    .first<{ data: string }>();
  return row ? (JSON.parse(row.data) as HomeData) : null;
}

export async function saveHome(db: D1Database, data: HomeData) {
  await db
    .prepare(
      `INSERT INTO home_pages (slot, data, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(slot) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
    )
    .bind(SLOT, JSON.stringify(data), Date.now())
    .run();
}
