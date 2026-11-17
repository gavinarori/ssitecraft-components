import { NextResponse } from 'next/server'

import { mergeTokens, verifyGrant } from '@util/lib/unlock-grants'

/* The link you email a buyer: /api/pro-unlock?t=<token>. Stores the grant in a cookie, then opens the pack. */

const CATEGORIES = ['application-ui', 'marketing']

export async function GET(request) {
  const token = request.nextUrl.searchParams.get('t') ?? ''
  const grant = verifyGrant(token)
  if (!grant) {
    return new NextResponse('This unlock link is invalid or has expired. Reply to the email you bought with and we will send a new one.', {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  }

  const category = CATEGORIES.find((value) => grant.p.startsWith(`${value}-`))
  const slug = category ? grant.p.slice(category.length + 1) : ''
  const target = category ? `/components/${category}/${slug}${grant.c !== '*' ? `#component-${grant.c}` : ''}` : '/'

  const response = NextResponse.redirect(new URL(target, request.url))
  response.cookies.set('sc_unlock', mergeTokens(request.cookies.get('sc_unlock')?.value, token), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  response.headers.set('Cache-Control', 'no-store')
  return response
}