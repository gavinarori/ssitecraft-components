'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { sceneCode } from '@util/lib/motion-scene-code'
import { DEFAULT_TOKENS, EASINGS, PRESETS, bezier, decodeShare, encodeShare, motionVars, toCss, toMotion, toTailwind } from '@util/lib/motion-tokens'

import MicroScene from './MotionMicro'
import { ComposeScene, DepthScene, GardenScene, RippleScene, TrailScene, TypeScene } from './MotionScenes'

import '@style/atelier.css'
import '@style/motion-studio.css'

/* ------------------------------------------------------------------------------------------
   Motion studio: a landing-page section. Tune the five motion tokens (ease, duration, stagger,
   distance, blur) and watch real effects follow. Export as CSS, Tailwind or Motion code.
   Every effect respects prefers-reduced-motion, and the studio can preview that too.
------------------------------------------------------------------------------------------ */

const ICONS = {
  presets: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z',
  curve: 'M3 20C9 20 8 4 21 4',
  timing: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2',
  code: 'M8 8l-5 4 5 4 M16 8l5 4-5 4 M14 5l-4 14',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5',
  slow: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M10 9l5 3-5 3z',
  access: 'M12 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z M5 9l7 1 7-1 M12 10v4 M9 20l3-6 3 6',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12 M18 6 6 18',
  reset: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5',
  share: 'M4 13v6h16v-6 M12 15V3 M8 7l4-4 4 4',
}

