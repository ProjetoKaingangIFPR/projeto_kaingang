    CREATE TABLE home_pages (
  slot TEXT PRIMARY KEY CHECK (slot = 'published'),
  data TEXT NOT NULL CHECK (json_valid(data)),
  updated_at INTEGER NOT NULL
);