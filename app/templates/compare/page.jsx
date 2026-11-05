import { getAllTemplates } from '@util/lib/templates-data'

import TemplateCompare from '@component/TemplateCompare'

import '@style/atelier.css'

export const metadata = {
  title: 'Compare templates | sitecraft',
  description: 'Put two website templates side by side, live, and choose the one that is yours.',
  robots: { index: false, follow: true },
}

const DEVICES = ['desktop', 'tablet', 'mobile']

export default async function Page({ searchParams }) {
  const query = await searchParams
  const templates = await getAllTemplates()
  const pick = (value) => {
    const slug = Array.isArray(value) ? value[0] : value
    return templates.some((template) => template.slug === slug) ? slug : null
  }

  const a = pick(query.a)
  const b = pick(query.b)
  const view = query.view === 'curtain' ? 'curtain' : 'split'
  const device = DEVICES.includes(query.device) ? query.device : 'desktop'

  return <TemplateCompare templates={templates} initial={{ a, b: b === a ? null : b, view, device }} />
}