import Container from '@component/Container'

// Facts here come from the founder's public resume and portfolio. Edit freely, but keep numbers true.
const FACTS = [
  ['11', 'farms on Herd, a live multi-tenant SaaS built and run solo'],
  ['2023', 'when Sitecraft started: a component library and a YouTube channel, made while still a student'],
  ['4', 'system-design write-ups, each backed by code that was built and load-tested'],
  ['~12.5 KB', 'measured memory per WebSocket connection, because we would rather measure than guess'],
]

const LINKS = [
  ['Writing', 'https://gavin-arori.vercel.app/blog'],
  ['YouTube', 'https://www.youtube.com/@ssitecraft'],
  ['GitHub', 'https://github.com/gavinarori'],
]

export default function FounderNote() {
  return (
    <section className="overflow-x-clip border-t border-[var(--at-line)]">
      <Container classNames="grid gap-14 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <p className="sc-mono text-xs uppercase tracking-[0.2em] text-[var(--at-mute)]">The founder</p>
          <h2 className="at-serif mt-4 max-w-2xl text-4xl leading-[1.05] sm:text-6xl">
            Made by someone who builds the surface <em className="text-[var(--at-forest)]">and</em> the machinery.
          </h2>
          <div className="mt-8 grid max-w-xl gap-5 text-lg leading-relaxed text-[var(--at-mute)]">
            <p>
              I am Gavin Arori. I started Sitecraft in 2023, teaching myself to build before I fully understood why things worked. Since then I have worked on
              production platforms in advertising and healthcare, and I run Herd, a multi-tenant SaaS with role-based access, tested releases and a CI/CD pipeline.
            </p>
            <p>
              That is why Sitecraft cares about motion and polish and also about how a product holds up: permissions, performance, clean handover. A beautiful
              interface is only worth shipping when the system underneath can carry it.
            </p>
            <p className="text-[var(--at-ink)]">I design and ship multi-tenant, secure, scalable web platforms people enjoy using.</p>
          </div>
          <ul className="mt-8 flex flex-wrap gap-3">
            {LINKS.map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="at-btn at-btn-ghost sc-focus">
                  {label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid content-start gap-8">
        <figure className="relative m-0 mx-auto w-full max-w-sm lg:mx-0">
          <i aria-hidden="true" className="absolute inset-0 -z-10 translate-x-3 translate-y-3 rotate-2 rounded-[28px] bg-[var(--at-lime)]" />
          {/* Founder photo: public/images/founder.jpg (4:5). The forest wash keeps it inside the page palette. */}
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[var(--at-forest)] ring-1 ring-[var(--at-ink)]/10">
            <img src="/founder.jpg" alt="Gavin Arori, founder of Sitecraft" width="900" height="1125" loading="lazy" className="size-full object-cover object-[50%_20%]" />
            <i aria-hidden="true" className="absolute inset-0 bg-[#0f3d2a]/10 mix-blend-multiply" />
            <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b1a12]/70 to-transparent" />
            <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 text-white">
              <span className="at-serif text-2xl">Gavin Arori</span>
              <span className="sc-mono rounded-full bg-[var(--at-lime)] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[var(--at-forest)]">Founder</span>
            </figcaption>
          </div>
        </figure>
        <dl className="grid content-start gap-0 border-t border-[var(--at-ink)]">
          {FACTS.map(([number, text]) => (
            <div key={text} className="grid grid-cols-[150px_1fr] items-baseline gap-5 border-b border-[var(--at-line)] py-6">
              <dt className="at-serif text-4xl leading-none text-[var(--at-forest)]">{number}</dt>
              <dd className="leading-relaxed text-[var(--at-mute)]">{text}</dd>
            </div>
          ))}
        </dl>
        </div>
      </Container>
    </section>
  )
}