const Icon = ({ name, className = 'size-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]'

function Tool({ icon, label, onClick, active, tip = 'bottom', children, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      onClick={onClick}
      className={`group relative grid h-9 min-w-9 shrink-0 place-items-center rounded-lg px-2 transition ${FOCUS} ${active ? 'bg-[var(--at-lime)] text-[var(--at-ink)]' : 'text-white/70 hover:bg-white/10 hover:text-white'} ${className}`}
    >
      {icon ? <Icon name={icon} /> : null}
      {children}
      <span role="tooltip" className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-black px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg ring-1 ring-white/15 transition group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:hidden ${tip === 'right' ? 'left-full top-1/2 ml-2 -translate-y-1/2' : 'left-1/2 top-full mt-2 -translate-x-1/2'}`}>
        {label}
      </span>
    </button>
  )
}

function Slider({ label, value, min, max, step = 1, unit, onChange }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs text-white/60">
        {label}
        <span className="font-mono tabular-nums text-white/80">{value}{unit}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-1.5 w-full accent-[var(--at-lime)]" />
    </label>
  )
}

/* ---------- the cubic-bezier editor ---------- */

const PLOT = { x0: 30, x1: 210, y0: 190, y1: 50 } // pixel box for 0..1 on both axes
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

function CurveEditor({ curve, onChange }) {
  const svg = useRef(null)
  const [drag, setDrag] = useState(null)
  const px = (x) => PLOT.x0 + x * (PLOT.x1 - PLOT.x0)
  const py = (y) => PLOT.y0 - y * (PLOT.y0 - PLOT.y1)
  const [x1, y1, x2, y2] = curve

  const toValue = (event) => {
    const point = svg.current.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const local = point.matrixTransform(svg.current.getScreenCTM().inverse())
    return [clamp((local.x - PLOT.x0) / (PLOT.x1 - PLOT.x0), 0, 1), clamp((PLOT.y0 - local.y) / (PLOT.y0 - PLOT.y1), -0.4, 1.5)]
  }
  const move = (event) => {
    if (drag === null) return
    const [x, y] = toValue(event)
    const next = [...curve]
    next[drag * 2] = x
    next[drag * 2 + 1] = y
    onChange(next)
  }
  const key = (index, event) => {
    const step = event.shiftKey ? 0.1 : 0.02
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key]
    if (!delta) return
    event.preventDefault()
    const next = [...curve]
    next[index * 2] = clamp(next[index * 2] + delta[0], 0, 1)
    next[index * 2 + 1] = clamp(next[index * 2 + 1] + delta[1], -0.4, 1.5)
    onChange(next)
  }

  const handle = (index, cx, cy, ax, ay) => (
    <g key={index}>
      <line x1={ax} y1={ay} x2={cx} y2={cy} stroke="rgb(255 255 255 / .35)" strokeWidth="1.5" />
      <circle
        cx={cx} cy={cy} r="8" tabIndex={0} role="slider" aria-label={`Control point ${index + 1}`}
        aria-valuetext={`x ${curve[index * 2].toFixed(2)}, y ${curve[index * 2 + 1].toFixed(2)}`}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDrag(index) }}
        onKeyDown={(event) => key(index, event)}
        className={`cursor-grab fill-[var(--at-lime)] stroke-[#0d1410] stroke-[3] outline-none focus-visible:stroke-white ${drag === index ? 'cursor-grabbing' : ''}`}
      />
    </g>
  )

  return (
    <svg ref={svg} viewBox="0 -50 240 300" className="w-full touch-none select-none" onPointerMove={move} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)} role="group" aria-label="Easing curve editor">
      <rect x={PLOT.x0} y={PLOT.y1} width={PLOT.x1 - PLOT.x0} height={PLOT.y0 - PLOT.y1} fill="rgb(255 255 255 / .04)" stroke="rgb(255 255 255 / .12)" />
      <line x1={PLOT.x0} y1={PLOT.y0} x2={PLOT.x1} y2={PLOT.y1} stroke="rgb(255 255 255 / .12)" strokeDasharray="3 4" />
      <path d={`M ${px(0)} ${py(0)} C ${px(x1)} ${py(y1)}, ${px(x2)} ${py(y2)}, ${px(1)} ${py(1)}`} fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
      {handle(0, px(x1), py(y1), px(0), py(0))}
      {handle(1, px(x2), py(y2), px(1), py(1))}
      <text x={PLOT.x0} y={PLOT.y0 + 20} className="fill-white/40 font-mono text-[9px]">time →</text>
    </svg>
  )
}

/* ---------- the effects ---------- */

function Card({ title, note, className = '', children }) {
  return (
    <figure className={`flex flex-col overflow-hidden rounded-2xl bg-[#101713] p-5 ring-1 ring-white/10 ${className}`}>
      <figcaption className="mb-4 flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">{title}</span>
        <span className="truncate text-[11px] text-white/30">{note}</span>
      </figcaption>
      <div className="flex min-h-0 flex-1 items-center">{children}</div>
    </figure>
  )
}

function Headline() {
  const words = ['Design', 'that', 'earns', 'attention.']
  return (
    <p className="at-serif text-[clamp(30px,4.2vw,58px)] leading-[1.02] text-white">
      {words.map((word, index) => (
        <span key={word} className="ms-mask mr-[.25em]">
          <span style={{ '--i': index }} className={index === 3 ? 'italic text-[var(--at-lime)]' : ''}>{word}</span>
        </span>
      ))}
    </p>
  )
}

function Chart() {
  return (
    <svg viewBox="0 0 200 80" className="h-24 w-full" fill="none" aria-hidden="true">
      <path pathLength="1" className="ms-draw" style={{ '--i': 0 }} d="M2 66 C 30 66, 36 30, 62 38 S 104 70, 128 40 S 170 6, 198 14" stroke="var(--at-lime)" strokeWidth="3" strokeLinecap="round" />
      {[62, 128, 198].map((x, index) => (
        <circle key={x} cx={x} cy={[38, 40, 14][index]} r="4" fill="#101713" stroke="white" strokeWidth="2" className="ms-pop" style={{ '--i': index + 2 }} />
      ))}
    </svg>
  )
}

function Cards() {
  return (
    <div className="grid w-full grid-cols-2 gap-2">
      {['Strategy', 'Identity', 'Interface', 'Motion'].map((name, index) => (
        <div key={name} style={{ '--i': index }} className="ms-pop rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10">
          <span className="block size-5 rounded-md bg-[var(--at-lime)]" />
          <span className="mt-3 block text-sm text-white">{name}</span>
        </div>
      ))}
    </div>
  )
}

function Magnetic() {
  const area = useRef(null)
  const button = useRef(null)
  const move = (event) => {
    const box = area.current.getBoundingClientRect()
    const dx = (event.clientX - (box.left + box.width / 2)) * 0.35
    const dy = (event.clientY - (box.top + box.height / 2)) * 0.5
    button.current.style.setProperty('--mx', `${dx}px`)
    button.current.style.setProperty('--my', `${dy}px`)
  }
  const leave = () => {
    button.current.style.setProperty('--mx', '0px')
    button.current.style.setProperty('--my', '0px')
  }
  return (
    <div ref={area} onPointerMove={move} onPointerLeave={leave} className="grid h-32 w-full place-items-center rounded-xl bg-white/[0.03]">
      <button ref={button} type="button" className={`ms-magnet rounded-full bg-[var(--at-lime)] px-6 py-3 text-sm font-semibold text-[var(--at-ink)] ${FOCUS}`}>
        Start a project
      </button>
    </div>
  )
}

function Spotlight() {
  const card = useRef(null)
  const move = (event) => {
    const box = card.current.getBoundingClientRect()
    card.current.style.setProperty('--sx', `${event.clientX - box.left}px`)
    card.current.style.setProperty('--sy', `${event.clientY - box.top}px`)
  }
  return (
    <div ref={card} onPointerMove={move} className="ms-lift relative w-full overflow-hidden rounded-xl bg-white/[0.06] p-5 ring-1 ring-white/10">
      <span className="ms-spot absolute inset-0" aria-hidden="true" />
      <p className="relative font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">Hover me</p>
      <p className="at-serif relative mt-2 text-2xl leading-tight text-white">Light follows the cursor.</p>
    </div>
  )
}

function Marquee() {
  const items = ['Atelier', 'Forest', 'Lumen', 'Notch', 'Halo', 'Verde', 'Folio', 'Ember']
  return (
    <div className="w-full overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="ms-marquee flex gap-10">
        {[...items, ...items].map((name, index) => (
          <span key={index} className="at-serif text-4xl text-white/80">{name}</span>
        ))}
      </div>
    </div>
  )
}

function Toast({ run }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    const timer = setTimeout(() => setOpen(true), 260)
    return () => clearTimeout(timer)
  }, [run])
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <div data-open={open} className="ms-toast flex w-full items-center gap-3 rounded-xl bg-white p-3 text-[var(--at-ink)] shadow-xl">
        <span className="grid size-8 place-items-center rounded-full bg-[var(--at-ink)] text-[var(--at-lime)]"><Icon name="check" className="size-4" /></span>
        <span className="text-sm font-medium">Saved to your studio</span>
      </div>
      <button type="button" onClick={() => setOpen((value) => !value)} className={`rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15 ${FOCUS}`}>
        {open ? 'Dismiss' : 'Show toast'}
      </button>
    </div>
  )
}

