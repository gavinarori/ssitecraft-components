
import Container from '@component/Container'
import BrandLogo from '@component/BrandLogo'
import '@style/footer.css'

const COLUMNS = [
  {
    title: 'Library',
    links: [
      ['Components', '/components'],
      ['Templates', '/templates'],
      ['Motion', '/#motion'],
      ['Themes', '/#themes'],
    ],
  },
  {
    title: 'Studio',
    links: [
      ['Work', '/work'],
      ['Start a project', '/work#brief'],
      ['Community', '/work#community'],
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      ['YouTube', 'https://www.youtube.com/@ssitecraft'],
      ['GitHub', 'https://github.com/gavinarori'],
      ['Writing', 'https://gavin-arori.vercel.app/blog'],
    ],
  },
]

const SOCIAL = [
  {
    label: 'X',
    href: 'https://x.com/',
    icon: <path d="M4 4l16 16M20 4L4 20" />,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/',
    icon: (
      <>
        <path d="M6 10v8M6 6.5v.1M11 18v-8" />
        <path d="M11 13c0-2 1.5-3 3-3s3 1 3 3v5" />
      </>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/',
    icon: (
      <>
        <rect x="5" y="5" width="14" height="14" rx="4" />
        <circle cx="12" cy="12" r="3" />
        <circle cx="17" cy="7.5" r=".6" fill="currentColor" />
      </>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/gavinarori',
    icon: (
      <path d="M9 19c-4 1-4-2-6-2m12 4v-3c0-1 0-2-1-3 3 0 6-1.5 6-6 0-1.2-.4-2.2-1.2-3 .3-1 .3-2.2-.1-3 0 0-1 0-3 1.5a10 10 0 0 0-5 0C8 3 7 3 7 3c-.4.8-.4 2-.1 3C6.1 6.8 5.7 7.8 5.7 9c0 4.5 3 6 6 6-1 1-1 2-1 3v3" />
    ),
  },
]

const TREES = [
  { x: 75, y: 225, h: 48, scale: 0.8 },
  { x: 115, y: 225, h: 65, scale: 1 },
  { x: 155, y: 225, h: 52, scale: 0.85 },
  { x: 205, y: 225, h: 75, scale: 1.1 },
  { x: 245, y: 225, h: 55, scale: 0.9 },
  { x: 785, y: 225, h: 95, scale: 1.2 },
  { x: 835, y: 225, h: 120, scale: 1.35 },
  { x: 885, y: 225, h: 75, scale: 1 },
  { x: 925, y: 225, h: 105, scale: 1.2 },
  { x: 970, y: 225, h: 65, scale: 0.9 },
  { x: 1310, y: 225, h: 100, scale: 1.2 },
  { x: 1360, y: 225, h: 70, scale: 0.9 },
  { x: 1400, y: 225, h: 85, scale: 1 },
]

function PineTree({ x, y, h, scale }) {
  return (
    <g
      className="ft-pine"
      transform={`translate(${x} ${y}) scale(${scale})`}
    >
      <path
        d={`M0 ${-h} L-8 ${-h * 0.68} L-4 ${-h * 0.68} L-14 ${-h * 0.4} L-8 ${-h * 0.4} L-19 0 H19 L8 ${-h * 0.4} L14 ${-h * 0.4} L4 ${-h * 0.68} L8 ${-h * 0.68} Z`}
        fill="#0f3d2a"
      />
      <path
        d={`M0 0 V${-h * 0.45}`}
        stroke="#7b8050"
        strokeWidth="2"
      />
    </g>
  )
}

function Landscape() {
  return (
    <div className="ft-landscape" aria-hidden="true">
      <svg
        className="ft-landscape-art"
        viewBox="0 0 1440 340"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ft-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f3efe6" />
            <stop offset="100%" stopColor="#e9e2cf" />
          </linearGradient>

          <linearGradient id="ft-mountain" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e6f0a8" />
            <stop offset="45%" stopColor="#a7b68a" />
            <stop offset="100%" stopColor="#526b4d" />
          </linearGradient>

          <linearGradient id="ft-field" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a7c957" />
            <stop offset="50%" stopColor="#4b8f45" />
            <stop offset="100%" stopColor="#0f3d2a" />
          </linearGradient>

          <linearGradient id="ft-foreground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7b923c" />
            <stop offset="100%" stopColor="#294b2d" />
          </linearGradient>

          <pattern
            id="ft-dots-small"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="1.5" fill="#0f3d2a" opacity=".48" />
          </pattern>

          <pattern
            id="ft-dots-large"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="4" r="2.3" fill="#d6f36b" opacity=".45" />
          </pattern>

          <pattern
            id="ft-grain"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="5" r="1" fill="#0f3d2a" opacity=".2" />
            <circle cx="12" cy="11" r="1.2" fill="#e6f0a8" opacity=".35" />
          </pattern>
        </defs>

        <g className="ft-landscape-scene">
          <rect width="1440" height="340" fill="url(#ft-sky)" />

          {/* Distant hills */}
          <path
            d="M0 210 C130 174 240 206 350 185 S570 178 700 207 S940 176 1080 193 S1320 172 1440 190 V340 H0Z"
            fill="#a7b68a"
          />

          {/* Mountain range */}
          <path
            className="ft-mountain-back"
            d="M700 230 L830 184 930 169 1020 135 1110 92 1180 65 1240 91 1320 43 1370 55 1440 22 V340 H700Z"
            fill="url(#ft-mountain)"
          />

          {/* Mountain ridges */}
          <path
            d="M930 169 L1020 135 1110 92 1180 65 1150 120 1200 106 1240 139 1290 98 1320 43 1370 55 1440 22"
            fill="none"
            stroke="#e6f0a8"
            strokeWidth="5"
            opacity=".65"
          />

          <path
            d="M1080 154 L1180 65 1240 91 1320 43 1370 55 1440 22 V340 H1080Z"
            fill="#0f3d2a"
            opacity=".12"
          />

          {/* Rolling green hills */}
          <path
            className="ft-hill-back"
            d="M0 235 C180 180 310 228 450 205 S720 190 850 222 S1090 207 1230 181 S1380 199 1440 175 V340 H0Z"
            fill="#a7c957"
          />

          <path
            className="ft-hill-front"
            d="M0 260 C160 220 310 258 460 235 S710 217 850 251 S1080 248 1240 220 S1380 240 1440 215 V340 H0Z"
            fill="url(#ft-field)"
          />

          {/* Foreground meadow */}
          <path
            d="M0 290 C210 250 390 292 560 275 S880 285 1050 265 S1300 280 1440 250 V340 H0Z"
            fill="url(#ft-foreground)"
          />

          <path
            d="M0 285 C230 253 370 284 570 267 S950 278 1100 255 S1320 269 1440 250"
            fill="none"
            stroke="#d6f36b"
            strokeWidth="12"
            opacity=".35"
          />

          {/* Pine tree clusters */}
          {TREES.map((tree) => (
            <PineTree key={tree.x} {...tree} />
          ))}

          {/* Meadow dot-screen texture */}
          <rect
            width="1440"
            height="340"
            fill="url(#ft-dots-small)"
            opacity=".55"
          />

          <rect
            width="1440"
            height="340"
            fill="url(#ft-dots-large)"
            opacity=".35"
          />

          <rect
            width="1440"
            height="340"
            fill="url(#ft-grain)"
            opacity=".45"
          />
        </g>
      </svg>

      <div className="ft-landscape-credit">
        Crafted with intention by{' '}
        <a
          href="https://github.com/gavinarori"
          target="_blank"
          rel="noopener noreferrer"
        >
          Gavin Arori
        </a>
      </div>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="ft-footer">
      <Container classNames="ft-container">
        <div className="ft-main">

          {/* Brand */}
          <div className="ft-brand ft-enter" style={{ '--delay': '0ms' }}>
            <a href="/" className="ft-logo">
              <span className="ft-logo-mark">
                <BrandLogo  />
              </span>
            </a>

            <p className="ft-description">
              Thoughtful components, expressive interfaces and digital
              experiences made with motion and care.
            </p>

            <ul className="ft-socials">
              {SOCIAL.map((item, index) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="ft-social"
                    style={{ '--social-delay': `${index * 70}ms` }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {item.icon}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation columns */}
          {COLUMNS.map((column, index) => (
            <nav
              key={column.title}
              className="ft-nav ft-enter"
              style={{ '--delay': `${100 + index * 100}ms` }}
              aria-label={column.title}
            >
              <h3 className="ft-column-title">
                <span className="ft-square" />
                {column.title}
              </h3>

              <ul>
                {column.links.map(([label, href]) => {
                  const external = href.startsWith('https://')

                  return (
                    <li key={label}>
                      <a
                        href={href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                      >
                        <span>{label}</span>
                        <span className="ft-link-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          ))}

          {/* Newsletter */}
          <div
            className="ft-newsletter ft-enter"
            style={{ '--delay': '400ms' }}
          >
            <h3 className="ft-newsletter-title">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              Stay in the loop
            </h3>

            <p>
              New work, new effects and the occasional studio note.
              Delivered straight to your inbox.
            </p>

            <form
              action={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || ''}`}
              method="post"
              encType="text/plain"
              className="ft-form"
            >
              <label htmlFor="ft-email" className="sr-only">
                Email address
              </label>

              <input
                id="ft-email"
                name="email"
                type="email"
                required
                placeholder="Enter your email"
              />

              <button type="submit" aria-label="Subscribe">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 19 19 5M7 5h12v12" />
                </svg>
              </button>
            </form>
          </div>
        </div>

        {/* Bottom copyright bar */}
        <div
          className="ft-bottom ft-enter"
          style={{ '--delay': '500ms' }}
        >
          <p>
            © {new Date().getFullYear()} Sitecraft. All rights reserved.
          </p>

          <p className="ft-bottom-note">
            <span className="ft-square" />
            Designed for people who care about the details.
          </p>
        </div>
      </Container>

      <Landscape />
    </footer>
  )
}
