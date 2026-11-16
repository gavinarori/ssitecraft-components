import '@style/themes.css'

/**
 * A small product site built only from theme tokens: the same sections as the library's categories
 * (navbar, hero, alerts, login, pricing, dashboard, skeleton, footer). Pure markup, no state: the
 * parent sets the CSS variables on the scope element.
 */
export default function ThemePreview({ style, mode }) {
  return (
    <div className="th-scope" data-mode={mode} style={style}>
      <div className="th-wrap">
        <nav className="th-nav" aria-label="Preview navigation">
          <span className="th-logo"><i />Acme</span>
          <span className="th-nav-links"><span>Product</span><span>Pricing</span><span>Docs</span><span>Changelog</span></span>
          <span className="th-nav-actions">
            <span className="th-btn th-btn-ghost th-btn-sm">Sign in</span>
            <span className="th-btn th-btn-primary th-btn-sm">Get started</span>
          </span>
        </nav>

        <header className="th-hero">
          <span className="th-badge th-badge-outline"><span className="th-dot" style={{ margin: 0, width: 6, height: 6, background: 'var(--primary)' }} />New: version 2.0 is live</span>
          <h1>Build something worth shipping.</h1>
          <p>A calm, fast toolkit for teams that care about the details. Every button, card and chart follows your theme.</p>
          <div className="th-hero-actions">
            <span className="th-btn th-btn-primary th-btn-lg">Start free trial</span>
            <span className="th-btn th-btn-outline th-btn-lg">Book a demo</span>
          </div>
          <code className="th-code">npm install @acme/ui</code>
        </header>
      </div>

      <hr className="th-hr" />

      <div className="th-wrap th-section">
        <div className="th-alerts">
          <div className="th-alert"><span className="th-dot" style={{ color: 'var(--primary)' }} /><div><strong>Deployment finished</strong><span className="th-muted">Your site is live on 3 regions.</span></div></div>
          <div className="th-alert th-alert-destructive"><span className="th-dot" /><div><strong>Payment failed</strong><span className="th-muted">Update your card to keep your plan.</span></div></div>
        </div>
      </div>

      <div className="th-wrap th-section" style={{ paddingTop: 0 }}>
        <div className="th-grid-2">
          <div className="th-card th-card-pad">
            <p className="th-label">Login</p>
            <h3 style={{ marginTop: 6 }}>Welcome back</h3>
            <p className="th-muted" style={{ fontSize: 14 }}>Sign in to continue to your workspace.</p>
            <label className="th-field">Email<input className="th-input" placeholder="you@acme.com" readOnly /></label>
            <label className="th-field">Password<input className="th-input" type="password" value="password" readOnly /></label>
            <div className="th-check"><i>✓</i>Remember me on this device</div>
            <div className="th-btn th-btn-primary" style={{ width: '100%', marginTop: 18 }}>Sign in</div>
            <div className="th-btn th-btn-outline" style={{ width: '100%', marginTop: 8 }}>Continue with Google</div>
          </div>

          <div className="th-grid-3" style={{ alignContent: 'start' }}>
            {[
              ['Starter', '$0', ['1 project', 'Community support', 'Basic analytics'], false],
              ['Pro', '$24', ['Unlimited projects', 'Priority support', 'Advanced analytics'], true],
              ['Team', '$79', ['Everything in Pro', 'SSO and roles', 'Audit log'], false],
            ].map(([name, price, items, featured]) => (
              <div key={name} className={`th-card th-card-pad ${featured ? 'th-featured' : ''}`}>
                <span className={`th-badge ${featured ? '' : 'th-badge-outline'}`} style={featured ? { background: 'var(--primary-foreground)', color: 'var(--primary)' } : undefined}>{featured ? 'Most popular' : name}</span>
                <p className="th-price" style={{ marginTop: 12 }}>{price}<small> /mo</small></p>
                <ul className="th-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
                <div className={`th-btn ${featured ? 'th-btn-primary' : 'th-btn-outline'}`} style={{ width: '100%' }}>Choose {name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="th-wrap th-section" style={{ paddingTop: 0 }}>
        <div className="th-stats">
          {[['Revenue', '$48,290', 'up 12.5%'], ['Customers', '2,481', 'up 4.1%'], ['Churn', '1.8%', 'down 0.3%'], ['Uptime', '99.98%', 'last 30 days']].map(([label, value, note]) => (
            <div key={label} className="th-card th-card-pad th-stat">
              <p className="th-label">{label}</p>
              <strong>{value}</strong>
              <span className="th-muted" style={{ fontSize: 12 }}>{note}</span>
            </div>
          ))}
        </div>

        <div className="th-grid-2" style={{ marginTop: 16, gridTemplateColumns: undefined }}>
          <div className="th-card th-card-pad">
            <p className="th-label">Revenue by month</p>
            <div className="th-bars" aria-hidden="true">
              {[38, 62, 48, 80, 55, 92, 70, 100, 64, 86].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
            </div>
          </div>
          <div className="th-card th-card-pad">
            <p className="th-label">Recent orders</p>
            <table className="th-table">
              <thead><tr><th>Customer</th><th>Status</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
              <tbody>
                {[['Amara N.', 'Paid', '$250.00', ''], ['Kofi A.', 'Pending', '$150.00', 'th-badge-outline'], ['Zawadi M.', 'Failed', '$350.00', 'th-badge-destructive']].map(([who, status, amount, cls]) => (
                  <tr key={who}><td>{who}</td><td><span className={`th-badge ${cls || 'th-badge-primary'}`}>{status}</span></td><td style={{ textAlign: 'right' }}>{amount}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="th-grid-2" style={{ marginTop: 16, gridTemplateColumns: undefined }}>
          <div className="th-card th-card-pad" style={{ display: 'grid', gap: 14 }}>
            <p className="th-label">Settings</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span>Email notifications</span><span className="th-switch" /></div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span>Weekly digest</span><span className="th-switch th-switch-off" /></div>
            <div><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}><span>Storage</span><span className="th-muted">72%</span></div><div className="th-progress"><i style={{ width: '72%' }} /></div></div>
            <div style={{ display: 'flex', gap: 8 }}><span className="th-btn th-btn-secondary th-btn-sm">Cancel</span><span className="th-btn th-btn-destructive th-btn-sm">Delete project</span></div>
          </div>
          <div className="th-card th-card-pad" style={{ display: 'grid', gap: 12 }} aria-label="Loading skeleton">
            <p className="th-label">Loading</p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="th-skel" style={{ width: 44, height: 44, borderRadius: 9999 }} /><div style={{ flex: 1, display: 'grid', gap: 8 }}><span className="th-skel" style={{ height: 12, width: '60%' }} /><span className="th-skel" style={{ height: 12, width: '38%' }} /></div></div>
            <span className="th-skel" style={{ height: 70 }} />
            <span className="th-skel" style={{ height: 12 }} />
            <span className="th-skel" style={{ height: 12, width: '80%' }} />
          </div>
        </div>
      </div>

      <hr className="th-hr" />

      <div className="th-wrap th-section">
        <div className="th-grid-2" style={{ gridTemplateColumns: undefined, alignItems: 'center' }}>
          <div className="th-side" aria-label="Sidebar sample">
            <div className="pri">Dashboard</div><div className="on">Projects</div><div>Analytics</div><div>Settings</div>
          </div>
          <figure style={{ margin: 0 }}>
            <blockquote className="th-quote" style={{ margin: 0 }}>&ldquo;We changed one colour and the whole product felt new. Our design review took ten minutes.&rdquo;</blockquote>
            <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}><span className="th-avatar">AN</span><span><strong style={{ display: 'block', fontSize: 14 }}>Amara Njoroge</strong><span className="th-muted" style={{ fontSize: 13 }}>Head of Product, Kijani</span></span></figcaption>
          </figure>
        </div>
      </div>

      <footer className="th-footer">
        <div className="th-wrap th-footer-row">
          <span className="th-logo" style={{ fontSize: 15 }}><i style={{ width: 20, height: 20 }} />Acme</span>
          <span>Privacy · Terms · Status</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>&copy; 2026 Acme Inc.</span>
        </div>
      </footer>
    </div>
  )
}