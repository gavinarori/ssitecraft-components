'use client'

import { useEffect, useRef } from 'react'

const CHARS = '01#S$+x=@%&'
const CELL = 20

// A quiet field of code-like glyphs in the brand lime that slowly shimmers behind the hero.
function GlyphField({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cols = 0
    let rows = 0
    let cells = []
    let timer = 0

    const pick = () => (Math.random() < 0.4 ? { c: CHARS[Math.floor(Math.random() * CHARS.length)], a: 0.14 + Math.random() * 0.4 } : null)

    const build = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      const { clientWidth: w, clientHeight: h } = canvas
      canvas.width = w * ratio
      canvas.height = h * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      cols = Math.ceil(w / CELL)
      rows = Math.ceil(h / CELL)
      cells = Array.from({ length: cols * rows }, pick)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = '13px ui-monospace, "JetBrains Mono", monospace'
      ctx.textBaseline = 'top'
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i]
        if (!cell) continue
        ctx.fillStyle = `rgba(214,243,107,${cell.a})`
        ctx.fillText(cell.c, (i % cols) * CELL + 3, Math.floor(i / cols) * CELL + 3)
      }
    }

    build()
    const resize = new ResizeObserver(build)
    resize.observe(canvas)
    if (false) {
      timer = setInterval(() => {
        const count = Math.max(4, Math.floor(cells.length * 0.02))
        for (let n = 0; n < count; n += 1) cells[Math.floor(Math.random() * cells.length)] = pick()
        draw()
      }, 160)
    }
    return () => {
      clearInterval(timer)
      resize.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />
}

// Paste the link to your background image here. Leave it empty to use the painted green landscape.
const HERO_IMAGE = 'https://images.unsplash.com/photo-1634936016780-65f6a77ebdd4?q=80&w=1339&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'

// Templates shown in the hero. Edit the names and hrefs to match your real templates.
const TEMPLATES = [
  { name: 'Studio', tag: 'Agency', layout: 'split', href: '/templates' },
  { name: 'Orchard', tag: 'Store', layout: 'grid', href: '/templates' },
  { name: 'Folio', tag: 'Portfolio', layout: 'hero', href: '/templates' },
  { name: 'Ledger', tag: 'SaaS', layout: 'bars', href: '/templates' },
  { name: 'Field Notes', tag: 'Blog', layout: 'list', href: '/templates' },
  { name: 'Gather', tag: 'Community', layout: 'split', href: '/templates' },
]

const THEMES = [
  ['#0f3d2a', '#d6f36b', '#f3efe6'],
  ['#f3efe6', '#2f9e5b', '#0f3d2a'],
  ['#d6f36b', '#0f3d2a', '#f3efe6'],
  ['#e9e2cf', '#0f3d2a', '#2f9e5b'],
  ['#2f9e5b', '#f3efe6', '#0f3d2a'],
  ['#0b1a12', '#7fc59a', '#d6f36b'],
]

function Mini({ layout, colors }) {
  const [bg, ink, soft] = colors
  const bar = (w, h = 8, o = 1, c = ink) => <i className="block rounded-full" style={{ width: w, height: h, background: c, opacity: o }} />
  return (
    <div className="h-full p-4" style={{ background: bg }}>
      <div className="mb-3 flex items-center justify-between">{bar(36, 8)}<span className="flex gap-1.5">{bar(14, 6, 0.5)}{bar(14, 6, 0.5)}{bar(14, 6, 0.5)}</span></div>
      {layout === 'split' && <div className="grid grid-cols-2 gap-3"><div className="grid content-start gap-2">{bar('90%', 14)}{bar('70%', 14)}{bar('85%', 6, 0.5)}{bar(56, 18, 1, soft)}</div><i className="block h-24 rounded-xl" style={{ background: soft, opacity: 0.85 }} /></div>}
      {layout === 'grid' && <div className="grid grid-cols-3 gap-2">{[0, 1, 2, 3, 4, 5].map((n) => <i key={n} className="block h-14 rounded-lg" style={{ background: n % 2 ? soft : ink, opacity: n % 2 ? 0.9 : 0.8 }} />)}</div>}
      {layout === 'hero' && <div className="grid gap-2"><i className="block h-20 rounded-xl" style={{ background: soft, opacity: 0.9 }} />{bar('60%', 14)}{bar('80%', 6, 0.5)}</div>}
      {layout === 'bars' && <div className="flex h-24 items-end gap-2">{[40, 70, 50, 90, 60, 80].map((h, n) => <i key={n} className="block flex-1 rounded-t-md" style={{ height: `${h}%`, background: n % 2 ? soft : ink }} />)}</div>}
      {layout === 'list' && <div className="grid gap-2.5">{[0, 1, 2].map((n) => <div key={n} className="flex gap-2"><i className="block size-10 shrink-0 rounded-lg" style={{ background: soft }} /><div className="grid flex-1 content-center gap-1.5">{bar('80%', 8)}{bar('55%', 6, 0.5)}</div></div>)}</div>}
    </div>
  )
}

