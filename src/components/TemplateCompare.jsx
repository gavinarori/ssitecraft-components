'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import Link from 'next/link'

import { formatDate, formatPrice } from '@util/lib/format'
import { TIERS, availableTiers } from '@util/lib/licenses'
import { openPurchase } from '@util/lib/purchase'

import LiveThumb from '@component/LiveThumb'
import Reveal from '@component/Reveal'

/** What each device is "really" rendered at, so a half-width pane still shows the true layout. */
const DEVICES = {
  desktop: { label: 'Desktop', width: 1440, icon: 'M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 14.5v-9ZM8 20h8M12 16v4' },
  tablet: { label: 'Tablet', width: 820, icon: 'M6.5 3h11A1.5 1.5 0 0 1 19 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3ZM11 18h2' },
  mobile: { label: 'Mobile', width: 390, icon: 'M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3ZM11 18h2' },
}

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-[17px]" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

/**
 * A live site fitted to whatever box it is given: rendered at the device's real width, then scaled
 * down to fit, so "desktop" in a half-width pane still shows the desktop layout. Fully interactive.
 */
function FitFrame({ template, device, interactive = true, path }) {
  const box = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [ready, setReady] = useState(false)
  const virtual = DEVICES[device].width
  const src = `${template.demo.origin}${path ?? template.demo.pages[0].path}`

  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => setReady(false), [src])

  const scale = size.w ? Math.min(1, size.w / virtual) : 1
  const shown = virtual * scale
  const left = Math.max(0, (size.w - shown) / 2)

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-[var(--at-paper-2)]">
      {!ready && <div className="at-thumb-shimmer" aria-hidden="true" />}
      {size.w > 0 && (
        <iframe
          key={src}
          src={src}
          title={`${template.title} live preview`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          onLoad={() => setReady(true)}
          tabIndex={interactive ? 0 : -1}
          style={{
            position: 'absolute',
            top: 0,
            left,
            width: virtual,
            height: size.h / scale,
            border: 0,
            background: '#fff',
            transformOrigin: '0 0',
            transform: `scale(${scale})`,
            pointerEvents: interactive ? 'auto' : 'none',
            opacity: ready ? 1 : 0,
            transition: 'opacity .6s',
            boxShadow: scale < 1 && device !== 'desktop' ? '0 0 0 1px rgb(13 27 19 / .12)' : undefined,
          }}
        />
      )}
    </div>
  )
}

const letterBadge = (letter) => (
  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--at-ink)] text-[11px] font-bold text-[var(--at-lime)]">{letter}</span>
)

function Picker({ letter, value, onChange, templates, otherSlug }) {
  return (
    <label className="flex min-w-0 items-center gap-2 rounded-full bg-white/70 py-1 pl-1.5 pr-1 ring-1 ring-[var(--at-line)]">
      {letterBadge(letter)}
      <span className="sr-only">Template {letter}</span>
      <select value={value ?? ''} onChange={(event) => onChange(event.target.value || null)} className="sc-focus min-w-0 max-w-[10rem] cursor-pointer truncate rounded-full bg-transparent py-1 pr-2 text-sm font-semibold text-[var(--at-ink)] focus:outline-none">
        <option value="">Choose…</option>
        {templates.map((template) => (
          <option key={template.slug} value={template.slug} disabled={template.slug === otherSlug}>{template.title}</option>
        ))}
      </select>
    </label>
  )
}

