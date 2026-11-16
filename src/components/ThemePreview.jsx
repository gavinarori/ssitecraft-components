import '@style/themes.css'

/**
 * NOIRVA: an editorial fashion storefront used as the theme test bed. Pure markup, no state, no assets.
 * "Photos" are CSS scenes (th-photo) painted from the theme's chart tokens, so every theme recolours the
 * whole page. The parent sets the shadcn CSS variables on the .th-scope element.
 *
 * Token map: primary = the hot accent (CTAs, badges, price), accent = the sticker, chart-1..5 = photo skies
 * and garments, foreground/background swap for the dark footer, card/border/muted for chrome.
 */

const QR = '1110111010101110101110111011100010101101110111001100101011101'
const products = [
  { name: 'Black Short', price: '$160', tag: 'Sale', tone: 1, text: 'A modern must-have. These black shorts deliver a streamlined silhouette and all-day comfort.' },
  { name: 'T-Shirt', price: '$120', tag: 'Hot', tone: 2, text: 'Soft, breathable and built to fit just right. This tee is more than a basic, it is your daily uniform.' },
  { name: 'Jacket', price: '$150', tag: 'New', tone: 3, text: 'Crafted for cold days and cool nights. This jacket balances utility and edge for a look that never quits.' },
]
const people = [4, 5, 2, 3, 1]

const Photo = ({ tone = 1, figure = 'a', className = '', children, ...rest }) => (
  <div className={`th-photo ${className}`} data-tone={tone} data-figure={figure} {...rest}>{children}</div>
)

