import { timingSafeEqual } from 'crypto'

import { covers, readGrants } from './pro-grants'

/**
 * Who may read the code of a paid component. Server only (used by /api/component-code).
 *  1. a valid unlock grant in the sc_pro cookie (made by you with scripts/make-unlock.mjs)
 *  2. the owner cookie sc_access = COMPONENT_ACCESS_TOKEN (so you can review everything yourself)
 * Anyone else: no.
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

  return covers(readGrants(request.cookies.get('sc_pro')?.value), { packId, componentId })
}