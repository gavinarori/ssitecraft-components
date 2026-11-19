import { NextResponse } from 'next/server'

import { SCHEMA, itemName, listPacks, siteOrigin } from '@util/lib/registry'

/* GET /r/index.json   everything that can be installed (no code), so tools can discover it. */
export async function GET(request) {
  const origin = siteOrigin(request)
  const packs = await listPacks()
  return NextResponse.json(
    {
      $schema: 'https://ui.shadcn.com/schema/registry.json',
      name: 'sitecraft',
      homepage: origin,
      items: packs.flatMap((pack) =>
        pack.components.map((component) => ({
          name: itemName(pack.id, component.id),
          type: 'registry:block',
          title: component.title,
          description: `${pack.title}${pack.description ? ` — ${pack.description}` : ''}`,
          categories: [pack.category],
          meta: { access: component.open ? 'free' : 'premium', pack: pack.id, install: `${origin}/r/${itemName(pack.id, component.id)}.json` },
        }))
      ),
    },
    { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600', 'Access-Control-Allow-Origin': '*' } }
  )
}