/* ---------- the section ---------- */

const SCENES = [['gallery', 'Gallery'], ['type', 'Kinetic type'], ['garden', 'Pointer garden'], ['ripples', 'Ripples'], ['trail', 'Ink trail'], ['depth', 'Depth'], ['micro', 'Micro'], ['compose', 'Compose']]
const TABS = [['presets', 'Presets'], ['curve', 'Easing curve'], ['timing', 'Timing'], ['export', 'Export']]

export default function MotionStudioSection() {
  const [tokens, setTokens] = useState(DEFAULT_TOKENS)
  const [tab, setTab] = useState('presets')
  const [scene, setScene] = useState('gallery')
  const [run, setRun] = useState(0)
  const [slow, setSlow] = useState(false)
  const [reduce, setReduce] = useState(false)
  const [exportTab, setExportTab] = useState('css')
  const [copied, setCopied] = useState(false)
  const section = useRef(null)

  const patch = useCallback((next) => setTokens((current) => ({ ...current, ...next })), [])
  const replay = useCallback(() => setRun((value) => value + 1), [])

  // play once when the section scrolls into view, so the first thing a visitor sees is motion
  useEffect(() => {
    // a shared link (#motion?d=900&...) restores someone's exact feel and scene
    if (window.location.hash.startsWith('#motion?')) {
      const shared = decodeShare(window.location.hash, SCENES.map(([key]) => key))
      if (shared) {
        setTokens((current) => ({ ...current, ...shared.tokens }))
        if (shared.scene) setScene(shared.scene)
        setTimeout(() => section.current?.scrollIntoView({ block: 'start' }), 60)
      }
    }
    if (window.innerWidth < 1024) setTab(null)
    const node = section.current
    if (!node || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRun((value) => value + 1)
        observer.disconnect()
      }
    }, { threshold: 0.25 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // changing a token replays the effects shortly after, so the change is felt immediately
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const timer = setTimeout(replay, 220)
    return () => clearTimeout(timer)
  }, [tokens, replay])

  const live = useMemo(() => (slow ? { ...tokens, duration: tokens.duration * 4, stagger: tokens.stagger * 4 } : tokens), [tokens, slow])
  const vars = useMemo(() => motionVars(live), [live])
  const sceneSource = sceneCode(scene, tokens)
  const activeExport = exportTab === 'scene' && !sceneSource ? 'css' : exportTab
  const code = activeExport === 'scene' ? sceneSource : activeExport === 'tailwind' ? toTailwind(tokens) : activeExport === 'motion' ? toMotion(tokens) : toCss(tokens)

  const choosePreset = (id) => {
    const preset = PRESETS[id]
    patch({ ...preset, preset: id, curve: EASINGS[preset.ease].curve })
  }
  const chooseEase = (id) => patch({ ease: id, curve: EASINGS[id].curve, preset: 'custom' })
  const tune = (next) => patch({ ...next, preset: 'custom' })
  const customCurve = (curve) => patch({ curve, ease: 'custom', preset: 'custom' })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }
  const [exportOpen, setExportOpen] = useState(false)
  const [shared, setShared] = useState(false)
  const share = async () => {
    const link = `${window.location.origin}${window.location.pathname}#motion?${encodeShare(tokens, scene)}`
    try {
      await navigator.clipboard.writeText(link)
      window.history.replaceState(null, '', link)
      setShared(true)
      setTimeout(() => setShared(false), 1800)
    } catch {}
  }

  return (
    <section ref={section} id="motion" aria-labelledby="motion-title" className="scroll-mt-20 bg-[#070b09] py-12 text-white [color-scheme:dark] lg:py-16">
      <div className="mx-auto w-full max-w-[1680px] px-3 sm:px-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-1">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--at-lime)]">Motion studio · live</p>
            <h2 id="motion-title" className="at-serif mt-3 text-[clamp(34px,4.6vw,62px)] leading-[0.95]">
              Give your interface a <em className="text-[var(--at-lime)]">pulse</em>.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-white/60">
            Every Sitecraft component moves with the same five numbers. Change them here, then play: type kinetic letters, sweep a field of dots, send ripples, compose your own scene. Take the CSS, Tailwind or Motion code with you.
          </p>
        </header>

        <div className="flex flex-col rounded-3xl bg-[#0d1410] p-2 ring-1 ring-white/10 shadow-[0_60px_120px_-60px_rgb(0,0,0)] lg:min-h-[760px] lg:flex-row">
          <nav aria-label="Motion tools" className="flex shrink-0 gap-1 overflow-x-auto p-1 lg:w-12 lg:flex-col lg:overflow-visible">
            {TABS.map(([key, label]) => (
              <Tool key={key} icon={key === 'export' ? 'code' : key} label={label} tip="right" active={key === 'export' ? exportOpen : tab === key} onClick={() => (key === 'export' ? setExportOpen(!exportOpen) : setTab(tab === key ? null : key))} />
            ))}
          </nav>

          {tab && (
            <aside aria-label={TABS.find(([key]) => key === tab)[1]} className="max-h-[46vh] shrink-0 overflow-y-auto rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10 lg:mr-2 lg:max-h-none lg:w-[21rem]">
              {tab === 'presets' && (
                <>
                  <h3 className="text-sm font-semibold">Presets</h3>
                  <p className="mb-4 mt-0.5 text-xs text-white/45">A feel in one click. Then fine-tune it.</p>
                  <ul className="grid gap-2">
                    {Object.entries(PRESETS).map(([id, preset]) => (
                      <li key={id}>
                        <button type="button" aria-pressed={tokens.preset === id} onClick={() => choosePreset(id)} className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left transition ${FOCUS} ${tokens.preset === id ? 'bg-[var(--at-lime)] text-[var(--at-ink)]' : 'bg-white/[0.05] text-white hover:bg-white/10'}`}>
                          <span className="text-sm font-semibold">{preset.label}</span>
                          <span className={`font-mono text-[11px] ${tokens.preset === id ? 'text-[var(--at-ink)]/70' : 'text-white/45'}`}>{preset.duration}ms · {EASINGS[preset.ease].label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {tab === 'curve' && (
                <>
                  <h3 className="text-sm font-semibold">Easing curve</h3>
                  <p className="mb-3 mt-0.5 text-xs text-white/45">Drag the two dots, or focus one and use the arrow keys.</p>
                  <CurveEditor curve={tokens.curve} onChange={customCurve} />
                  <p className="mt-2 break-all rounded-lg bg-black/30 p-2 font-mono text-[11px] text-white/70">{bezier(tokens.curve)}</p>
                  <div className="ms-track mt-4 rounded-full bg-white/[0.06] p-1" style={vars} aria-hidden="true">
                    <span key={run} className="ms-dot block size-4 rounded-full bg-[var(--at-lime)]" />
                  </div>
                  <ul className="mt-4 grid gap-1">
                    {Object.entries(EASINGS).map(([id, ease]) => (
                      <li key={id}>
                        <button type="button" aria-pressed={tokens.ease === id} onClick={() => chooseEase(id)} className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${FOCUS} ${tokens.ease === id ? 'bg-white/15 text-white' : 'text-white/60 hover:bg-white/10'}`}>
                          {ease.label}
                          <span className="block text-[11px] text-white/40">{ease.note}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {tab === 'timing' && (
                <>
                  <h3 className="text-sm font-semibold">Timing</h3>
                  <p className="mb-4 mt-0.5 text-xs text-white/45">The four numbers behind every effect.</p>
                  <div className="space-y-5">
                    <Slider label="Duration" min={80} max={2000} step={10} unit="ms" value={tokens.duration} onChange={(value) => tune({ duration: value })} />
                    <Slider label="Stagger" min={0} max={300} step={5} unit="ms" value={tokens.stagger} onChange={(value) => tune({ stagger: value })} />
                    <Slider label="Distance" min={0} max={96} step={2} unit="px" value={tokens.distance} onChange={(value) => tune({ distance: value })} />
                    <Slider label="Blur" min={0} max={20} step={1} unit="px" value={tokens.blur} onChange={(value) => tune({ blur: value })} />
                  </div>
                  <button type="button" onClick={() => choosePreset('editorial')} className={`mt-6 inline-flex items-center gap-2 text-xs text-white/50 hover:text-white ${FOCUS}`}><Icon name="reset" className="size-3.5" /> Reset to default</button>
                </>
              )}
            </aside>
          )}

          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex flex-wrap items-center gap-1 px-1 pb-2 pt-1">
              <div role="tablist" aria-label="Scene" className="mr-2 flex max-w-full gap-1 overflow-x-auto rounded-xl bg-black/30 p-1 ring-1 ring-white/10">
                {SCENES.map(([key, label]) => (
                  <button key={key} type="button" role="tab" aria-selected={scene === key} onClick={() => { setScene(key); replay() }} className={`shrink-0 rounded-lg px-3 py-1.5 text-xs transition ${FOCUS} ${scene === key ? 'bg-white font-semibold text-black' : 'text-white/60 hover:text-white'}`}>{label}</button>
                ))}
              </div>
              <p className="mr-auto hidden font-mono text-[11px] text-white/45 2xl:block">
                {tokens.preset === 'custom' ? 'Custom' : PRESETS[tokens.preset].label} · {tokens.duration}ms · stagger {tokens.stagger}ms · {tokens.distance}px
              </p>
              <span className="mr-auto 2xl:hidden" />
              <Tool icon={shared ? 'check' : 'share'} label={shared ? 'Link copied' : 'Copy share link'} active={shared} onClick={share} />
              <Tool icon="replay" label="Replay" onClick={replay} />
              <Tool icon="slow" label="Slow motion (4×)" active={slow} onClick={() => setSlow(!slow)} />
              <Tool icon="access" label="Preview reduced motion" active={reduce} onClick={() => setReduce(!reduce)} />
              <button type="button" onClick={() => setExportOpen(!exportOpen)} className={`ml-1 inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-sm font-semibold text-black transition hover:bg-[var(--at-lime)] ${FOCUS}`}>
                <Icon name="code" /> Export
              </button>
            </div>

            <div className={`ms-stage relative flex-1 overflow-hidden rounded-2xl bg-[#161e19] p-3 ring-1 ring-white/10 sm:p-4 ${reduce ? 'ms-reduce' : ''}`} style={vars}>
              {scene === 'gallery' && (
                <div key={run} className="grid h-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-3">
                  <Card title="Headline reveal" note="mask + stagger" className="sm:col-span-2 lg:col-span-2"><Headline /></Card>
                  <Card title="Line draw" note="path length"><Chart /></Card>
                  <Card title="Staggered cards" note="pop + stagger"><Cards /></Card>
                  <Card title="Magnetic button" note="pointer"><Magnetic /></Card>
                  <Card title="Spotlight lift" note="hover"><Spotlight /></Card>
                  <Card title="Marquee" note="linear, pauses on hover" className="sm:col-span-2 lg:col-span-2"><Marquee /></Card>
                  <Card title="Toast" note="enter / exit"><Toast run={run} /></Card>
                </div>
              )}
              {scene === 'type' && <TypeScene run={run} />}
              {scene === 'garden' && <GardenScene run={run} />}
              {scene === 'ripples' && <RippleScene run={run} />}
              {scene === 'trail' && <TrailScene run={run} />}
              {scene === 'depth' && <DepthScene run={run} />}
              {scene === 'micro' && <MicroScene />}
              {scene === 'compose' && <ComposeScene run={run} />}

              {exportOpen && (
                <section aria-label="Export motion tokens" className="absolute inset-x-3 bottom-3 z-30 flex max-h-[70%] flex-col overflow-hidden rounded-2xl bg-[#070b09]/95 ring-1 ring-white/15 backdrop-blur-xl">
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 px-3 py-2">
                    {[['css', 'CSS'], ['tailwind', 'Tailwind v3'], ['motion', 'Motion (React)'], ...(sceneSource ? [['scene', 'This scene']] : [])].map(([key, label]) => (
                      <button key={key} type="button" aria-pressed={activeExport === key} onClick={() => setExportTab(key)} className={`rounded-md px-2.5 py-1.5 font-mono text-xs ${FOCUS} ${activeExport === key ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'}`}>{label}</button>
                    ))}
                    <div className="ml-auto flex items-center gap-1">
                      <Tool icon={copied ? 'check' : 'copy'} label={copied ? 'Copied' : 'Copy'} onClick={copy} active={copied} />
                      <Tool icon="x" label="Close" onClick={() => setExportOpen(false)} />
                    </div>
                  </div>
                  <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-white/85"><code>{code}</code></pre>
                </section>
              )}
            </div>
          </div>
        </div>

        <p className="mt-4 px-1 text-xs text-white/40">
          Effects use CSS and small pointer handlers, no animation library. Exports target plain CSS, Tailwind and <a href="https://motion.dev" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">Motion</a> (MIT). Reduced-motion preferences are respected everywhere.
        </p>
      </div>
    </section>
  )
}