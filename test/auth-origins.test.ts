import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { allowedAuthOrigins } from '../server/utils/auth-origins.ts'
import { siteOrigin } from '../shared/seo.ts'

test('auth origins include only configured exact origins', () => {
 const origins = allowedAuthOrigins('https://nigeria-knowledge-bank.codellyson.workers.dev', 'https://wikihownaija.kreativekorna.com')
 assert.deepEqual(origins, [
  'https://nigeria-knowledge-bank.codellyson.workers.dev',
  'https://wikihownaija.kreativekorna.com'
 ])
 assert.equal(origins.includes('https://other.kreativekorna.com'), false)
 assert.equal(origins.includes('http://wikihownaija.kreativekorna.com'), false)
})

test('production links in emails use the public site address', () => {
 const { vars } = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'))
 assert.equal(vars.BETTER_AUTH_URL, siteOrigin)
})
