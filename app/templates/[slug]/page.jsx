import Link from 'next/link'
import { notFound } from 'next/navigation'

import { formatDate, majorVersion } from '@util/lib/format'
import { getAllTemplates, getTemplate, getTemplateParams } from '@util/lib/templates-data'

import { ogMeta, twitterMeta } from '@data/metadata'

import BuyBox from '@component/BuyBox'
import CompareDock from '@component/CompareDock'
import CompareToggle from '@component/CompareToggle'
import Container from '@component/Container'
import LiveThumb from '@component/LiveThumb'
import MdxRemoteRender from '@component/MdxRemoteRender'
import Reveal from '@component/Reveal'
import TemplateShot from '@component/TemplateShot'

import '@style/atelier.css'

export async function generateStaticParams() {
  return getTemplateParams()
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const found = await getTemplate(slug)
  if (!found) return {}

  const { template } = found
  const title = `${template.title} template | sitecraft`
  const description = template.tagline || `${template.title}, a website template.`
  const images = template.screenshots.cover ? [{ url: template.screenshots.cover }] : undefined

  return {
    title,
    description,
    // Drafts are only visible in development, but never let one get indexed
    robots: template.status === 'published' ? undefined : { index: false, follow: false },
    openGraph: { title, description, ...ogMeta, ...(images && { images }) },
    twitter: { title, description, ...twitterMeta },
  }
}

function productJsonLd(template) {
  const offers = ['standard', 'extended']
    .filter((tier) => template.price[tier] != null)
    .map((tier) => ({
      '@type': 'Offer',
      name: tier === 'standard' ? 'Standard license' : 'Extended license',
      price: template.price[tier],
      priceCurrency: template.currency,
      availability: 'https://schema.org/InStock',
    }))

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: template.title,
    description: template.tagline,
    image: template.screenshots.cover ?? undefined,
    offers,
  }
}

