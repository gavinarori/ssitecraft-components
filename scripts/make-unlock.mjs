#!/usr/bin/env node
// Make an unlock link for a buyer after you have confirmed their payment.
//
//   node scripts/make-unlock.mjs <pack> [component] [--days 365]   (reads UNLOCK_SECRET and SITE_URL from .env.local)
//
//   node scripts/make-unlock.mjs application-ui-aHero          whole pack, no expiry
//   node scripts/make-unlock.mjs application-ui-aHero 7        only component 7
//   node scripts/make-unlock.mjs application-ui-aHero --days 365
//
// <pack> is the file name of the pack's .mdx without the extension (the packId shown in the purchase email).
// UNLOCK_SECRET must be the same value you set in Vercel. SITE_URL overrides the site address.
import { createHmac, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Read .env.local (and .env) when the values are not already in the environment
for (const file of ['.env.local', '.env']) {
  try {
    for (const line of readFileSync(file, 'utf-8').split(/\r?\n/)) {
      const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
      if (match && !line.trim().startsWith('#') && !(match[1] in process.env)) process.env[match[1]] = match[2].replace(/^["']|["']$/g, '')
    }
  } catch {}
}

const args = process.argv.slice(2)
const daysIndex = args.indexOf('--days')
const days = daysIndex >= 0 ? Number(args.splice(daysIndex, 2)[1]) : 0
const [pack, component = '*'] = args

const secret = process.env.UNLOCK_SECRET
if (!secret || !pack) {
  console.error(secret ? 'Usage: node scripts/make-unlock.mjs <pack> [component] [--days N]' : 'UNLOCK_SECRET is not set. Add it to .env.local (see .env.example).')
  process.exit(1)
}

const payload = { i: randomBytes(4).toString('hex'), p: pack, c: String(component), e: days > 0 ? Math.floor(Date.now() / 1000) + days * 86400 : 0 }
const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
const token = `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`
const site = (process.env.SITE_URL || 'https://ssitecraft-components.vercel.app').replace(/\/$/, '')

console.log(`\nGrant id: ${payload.i}   (add to UNLOCK_REVOKED to cancel it)`)
console.log(`Covers:   ${pack} / ${component === '*' ? 'every component' : `component ${component}`}${days > 0 ? `, ${days} days` : ', no expiry'}\n`)
console.log(`Unlock link (browser):\n${site}/api/pro-unlock?t=${token}\n`)
console.log(`Registry key (CLI and AI tools):\nsck_${token}\n`)
console.log('Buyer setup: add the key to their environment as SITECRAFT_KEY, then in components.json:')
console.log(`  "registries": { "@sitecraft": { "url": "${site}/r/{name}.json", "headers": { "Authorization": "Bearer \${SITECRAFT_KEY}" } } }\n`)
