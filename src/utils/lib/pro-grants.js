import { createHmac, timingSafeEqual } from 'crypto'

/*
  Signed unlock grants, no database needed.

  A grant says "this visitor may read the code of pack P (every component, or just component N)".
  You create one by hand after you confirm a payment (scripts/make-unlock.mjs) and email the buyer the link.
  Opening the link stores the grant in a cookie. The server checks the signature on every code request.

  payload: { i: id, p: packId, c: '*' | '<componentId>', e: expiry in epoch seconds, 0 = never }
*/

const SEPARATOR = '~'
const encode = (value) => Buffer.from(value).toString('base64url')
const mac = (body, secret) => createHmac('sha256', secret).update(body).digest('base64url')
const same = (a, b) => {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  return left.length === right.length && timingSafeEqual(left, right)
}

export function signGrant(payload, secret) {
  const body = encode(JSON.stringify(payload))
  return `${body}.${mac(body, secret)}`
}

export function verifyGrant(token, secret = process.env.UNLOCK_SECRET) {
  if (!secret || typeof token !== 'string') return null
  const [body, signature, extra] = token.split('.')
  if (!body || !signature || extra !== undefined || !same(signature, mac(body, secret))) return null
  try {
    const grant = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'))
    if (!grant?.p || !grant?.c) return null
    if (grant.e && Date.now() / 1000 > grant.e) return null
    const revoked = (process.env.UNLOCK_REVOKED || '').split(',').map((value) => value.trim()).filter(Boolean)
    if (revoked.includes(grant.i)) return null
    return grant
  } catch {
    return null
  }
}

export const readGrants = (cookieValue) => String(cookieValue || '').split(SEPARATOR).map((token) => verifyGrant(token)).filter(Boolean)
export const mergeTokens = (cookieValue, token) => [...new Set([...String(cookieValue || '').split(SEPARATOR).filter(Boolean), token])].slice(-20).join(SEPARATOR)
export const covers = (grants, { packId, componentId }) => grants.some((grant) => grant.p === packId && (grant.c === '*' || grant.c === String(componentId)))