export default async function Page({ params }) {
  const { slug } = await params
  const found = await getTemplate(slug)
  if (!found) notFound()

  const { template, content } = found
  const all = await getAllTemplates()
  const number = String(all.findIndex((item) => item.slug === slug) + 1).padStart(2, '0')
  const host = template.demo.origin.replace(/^https?:\/\//, '')

  // "<" is escaped so a title containing "</script>" cannot break out of the tag
  const jsonLd = JSON.stringify(productJsonLd(template)).replace(/</g, '\\u003c')

  return (
    <div className="at-root at-grain">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="at-aurora" aria-hidden="true"><i /><i /><i /></div>

        <Container classNames="relative pb-14 pt-14 lg:pb-20 lg:pt-20">
          <nav aria-label="Breadcrumb" className="sc-mono at-fade text-xs uppercase tracking-[0.18em] text-[var(--at-mute)]">
            <Link href="/templates" className="hover:text-[var(--at-ink)]">Collection</Link>
            <span aria-hidden="true"> / </span>
            <span className="text-[var(--at-ink)]">No. {number}</span>
          </nav>

          <h1 className="at-serif mt-6 text-[clamp(72px,15vw,230px)] leading-[0.86]">
            <span className="at-line"><span style={{ '--d': 1 }}>{template.title}</span></span>
          </h1>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
            <div className="at-fade max-w-xl" style={{ '--d': 3 }}>
              {template.tagline ? <p className="at-serif text-3xl italic leading-snug text-[var(--at-forest)] sm:text-4xl">{template.tagline}</p> : null}
              <dl className="sc-mono mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-wider text-[var(--at-mute)]">
                <div className="flex gap-1.5"><dt>Version</dt><dd className="text-[var(--at-ink)]">v{majorVersion(template.version)}</dd></div>
                {template.updated ? <div className="flex gap-1.5"><dt>Updated</dt><dd className="text-[var(--at-ink)]">{formatDate(template.updated)}</dd></div> : null}
                {template.stack.length ? <div className="flex gap-1.5"><dt>Stack</dt><dd className="text-[var(--at-ink)]">{template.stack.join(' · ')}</dd></div> : null}
              </dl>
            </div>

            <div className="at-fade flex flex-wrap gap-3" style={{ '--d': 4 }}>
              <Link href={`/templates/${template.slug}/preview`} className="at-btn sc-focus">Open the live site <span aria-hidden="true">↗</span></Link>
              <CompareToggle template={template} className="!h-[52px] !px-6 !text-[15px]" />
            </div>
          </div>
        </Container>
      </section>

      {/* ---------- stage ---------- */}
      <Container classNames="relative pb-6">
        <div className="at-stage mx-auto max-w-[1100px] overflow-hidden rounded-[22px] bg-[#fbf9f3] p-2.5 shadow-[0_0_0_1px_var(--at-line),0_60px_90px_-40px_rgb(13_27_19/0.55)]">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="size-2.5 rounded-full bg-[#ff6b5e]" /><i className="size-2.5 rounded-full bg-[#ffc12f]" /><i className="size-2.5 rounded-full bg-[#2cc84d]" />
            </span>
            <span className="sc-mono mx-auto min-w-0 truncate rounded-full bg-[var(--at-paper)] px-4 py-1 text-[11px] text-[var(--at-mute)] ring-1 ring-[var(--at-line)]">{host}</span>
            <Link href={`/templates/${template.slug}/preview`} className="sc-focus shrink-0 text-xs font-semibold underline decoration-[var(--at-leaf)] decoration-2 underline-offset-4">Open</Link>
          </div>

          {template.screenshots.tall ? (
            <div className="max-h-[680px] overflow-y-auto rounded-xl ring-1 ring-[var(--at-line)]" tabIndex={0} aria-label={`Scrollable screenshot of ${template.title}`}>
              <TemplateShot template={template} variant="tall" />
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-xl ring-1 ring-[var(--at-line)]">
              <LiveThumb template={template} preferLive />
              <Link href={`/templates/${template.slug}/preview`} aria-label={`Open the ${template.title} live preview`} className="absolute inset-0 z-10" />
            </div>
          )}
        </div>

        {template.screenshots.gallery.length ? (
          <ul className="mx-auto mt-6 grid max-w-[1100px] gap-4 sm:grid-cols-2">
            {template.screenshots.gallery.map((src, index) => (
              <li key={src} className="overflow-hidden rounded-2xl ring-1 ring-[var(--at-line)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${template.title} screen ${index + 1}`} loading="lazy" className="block w-full" />
              </li>
            ))}
          </ul>
        ) : null}
      </Container>

      {/* ---------- detail + buy ---------- */}
      <Container classNames="relative grid gap-14 py-16 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16 lg:py-24">
        <div className="min-w-0 space-y-20">
          {template.features.length ? (
            <section aria-labelledby="features">
              <Reveal>
                <p className="sc-mono text-xs uppercase tracking-[0.2em] text-[var(--at-mute)]">Inside</p>
                <h2 id="features" className="at-serif mt-2 text-5xl leading-none sm:text-6xl">What makes it <em>sing.</em></h2>
              </Reveal>
              <ol className="mt-10 divide-y divide-[var(--at-line)] border-y border-[var(--at-line)]">
                {template.features.map((feature, index) => (
                  <Reveal as="li" key={feature} delay={index % 3} className="group flex items-baseline gap-6 py-5 sm:gap-10">
                    <span className="at-num w-10 shrink-0 text-3xl tabular-nums sm:w-14 sm:text-4xl">{String(index + 1).padStart(2, '0')}</span>
                    <span className="text-lg leading-snug text-[var(--at-ink)] transition-transform duration-500 [transition-timing-function:var(--at-ease)] group-hover:translate-x-2 sm:text-xl">{feature}</span>
                  </Reveal>
                ))}
              </ol>
            </section>
          ) : null}

          <Reveal className="space-y-4 text-lg leading-relaxed text-[var(--at-mute)] [&_a]:underline [&_a]:underline-offset-2 [&_h2]:at-serif [&_h2]:mb-3 [&_h2]:mt-2 [&_h2]:text-4xl [&_h2]:leading-tight [&_h2]:text-[var(--at-ink)] [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
            <MdxRemoteRender mdxSource={content} />
          </Reveal>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <BuyBox template={template} />
        </div>
      </Container>

      {/* ---------- compare invitation ---------- */}
      <section className="relative overflow-hidden bg-[var(--at-forest)] text-[var(--at-paper)]">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 size-[420px] rounded-full bg-[var(--at-lime)] opacity-[0.14] blur-3xl" />
        <Container classNames="relative flex flex-col items-start gap-8 py-20 sm:flex-row sm:items-end sm:justify-between lg:py-28">
          <Reveal>
            <p className="sc-mono text-xs uppercase tracking-[0.2em] text-white/50">Still deciding?</p>
            <h2 className="at-serif mt-3 max-w-2xl text-5xl leading-[0.98] sm:text-7xl">Put it <em className="text-[var(--at-lime)]">next to</em> another.</h2>
          </Reveal>
          <Reveal delay={1}>
            <Link href={`/templates/compare?a=${template.slug}`} className="at-btn sc-focus">Compare side by side <span aria-hidden="true">→</span></Link>
          </Reveal>
        </Container>
      </section>

      <CompareDock />
    </div>
  )
}