export default function TemplateCompare({ templates, initial }) {
  const [a, setA] = useState(initial.a)
  const [b, setB] = useState(initial.b)
  const [view, setView] = useState(initial.view)
  const [device, setDevice] = useState(initial.device)
  const [x, setX] = useState(100) // curtain position; sweeps in from the edge on first paint
  const [dragging, setDragging] = useState(false)
  const stage = useRef(null)

  const bySlug = useMemo(() => Object.fromEntries(templates.map((template) => [template.slug, template])), [templates])
  const A = a ? bySlug[a] : null
  const B = b ? bySlug[b] : null
  const both = Boolean(A && B)

  // shareable URL, without triggering a navigation
  useEffect(() => {
    const query = new URLSearchParams()
    if (a) query.set('a', a)
    if (b) query.set('b', b)
    if (view !== 'split') query.set('view', view)
    if (device !== 'desktop') query.set('device', device)
    window.history.replaceState(null, '', `/templates/compare${query.size ? `?${query}` : ''}`)
  }, [a, b, view, device])

  // phones get the phone layout by default (the device switcher is hidden there)
  useEffect(() => {
    if (initial.device === 'desktop' && window.innerWidth < 640) setDevice('mobile')
  }, [initial.device])

  // curtain intro: from the right edge to the middle
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setX(50)))
    return () => cancelAnimationFrame(id)
  }, [])

  const swap = () => {
    setA(b)
    setB(a)
  }

  const moveTo = useCallback((clientX) => {
    const rect = stage.current?.getBoundingClientRect()
    if (rect) setX(Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100)))
  }, [])

  const onKey = (event) => {
    if (event.key === 'ArrowLeft') setX((value) => Math.max(4, value - 4))
    if (event.key === 'ArrowRight') setX((value) => Math.min(96, value + 4))
  }

  const buy = (template) => {
    const tier = availableTiers(template)[0]
    openPurchase({ kind: 'template', slug: template.slug, tier, title: `${template.title} (${TIERS[tier].label} license)`, priceLabel: formatPrice(template.price[tier], template.currency) })
  }

  const empty = (slot) => (
    <div className="absolute inset-0 grid place-items-center p-6 text-center">
      <div>
        <p className="at-serif text-4xl italic text-[var(--at-mute)]">Choose template {slot}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {templates.filter((template) => template.slug !== (slot === 'A' ? b : a)).map((template) => (
            <button key={template.slug} type="button" onClick={() => (slot === 'A' ? setA(template.slug) : setB(template.slug))} className="at-pill sc-focus">{template.title}</button>
          ))}
        </div>
      </div>
    </div>
  )

  const modeButton = (value, label) => (
    <button type="button" data-active={view === value} aria-pressed={view === value} onClick={() => setView(value)} className="at-pill sc-focus !h-8 !px-3.5 !shadow-none">{label}</button>
  )

  return (
    <div className="at-root">
      {/* ---------- stage ---------- */}
      <section className="flex h-[calc(100dvh-4rem)] min-h-[560px] flex-col">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[var(--at-line)] bg-[var(--at-paper)] px-3 py-2.5 sm:px-5">
          <Link href="/templates" className="sc-focus -ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-sm text-[var(--at-mute)] hover:bg-black/5">
            <span aria-hidden="true">←</span> <span className="hidden sm:inline">Collection</span>
          </Link>

          <div className="flex min-w-0 items-center gap-1.5">
            <Picker letter="A" value={a} onChange={setA} templates={templates} otherSlug={b} />
            <button type="button" onClick={swap} disabled={!a && !b} aria-label="Swap A and B" title="Swap" className="at-check sc-focus !size-8 disabled:opacity-40">⇄</button>
            <Picker letter="B" value={b} onChange={setB} templates={templates} otherSlug={a} />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div role="group" aria-label="View mode" className="flex rounded-full bg-black/5 p-0.5">
              {modeButton('split', 'Side by side')}
              {modeButton('curtain', 'Curtain')}
            </div>
            <div role="group" aria-label="Device size" className="hidden items-center gap-0.5 rounded-full bg-black/5 p-0.5 sm:flex">
              {Object.entries(DEVICES).map(([id, item]) => (
                <button key={id} type="button" aria-pressed={device === id} aria-label={item.label} title={item.label} onClick={() => setDevice(id)} className="sc-focus grid size-8 place-items-center rounded-full text-[var(--at-mute)] transition aria-pressed:bg-[var(--at-ink)] aria-pressed:text-[var(--at-paper)]">
                  <Icon d={item.icon} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 bg-[var(--at-paper-2)]">
          {view === 'split' || !both ? (
            <div className="grid h-full grid-cols-1 gap-px bg-[var(--at-line)] md:grid-cols-2">
              {[[A, 'A'], [B, 'B']].map(([template, letter]) => (
                <div key={letter} className="relative min-h-0 bg-[var(--at-paper-2)]">
                  {template ? (
                    <>
                      <FitFrame template={template} device={device} />
                      <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-[var(--at-ink)] py-1 pl-1 pr-3 text-[var(--at-paper)] shadow-lg">
                        <span className="grid size-6 place-items-center rounded-full bg-[var(--at-lime)] text-[11px] font-bold text-[var(--at-ink)]">{letter}</span>
                        <span className="text-xs font-semibold">{template.title}</span>
                      </div>
                    </>
                  ) : (
                    empty(letter)
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={stage}
              data-drag={dragging}
              className="at-curtain absolute inset-0 select-none overflow-hidden"
              style={{ '--at-x': `${x}%` }}
            >
              <FitFrame template={B} device={device} interactive={false} />
              <div className="at-curtain-top absolute inset-0">
                <FitFrame template={A} device={device} interactive={false} />
              </div>

              <span className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full bg-[var(--at-ink)] py-1 pl-1 pr-3 text-[var(--at-paper)] shadow-lg">
                <span className="grid size-6 place-items-center rounded-full bg-[var(--at-lime)] text-[11px] font-bold text-[var(--at-ink)]">A</span>
                <span className="text-xs font-semibold">{A.title}</span>
              </span>
              <span className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-[var(--at-ink)] py-1 pl-1 pr-3 text-[var(--at-paper)] shadow-lg">
                <span className="grid size-6 place-items-center rounded-full bg-[var(--at-lime)] text-[11px] font-bold text-[var(--at-ink)]">B</span>
                <span className="text-xs font-semibold">{B.title}</span>
              </span>

              <div
                className="at-handle"
                role="slider"
                tabIndex={0}
                aria-label="Reveal template B"
                aria-valuemin={4}
                aria-valuemax={96}
                aria-valuenow={Math.round(x)}
                onKeyDown={onKey}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId)
                  setDragging(true)
                  moveTo(event.clientX)
                }}
                onPointerMove={(event) => dragging && moveTo(event.clientX)}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
              >
                <span className="at-knob" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
                </span>
              </div>

              <p className="sc-mono pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[var(--at-ink)]/80 px-3 py-1 text-[11px] uppercase tracking-widest text-white/80 backdrop-blur">Drag to reveal · pages are paused here</p>
            </div>
          )}
        </div>

        {/* choose bar */}
        <div className="flex items-center gap-3 border-t border-[var(--at-line)] bg-[var(--at-paper)] px-3 py-2.5 sm:px-5">
          {[[A, 'A'], [B, 'B']].map(([template, letter], index) => (
            <div key={letter} className={`flex min-w-0 flex-1 items-center gap-3 ${index ? 'justify-end' : ''}`}>
              {template && (
                <>
                  {index === 0 && letterBadge(letter)}
                  <span className="hidden min-w-0 truncate text-sm sm:block">
                    <span className="font-semibold">{template.title}</span>
                    <span className="at-mute"> · {formatPrice(template.price.standard, template.currency)}</span>
                  </span>
                  <button type="button" onClick={() => buy(template)} className="at-pill at-btn-dark sc-focus !bg-[var(--at-ink)] !text-[var(--at-paper)] !shadow-none">Choose {letter}</button>
                  {index === 1 && letterBadge(letter)}
                </>
              )}
            </div>
          ))}
          {both && (
            <a href="#verdict" className="sc-mono sc-focus hidden shrink-0 rounded-full px-3 py-1.5 text-[11px] uppercase tracking-widest text-[var(--at-mute)] hover:bg-black/5 md:block">Full breakdown ↓</a>
          )}
        </div>
      </section>

      {both && <Verdict A={A} B={B} onBuy={buy} />}
    </div>
  )
}

/* ---------- the breakdown ---------- */

const norm = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()

function Verdict({ A, B, onBuy }) {
  const shared = A.features.filter((feature) => B.features.some((other) => norm(other) === norm(feature)))
  const onlyA = A.features.filter((feature) => !shared.includes(feature))
  const onlyB = B.features.filter((feature) => !shared.some((item) => norm(item) === norm(feature)))
  const pagesOf = (t) => t.demo.pages.length

  const rows = [
    ['Starting at', (t) => formatPrice(t.price.standard, t.currency)],
    ['Extended license', (t) => (t.price.extended != null ? formatPrice(t.price.extended, t.currency) : 'Not offered')],
    ['Category', (t) => t.category],
    ['Built with', (t) => t.stack.join(', ') || '—'],
    ['Demo pages', (t) => `${pagesOf(t)} ${pagesOf(t) === 1 ? 'page' : 'pages'}`],
    ['Dark mode', (t) => (t.demo.dark ? 'Yes' : 'No')],
    ['Version', (t) => `v${t.version}`],
    ['Updated', (t) => (t.updated ? formatDate(t.updated) : '—')],
    ['Source included', (t) => (t.included.length ? t.included.length + ' items' : '—')],
  ]

  return (
    <section id="verdict" className="relative scroll-mt-16 overflow-hidden border-t border-[var(--at-line)] bg-[var(--at-paper)]">
      <div className="mx-auto max-w-screen-xl px-4 py-20 lg:py-28">
        <Reveal>
          <p className="sc-mono text-xs uppercase tracking-[0.2em] text-[var(--at-mute)]">The breakdown</p>
          <h2 className="at-serif mt-3 text-5xl leading-[0.96] sm:text-7xl">
            {A.title} <em className="text-[var(--at-leaf)]">or</em> {B.title}.
          </h2>
        </Reveal>

        <Reveal className="mt-12 overflow-hidden rounded-[28px] bg-white/60 ring-1 ring-[var(--at-line)]">
          <div className="grid grid-cols-[minmax(6rem,0.8fr)_1fr_1fr] gap-px bg-[var(--at-line)] text-sm">
            <div className="bg-[var(--at-paper)] p-4" />
            {[A, B].map((template, index) => (
              <div key={template.slug} className="bg-[var(--at-paper)] p-4 sm:p-6">
                <div className="flex items-center gap-2">{letterBadge(index ? 'B' : 'A')}<span className="at-serif text-3xl sm:text-4xl">{template.title}</span></div>
              </div>
            ))}
            {rows.map(([label, get]) => {
              const [va, vb] = [get(A), get(B)]
              return (
                <div key={label} className="contents">
                  <div className="sc-mono bg-[var(--at-paper)] p-4 text-[11px] uppercase tracking-wider text-[var(--at-mute)]">{label}</div>
                  <div className="bg-[var(--at-paper)] p-4 sm:px-6">{va}</div>
                  <div className="bg-[var(--at-paper)] p-4 sm:px-6">{vb}</div>
                </div>
              )
            })}
          </div>
        </Reveal>

        <div className="mt-16 grid gap-10 md:grid-cols-3">
          {[
            [`Only in ${A.title}`, onlyA],
            ['In both', shared],
            [`Only in ${B.title}`, onlyB],
          ].map(([heading, list], column) => (
            <Reveal key={heading} delay={column}>
              <h3 className="sc-mono border-b border-[var(--at-line)] pb-3 text-[11px] uppercase tracking-[0.2em] text-[var(--at-mute)]">{heading}</h3>
              {list.length ? (
                <ul className="mt-4 space-y-3 text-[15px] leading-snug">
                  {list.map((feature) => (
                    <li key={feature} className="flex gap-2.5"><span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--at-leaf)]" />{feature}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-[var(--at-mute)]">Nothing unique here.</p>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20 grid gap-4 sm:grid-cols-2">
          {[A, B].map((template, index) => (
            <div key={template.slug} className="flex flex-col justify-between gap-8 rounded-[28px] bg-[var(--at-ink)] p-7 text-[var(--at-paper)] sm:p-9">
              <div>
                <p className="sc-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Option {index ? 'B' : 'A'}</p>
                <p className="at-serif mt-2 text-5xl leading-none">{template.title}</p>
                {template.tagline ? <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">{template.tagline}</p> : null}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => onBuy(template)} className="at-btn sc-focus">Take {template.title} · {formatPrice(template.price.standard, template.currency)}</button>
                <Link href={`/templates/${template.slug}`} className="sc-focus text-sm font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">Details</Link>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
