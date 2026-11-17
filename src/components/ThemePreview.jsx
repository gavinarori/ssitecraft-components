'use client'

import { useEffect, useState } from 'react'

import '@style/themes.css'

/**
 * ROWFEST: a high-end music-festival site used as the theme test bed. Every colour, radius, font and
 * shadow comes from the shadcn tokens set on .th-scope, so the whole page re-skins with the theme.
 *
 * IMAGES: paste your image links below (any https URL or a /public path). A slot left empty shows a labelled
 * placeholder. Suggested sizes are in SLOT_HINTS. Pass an `images` prop to override at runtime.
 *
 * Token map: primary = the lime highlight (buttons, ticket, title, "25"), accent = the teal ® mark,
 * foreground/background = ink and paper, card = nav capsules and light chrome, muted-foreground = ghost type.
 * Dark panels (hero, disc, bento cards, footer) use --th-deep, set in themes.css: foreground in light mode,
 * card in dark mode.
 */

export const IMAGES = {
  hero: 'https://i.pinimg.com/1200x/c2/7e/ec/c27eec9387559ffc71ee8c49f0f87d90.jpg', //          five models in dark clothing on a grey backdrop
  ticket: 'https://i.pinimg.com/736x/06/21/a6/0621a613404fa545c07c3ab1db2adb47.jpg', //        small stage shot inside the VIP ticket
  vinyl: 'https://i.pinimg.com/1200x/4e/84/98/4e8498b0e9705f883164c1791d2f4598.jpg', //         round portrait in the centre of the disc
  installation: 'https://i.pinimg.com/1200x/79/a4/15/79a4158c1d5ce4519fa42f3eadb23eeb.jpg', //  light-rig photo inside the small grey disc
  stage: 'https://i.pinimg.com/1200x/6f/dd/24/6fdd24ca039f99af5a5cae3fe21cda39.jpg', //         smoke + silhouettes, inside the "02" card
  sunset: 'https://i.pinimg.com/736x/a6/35/30/a63530e9d16de244dc380050bf809635.jpg', //        light beam + hand, inside the Sunset card
  avatarA: 'https://i.pinimg.com/1200x/a5/5e/71/a55e712da2d0bcd1c2215edb1c7fa8aa.jpg', //       footer avatar, left
  avatarB: 'https://i.pinimg.com/1200x/95/4f/fb/954ffbdb1a96c5fb7ea18e94e8bb2738.jpg', //       footer avatar, right
}

const SLOT_HINTS = {
  hero: 'Hero · 1600×1300',
  ticket: 'Ticket · 480×270',
  vinyl: 'Disc · 600×600',
  installation: 'Installation · 400×400',
  stage: 'Main stage · 640×560',
  sunset: 'Sunset · 300×180',
  avatarA: 'Avatar · 160×160',
  avatarB: 'Avatar · 160×160',
}

const Img = ({ images, slot, alt = '' }) =>
  images[slot] ? (
    <img src={images[slot]} alt={alt} loading="lazy" decoding="async" draggable="false" />
  ) : (
    <span className="th-ph" role="img" aria-label={`Image placeholder: ${SLOT_HINTS[slot]}`}>{SLOT_HINTS[slot]}</span>
  )

