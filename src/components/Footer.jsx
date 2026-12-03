import Container from '@component/Container'

const COLUMNS = [
  ['Library', [['Components', '/components'], ['Templates', '/templates'], ['Motion', '/#motion'], ['Themes', '/#themes']]],
  ['Studio', [['Work', '/work'], ['Start a project', '/work#brief'], ['Community', '/work#community']]],
  ['Elsewhere', [['YouTube', 'https://www.youtube.com/@ssitecraft'], ['GitHub', 'https://github.com/gavinarori'], ['Writing', 'https://gavin-arori.vercel.app/blog']]],
]

const SOCIAL = [
  ['X', 'https://x.com/', <path key="x" d="M4 4l16 16M20 4L4 20" />],
  ['LinkedIn', 'https://www.linkedin.com/', <path key="l" d="M6 10v8M6 6.5v.1M11 18v-8M11 13c0-2 1.5-3 3-3s3 1 3 3v5" />],
  ['Instagram', 'https://www.instagram.com/', <g key="i"><rect x="5" y="5" width="14" height="14" rx="4" /><circle cx="12" cy="12" r="3" /></g>],
  ['GitHub', 'https://github.com/gavinarori', <path key="g" d="M9 19c-4 1-4-2-6-2m12 4v-3c0-1 0-2-1-3 3 0 6-1.500 6-6 0-1.200-.4-2.200-1.200-3 .3-1 .3-2.200-.1-3 0 0-1 0-3 1.500a10 10 0 00-5 0C8 3 7 3 7 3c-.4.8-.4 2-.1 3C6.100 6.800 5.700 7.800 5.700 9c0 4.500 3 6 6 6-1 1-1 2-1 3v3" />],
]

// Hills and pines drawn as dot-screens, so the landscape reads like a printed halftone. Original artwork.
function Landscape() {
  return (
    <svg className="block w-full" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true" role="presentation">
      <defs>
        <pattern id="ft-d1" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.500" cy="4.500" r="1.500" fill="#2f9e5b" /></pattern>
        <pattern id="ft-d2" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.500" cy="3.500" r="1.900" fill="#1d5236" /></pattern>
        <pattern id="ft-d3" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.300" fill="#0f3d2a" /></pattern>
      </defs>
      <path d="M0 120 C180 60 320 110 520 80 S900 40 1100 90 1340 110 1440 70 V220 H0Z" fill="url(#ft-d1)" />
      <path d="M0 160 C240 110 420 150 640 125 S1040 100 1240 140 1380 150 1440 130 V220 H0Z" fill="url(#ft-d2)" />
      <path d="M0 196 C300 166 520 190 760 176 S1180 168 1440 190 V220 H0Z" fill="url(#ft-d3)" />
      {[90, 150, 230, 980, 1060, 1180, 1300].map((x, i) => {
        const h = 46 + (i % 3) * 14
        const y = 196 - (i % 2) * 8
        return <path key={x} d={`M${x} ${y} l-13 0 l7 -14 l-5 0 l9 -16 l-4 0 l11 -${h - 30} l11 ${h - 30} l-4 0 l9 16 l-5 0 l7 14 z`} fill="#0b1a12" opacity=".9" />
      })}
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#f3efe6] text-[#0d1b13]">
      <Container classNames="grid gap-12 pb-16 pt-16 lg:grid-cols-[1.3fr_repeat(3,1fr)] lg:pt-20">
        <div className="grid content-start gap-6">
          <a href="/" className="flex items-center gap-2 text-[#0f3d2a]">
            <span className="grid size-9 place-items-center rounded-xl bg-[#d6f36b]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f3d2a" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21v-9M12 12c0-4 2.500-6.500 7-7 0 4.500-2.500 7-7 7zM12 15c0-3-2-5-6-5.500 0 3.500 2 5.500 6 5.500z" /></svg>
            </span>
            <b className="at-serif text-2xl">Sitecraft</b>
          </a>
          <p className="max-w-xs text-[#56655b]">New work, new effects and the odd note from the studio. No spam.</p>
          <form action={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || ''}`} method="post" encType="text/plain" className="flex max-w-sm items-center gap-2 rounded-xl bg-white p-1.5 ring-1 ring-[#0d1b13]/15 focus-within:ring-2 focus-within:ring-[#0f3d2a]">
            <label htmlFor="ft-mail" className="sr-only">Email address</label>
            <input id="ft-mail" name="email" type="email" required placeholder="you@example.com" className="min-w-0 flex-1 bg-transparent px-3 py-2 outline-none placeholder:text-[#56655b]/70" />
            <button type="submit" aria-label="Subscribe" className="grid size-10 place-items-center rounded-lg bg-[#d6f36b] text-[#0f3d2a] transition hover:bg-[#0f3d2a] hover:text-[#d6f36b]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
          <ul className="flex gap-2">
            {SOCIAL.map(([label, href, icon]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-lg bg-[#0f3d2a] text-[#f3efe6] transition hover:bg-[#d6f36b] hover:text-[#0f3d2a]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em]"><i className="block size-2 bg-[#2f9e5b]" />{title}</h3>
            <ul className="mt-5 grid gap-3">
              {links.map(([label, href]) => (
                <li key={label}><a href={href} className="text-[#56655b] transition hover:text-[#0f3d2a]">{label}</a></li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="relative">
        <Landscape />
        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0b1a12] px-4 py-1.5 text-sm text-[#f3efe6]">
          Created by <a href="https://github.com/gavinarori" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[#d6f36b]">Gavin Arori</a>
        </p>
      </div>
    </footer>
  )
}