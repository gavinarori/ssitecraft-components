import { promises as fs } from 'node:fs'
import { join } from 'node:path'

import { CODE_DIR, getPack } from '@util/lib/packs'
import { categoryOf, itemName, listPacks, siteOrigin } from '@util/lib/registry'

/* GET /llms/<pack>.md   one pack as plain markdown: every component, and the code of the free ones. */
export async function GET(request, { params }) {
  const { pack: raw } = await params
  const packId = String(raw).replace(/\.md$/i, '')
  const [pack, packs] = [await getPack(packId), await listPacks()]
  const data = packs.find((entry) => entry.id === pack?.id)
  if (!pack || !data) return new Response('Not found', { status: 404 })

  const origin = siteOrigin(request)
  const out = [`# ${data.title}`, '', data.description, '', `Access: ${pack.pro ? 'premium (free samples marked below)' : 'free'}. Page: ${origin}/components/${categoryOf(pack.id)}/${data.slug}`, '']
  for (const component of data.components) {
    const name = itemName(pack.id, component.id)
    out.push(`## ${component.id}. ${component.title}`, '', `Install: \`npx shadcn@latest add @sitecraft/${name}\` or ${origin}/r/${name}.json`, '')
    if (component.open) {
      try {
        const dir = (await fs.readdir(/* turbopackIgnore: true */ CODE_DIR)).find((entry) => entry.toLowerCase() === pack.id.toLowerCase())
        out.push('```html', (await fs.readFile(/* turbopackIgnore: true */ join(CODE_DIR, dir, `${component.id}.html`), 'utf-8')).trimEnd(), '```', '')
      } catch {
        out.push('_Source not available._', '')
      }
    } else {
      out.push('_Premium: code unlocks after purchase._', '')
    }
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=3600' } })
}