function HeroTemplates() {
  return (
    <div className="wk-peek">
      <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 sm:gap-5 sm:p-6">
        {TEMPLATES.map((item, index) => (
          <a key={item.name} href={item.href} className="wk-tpl sc-focus group block">
            <div className="h-36 overflow-hidden rounded-2xl shadow-[0_18px_30px_-18px_rgb(0_0_0/0.6)] ring-1 ring-black/10 transition duration-300 group-hover:-translate-y-1 sm:h-44"><Mini layout={item.layout} colors={THEMES[index]} /></div>
            <p className="mt-3 flex items-baseline justify-between gap-2 text-left"><span className="at-serif text-lg text-white">{item.name}</span><span className="sc-mono text-[11px] uppercase tracking-[0.16em] text-white/70">{item.tag}</span></p>
          </a>
        ))}
      </div>
    </div>
  )
}

const STICKERS = [
  { text: 'Made in Nairobi', style: 'left-[5%] top-[24%]', r: '-6deg', cls: 'bg-[#d6f36b] text-[#0f3d2a]' },
  { text: 'we make it for you to feel', style: 'right-[6%] top-[20%]', r: '5deg', cls: 'bg-[#f3efe6] text-[#0f3d2a]' },
  { text: 'Pull up a chair', style: 'left-[8%] top-[48%]', r: '4deg', cls: 'bg-[#2f9e5b] text-white' },
  { text: 'Motion-first', style: 'right-[8%] top-[46%]', r: '-5deg', cls: 'bg-[#0f3d2a] text-[#d6f36b] ring-1 ring-white/25' },
]

// Little stickers you can pick up and move around, because a home should be a bit lived in.
function Sticker({ item, index }) {
  const ref = useRef(null)
  const drag = useRef(null)

  const down = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const now = ref.current.dataset
    drag.current = { x: event.clientX - Number(now.x || 0), y: event.clientY - Number(now.y || 0) }
  }
  const move = (event) => {
    if (!drag.current) return
    const x = event.clientX - drag.current.x
    const y = event.clientY - drag.current.y
    ref.current.dataset.x = x
    ref.current.dataset.y = y
    ref.current.style.transform = `translate(${x}px, ${y}px)`
  }
  const up = () => {
    drag.current = null
  }

  return (
    <div ref={ref} className={`wk-sticker hidden lg:block ${item.style}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ '--r': item.r, '--i': index }} aria-hidden="true">
      <span className={item.cls}>{item.text}</span>
    </div>
  )
}

export default function WorkHero() {
  return (
    <section className="wk-hero" style={HERO_IMAGE ? { '--hero-img': `url("${HERO_IMAGE}")` } : undefined}>
      {/* Your photo goes at public/images/work-hero.jpg. The forest tint keeps any photo inside the brand palette. */}
      <div className="wk-photo" aria-hidden="true" />
      <div className="wk-tint" aria-hidden="true" />
      <GlyphField className="wk-glyphs" />
      <div className="wk-scrim" aria-hidden="true" />
      <div className="wk-grain" aria-hidden="true" />
      {STICKERS.map((item, index) => (
        <Sticker key={item.text} item={item} index={index} />
      ))}

      <div className="relative z-10 mx-auto flex w-full max-w-screen-xl flex-col items-center px-4 pt-24 text-center">
        <p className="wk-rise sc-mono text-xs uppercase tracking-[0.22em] text-white/80" style={{ '--d': 0 }}>Sitecraft studio</p>
        <h1 className="at-serif mt-6 max-w-5xl text-balance text-[clamp(48px,9vw,132px)] leading-[1.1]">
          <span className="wk-rise block" style={{ '--d': 1 }}>A <span className="wk-mark">home</span> for</span>
          <span className="wk-rise block" style={{ '--d': 2 }}>people who build.</span>
        </h1>
        <p className="wk-rise mt-6 text-xl text-white/90" style={{ '--d': 4 }}>Studio, library and community.</p>
        <div className="wk-rise mt-8 flex flex-wrap justify-center gap-3" style={{ '--d': 5 }}>
          <a href="#brief" className="at-btn sc-focus bg-[#f3efe6] text-[#0f3d2a] hover:bg-[#d6f36b]">Start a project <span aria-hidden="true">↓</span></a>
          <a href="#community" className="at-btn sc-focus !bg-white/15 !text-white ring-1 ring-white/35 backdrop-blur hover:!bg-white/25">Join the community</a>
        </div>
        <div className="wk-rise mt-14 w-full" style={{ '--d': 7 }}>
          <HeroTemplates />
        </div>
      </div>
    </section>
  )
}