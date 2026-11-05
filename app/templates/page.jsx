import { getAllTemplates, getTemplateFacets } from '@util/lib/templates-data'

import { ogMeta, twitterMeta } from '@data/metadata'

import Container from '@component/Container'
import TemplateCatalog from '@component/TemplateCatalog'

import '@style/atelier.css'

const title = 'Website templates | sitecraft'
const description = 'Production-ready, art-directed website templates. Open each one live, put two side by side, then take the source.'

export const metadata = {
  title,
  description,
  openGraph: { title, description, ...ogMeta },
  twitter: { title, description, ...twitterMeta },
}

export default async function Page() {
  const templates = await getAllTemplates()
  const { categories } = getTemplateFacets(templates)
  const names = templates.map((template) => template.title)
  const strip = names.length ? Array.from({ length: Math.max(2, Math.ceil(12 / names.length)) }, () => names).flat() : []

  return (
    <div className="at-root at-grain min-h-screen">
      <section className="relative overflow-hidden border-b border-[var(--at-line)]">
        <div className="at-aurora" aria-hidden="true"><i /><i /><i /></div>

        <Container classNames="relative pb-16 pt-20 lg:pb-24 lg:pt-28">
          <p className="sc-mono at-fade text-xs uppercase tracking-[0.2em] text-[var(--at-mute)]">The collection · {String(templates.length).padStart(2, '0')} templates</p>

          <h1 className="at-serif mt-6 max-w-5xl text-[clamp(52px,9.5vw,148px)] leading-[0.92]">
            <span className="at-line"><span style={{ '--d': 1 }}>Whole websites,</span></span>
            <span className="at-line"><span style={{ '--d': 2 }}>made to be <em className="text-[var(--at-forest)]">remembered.</em></span></span>
          </h1>

          <div className="at-fade mt-10 flex flex-wrap items-end justify-between gap-8" style={{ '--d': 5 }}>
            <p className="max-w-md text-lg leading-relaxed text-[var(--at-mute)]">
              Each template is art-directed, fully working and yours to own. Walk through the real site, then line any two up against each other and choose.
            </p>
            <a href="#collection" className="at-btn at-btn-dark sc-focus">Explore the collection <span aria-hidden="true">↓</span></a>
          </div>
        </Container>

        {strip.length > 0 && (
          <div className="at-marquee border-t border-[var(--at-line)] py-5" aria-hidden="true">
            <div className="at-marquee-track">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center">
                  {strip.map((name, index) => (
                    <span key={`${copy}-${index}`} className="at-serif flex items-center gap-8 pr-8 text-3xl italic text-[var(--at-ink)]/80">
                      {name}
                      <span className="text-[var(--at-leaf)] not-italic">✦</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <Container id="collection" classNames="relative scroll-mt-20 py-16 lg:py-24">
        {templates.length ? (
          <TemplateCatalog templates={templates} categories={categories} />
        ) : (
          <p className="rounded-3xl p-12 text-center text-[var(--at-mute)] ring-1 ring-[var(--at-line)]">The first templates are on their way. Check back soon.</p>
        )}
      </Container>
    </div>
  )
}