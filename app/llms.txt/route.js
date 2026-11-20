import { itemName, listPacks, siteOrigin } from '@util/lib/registry'

/* GET /llms.txt   a short map of the site for AI assistants. */
export async function GET(request) {
  const origin = siteOrigin(request)
  const packs = await listPacks()
  const lines = [
    '# Sitecraft',
    '',
    '> Design-led Tailwind CSS components and templates with considered motion. Free samples in every pack; premium components unlock after purchase.',
    '',
    '## Install',
    '',
    `Machine-readable index: ${origin}/r/index.json`,
    `One component: ${origin}/r/<pack>-<number>.json (shadcn registry item; plain HTML with Tailwind v3 classes — convert to your framework).`,
    '',
    'With the shadcn CLI, add this to components.json:',
    '',
    '```json',
    JSON.stringify({ registries: { '@sitecraft': { url: `${origin}/r/{name}.json`, headers: { Authorization: 'Bearer ${SITECRAFT_KEY}' } } } }, null, 2),
    '```',
    '',
    'Then: `npx shadcn@latest add @sitecraft/<pack>-<number>`. Free components need no key. Premium components answer 401 until the buyer has access.',
    '',
    '## Packs',
    '',
    ...packs.map((pack) => {
      const free = pack.components.filter((component) => component.open).map((component) => itemName(pack.id, component.id))
      return `- [${pack.title}](${origin}/llms/${pack.id}.md): ${pack.components.length} components, ${pack.pro ? `premium${pack.price ? ` ($${pack.price})` : ''}` : 'free'}${free.length && pack.pro ? `; free: ${free.join(', ')}` : ''}`
    }),
    '',
  ]
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=3600' } })
}