export default function ThemePreview({ style, mode }) {
  return (
    <div className="th-scope" data-mode={mode} style={style}>
      <div className="th-wrap">
        {/* nav */}
        <nav className="th-nav" aria-label="Preview navigation">
          <span className="th-nav-side">
            <span className="th-pill">Home</span>
            <span className="th-pill">Meet NOIRVA</span>
            <span className="th-pill th-pill-hot">Just Jackets<b className="th-tag th-tag-sm">Hot</b></span>
          </span>
          <span className="th-brand">NOIRVA</span>
          <span className="th-nav-side th-nav-end">
            <span className="th-pill th-pill-line">Talk to Us</span>
            <span className="th-cart"><i aria-hidden="true" />Cart(1)</span>
          </span>
        </nav>

        {/* hero */}
        <Photo tone={1} figure="hero" className="th-hero" role="img" aria-label="Model reaching toward the sky">
          <div className="th-hero-copy">
            <h1>Crafted to be worn,<span>designed to be remembered</span></h1>
            <span className="th-btn th-btn-primary th-btn-sm">Explore the drop</span>
          </div>
          <p className="th-hashtags">#Jump into style<br />#Spring 2025 style drop</p>
          <svg className="th-arc" viewBox="0 0 400 60" aria-hidden="true">
            <path id="th-arc-path" d="M0 8 Q 200 78 400 8" fill="none" />
            <text><textPath href="#th-arc-path" startOffset="0">Inspiring you to move forward boldly with clarity and confidence 2026</textPath></text>
          </svg>
          <div className="th-qr" aria-hidden="true">
            <span>{[...QR].map((c, i) => <i key={i} data-on={c} />)}</span>
            <small>Elevate your everyday</small>
          </div>
        </Photo>

        {/* wordmark + sticker */}
        <div className="th-mark" aria-hidden="true">
          <span>NOIRVA</span>
          <b className="th-sticker">Style that hits<br />slays 2025</b>
        </div>
      </div>

      {/* collection */}
      <section className="th-wrap th-section">
        <div className="th-split">
          <h2 className="th-display">Purpose meets personal style</h2>
          <div className="th-aside">
            <p className="th-muted">At the heart of our brand is a simple belief: fashion is not just about what you wear, but how it makes you feel.</p>
            <span className="th-round-btns"><i className="on">↑</i><i>↓</i></span>
          </div>
        </div>

        <div className="th-products">
          {products.map((p) => (
            <article key={p.name} className="th-product">
              <Photo tone={p.tone} figure={p.name === 'T-Shirt' ? 'b' : 'a'} className="th-product-img">
                <b className={`th-tag ${p.tag === 'Hot' ? 'th-tag-primary' : ''}`}>{p.tag}</b>
              </Photo>
              <header><h3>{p.name}</h3><span className="th-price">{p.price}</span></header>
              <p className="th-muted">{p.text}</p>
            </article>
          ))}
          <aside className="th-peek" aria-hidden="true"><span className="th-play" /> Behind the style</aside>
        </div>
      </section>

      {/* reviews + banner */}
      <section className="th-wrap th-section">
        <div className="th-split th-reviews">
          <h2 className="th-display">What everyone&rsquo;s wearing &amp; saying</h2>
          <div className="th-review-body">
            <span className="th-quote-mark" aria-hidden="true">&ldquo;</span>
            <p className="th-muted">This jacket is my new favourite. It&rsquo;s super warm without being bulky, and the design turns heads every time I wear it. Definitely worth the price!</p>
            <div className="th-by"><strong>Isabella Laurent</strong><span><em aria-hidden="true">★★★★★</em> 5.0</span></div>
          </div>
          <div className="th-faces">
            <Photo tone={4} figure="face" className="th-face-lg" />
            <Photo tone={5} figure="face" className="th-face" />
            <Photo tone={2} figure="face" className="th-face" />
          </div>
        </div>

        <Photo tone={3} figure="banner" className="th-banner" role="img" aria-label="Model in a linen shirt against a cloudy sky">
          <h2>Wear the movement. Redefine the norm.</h2>
          <div className="th-banner-copy">
            <p>Breathable 100% linen shirt with classic mao collar.</p>
            <span className="th-btn th-btn-primary th-btn-sm">Show more</span>
          </div>
          <div className="th-breakdown"><i aria-hidden="true" /><span>Style breakdown</span></div>
        </Photo>
      </section>

      {/* marquee */}
      <section className="th-wrap th-section th-everyday" aria-label="Seasonal highlights">
        <div className="th-strip th-strip-l"><Photo tone={5} figure="group" /><Photo tone={2} figure="a" /></div>
        <div className="th-type" aria-hidden="true">
          <span className="th-ghost">Refined</span>
          <span className="th-hot">Everyday</span>
          <span className="th-ghost">Style</span>
          <b className="th-sticker th-sticker-alt">Fresh fits,<br />flash deals</b>
        </div>
        <div className="th-strip th-strip-r">
          <Photo tone={1} figure="b"><em>Spring 2025 style drop</em></Photo>
          <Photo tone={3} figure="a" />
        </div>
      </section>

      {/* footer */}
      <footer className="th-footer">
        <div className="th-wrap th-footer-grid">
          <div>
            <h2 className="th-display th-display-sm">Get in touch</h2>
            <div className="th-sub"><span>Enter your email</span><span className="th-btn th-btn-primary th-btn-sm">Subscribe</span></div>
            <p className="th-legal">Privacy policy · Terms of use</p>
          </div>
          <div className="th-links">
            <div><strong>Navigation</strong><span>Home</span><span>Meet NOIRVA</span><span>Just Jackets</span><span>All Fits</span><span>2025 Trends</span></div>
            <div><strong>Talk to us</strong><span>+61 (406) 555-0120</span><span>hello@noirva.com</span><small>&copy; 2025, NOIRVA. All rights reserved.</small></div>
          </div>
          <div className="th-polaroids" aria-hidden="true">
            {people.map((t, i) => <Photo key={i} tone={t} figure="face" />)}
          </div>
        </div>
        <div className="th-footer-mark" aria-hidden="true">NOIRVA</div>
      </footer>
    </div>
  )
}