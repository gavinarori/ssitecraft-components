import Link from 'next/link'

import { SALES_EMAIL } from '@util/lib/payments-status'

import Container from '@component/Container'
import Reveal from '@component/Reveal'

import '@style/atelier.css'

// A ready-to-send email, so a visitor starts a project in one click
const inquiry = (subject, lines) =>
  `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(['Hi,', '', ...lines, '', 'Thank you!'].join('\r\n'))}`

const WEBSITE_MAIL = inquiry('Custom website request', [
  'I would like you to build a website for my business.',
  '',
  'Business name:',
  'What it does:',
  'Pages or features I need:',
  'Sites I like:',
  'Budget and deadline:',
])
const APP_MAIL = inquiry('Custom application request', [
  'I would like an application to improve how my business works.',
  '',
  'Business name:',
  'The process I want to improve:',
  'Who will use it:',
  'Tools I use today:',
  'Budget and deadline:',
])
const PROJECT_MAIL = inquiry('Project enquiry', ['I would like to talk about a project.', '', 'Business name:', 'What I need:'])

const Check = ({ className = 'size-4 text-[var(--lf-leaf)]' }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
)

const buttonDark =
  'lf-focus inline-flex items-center rounded-lg bg-[#171717] px-[18px] py-2.5 text-[15px] font-medium tracking-[-0.02em] text-white shadow-[0_6px_27px_rgba(0,0,0,0.07)] transition hover:bg-black'

// Editorial manifesto: a short heading and a short paragraph, left aligned, narrow measure
export function Manifesto({ componentsHref }) {
  return (
    <section aria-labelledby="manifesto">
      <Container classNames="py-24 lg:py-32">
        <div className="max-w-[520px]">
          <h2 id="manifesto" className="lf-display text-balance text-[28px] font-medium leading-[1.4] tracking-[-0.02em] text-black">
            Good parts, in the open.
          </h2>
          <p className="mt-4 text-base leading-6 tracking-[-0.02em] text-[#737373]">
            We build the pieces you would otherwise spend a week on. Open one, resize it to any screen, copy the code. When a project needs more, take a whole pack or a finished website, or have us build exactly what your business needs.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={componentsHref} className={buttonDark}>Browse components</Link>
            <Link href="/templates" className="lf-focus inline-flex items-center rounded-lg px-[18px] py-2.5 text-[15px] font-medium tracking-[-0.02em] text-black ring-1 ring-[#c7c7c7] transition hover:bg-white">
              See websites
            </Link>
            <Link href="#services" className="lf-focus inline-flex items-center px-2 py-2.5 text-[15px] font-medium tracking-[-0.02em] text-black underline decoration-[var(--lf-leaf)] decoration-2 underline-offset-[5px]">
              Build with us <span aria-hidden="true" className="ml-1">&rarr;</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ---- mini product mockups that sit inside the feature cards ----
function FreeMock() {
  return (
    <div className="space-y-2.5">
      <div className="flex h-10 items-center gap-2 rounded-xl bg-white px-3 text-sm text-[#999694] ring-1 ring-[#c7c7c7]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.3-4.3M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" /></svg>
        Pricing table
      </div>
      {['Pricing table', 'Pricing with toggle'].map((name, i) => (
        <div key={name} className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 ring-1 ring-[#c7c7c7]/70">
          <span className="text-sm font-medium text-black">{name}</span>
          {i === 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--lf-lime)] px-2.5 py-1 text-xs font-medium text-[var(--lf-forest)]"><Check className="size-3" />Copied</span>
          ) : (
            <span className="sc-mono rounded-full bg-[var(--lf-lime)] px-2.5 py-1 text-[11px] uppercase text-[var(--lf-forest)]">Free</span>
          )}
        </div>
      ))}
    </div>
  )
}

