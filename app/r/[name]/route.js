import { NextResponse } from 'next/server'

import { loadItem } from '@util/lib/registry'

/* GET /r/<pack>-<number>.json   a shadcn-style registry item (plain HTML + Tailwind v3 classes). */
export async function GET(request, { params }) {
  const { name } = await params
  const result = await loadItem(request, name)
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { 'Cache-Control': result.status === 200 && result.open ? 'public, max-age=300, s-maxage=3600' : 'private, no-store', 'Access-Control-Allow-Origin': result.open ? '*' : 'null' },
  })
}