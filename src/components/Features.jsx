import Link from 'next/link'

import Reveal from '@component/Reveal'

import '@style/atelier.css'

// What you get, in cells divided by hairlines. The first three map to real features in the preview
// window (resizable frame, HTML/JSX/Vue transformers, dark and interactive variants); the fourth is
// the custom-build service.
const FEATURES = [
  {
    title: 'Resize to any breakpoint',
    body: 'Drag the handle or jump to a preset width and see how each block behaves before you copy it.',
    icon: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',
  },
  {
    title: 'Copy it your way',
    body: 'Switch between HTML, JSX and Vue, then copy the code with one click. No install, no lock-in.',
    icon: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  },
  {
    title: 'Dark and interactive variants',
    body: 'Where a component ships with a dark theme or Alpine.js behavior, toggle it right in the preview.',
    icon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z',
  },
  {
    title: 'Or we build it for you',
    body: 'Custom websites and workflow applications, designed and built around your business.',
    icon: 'M12 3l2.4 5.6L20 9l-4.2 3.9L17 19l-5-3-5 3 1.2-6.1L4 9l5.6-.4L12 3Z',
    href: '#services',
    cta: 'See how it works',
  },
]

export default function Features() {
  return (
    <section aria-label="Features" className="at-root border-b border-[var(--at-line)]">
      <ul className="grid divide-y divide-[var(--at-line)] sm:grid-cols-2 sm:divide-x-0 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {FEATURES.map(({ title, body, icon, href, cta }, index) => (
          <Reveal as="li" key={title} delay={index} className="group p-6 transition-colors duration-500 hover:bg-white/50 sm:p-8 lg:p-10 sm:[&:nth-child(even)]:border-l sm:[&:nth-child(even)]:border-[var(--at-line)] lg:[&:nth-child(even)]:border-l-0 sm:[&:nth-child(n+3)]:border-t sm:[&:nth-child(n+3)]:border-[var(--at-line)] lg:[&:nth-child(n+3)]:border-t-0">
            <div className="flex items-center justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[var(--at-ink)] text-[var(--at-lime)] transition-transform duration-500 [transition-timing-function:var(--at-ease)] group-hover:-rotate-6 group-hover:scale-110">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]" aria-hidden="true">
                  <path d={icon} />
                </svg>
              </span>
              <span className="at-num text-3xl tabular-nums" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </div>

            <h2 className="at-serif mt-6 text-[28px] leading-[1.05] text-[var(--at-ink)]">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--at-mute)]">{body}</p>
            {href && (
              <Link href={href} className="sc-focus mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--at-ink)] underline decoration-[var(--at-leaf)] decoration-2 underline-offset-[5px]">
                {cta} <span aria-hidden="true">&rarr;</span>
              </Link>
            )}
          </Reveal>
        ))}
      </ul>
    </section>
  )
}