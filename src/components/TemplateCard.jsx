'use client'

import Link from 'next/link'

import { formatPrice } from '@util/lib/format'

import CompareToggle from '@component/CompareToggle'
import LiveThumb from '@component/LiveThumb'

/**
 * A template shown like a framed print: paper mat, live window onto the real site, serif title.
 * `index` is its position in the catalogue ("No. 01"). The whole plate is one link; the compare
 * button sits above it so the two never nest.
 */
export default function TemplateCard({ template, index = 0 }) {
  const { slug, title, tagline, tag, stack, price, currency, status, category } = template

  const follow = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <article className="at-plate group w-full" onPointerMove={follow}>
      <div className="at-mat">
        <div className="at-window">
          <LiveThumb template={template} />
          <span className="at-view" aria-hidden="true">View</span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-6">
          <span className="sc-mono rounded-full bg-[rgb(251_249_243/0.92)] px-2.5 py-1 text-[11px] uppercase tracking-widest text-[var(--at-ink)] ring-1 ring-[var(--at-line)] backdrop-blur">
            No. {String(index + 1).padStart(2, '0')}
            {(tag || status === 'draft') && <span className="ml-2 text-[var(--at-leaf)]">{status === 'draft' ? 'Draft' : tag}</span>}
          </span>
          <span className="pointer-events-auto">
            <CompareToggle template={template} variant="dot" />
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-6 px-1">
        <div className="min-w-0">
          <p className="sc-mono text-[11px] uppercase tracking-widest text-[var(--at-mute)]">{category}</p>
          <h3 className="at-serif mt-1 text-[40px] leading-none text-[var(--at-ink)] sm:text-5xl">{title}</h3>
        </div>
        <p className="shrink-0 text-right">
          <span className="sc-mono block text-[11px] uppercase tracking-widest text-[var(--at-mute)]">From</span>
          <span className="at-serif text-3xl tabular-nums text-[var(--at-ink)]">{formatPrice(price.standard, currency)}</span>
        </p>
      </div>

      {tagline ? <p className="mt-3 max-w-md px-1 text-[15px] leading-relaxed text-[var(--at-mute)]">{tagline}</p> : null}

      <ul className="mt-4 flex flex-wrap gap-1.5 px-1" aria-label="Built with">
        {stack.slice(0, 4).map((item) => (
          <li key={item} className="sc-mono rounded-full px-2.5 py-1 text-[11px] text-[var(--at-mute)] ring-1 ring-[var(--at-line)]">{item}</li>
        ))}
      </ul>

      {/* stretched link: the whole plate opens the template */}
      <Link href={`/templates/${slug}`} className="sc-focus absolute inset-0 z-[5] rounded-[22px]" aria-label={`${title}, open template`} />
    </article>
  )
}