/* ---------- small icons ---------- */
const Pinwheel = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M12 12 L9.1 2.45 A10 10 0 0 1 14.9 2.45 Z" transform={`rotate(${i * 60} 12 12)`} />)}
  </svg>
)
const Asterisk = ({ className = '', dots }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
    {[0, 45, 90, 135].map((a) => <path key={a} d="M12 4.5v15" transform={`rotate(${a} 12 12)`} />)}
    {dots && [0, 45, 90, 135, 180, 225, 270, 315].map((a) => <circle key={a} cx="12" cy="2.6" r="1.25" fill="currentColor" stroke="none" transform={`rotate(${a} 12 12)`} />)}
  </svg>
)
const Reg = ({ className = '' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="4.2" />
    <text x="24" y="33.5" textAnchor="middle" fontSize="27" fontWeight="800" fill="currentColor" style={{ fontFamily: 'var(--font-sans)' }}>Ss</text>
  </svg>
)
const Arrow = ({ dir = 'ur', className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {dir === 'ur' && <path d="M7 17 17 7M8 7h9v9" />}
    {dir === 'l' && <path d="M20 12H4M10 6l-6 6 6 6" />}
    {dir === 'r' && <path d="M4 12h16M14 6l6 6-6 6" />}
  </svg>
)

const noop = (event) => event.preventDefault()
const Link = ({ children, className = '' }) => <a href="#" onClick={noop} className={className}>{children}</a>
const Chaos = ({ className = '' }) => <Link className={`th-lime-btn ${className}`}><i aria-hidden="true" />Let&rsquo;s join the chaos<Arrow className="th-ico" /></Link>

function useCountdown(start = 23 * 3600 + 45 * 60 + 8) {
  const [left, setLeft] = useState(start)
  useEffect(() => {
    const timer = setInterval(() => setLeft((value) => (value <= 0 ? start : value - 1)), 1000)
    return () => clearInterval(timer)
  }, [start])
  const pad = (n) => String(n).padStart(2, '0')
  return [pad(Math.floor(left / 3600)), pad(Math.floor((left % 3600) / 60)), pad(left % 60)]
}

export default function ThemePreview({ style, mode, images: override }) {
  const images = { ...IMAGES, ...override }
  const [hours, minutes, seconds] = useCountdown()

  return (
    <div className="th-scope" data-mode={mode} style={style}>
      {/* ============================== HERO ============================== */}
      <header className="th-hero">
        <div className="th-hero-photo"><Img images={images} slot="hero" alt="Five models in dark clothing" /></div>

        <aside className="th-ticket" aria-label="VIP ticket">
          <div className="th-ticket-top">
            <p className="th-micro">Get the ticket<br />for &nbsp; festival</p>
            <Pinwheel className="th-pinwheel" />
            <b className="th-vip">VIP</b>
          </div>
          <div className="th-ticket-body">
            <div className="th-ticket-row">
              <span className="th-pill th-dot">Available</span>
              <p className="th-micro">Let&rsquo;s check<br />&amp; buy now</p>
            </div>
            <div className="th-shot"><Img images={images} slot="ticket" alt="Festival stage" /></div>
          </div>
        </aside>

        <nav className="th-nav" aria-label="Preview navigation">
          <span className="th-cap th-cap-wide"><Link>About</Link><Link>Artist</Link><Link>Playlist</Link></span>
          <span className="th-cap"><Link>Contact</Link></span>
        </nav>

        <Link className="th-sq"><Arrow className="th-ico" /></Link>
        <p className="th-micro th-louder">Louder<br /><span className="th-pill">Than</span> The night</p>
        <p className="th-micro th-midnight">Midnight shows<br /><span className="th-pill">Live stage</span></p>

        <div className="th-year"><b>2026</b><span className="th-micro">YK.<br />Indonesia</span></div>
        <p className="th-micro th-blurb">A three-day music festival<br />bringing together global artists</p>

        <div className="th-titleblock">
          <hr className="th-rule" />
          <h1>SSITECRAFT - 047</h1>
          <hr className="th-rule" />
          <div className="th-date"><span>14 &mdash; 16 // August</span><p className="th-micro">Open air<br />experience</p></div>
          <hr className="th-rule" />
        </div>

        <div className="th-countdown" role="timer" aria-label="Countdown to Ssitecraft 047">
          <p className="th-micro">Coming soon<br />Ssitecraft </p>
          <Pinwheel className="th-pinwheel" />
          <b>{hours}:{minutes}:<small>{seconds}</small></b>
        </div>

        <p className="th-lineup"><b>Lineup</b><Asterisk className="th-circled" /><i aria-hidden="true" /></p>
      </header>

      {/* ============================== ARTISTS DISC ============================== */}
      <section className="th-artists" aria-label="Artists">
        <p className="th-ghost-copy">&copy;Ssitecraft<br />/ 2026</p>
        <h2 className="th-artists-title"><span className="th-ghost">Artists</span><span>Ready to</span><span>Take over /</span><span>The <em>Stage</em></span></h2>

        <div className="th-disc">
          <i className="th-ring th-ring-1" /><i className="th-ring th-ring-2" /><i className="th-ring th-ring-3" /><i className="th-ring th-ring-4" />
          <div className="th-disc-photo"><Img images={images} slot="vinyl" alt="Featured artist" /></div>

          <p className="th-micro th-hl th-special">Special<br />performance</p>
          <b className="th-25">25</b>
          <p className="th-micro th-hl th-disc-l">From global<br />headliners to<br />underground talents</p>
          <p className="th-micro th-hl th-disc-r">Discover a lineup<br />curated to deliver<br />nonstop energy</p>
          <i className="th-ruler th-ruler-l" /><i className="th-ruler th-ruler-r" />
          <Asterisk dots className="th-star th-star-l" /><Asterisk dots className="th-star th-star-r" />
          <Arrow dir="l" className="th-disc-arrow th-disc-arrow-l" /><Arrow dir="r" className="th-disc-arrow th-disc-arrow-r" />
          <span className="th-micro th-faint th-music">Music</span><span className="th-micro th-faint th-always">Always</span>
          <p className="th-micro th-hl th-atmos">Three nights, one<br />unforgettable<br />atmosphere.</p>
          <Chaos className="th-disc-cta" />
          <p className="th-perf"><span>Perfor</span><span>mances</span></p>
          <span className="th-micro th-count">/98</span><i className="th-count-line" />
        </div>
      </section>

      {/* ============================== EXPERIENCE ============================== */}
      <section className="th-exp" aria-label="The experience">
        <div className="th-exp-head">
          <Reg className="th-reg th-reg-teal" />
          <h2><span>The <Asterisk className="th-ico-inline" /></span><span>Experience</span></h2>
          <p className="th-micro">Open air<br />experience</p>
        </div>

        <div className="th-exp-intro">
          <p className="th-micro th-dreamers">For the dreamers, the dancers, the night<br />lovers, <span className="th-ghost">and the people who live for the moment.</span></p>
          <p className="th-micro th-mid-day">Music from day<br />to midnight</p>
          <h3 className="th-feel">Feel the<br /><span className="th-ghost">Energy</span></h3>
          <span className="th-pill th-year-pill">2026</span>
        </div>

        {/* ---------- bento ---------- */}
        <div className="th-bento">
          <article className="th-card-deep th-b1">
            <p className="th-num-sm th-hl">/01</p>
            <h3>Visual<br />installations</h3>
            <span className="th-pill th-tag-explosive">Explosive energy</span>
            <p className="th-micro th-faint th-b1-copy">Art spaces combining<br />light &amp; sound</p>
            <span className="th-pill th-tag-motion">Motion</span>
            <Asterisk className="th-star-sm" />
            <span className="th-micro th-faint th-pcode">(P//-47)</span>
          </article>

          <div className="th-orbs" aria-hidden="true">
            <span className="th-orb th-orb-plus" />
            <span className="th-orb th-orb-photo"><i><Img images={images} slot="installation" /></i></span>
          </div>

          <Chaos className="th-b-cta" />
          <p className="th-micro th-bracket">[What freedom]</p>

          <article className="th-card-deep th-b2">
            <div className="th-b2-photo"><Img images={images} slot="stage" alt="Main stage in smoke and light" /></div>
            <span className="th-micro th-faint th-stage-label">/Main stage</span>
            <span className="th-pill th-tag-explosive">Explosive energy</span>
            <p className="th-micro th-b2-copy">Massive<br />performances with<br />cinematic visuals</p>
            <b className="th-big-02">02</b>
            <p className="th-micro th-faint th-never">Never stop<br />moving</p>
            <Asterisk className="th-star-sm" />
            <Pinwheel className="th-pinwheel th-b2-wheel" />
            <span className="th-micro th-faint th-pcode">(P//-47)</span>
          </article>

          <aside className="th-sunset" aria-label="Sunset area">
            <div className="th-sunset-top"><h3>Sunset<br />Area</h3><span className="th-micro th-faint-lime">(P//-47)</span></div>
            <div className="th-sunset-body">
              <p className="th-micro th-faint-lime">The stage<br />opens at<br />4:35 PM.</p>
              <Asterisk className="th-star-sm" />
            </div>
            <div className="th-sunset-shot"><Img images={images} slot="sunset" alt="Light beam and a raised hand" /></div>
            <div className="th-sunset-seat"><span className="th-pill th-dot th-hl">Special</span><b>03</b><small>[781 seat]</small><Arrow dir="ur" className="th-ico" /></div>
          </aside>

          <h3 className="th-step">Step into <span className="th-gap">a</span><br />World filled <span className="th-ghost">with</span><br /><span className="th-ghost">Massive</span><br /><span className="th-ghost">Stages</span></h3>
          <p className="th-micro th-lose">// Lose yourself</p>
          <Reg className="th-reg th-reg-ink" />
        </div>

        <div className="th-scale">
          <hr className="th-rule th-rule-ink" />
          <div className="th-scale-row">
            <span>A Full</span>
            <p className="th-micro">Cultural<br />experience</p>
            <p className="th-micro">Music from day<br />to midnight</p>
            <i aria-hidden="true" />
            <span className="th-ghost">Scale</span>
          </div>
        </div>
      </section>

      {/* ============================== FOOTER ============================== */}
      <footer className="th-foot">
        <div className="th-foot-top">
          <p className="th-foot-ghost">Get your<br />pass</p>
          <Reg className="th-reg th-reg-lime" />
          <p className="th-foot-ghost th-r">Join the<br />festival</p>
        </div>

        <div className="th-foot-r2">
          <span className="th-pill">Live loud</span>
          <p className="th-micro">Dance all night</p>
          <p className="th-micro">Music never stops</p>
          <span className="th-sp" />
          <p className="th-micro">(P//-47)</p>
          <p className="th-micro">Future festival<br />culture&reg;</p>
          <span className="th-pill">2026</span>
        </div>

        <div className="th-foot-r3">
          <span className="th-avatar"><Img images={images} slot="avatarA" alt="" /></span>
          <Asterisk className="th-star-foot" />
          <Chaos />
          <Asterisk className="th-star-foot" />
          <span className="th-avatar"><Img images={images} slot="avatarB" alt="" /></span>
        </div>

        <div className="th-foot-r4">
          <p className="th-micro th-faint-on">Get ready for three unforgettable nights filled with<br />music, visuals and energy from artists across the world.</p>
          <p className="th-micro">All rights reserved</p>
          <p className="th-micro">Ssitecraft &copy; 2026</p>
        </div>

        <div className="th-giant" aria-label="Rowfest">(Ssitecraft)</div>

        <div className="th-foot-links">
          <i className="th-ticks" aria-hidden="true" />
          {['About', 'Contact', 'Instagram', 'TikTok', 'Spotify'].map((label) => <Link key={label}><em>/</em>{label}</Link>)}
          <i className="th-ticks" aria-hidden="true" />
        </div>
      </footer>
    </div>
  )
}