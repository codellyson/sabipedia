import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { isBot, readTotalsSql, recordSql } from '../server/utils/reads.ts'
import { readsLabel, viewsLabel } from '../shared/reads.ts'

function database() {
 const db = new DatabaseSync(':memory:')
 db.exec('CREATE TABLE guide (id TEXT PRIMARY KEY, current_version_id TEXT)')
 db.exec(readFileSync(new URL('../migrations/0011_guide_reads.sql', import.meta.url), 'utf8'))
 db.exec("INSERT INTO guide VALUES ('soup','v1'),('quiet','v2'),('unpublished',NULL)")
 return db
}

test('views and reads add up in one row per article per day', () => {
 const db = database()
 for (const kind of ['view', 'view', 'read'] as const) db.prepare(recordSql(kind)).run('soup')
 const rows = db.prepare('SELECT guide_id,views,reads FROM guide_read_daily').all().map(row => ({ ...row }))
 assert.deepEqual(rows, [{ guide_id: 'soup', views: 2, reads: 1 }])
})

test('totals cover every day and are zero for an article nobody opened', () => {
 const db = database()
 db.exec("INSERT INTO guide_read_daily VALUES ('soup','2026-01-01',5,2)")
 db.prepare(recordSql('view')).run('soup')
 const totals = db.prepare(`SELECT g.id,${readTotalsSql} FROM guide g WHERE g.current_version_id IS NOT NULL ORDER BY g.id`).all().map(row => ({ ...row }))
 assert.deepEqual(totals, [{ id: 'quiet', views: 0, reads: 0 }, { id: 'soup', views: 6, reads: 2 }])
})

test('unknown and unpublished articles are not counted', () => {
 const db = database()
 assert.equal(db.prepare(recordSql('view')).run('missing').changes, 0)
 assert.equal(db.prepare(recordSql('view')).run('unpublished').changes, 0)
})

test('crawlers are told apart from phones and browsers', () => {
 assert.equal(isBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'), true)
 assert.equal(isBot('facebookexternalhit/1.1'), true)
 assert.equal(isBot(''), true)
 assert.equal(isBot('Mozilla/5.0 (Linux; Android 13; CUBOT P80) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'), false)
 assert.equal(isBot('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'), false)
})

test('labels use the singular for one', () => {
 assert.equal(viewsLabel(1), '1 view')
 assert.equal(readsLabel(0), '0 reads')
 assert.equal(viewsLabel(1200), '1,200 views')
})
