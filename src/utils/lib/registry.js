import { join } from 'node:path'
import { promises as fs } from 'node:fs'
import { timingSafeEqual } from 'node:crypto'
import { serialize } from 'next-mdx-remote/serialize'

import { CATEGORY_SLUGS } from '@util/components-data'
import { CODE_DIR, getPack, isOpen } from '@util/lib/packs'
import { hasAccess } from '@util/lib/pro-access'
import { covers, verifyGrant } from '@util/lib/pro-grants'

/**
 * Registry data for agents and CLIs. Server only.
 * An "item" is one component: name = <pack id>-<component number>, e.g. application-ui-aHero-1.
 * Free components are served to everyone. Premium ones need the buyer's access (same rules as the
 * website) or a registry key (Authorization: Bearer <key>) listed in REGISTRY_API_KEYS (owner / testing).
 */

const COMPONENTS_DIR = join(/* turbopackIgnore: true */ process.cwd(), 'src/data/components')
const SAFE = /^[A-Za-z0-9-]{1,80}$/
export const SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json'

export const siteOrigin = (request) => (process.env.SITE_URL || request.nextUrl.origin).replace(/\/$/, '')
export const categoryOf = (packId) => CATEGORY_SLUGS.find((value) => packId.toLowerCase().startsWith(`${value}-`)) ?? null
export const itemName = (packId, id) => `${packId}-${id}`

/** "application-ui-aHero-1" -> { packId, id }. The component number is everything after the last dash. */
export function parseItemName(raw) {
  const name = String(raw).replace(/\.json$/i, '')
  const cut = name.lastIndexOf('-')
  if (cut < 1 || !SAFE.test(name)) return null
  const id = name.slice(cut + 1)
  return /^\d{1,4}$/.test(id) ? { packId: name.slice(0, cut), id } : null
}

const same = (a, b) => {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  return left.length === right.length && timingSafeEqual(left, right)
}

/** Registry keys: owner / testing keys from REGISTRY_API_KEYS (comma separated). Per-buyer keys come with accounts. */
export function hasRegistryKey(request) {
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim() || request.headers.get('x-api-key') || ''
  if (!given) return false
  return (process.env.REGISTRY_API_KEYS ?? '').split(',').map((key) => key.trim()).filter(Boolean).some((key) => same(key, given))
}

/** A buyer key is a signed grant (made with scripts/make-unlock.mjs) sent as "Bearer sck_<token>". It covers what the grant covers. */
function keyGrants(request) {
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim() || request.headers.get('x-api-key') || ''
  const grant = verifyGrant(given.replace(/^sck_/, ''))
  return grant ? [grant] : []
}

export async function canRead(request, pack, id) {
  return (
    isOpen(pack, id) ||
    hasRegistryKey(request) ||
    covers(keyGrants(request), { packId: pack.id, componentId: id }) ||
    (await hasAccess(request, { packId: pack.id, componentId: id }))
  )
}

async function frontmatterOf(file) {
  const source = await fs.readFile(/* turbopackIgnore: true */ join(COMPONENTS_DIR, file), 'utf-8')
  return (await serialize(source, { parseFrontmatter: true })).frontmatter
}

async function variantsOf(packId, id) {
  try {
    const dir = (await fs.readdir(/* turbopackIgnore: true */ CODE_DIR)).find((entry) => entry.toLowerCase() === packId.toLowerCase())
    if (!dir) return []
    const files = await fs.readdir(/* turbopackIgnore: true */ join(CODE_DIR, dir))
    return files
      .map((file) => ({ file, match: new RegExp(`^${id}((?:-dark)?(?:-interactive)?)\\.html$`, 'i').exec(file) }))
      .filter((entry) => entry.match)
      .map((entry) => ({ file: entry.file, dir, flags: entry.match[1].toLowerCase() }))
  } catch {
    return []
  }
}

