import { timingSafeEqual } from 'crypto'

import { COOKIE, getAccess } from './entitlements'
import { covers, readGrants } from './pro-grants'

/**
 * Who may read the code of a paid component. Server only (used by /api/component-code).
 * Any one of these is enough:
 *  1. Your purchase system: the visitor's entitlement cookie (set by the emailed /api/unlock link) owns the
 *     pack, or this single component.
 *  2. A manual unlock link made with scripts/make-unlock.mjs (cookie sc_pro).
 *  3. The owner cookie sc_access = COMPONENT_ACCESS_TOKEN, so you can review everything yourself.
 */
const same = (a, b) => {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  return left.length === right.length && timingSafeEqual(left, right)
}

export async function hasAccess(request, { packId, componentId }) {
  const owner = process.env.COMPONENT_ACCESS_TOKEN
  const given = request.cookies.get('sc_access')?.value
  if (owner && given && same(owner, given)) return true

  if (covers(readGrants(request.cookies.get('sc_pro')?.value), { packId, componentId })) return true

  try {
    const access = await getAccess(request.cookies.get(COOKIE)?.value)
    if (access.has(packId)) return true
    if (access.components(packId).map(String).includes(String(componentId))) return true
  } catch {
    // a broken or expired entitlement cookie simply means "no access"
  }
  return false
}