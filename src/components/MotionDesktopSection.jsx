'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { BASE_CSS, DESKTOP } from '@data/motion/desktop'
import { listThemes, previewVars } from '@util/lib/themes'
import { springEasing } from '@util/lib/motion-spring'

import '@style/atelier.css'
import '@style/desktop-section.css'

/* ------------------------------------------------------------------------------------------
   Desktop section: original, interactive desktop-style effects. Each card is live (hover, click,
   type, drag) and hands over its code (HTML + CSS + script that runs on its own, themed and tuned
   as currently selected) and the prompt it was made from. Everything comes from
   src/data/motion/desktop.js.
------------------------------------------------------------------------------------------ */

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]'
const VARS = ['--card', '--foreground', '--background', '--primary', '--primary-foreground', '--radius', '--wc', '--wc2']
// wallpapers are independent of the theme: pick one and every preview gets its own backdrop
const WALLS = [
  { id: '', label: 'Theme', c: null, c2: null },
  { id: 'aurora', label: 'Aurora', c: '#5fbf6a', c2: '#4f6bff' },
  { id: 'ember', label: 'Ember', c: '#ff7a45', c2: '#c026d3' },
  { id: 'ocean', label: 'Ocean', c: '#22b8cf', c2: '#3b5bdb' },
  { id: 'orchid', label: 'Orchid', c: '#c084fc', c2: '#f472b6' },
  { id: 'sand', label: 'Sand', c: '#e9c46a', c2: '#e76f51' },
  { id: 'slate', label: 'Slate', c: '#94a3b8', c2: '#475569' },
]

function codeFor(item, style) {
  const root = [...VARS.filter((key) => style[key]).map((key) => `  ${key}: ${style[key]};`), `  --sp: ${style['--sp']};`, `  --m-dur: ${style['--m-dur']};`, `  --m-stagger: ${style['--m-stagger']};`, '  --m-dist: 28px;', '  --m-blur: 6px;'].join('\n')
  return `<!-- ${item.title} · interactive, plain HTML, CSS and a little JavaScript, no library -->
<style>
.dk-root {
${root}
}
${BASE_CSS.trim()}
.dk-wall { aspect-ratio: 16 / 10; min-height: 300px; border-radius: 20px; }
${item.css.trim()}
</style>

<div class="dk-root"><div class="dk-wall" data-dk="${item.id}">${item.html}</div></div>

<script>
document.querySelectorAll('[data-dk="${item.id}"]').forEach(function (root) {
${item.js.trim()}
})
</script>
`
}

function promptFor(item) {
  return `Build an interactive "${item.title}" effect in plain HTML, CSS and a little vanilla JavaScript, with no animation library. It is a desktop-style interaction in the spirit of a modern desktop operating system. Do not copy any vendor's artwork, icons or names.

What it looks like and does: ${item.spec}

Requirements:
- Frosted-glass surfaces (backdrop-filter blur and saturate), hairline edges, soft layered shadows, squircle corners.
- Take colours only from CSS variables so it can be re-themed: --card, --foreground, --background, --primary and --primary-foreground.
- Take timing from variables too: --m-dur (base duration), --m-stagger (delay between items), --m-dist (travel distance), --m-blur, and --sp for spring easing, a CSS linear() easing.
- Spring physics for anything that settles. Animate transform, opacity and filter wherever possible, and keep it at 60fps.
- Keyboard accessible: real buttons and inputs, visible focus, aria labels. Respect prefers-reduced-motion.
- Output one HTML snippet with a <style> block and a <script> block that cleans up after itself.`
}

function wallVars(id, custom) {
  if (custom) return { '--wc': custom, '--wc2': `color-mix(in oklab, ${custom} 40%, #5b6cff)` }
  const w = WALLS.find((x) => x.id === id)
  return w && w.c ? { '--wc': w.c, '--wc2': w.c2 } : {}
}

function Demo({ item }) {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return undefined
    let cleanup
    try {
      cleanup = new Function('root', item.js)(root)
    } catch (error) {
      console.error(`Desktop demo "${item.id}" failed`, error)
    }
    return () => { if (typeof cleanup === 'function') cleanup() }
  }, [item])
  return <div ref={ref} className="dk-wall dk-stagewall" data-dk={item.id} dangerouslySetInnerHTML={{ __html: item.html }} />
}

