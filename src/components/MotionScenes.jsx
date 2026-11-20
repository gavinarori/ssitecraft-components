'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/* ------------------------------------------------------------------------------------------
   Motion studio scenes. Each scene is a small playground that reads the same five --m-* tokens
   as the gallery (they are set on .ms-stage), so every slider and curve in the studio changes
   how these feel too. Pointer-driven scenes stay quiet for visitors who prefer reduced motion.
------------------------------------------------------------------------------------------ */

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]'
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const hash = (i, seed) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/* ---------- 1. Kinetic type ---------- */

const TYPE_FX = [['rise', 'Rise'], ['blur', 'Blur in'], ['flip', 'Flip'], ['wave', 'Wave'], ['scatter', 'Scatter']]

export function TypeScene({ run }) {
  const [text, setText] = useState('Catch your breath')
  const [fx, setFx] = useState('rise')
  const words = text.trim().split(/\s+/).filter(Boolean)
  let index = 0
  return (
    <div className="flex h-full min-h-[440px] flex-col">
      <div className="flex flex-1 items-center justify-center px-4 py-8 text-center">
        <p key={`${run}-${fx}`} aria-label={text} className="at-serif max-w-5xl text-[clamp(44px,9vw,136px)] leading-[0.98] text-white [perspective:700px]">
          {words.map((word, w) => (
            <span key={w} aria-hidden="true" className={`mr-[.24em] inline-block whitespace-nowrap ${w === words.length - 1 && words.length > 1 ? 'italic text-[var(--at-lime)]' : ''}`}>
              {Array.from(word).map((char) => {
                const i = index++
                return (
                  <span key={i} className={`ms-ltr ms-ltr-${fx}`} style={{ '--i': i, '--rx': (hash(i, 1) - 0.5) * 2, '--ry': (hash(i, 2) - 0.5) * 2, '--rr': (hash(i, 3) - 0.5) * 2 }}>
                    {char}
                  </span>
                )
              })}
            </span>
          ))}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 p-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl bg-black/30 px-3 py-2 ring-1 ring-white/10 focus-within:ring-[var(--at-lime)]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Type</span>
          <input value={text} maxLength={36} onChange={(event) => setText(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/30" placeholder="Write anything" />
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Letter effect">
          {TYPE_FX.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={fx === id} onClick={() => setFx(id)} className={`rounded-lg px-3 py-2 text-xs transition ${FOCUS} ${fx === id ? 'bg-[var(--at-lime)] font-semibold text-[var(--at-ink)]' : 'bg-white/[0.06] text-white/70 hover:bg-white/10'}`}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- 2. Pointer garden ---------- */

const COLS = 18
const ROWS = 10

export function GardenScene({ run }) {
  const root = useRef(null)
  const cells = useRef([])
  const centers = useRef([])
  const live = useRef(false)

  const measure = useCallback(() => {
    centers.current = cells.current.map((el) => (el ? [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2] : [0, 0]))
  }, [])

  const light = useCallback((x, y, radius) => {
    centers.current.forEach(([cx, cy], n) => {
      const k = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / radius)
      cells.current[n]?.style.setProperty('--k', (k * k).toFixed(3))
    })
  }, [])

  useEffect(() => {
    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(root.current)
    return () => observer?.disconnect()
  }, [measure])

  // after the dots arrive, a ghost cursor draws a slow figure so the scene is alive before anyone touches it
  useEffect(() => {
    if (!run || reducedMotion()) return
    let frame
    let start
    live.current = true
    const begin = setTimeout(() => {
      start = performance.now()
      const tick = (now) => {
        if (!live.current) return
        const t = now - start
        const { offsetWidth: w, offsetHeight: h } = root.current
        if (t > 3400) {
          light(-999, -999, 1)
          return
        }
        light(w * (0.5 + 0.4 * Math.sin(t / 560)), h * (0.5 + 0.34 * Math.sin(t / 370 + 1)), w * 0.17)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, 900)
    return () => {
      live.current = false
      clearTimeout(begin)
      cancelAnimationFrame(frame)
    }
  }, [run, light])

  const move = (event) => {
    live.current = false
    const box = root.current.getBoundingClientRect()
    light(event.clientX - box.left, event.clientY - box.top, Math.max(150, box.width * 0.17))
  }
  const leave = () => light(-999, -999, 1)

  return (
    <div className="relative h-full min-h-[440px]">
      <div ref={root} onPointerEnter={measure} onPointerMove={move} onPointerLeave={leave} className="absolute inset-0 grid p-4 sm:p-8" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
        {Array.from({ length: COLS * ROWS }, (_, n) => {
          const col = n % COLS
          const row = Math.floor(n / COLS)
          const ring = Math.round(Math.hypot(col - (COLS - 1) / 2, (row - (ROWS - 1) / 2) * 1.7))
          return <span key={`${run}-${n}`} ref={(el) => { cells.current[n] = el }} className="ms-gd" style={{ '--r': ring }} />
        })}
      </div>
      <p className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Move across the field · longer duration = softer trail</p>
    </div>
  )
}

/* ---------- 3. Ripples ---------- */

export function RippleScene({ run }) {
  const box = useRef(null)
  const count = useRef(0)
  const [ripples, setRipples] = useState([])

  const spawn = useCallback((x, y) => {
    const n = ++count.current
    setRipples((list) => [...list.slice(-5), { n, x, y }])
  }, [])

  useEffect(() => {
    if (!run || !box.current) return
    spawn(box.current.offsetWidth / 2, box.current.offsetHeight / 2)
  }, [run, spawn])

  const press = (event) => {
    const rect = box.current.getBoundingClientRect()
    spawn(event.clientX - rect.left, event.clientY - rect.top)
  }

  return (
    <div ref={box} onPointerDown={press} className="relative h-full min-h-[440px] cursor-crosshair select-none overflow-hidden bg-[radial-gradient(ellipse_at_center,rgb(215_242_107/.07),transparent_65%)]">
      <p className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <span className="at-serif text-[clamp(28px,4vw,52px)] leading-tight text-white/90">Tap anywhere.<br /><em className="text-[var(--at-lime)]">Watch it spread.</em></span>
      </p>
      {ripples.map(({ n, x, y }) => (
        <span key={n} aria-hidden="true" className="pointer-events-none absolute" style={{ left: x, top: y }}>
          <span className="ms-ring" style={{ '--i': 0 }} />
          <span className="ms-ring ms-ring-soft" style={{ '--i': 1 }} />
          <span className="ms-ring ms-ring-soft" style={{ '--i': 2 }} />
          <span className="ms-core" />
        </span>
      ))}
    </div>
  )
}

/* ---------- 4. Compose ---------- */

const LOOPS = ['float', 'spin', 'pulse', 'still']
const LABELS = ['Hello, motion', 'Ease in', 'Stagger', 'Delight', 'Details']

function Shape({ type, id }) {
  if (type === 'orb') return <span className="block size-16 rounded-full bg-[radial-gradient(circle_at_30%_30%,#f4ffb8,#d7f26b_45%,#5f8f1c)] shadow-[0_24px_40px_-14px_rgb(215_242_107/.55)]" />
  if (type === 'ring') return <span className="block size-20 rounded-full border-[3px] border-white/80" />
  if (type === 'bar') return <span className="block h-3 w-32 rounded-full bg-[#7dd3fc]" />
  if (type === 'star') return <svg viewBox="0 0 24 24" className="size-14" fill="#fda4af"><path d="M12 1c.7 6.3 4.7 10.3 11 11-6.3.7-10.3 4.7-11 11-.7-6.3-4.7-10.3-11-11 6.3-.7 10.3-4.7 11-11z" /></svg>
  return <span className="block whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--at-ink)] shadow-xl">{LABELS[id % LABELS.length]}</span>
}

const START = [
  { type: 'orb', x: 30, y: 38, loop: 'float' },
  { type: 'ring', x: 68, y: 34, loop: 'spin' },
  { type: 'bar', x: 50, y: 60, loop: 'still' },
  { type: 'chip', x: 22, y: 68, loop: 'float' },
  { type: 'star', x: 80, y: 66, loop: 'pulse' },
  { type: 'orb', x: 56, y: 20, loop: 'pulse' },
  { type: 'chip', x: 42, y: 24, loop: 'still' },
].map((item, id) => ({ ...item, id }))

export function ComposeScene({ run }) {
  const [items, setItems] = useState(START)
  const seed = useRef(11)
  const next = useRef(START.length)
  const rand = () => (seed.current = (seed.current * 16807) % 2147483647) / 2147483647
  const spot = () => ({ x: 10 + rand() * 80, y: 12 + rand() * 60 })

  const add = (type) => setItems((list) => [...list.slice(-17), { id: next.current++, type, loop: LOOPS[Math.floor(rand() * 3)], ...spot() }])
  const shuffle = () => setItems((list) => list.map((item) => ({ ...item, ...spot() })))
  const cycle = (id) => setItems((list) => list.map((item) => (item.id === id ? { ...item, loop: LOOPS[(LOOPS.indexOf(item.loop) + 1) % LOOPS.length] } : item)))

  return (
    <div className="relative h-full min-h-[440px] overflow-hidden">
      <p className="pointer-events-none absolute left-4 top-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Click any element to change its loop</p>
      {items.map((item, n) => (
        <button key={item.id} type="button" onClick={() => cycle(item.id)} aria-label={`${item.type}, loop: ${item.loop}. Click to change`} className={`ms-el group ${FOCUS} rounded-2xl`} style={{ '--x': item.x, '--y': item.y }}>
          <span key={run} className="ms-pop block" style={{ '--i': n }}>
            <span className={`block ms-loop-${item.loop}`}><Shape type={item.type} id={item.id} /></span>
          </span>
          <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-white/80 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{item.loop}</span>
        </button>
      ))}
      <div className="absolute inset-x-3 bottom-3 z-10 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-black/45 p-1.5 ring-1 ring-white/10 backdrop-blur-md">
        {['orb', 'ring', 'bar', 'chip', 'star'].map((type) => (
          <button key={type} type="button" onClick={() => add(type)} className={`rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs capitalize text-white/80 transition hover:bg-white/15 ${FOCUS}`}>+ {type === 'chip' ? 'label' : type}</button>
        ))}
        <span className="mx-1 h-5 w-px bg-white/15" aria-hidden="true" />
        <button type="button" onClick={shuffle} className={`rounded-lg bg-[var(--at-lime)] px-3 py-1.5 text-xs font-semibold text-[var(--at-ink)] ${FOCUS}`}>Shuffle</button>
        <button type="button" onClick={() => setItems([])} className={`rounded-lg px-3 py-1.5 text-xs text-white/60 hover:text-white ${FOCUS}`}>Clear</button>
      </div>
    </div>
  )
}

/* ---------- 5. Ink trail ---------- */

const INK = ['#d7f26b', '#ffffff', '#7dd3fc', '#fda4af']

export function TrailScene({ run }) {
  const box = useRef(null)
  const last = useRef(null)
  const count = useRef(0)

  const drop = useCallback((x, y) => {
    const prev = last.current
    if (prev && Math.hypot(x - prev.x, y - prev.y) < 16) return
    last.current = { x, y }
    const host = box.current
    if (!host) return
    while (host.querySelectorAll('.ms-ink').length > 70) host.querySelector('.ms-ink')?.remove()
    const dot = document.createElement('span')
    dot.className = 'ms-ink'
    dot.setAttribute('aria-hidden', 'true')
    dot.style.cssText = `left:${x}px;top:${y}px;background:${INK[count.current++ % INK.length]}`
    dot.addEventListener('animationend', () => dot.remove())
    host.append(dot)
  }, [])

  // a ghost cursor writes a loop first, so the scene is alive before anyone touches it
  useEffect(() => {
    if (!run || reducedMotion() || !box.current) return
    let frame
    let start
    last.current = null
    const begin = setTimeout(() => {
      start = performance.now()
      const tick = (now) => {
        const t = now - start
        const w = box.current?.offsetWidth ?? 0
        const h = box.current?.offsetHeight ?? 0
        if (!w || t > 2800) return
        drop(w * (0.5 + 0.3 * Math.cos(t / 330)), h * (0.5 + 0.28 * Math.sin(t / 220)))
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, 500)
    return () => { clearTimeout(begin); cancelAnimationFrame(frame) }
  }, [run, drop])

  const move = (event) => {
    if (reducedMotion()) return
    const rect = box.current.getBoundingClientRect()
    drop(event.clientX - rect.left, event.clientY - rect.top)
  }

  return (
    <div ref={box} onPointerMove={move} className="relative h-full min-h-[440px] cursor-none overflow-hidden touch-pan-y">
      <p className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <span className="at-serif text-[clamp(28px,4vw,52px)] leading-tight text-white/90">Draw with your cursor.<br /><em className="text-[var(--at-lime)]">Longer duration, longer ink.</em></span>
      </p>
    </div>
  )
}

/* ---------- 6. Depth ---------- */

export function DepthScene({ run }) {
  const box = useRef(null)
  const auto = useRef(false)
  const point = (x, y) => {
    box.current?.style.setProperty('--px', x.toFixed(3))
    box.current?.style.setProperty('--py', y.toFixed(3))
  }

  useEffect(() => {
    if (!run || reducedMotion()) return
    let frame
    let start
    auto.current = true
    const begin = setTimeout(() => {
      start = performance.now()
      const tick = (now) => {
        const t = now - start
        if (!auto.current) return
        if (t > 3000) return point(0, 0)
        point(Math.sin(t / 520) * 0.8, Math.cos(t / 690) * 0.6)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, 900)
    return () => { auto.current = false; clearTimeout(begin); cancelAnimationFrame(frame) }
  }, [run])

  const move = (event) => {
    auto.current = false
    const rect = box.current.getBoundingClientRect()
    point(((event.clientX - rect.left) / rect.width - 0.5) * 2, ((event.clientY - rect.top) / rect.height - 0.5) * 2)
  }

  return (
    <div ref={box} onPointerMove={move} onPointerLeave={() => point(0, 0)} className="ms-depth relative grid h-full min-h-[440px] place-items-center overflow-hidden [perspective:1100px]">
      <div key={run} className="ms-layer absolute left-[10%] top-[16%] size-56 rounded-full bg-[radial-gradient(circle,#d7f26b66,transparent_70%)] blur-xl" style={{ '--z': -1.6 }} />
      <div key={`b${run}`} className="ms-layer absolute bottom-[8%] right-[8%] size-72 rounded-full bg-[radial-gradient(circle,#7dd3fc55,transparent_70%)] blur-xl" style={{ '--z': -1 }} />
      <div className="ms-layer absolute left-[18%] top-[58%] size-24 rounded-full border-2 border-white/40" style={{ '--z': 0.8 }} />
      <div className="ms-layer absolute right-[20%] top-[18%] size-8 rounded-full bg-[#fda4af]" style={{ '--z': 1.8 }} />
      <div className="ms-card relative w-[min(86%,460px)] rounded-3xl bg-white/[0.07] p-8 ring-1 ring-white/20 backdrop-blur-xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--at-lime)]">Depth</p>
        <p className="at-serif mt-3 text-[clamp(28px,3.6vw,44px)] leading-tight text-white">Layers that <em>lean</em> toward you.</p>
        <p className="mt-3 text-sm leading-relaxed text-white/60">Distance sets how far each layer travels. Duration sets how lazily it follows.</p>
        <span className="ms-layer absolute -right-5 -top-5 rounded-full bg-[var(--at-lime)] px-3 py-1.5 text-xs font-semibold text-[var(--at-ink)] shadow-xl" style={{ '--z': 2.4 }}>New</span>
      </div>
    </div>
  )
}