function ProMock() {
  return (
    <div className="relative h-full min-h-[150px]">
      <div className="absolute left-2 top-3 w-[78%] rotate-[-4deg] rounded-xl bg-[var(--lf-forest-2)] p-3 ring-1 ring-black/10">
        <div className="h-2 w-1/2 rounded-full bg-white/30" />
        <div className="mt-2 h-2 w-3/4 rounded-full bg-white/15" />
      </div>
      <div className="absolute right-1 top-9 w-[82%] rotate-[3deg] rounded-xl bg-white p-3 shadow-[0_6px_27px_rgba(0,0,0,0.07)] ring-1 ring-[#c7c7c7]/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-black">Dashboard UI kit</span>
          <span className="sc-mono inline-flex items-center gap-1 rounded-full bg-[var(--lf-forest)] px-2.5 py-1 text-[11px] uppercase text-[var(--lf-lime)]">
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-3" aria-hidden="true"><path d="m10 1.5 2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.3 4.9 17.2 6 11.5 1.7 7.5l5.8-.7L10 1.5Z" /></svg>
            Pro
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => <div key={i} className="h-8 rounded-md bg-[var(--lf-paper)]" />)}
        </div>
      </div>
    </div>
  )
}

function SiteMock() {
  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-[#c7c7c7]/70">
      <div className="flex items-center justify-between border-b border-[#c7c7c7]/60 px-3 py-2">
        <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-[#c7c7c7]" />)}</span>
        <span className="flex gap-1 rounded-md bg-[var(--lf-paper)] p-0.5">
          {['M3 5h18v11H3zM8 20h8', 'M7 3h10v18H7z', 'M9 3h6v18H9z'].map((d, i) => (
            <span key={i} className={`grid size-6 place-items-center rounded ${i === 0 ? 'bg-white shadow-sm' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="1.8" strokeLinejoin="round" className="size-3.5" aria-hidden="true"><path d={d} /></svg>
            </span>
          ))}
        </span>
      </div>
      <div className="space-y-2 p-3">
        <div className="h-16 rounded-lg bg-[linear-gradient(135deg,#14402e,#16a05f)]" />
        <div className="grid grid-cols-3 gap-1.5">{[0, 1, 2].map((i) => <div key={i} className="h-7 rounded-md bg-[var(--lf-paper)]" />)}</div>
      </div>
    </div>
  )
}

export function FeatureCards({ componentsHref }) {
  const cards = [
    { title: 'Free, copy-ready components', body: 'Sections and UI blocks for apps and marketing sites. No account, no install. Switch between HTML, JSX and Vue.', mock: <FreeMock />, href: componentsHref, cta: 'Browse components' },
    { title: 'Premium packs', body: 'Larger, more polished collections for products that need to feel finished on day one. Full source after purchase.', mock: <ProMock />, href: '#pricing', cta: 'Compare free and Pro' },
    { title: 'Websites you can try first', body: 'Open a whole site live, resize it, flip it to dark mode. Like it? Take the source and make it your own.', mock: <SiteMock />, href: '/templates', cta: 'See templates' },
  ]

  return (
    <section aria-labelledby="features-cards" className="pb-24 lg:pb-32">
      <h2 id="features-cards" className="sr-only">What you get</h2>
      <Container>
        <ul className="grid gap-6 lg:grid-cols-3">
          {cards.map(({ title, body, mock, href, cta }) => (
            <li key={title}>
              <article className="lf-card flex h-full flex-col p-8">
                <div className="min-h-[180px] rounded-2xl bg-[var(--lf-paper)] p-4">{mock}</div>
                <h3 className="lf-display mt-8 text-[23px] font-medium leading-[1.4] tracking-[-0.02em] text-black">{title}</h3>
                <p className="mt-2 text-base leading-6 tracking-[-0.02em] text-[#737373]">{body}</p>
                <Link href={href} className="lf-focus mt-6 inline-flex items-center gap-1.5 self-start text-sm font-medium tracking-[-0.02em] text-black underline decoration-[var(--lf-leaf)] decoration-2 underline-offset-[5px]">
                  {cta} <span aria-hidden="true">&rarr;</span>
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

// Custom work: websites and applications built to a client's brief
const STEPS = [
  ['Brief', 'We learn your business, your customers and what success looks like.'],
  ['Design', 'You see the look and flow early, and shape it before we build.'],
  ['Build', 'Fast, clean code you own, with regular check-ins along the way.'],
  ['Launch', 'We take it live, hand it over and stay close after.'],
]

const OFFERS = [
  {
    kicker: 'Custom websites',
    title: 'A site made for your business, not borrowed.',
    body: 'Brand sites, online stores, landing pages, portfolios and booking sites, designed around how your customers actually decide.',
    points: ['Design and build, start to launch', 'Fast, responsive and search-friendly', 'Content you can edit yourself', 'Yours to keep: full source, no lock-in'],
    cta: 'Request a website',
    href: WEBSITE_MAIL,
  },
  {
    kicker: 'Custom applications',
    title: 'Software that makes the work flow.',
    body: 'Internal tools, dashboards, client portals and automations that replace spreadsheets, repeat typing and back-and-forth.',
    points: ['Built around your real process', 'Connects to the tools you already use', 'Simple for your team to learn', 'Grows with you, one useful step at a time'],
    cta: 'Request an application',
    href: APP_MAIL,
  },
]

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative isolate scroll-mt-20 overflow-hidden bg-[var(--at-forest)] text-[var(--at-paper)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-[520px] rounded-full bg-[var(--at-lime)] opacity-[0.13] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full bg-[var(--at-leaf)] opacity-25 blur-3xl" />

      <Container classNames="relative py-24 lg:py-32">
        <Reveal>
          <p className="sc-mono text-xs uppercase tracking-[0.2em] text-white/50">Built for you</p>
          <h2 id="services-title" className="at-serif mt-4 max-w-4xl text-[clamp(44px,7.5vw,104px)] leading-[0.94]">
            Can&rsquo;t find it? <em className="text-[var(--at-lime)]">We&rsquo;ll build it.</em>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
            Beyond the components and templates, we design and build custom websites and applications for businesses, shaped around the way you work and sell.
          </p>
        </Reveal>

        <ul className="mt-16 grid gap-5 lg:grid-cols-2">
          {OFFERS.map(({ kicker, title, body, points, cta, href }, index) => (
            <li key={kicker} className="flex">
              <Reveal delay={index} className="flex w-full">
                <article className="flex w-full flex-col justify-between gap-10 rounded-[28px] bg-white/[0.06] p-7 ring-1 ring-white/15 backdrop-blur transition duration-500 [transition-timing-function:var(--at-ease)] hover:-translate-y-1 hover:bg-white/[0.09] sm:p-10">
                  <div>
                    <p className="sc-mono text-[11px] uppercase tracking-[0.2em] text-[var(--at-lime)]">{kicker}</p>
                    <h3 className="at-serif mt-3 text-4xl leading-[1.02] sm:text-5xl">{title}</h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-white/65">{body}</p>
                    <ul className="mt-7 space-y-2.5 text-[15px] text-white/85">
                      {points.map((point) => (
                        <li key={point} className="flex gap-3">
                          <Check className="mt-0.5 size-4 shrink-0 text-[var(--at-lime)]" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a href={href} className="at-btn sc-focus self-start">{cta} <span aria-hidden="true">&rarr;</span></a>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-20">
          <p className="sc-mono text-xs uppercase tracking-[0.2em] text-white/50">How a project runs</p>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-[24px] bg-white/15 ring-1 ring-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([name, text], index) => (
              <li key={name} className="bg-[var(--at-forest)] p-6 sm:p-8">
                <span className="at-serif text-5xl italic text-[var(--at-lime)]">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-5 text-lg font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-14 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-md text-white/65">Every project is quoted to its scope, so you only pay for what your business needs.</p>
          <a href={PROJECT_MAIL} className="at-btn sc-focus">Start a project <span aria-hidden="true">&rarr;</span></a>
        </Reveal>
      </Container>
    </section>
  )
}

const ROWS = [
  ['Live preview', true, true, true, 'Reviews as we build'],
  ['Resize to any breakpoint', true, true, true, true],
  ['How you get it', 'Copy from the page', 'Download after purchase', 'Download after purchase', 'Delivered to you at launch'],
  ['Scope', 'Single sections and blocks', 'Whole UI kits', 'A complete website', 'A website or application made to your brief'],
  ['Price', 'Free', 'One-time purchase', 'One-time purchase', 'Quoted per project'],
]

export function Compare() {
  const heads = [
    { label: 'Free', note: 'Components', accent: 'bg-[var(--lf-lime)] text-[var(--lf-forest)]' },
    { label: 'Pro', note: 'Packs', accent: 'bg-[var(--lf-forest)] text-[var(--lf-lime)]' },
    { label: 'Templates', note: 'Websites', accent: 'bg-white text-[var(--lf-forest)] ring-1 ring-[#c7c7c7]' },
    { label: 'Custom', note: 'Built for you', accent: 'bg-[var(--lf-forest)] text-white' },
  ]

  return (
    <section id="pricing" aria-labelledby="compare" className="scroll-mt-20">
      <Container classNames="py-24 lg:py-32">
        <div className="max-w-[520px]">
          <h2 id="compare" className="lf-display text-balance text-[28px] font-medium leading-[1.4] tracking-[-0.02em] text-black">Pick what fits the project.</h2>
          <p className="mt-4 text-base leading-6 tracking-[-0.02em] text-[#737373]">The same quality bar everywhere. The difference is how much you take home, and how much we build for you.</p>
        </div>

        <div className="lf-card relative mt-10 overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <caption className="sr-only">Free components, Pro packs, Templates and Custom builds compared</caption>
            <thead>
              <tr>
                <td className="w-[22%] p-6" />
                {heads.map(({ label, note, accent }) => (
                  <th key={label} scope="col" className="p-6 align-bottom">
                    <span className={`sc-mono inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wide ${accent}`}>{label}</span>
                    <span className="mt-2 block text-base font-medium text-black">{note}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([name, ...cells]) => (
                <tr key={name} className="border-t border-[#c7c7c7]/70">
                  <th scope="row" className="p-6 font-medium text-[#4b4b4b]">{name}</th>
                  {cells.map((cell, index) => (
                    <td key={index} className="p-6 text-black">
                      {cell === true ? (<><Check className="size-5 text-[var(--lf-leaf)]" /><span className="sr-only">Included</span></>) : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  )
}

// Photographic call to action: full-bleed image card, scrim, headline top-left, button bottom-left.
// Photo: public/images/cta.jpg (a green-and-teal dusk is drawn until it exists).
export function PhotoCta({ componentsHref }) {
  return (
    <section aria-labelledby="final-cta" className="pb-24 lg:pb-32">
      <Container>
        <div className="lf-photo lf-photo-cta relative isolate flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[20px] p-8 sm:min-h-[520px] sm:p-14">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(11_26_19/0.55),rgb(11_26_19/0.1)_60%)]" />
          <h2 id="final-cta" className="lf-display max-w-md text-balance text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-white sm:text-[3.4rem]">
            Build the site made for you<span className="text-[var(--lf-lime)]">.</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link href={componentsHref} className="lf-focus inline-flex items-center rounded-lg bg-white px-[18px] py-3 text-[15px] font-medium tracking-[-0.02em] text-black shadow-[0_6px_27px_rgba(0,0,0,0.07)] transition hover:bg-[#f2f2f2]">
              Get started
            </Link>
            <Link href="/templates" className="lf-focus lf-glass inline-flex items-center rounded-lg px-[18px] py-3 text-[15px] font-medium tracking-[-0.02em] text-white ring-1 ring-white/30 transition hover:bg-white/20">
              See websites
            </Link>
            <a href={PROJECT_MAIL} className="lf-focus lf-glass inline-flex items-center rounded-lg px-[18px] py-3 text-[15px] font-medium tracking-[-0.02em] text-white ring-1 ring-white/30 transition hover:bg-white/20">
              Start a project
            </a>
          </div>
        </div>
      </Container>
    </section>
  )
}