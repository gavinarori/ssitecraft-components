'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { clearCompare, compareHref, removeCompare, useCompare } from '@util/lib/compare-store'

/** Floating tray that appears as soon as one template is lined up. Hidden on the compare page itself. */
export default function CompareDock() {
  const { items } = useCompare()
  const pathname = usePathname()
  if (!items.length || pathname?.startsWith('/templates/compare')) return null

  const ready = items.length === 2
  const slot = (item, letter) =>
    item ? (
      <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full bg-white/10 py-1.5 pl-1.5 pr-2 ring-1 ring-white/15">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--at-lime)] text-xs font-bold text-[var(--at-ink)]">{letter}</span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.title}</span>
        <button type="button" onClick={() => removeCompare(item.slug)} aria-label={`Remove ${item.title}`} className="sc-focus grid size-6 shrink-0 place-items-center rounded-full text-white/60 hover:bg-white/15 hover:text-white">×</button>
      </div>
    ) : (
      <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full border border-dashed border-white/25 py-1.5 pl-1.5 pr-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold text-white/50">{letter}</span>
        <span className="truncate text-sm text-white/50">Pick another</span>
      </div>
    )

  return (
    <div className="at-dock" role="region" aria-label="Compare templates">
      <div className="flex items-center gap-2 rounded-full bg-[var(--at-ink)] p-2 pl-2.5 text-[var(--at-paper)] shadow-[0_24px_60px_-12px_rgb(13_27_19/0.7)] ring-1 ring-white/10">
        {slot(items[0], 'A')}
        <span className="sc-mono hidden text-[11px] uppercase tracking-widest text-white/40 sm:block">vs</span>
        {slot(items[1], 'B')}
        <button type="button" onClick={clearCompare} className="sc-focus hidden rounded-full px-2 text-xs text-white/50 hover:text-white sm:block">Clear</button>
        <Link
          href={compareHref(items)}
          className={`sc-focus inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 text-sm font-semibold transition ${ready ? 'bg-[var(--at-lime)] text-[var(--at-ink)] hover:brightness-95' : 'bg-white/10 text-white/70 hover:bg-white/15'}`}
        >
          {ready ? 'Compare' : 'Open'} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  )
}
