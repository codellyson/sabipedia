import type { ReadEvent } from '../../shared/reads'

// Cubot is a phone brand, not a crawler.
const bots = /(?<!cu)bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit/i
export const isBot = (userAgent?: string | null) => !userAgent || bots.test(userAgent)

// Days follow Nigerian time (UTC+1, no daylight saving). Unknown and unpublished articles insert nothing.
export const recordSql = (kind: ReadEvent) => `INSERT INTO guide_read_daily(guide_id,day,views,reads)
 SELECT id,date('now','+1 hour'),${kind === 'view' ? '1,0' : '0,1'} FROM guide WHERE id=? AND current_version_id IS NOT NULL
 ON CONFLICT(guide_id,day) DO UPDATE SET views=views+excluded.views,reads=reads+excluded.reads`

// Use in a query that has the guide table joined as g.
export const readTotalsSql = `(SELECT COALESCE(SUM(r.views),0) FROM guide_read_daily r WHERE r.guide_id=g.id) views,
 (SELECT COALESCE(SUM(r.reads),0) FROM guide_read_daily r WHERE r.guide_id=g.id) reads`
