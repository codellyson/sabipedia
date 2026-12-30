-- Daily totals per article. Nothing here identifies a reader.
CREATE TABLE guide_read_daily (
 guide_id TEXT NOT NULL REFERENCES guide(id) ON DELETE CASCADE,
 day TEXT NOT NULL,
 views INTEGER NOT NULL DEFAULT 0, reads INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(guide_id,day)
) WITHOUT ROWID;
