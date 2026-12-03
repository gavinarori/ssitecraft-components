import { ogMeta, twitterMeta } from '@data/metadata'

import Container from '@component/Container'
import FounderNote from '@component/FounderNote'
import OfferCards from '@component/OfferCards'
import Reveal from '@component/Reveal'
import WorkBrief from '@component/WorkBrief'
import WorkHero from '@component/WorkHero'

import '@style/atelier.css'
import '@style/work.css'

const title = 'Work with us | sitecraft'
const description = 'A home for people who build. Custom websites, product interfaces and design systems, made with motion and care.'

export const metadata = {
  title,
  description,
  openGraph: { title, description, ...ogMeta },
  twitter: { title, description, ...twitterMeta },
}

const WORDS = ['Components', 'Templates', 'Motion', 'Custom builds', 'Community']
const STEPS = [
  ['Brief', 28],
  ['Direction', 340],
  ['Build', 660],
  ['Handover', 972],
]

// Photos live at public/images/community-1.jpg ... community-6.jpg. Without them the painted tiles below show.
const TILES = [
  {
    n: 1,
    cls: 'col-span-2 row-span-2',
    image: 'https://images.unsplash.com/photo-1611348524140-53c9a25263d6?q=80&w=1473&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    bg: 'linear-gradient(150deg,#e6f0a8,#7fc59a 55%,#2f6a49)',
    r: '-0.8deg',
  },
  {
    n: 2,
    cls: '',
    image: 'https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?q=80&w=686&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    bg: 'linear-gradient(160deg,#2f9e5b,#0f3d2a)',
    r: '1deg',
  },
  { n: 'text', cls: 'col-span-2 md:col-span-1 md:row-span-2' },
  {
    n: 3,
    cls: '',
    image: 'https://images.unsplash.com/photo-1576153192396-180ecef2a715?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    bg: 'linear-gradient(160deg,#d6f36b,#a7c957)',
    r: '-1deg',
  },
  {
    n: 4,
    cls: 'col-span-2',
    image: 'https://pbs.twimg.com/media/HXnvoUTXQAAls9v?format=jpg&name=large',
    bg: 'linear-gradient(120deg,#e9e2cf,#d6f36b 70%,#7fc59a)',
    r: '0.6deg',
  },
  {
    n: 5,
    cls: '',
    image: 'https://plus.unsplash.com/premium_photo-1682130179718-86ca9102fec9?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    bg: 'linear-gradient(160deg,#7fc59a,#174030)',
    r: '-0.8deg',
  },
  {
    n: 6,
    cls: '',
    image: 'https://plus.unsplash.com/premium_photo-1794407727158-84e70c3b527c?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    bg: 'linear-gradient(160deg,#e9e2cf,#c39e88)',
    r: '1deg',
  },
]

const LINKS = [
  ['YouTube', 'https://www.youtube.com/@ssitecraft'],
  ['GitHub', 'https://github.com/gavinarori'],
  ['X', 'https://x.com/gavinogwanwa'],
]

export default function Page() {
  return (
    <div className="at-root at-grain wk-root min-h-screen">
      <WorkHero />

      <div className="at-marquee py-5" aria-hidden="true">
        <div className="at-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {[...WORDS, ...WORDS].map((word, index) => (
                <span key={`${copy}-${index}`} className="at-serif flex items-center gap-8 pr-8 text-3xl italic text-[var(--at-ink)]/80">
                  {word}
                  <span className="text-[var(--at-leaf)] not-italic">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Container classNames="py-16 lg:py-24">
        <Reveal as="h2" className="at-serif mb-10 text-4xl leading-[1.05] sm:text-6xl">What we make</Reveal>
        <Reveal delay={1}>
          <OfferCards />
        </Reveal>
      </Container>

      <section id="community" className="scroll-mt-20">
        <Container classNames="pb-16 lg:pb-24">
          <Reveal as="h2" className="at-serif mb-10 text-4xl leading-[1.05] sm:text-6xl">
            Our table is <em className="text-[var(--at-forest)]">open.</em>
          </Reveal>
          <div className="wk-mosaic">
            {TILES.map((tile, index) =>
              tile.n === 'text' ? (
                <Reveal key="text" delay={index} className={`wk-tile wk-tile-text ${tile.cls}`}>
                  <p className="at-serif text-3xl leading-tight">Pull up a chair.</p>
                  <ul className="flex flex-wrap gap-2">
                    {LINKS.map(([label, href]) => (
                      <li key={label}>
                        <a href={href} target="_blank" rel="noopener noreferrer" className="sc-focus inline-flex rounded-full bg-white/15 px-4 py-2 text-sm font-medium ring-1 ring-white/25 transition hover:bg-[var(--wk-lime)] hover:text-[var(--wk-forest)]">
                          {label} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ) : (
                <Reveal key={tile.n} delay={index} className={`wk-tile ${tile.cls}`} aria-hidden="true">
                  <div
  className="absolute inset-0"
  style={{
    '--r': tile.r,
    backgroundColor: 'var(--at-paper)',
    backgroundImage: `${tile.image ? `url("${tile.image}")` : ''}${tile.image ? ', ' : ''}${tile.bg}`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }}
/>
                </Reveal>
              )
            )}
          </div>
        </Container>
      </section>

      <FounderNote />

      <section className="relative overflow-hidden">
        <Container classNames="pt-16 lg:pt-24">
          <Reveal>
            <svg viewBox="0 0 1000 120" className="w-full overflow-visible" role="img" aria-label="Four steps: Brief, Direction, Build, Handover">
              <path className="wk-path" pathLength="1" d="M28 70 C 150 6, 250 116, 340 60 S 560 6, 660 60 S 880 116, 972 56" fill="none" stroke="var(--at-forest)" strokeWidth="3" strokeLinecap="round" />
              {STEPS.map(([name, x], index) => (
                <circle key={name} className="wk-dot" style={{ '--k': index }} cx={x} cy={index === 0 ? 70 : index === 3 ? 56 : 60} r="13" fill={index === 3 ? 'var(--at-lime)' : 'var(--at-paper)'} stroke="var(--at-forest)" strokeWidth="3" />
              ))}
            </svg>
            <ol className="mt-6 grid grid-cols-4 text-center">
              {STEPS.map(([name], index) => (
                <li key={name} className="at-serif text-xl sm:text-3xl">
                  <span className="sc-mono block text-[11px] text-[var(--at-mute)]">{String(index + 1).padStart(2, '0')}</span>
                  {name}
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
        <div
          aria-hidden="true"
          className="at-serif pointer-events-none -mb-[0.16em] mt-12 select-none whitespace-nowrap text-center text-[14.5vw] font-semibold leading-none tracking-tighter text-transparent bg-gradient-to-b from-[#0f3d2a] via-[#0f3d2a]/25 to-[var(--at-paper)] bg-clip-text"
        >
          Keep thinking.
        </div>
      </section>

      <section id="brief" className="scroll-mt-20 bg-[var(--at-forest)]">
        <Container classNames="grid gap-10 py-16 lg:grid-cols-[1fr_1.15fr] lg:py-24">
          <Reveal as="h2" className="at-serif text-4xl leading-[1.05] text-white sm:text-6xl">
            Tell us what you are <span className="wk-mark">building.</span>
          </Reveal>
          <Reveal delay={1} className="rounded-3xl bg-[var(--at-paper)] p-6 sm:p-8">
            <WorkBrief />
          </Reveal>
        </Container>
      </section>
    </div>
  )
}