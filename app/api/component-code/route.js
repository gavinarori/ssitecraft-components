import { NextResponse } from 'next/server'

import { join } from 'path'
import { promises as fs } from 'fs'

import { CATEGORY_SLUGS } from '@util/components-data'
import { CODE_DIR, getPack, isOpen } from '@util/lib/packs'
import { hasAccess } from '@util/lib/pro-access'

/*
  The only way component source reaches the browser. Code lives in src/data/code (outside /public,
  so it has no public URL):   src/data/code/<category>-<slug>/<id>[-dark][-interactive].html

    free collection or a component in `free: [...]`  -> served to everyone
    paid component, visitor has access                -> served (hasAccess: unlock grant or owner cookie)
    paid component, no access                         -> 403, except mode=preview, which serves the live
                                                         preview markup to the site's own page (never the code view)
*/

const SAFE = /^[A-Za-z0-9-]{1,80}$/
const json = (body, status) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

const isFile = (target) => fs.stat(target).then((stat) => stat.isFile(), () => false)

/** Case-insensitive lookup of one path segment (macOS ignores case, Vercel's Linux does not). */
async function child(directory, wanted) {
  try {
    return (await fs.readdir(/* turbopackIgnore: true */ directory)).find((entry) => entry.toLowerCase() === wanted.toLowerCase()) ?? null
  } catch {
    return null
  }
}

/** The folder layouts we accept, so a slightly different way of organising the move still works. */
async function locate(category, slug, fileName) {
  const packId = `${category}-${slug}`
  const roots = [CODE_DIR, join(/* turbopackIgnore: true */ process.cwd(), 'src/data/component-code')]
  const layouts = [[packId, fileName], [category, slug, fileName], [category, `${slug}-${fileName}`]]
  const tried = []

  for (const root of roots) {
    for (const parts of layouts) {
      tried.push(join(root, ...parts))
      let current = root
      for (const part of parts) {
        const found = current && (await child(current, part))
        current = found ? join(current, found) : null
      }
      if (current && (await isFile(current))) return { file: current, tried }
    }
  }
  return { file: null, tried }
}

export async function GET(request) {
  const params = request.nextUrl.searchParams
  let category = params.get('category') ?? ''
  let slug = params.get('slug') ?? ''
  let id = params.get('id') ?? ''
  let dark = params.get('dark') === '1'
  let interactive = params.get('interactive') === '1'

  // Old-style address /components/<category>-<slug>/<id>[-dark][-interactive].html, rewritten here by next.config.
  // It goes through the same checks. A locked component answers 404, as if the file were not there.
  // (a route handler still sees the address the visitor typed, so we read it from the path)
  const old = /^\/components\/([^/]+)\/([^/]+)\.html$/.exec(request.nextUrl.pathname)
  const legacy = Boolean(old)
  if (old) {
    const [, folder, name] = old
    const [legacyId, ...flags] = name.split('-')
    category = CATEGORY_SLUGS.find((value) => folder.toLowerCase().startsWith(`${value}-`)) ?? ''
    slug = category ? folder.slice(category.length + 1) : ''
    id = legacyId
    dark = flags.includes('dark')
    interactive = flags.includes('interactive')
  }
  if (![category, slug, id].every((value) => SAFE.test(value))) return json({ error: 'Bad request' }, 400)

  const pack = await getPack(`${category}-${slug}`)
  if (!pack) return json({ error: 'Not found' }, 404)

  const open = isOpen(pack, id)
  if (!open && !(await hasAccess(request, { packId: pack.id, componentId: id }))) {
    // Paid component, not bought: the preview may be shown, the code may not. mode=preview is only answered
    // to the site's own scripts (browsers send these headers; address-bar visits and simple downloads do not).
    const fromOurPage = request.headers.get('sec-fetch-site') === 'same-origin' && request.headers.get('sec-fetch-dest') === 'empty'
    if (legacy || params.get('mode') !== 'preview' || !fromOurPage) return legacy ? json({ error: 'Not found' }, 404) : json({ error: 'locked' }, 403)
  }
  const cacheable = open

  const fileName = `${[id, dark && 'dark', interactive && 'interactive'].filter(Boolean).join('-')}.html`
  const { file, tried } = await locate(category, slug, fileName)
  if (!file) {
    // In development, say exactly where we looked, so a wrong folder is obvious.
    return json(process.env.NODE_ENV === 'production' ? { error: 'Not found' } : { error: 'Not found', lookedIn: tried }, 404)
  }

  return new NextResponse(await fs.readFile(/* turbopackIgnore: true */ file, 'utf-8'), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': cacheable ? 'public, max-age=300, s-maxage=3600' : 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}