import Link from 'next/link'

import { getFeaturedTemplates } from '../utils/lib/templates-data'

import Container from '@component/Container'
import Reveal from '@component/Reveal'
import TemplateCard from '@component/TemplateCard'

import '@style/atelier.css'

// Home page section. Renders nothing until at least one template is visible.
export default async function TemplatesSection() {
  const templates = await getFeaturedTemplates(3)
  if (!templates.length) return null

  return (
    <section aria-labelledby="home-templates" className="at-root at-grain relative overflow-hidden border-y border-[var(--at-line)] py-24 lg:py-32">
      <div className="at-aurora" aria-hidden="true"><i /><i /><i /></div>
      <Container classNames="relative">
        <Reveal as="header" className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="sc-mono text-xs uppercase tracking-[0.2em] text-[var(--at-mute)]">Website templates</p>
            <h2 id="home-templates" className="at-serif mt-3 max-w-2xl text-2xl leading-[0.96] sm:text-2xl">
              Whole sites, <em className="text-[var(--at-forest)]">art-directed.</em>
            </h2>
            <p className="mt-4 max-w-xl text-lg text-[var(--at-mute)]">Walk through each one live, line two up side by side, then take the source.</p>
          </div>
          <Link href="/templates" className="at-btn at-btn-dark sc-focus">Browse the collection <span aria-hidden="true">→</span></Link>
        </Reveal>

        <ul className={`mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2 ${templates.length > 2 ? 'lg:grid-cols-3' : ''}`}>
          {templates.map((template, index) => (
            <li key={template.slug} className="flex">
              <Reveal delay={index} className="flex w-full">
                <TemplateCard template={template} index={index} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}