export default function MotionDesktopSection() {
  const themes = useMemo(() => listThemes(), [])
  const [themeId, setThemeId] = useState(themes.find((t) => t.id === 'sitecraft')?.id ?? themes[0].id)
  const [mode, setMode] = useState('light')
  const [bounce, setBounce] = useState(0.55)
  const [speed, setSpeed] = useState(900)
  const [accent, setAccent] = useState('')
  const [wall, setWall] = useState('')
  const [wallCustom, setWallCustom] = useState('')
  const [done, setDone] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const theme = themes.find((t) => t.id === themeId) ?? themes[0]
  const style = useMemo(
    () => ({ ...previewVars(theme.styles, mode, accent ? { primary: accent } : {}), ...wallVars(wall, wallCustom), '--sp': springEasing(bounce), '--m-dur': `${speed}ms`, '--m-stagger': `${Math.round(speed / 10)}ms`, '--m-dist': '28px', '--m-blur': '6px' }),
    [theme, mode, accent, bounce, speed, wall, wallCustom]
  )

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text)
      setDone(key)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setDone(''), 1600)
    } catch {}
  }

  return (
    <section id="desktop" aria-labelledby="desktop-title" className="relative scroll-mt-20 bg-[#070b09] py-20 text-white [color-scheme:dark] sm:py-28">
      <style dangerouslySetInnerHTML={{ __html: `${BASE_CSS}\n${DESKTOP.map((item) => item.css).join('\n')}` }} />
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <header className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--at-lime)]">Motion library · Desktop</p>
            <h2 id="desktop-title" className="at-serif mt-4 text-[clamp(38px,5.4vw,72px)] leading-[0.98]">The desktop, <em className="text-[var(--at-lime)]">re-felt</em>.</h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-white/60 lg:justify-self-end">
            {DESKTOP.length} live interactions with the weight and polish of a great operating system. Touch them, retheme them, then copy the code or the prompt that made each one.
          </p>
        </header>

        <div className="mt-10 flex flex-wrap items-center gap-2 rounded-2xl bg-white/[0.04] p-3 text-xs text-white/70 ring-1 ring-white/10">
          <label className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Theme</span>
            <select value={themeId} onChange={(event) => setThemeId(event.target.value)} className={`max-w-[11rem] rounded-lg bg-black/40 px-2.5 py-1.5 text-white ring-1 ring-white/15 ${FOCUS}`}>
              {themes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
          <div className="flex rounded-lg bg-black/30 p-0.5 ring-1 ring-white/10" role="group" aria-label="Mode">
            {['light', 'dark'].map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`rounded-md px-2.5 py-1 capitalize ${FOCUS} ${mode === m ? 'bg-white text-black' : 'text-white/60 hover:text-white'}`}>{m}</button>
            ))}
          </div>
          <div className="flex items-center gap-2" role="group" aria-label="Desktop wallpaper">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Wallpaper</span>
            <div className="flex items-center gap-1.5">
              {WALLS.map((w) => (
                <button key={w.id || 'theme'} type="button" title={w.label} aria-label={`${w.label} wallpaper`} aria-pressed={!wallCustom && wall === w.id} onClick={() => { setWall(w.id); setWallCustom('') }}
                  className={`h-6 w-6 rounded-full ring-1 ring-white/25 transition-transform hover:scale-110 ${FOCUS} ${!wallCustom && wall === w.id ? 'scale-110 ring-2 ring-white' : ''}`}
                  style={{ background: w.c ? `linear-gradient(135deg, ${w.c}, ${w.c2})` : 'conic-gradient(from 90deg, var(--at-lime), #4f6bff, #c084fc, var(--at-lime))' }} />
              ))}
              <input type="color" value={wallCustom || '#5fbf6a'} onChange={(event) => setWallCustom(event.target.value)} className="h-6 w-7 cursor-pointer rounded bg-transparent" aria-label="Custom wallpaper colour" />
            </div>
          </div>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Bounce</span>
            <input type="range" min="0" max="1" step="0.05" value={bounce} onChange={(event) => setBounce(Number(event.target.value))} className="w-24 accent-[var(--at-lime)]" aria-label="Spring bounce" />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Speed</span>
            <input type="range" min="400" max="1800" step="50" value={2200 - speed} onChange={(event) => setSpeed(2200 - Number(event.target.value))} className="w-24 accent-[var(--at-lime)]" aria-label="Speed" />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Accent</span>
            <input type="color" value={accent || '#d7f26b'} onChange={(event) => setAccent(event.target.value)} className="h-7 w-9 cursor-pointer rounded bg-transparent" aria-label="Accent colour" />
            {accent && <button type="button" onClick={() => setAccent('')} className={`rounded px-1.5 py-1 text-white/50 hover:text-white ${FOCUS}`}>Theme</button>}
          </label>
        </div>

        <div className="dk-root mt-5 grid grid-cols-1 gap-5 md:grid-cols-2" style={style}>
          {DESKTOP.map((item) => (
            <figure key={item.id} className="dk-card" aria-label={item.title}>
              <Demo item={item} />
              <figcaption className="dk-cap">
                <div className="min-w-0">
                  <p className="dk-cap-title"><b>{String(item.n).padStart(2, '0')}</b> {item.title}</p>
                  <p className="dk-cap-blurb">{item.blurb}</p>
                </div>
                <div className="dk-cap-actions">
                  <button type="button" onClick={() => copy(codeFor(item, style), `c${item.id}`)} aria-label={`Copy code for ${item.title}`} className={FOCUS}>{done === `c${item.id}` ? 'Copied' : 'Code'}</button>
                  <button type="button" onClick={() => copy(promptFor(item), `p${item.id}`)} aria-label={`Copy prompt for ${item.title}`} title="Copy the prompt that made this" className={FOCUS}>{done === `p${item.id}` ? 'Copied' : 'Prompt'}</button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-5 text-xs text-white/40">Original work, inspired by the feel of desktop interfaces. No vendor artwork or code. Plain HTML, CSS and JavaScript, and it follows reduced-motion settings.</p>
      </div>
    </section>
  )
}