/** Every pack with its components (no code). */
export async function listPacks() {
  const files = (await fs.readdir(/* turbopackIgnore: true */ COMPONENTS_DIR)).filter((file) => file.endsWith('.mdx'))
  const packs = []
  for (const file of files) {
    const packId = file.replace(/\.mdx$/, '')
    const category = categoryOf(packId)
    if (!category) continue
    const [pack, data] = await Promise.all([getPack(packId), frontmatterOf(file)])
    if (!pack) continue
    packs.push({
      id: pack.id,
      category,
      slug: pack.id.slice(category.length + 1),
      title: data.title ?? pack.id,
      description: data.seo?.description ?? '',
      pro: pack.pro,
      price: pack.price,
      components: Object.entries(data.components ?? {}).map(([id, meta]) => ({ id, title: meta?.title ?? `Component ${id}`, dark: Boolean(meta?.dark), open: isOpen(pack, id) })),
    })
  }
  return packs.sort((a, b) => a.title.localeCompare(b.title))
}

/** One registry item, with code. Caller checks access first. */
export async function buildItem(request, pack, packData, id) {
  const variants = await variantsOf(pack.id, id)
  const base = variants.find((entry) => entry.flags === '')
  if (!base) return null
  const name = itemName(pack.id, id)
  const files = []
  for (const entry of variants.sort((a, b) => a.flags.length - b.flags.length)) {
    const suffix = entry.flags
    files.push({
      path: `sitecraft/${name}${suffix}.html`,
      type: 'registry:file',
      target: `~/components/sitecraft/${name}${suffix}.html`,
      content: await fs.readFile(/* turbopackIgnore: true */ join(CODE_DIR, entry.dir, entry.file), 'utf-8'),
    })
  }
  const origin = siteOrigin(request)
  const category = categoryOf(pack.id)
  return {
    $schema: SCHEMA,
    name,
    type: 'registry:block',
    title: packData.title,
    description: `${packData.description || pack.title}`.trim(),
    categories: [category],
    meta: {
      format: 'html',
      styling: 'tailwindcss@3',
      access: isOpen(pack, id) ? 'free' : 'premium',
      pack: pack.id,
      component: Number(id),
      variants: files.map((file) => file.path.replace(`sitecraft/${name}`, '').replace('.html', '').replace(/^-/, '') || 'light'),
      page: `${origin}/components/${category}/${pack.id.slice(category.length + 1)}#component-${id}`,
    },
    docs: 'Plain HTML with Tailwind CSS v3 classes. Convert it to the target framework (React, Vue, ...) keeping the classes. Re-theme by editing the colour classes or CSS variables. Inline <style>/<script> blocks, if present, are part of the component.',
    files,
  }
}

export async function loadItem(request, name) {
  const parsed = parseItemName(name)
  if (!parsed) return { status: 400, body: { error: 'bad_request', message: 'Names look like <pack>-<number>, for example application-ui-aHero-1.' } }
  const pack = await getPack(parsed.packId)
  if (!pack || !pack.hasComponent(parsed.id)) return { status: 404, body: { error: 'not_found', message: `No component called ${name}.` } }
  if (!(await canRead(request, pack, parsed.id))) {
    const origin = siteOrigin(request)
    return {
      status: 401,
      body: { error: 'locked', message: `${pack.title} #${parsed.id} is a premium component. Buy it at ${origin}/components/${categoryOf(pack.id)}/${pack.id.slice(categoryOf(pack.id).length + 1)} or, if you already bought it, send your key as "Authorization: Bearer <key>" (it starts with sck_).` },
    }
  }
  const [packs] = [await listPacks()]
  const packData = packs.find((entry) => entry.id === pack.id)
  const meta = packData?.components.find((entry) => entry.id === parsed.id)
  const item = await buildItem(request, pack, { title: meta?.title ?? pack.title, description: packData?.description }, parsed.id)
  if (!item) return { status: 404, body: { error: 'not_found', message: 'This component has no source file yet.' } }
  return { status: 200, body: item, open: isOpen(pack, parsed.id) }
}