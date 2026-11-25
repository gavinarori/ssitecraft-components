'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { BASE_CSS, GOO_SVG, LOOPS } from '@data/motion/loops'
import { listThemes, previewVars } from '@util/lib/themes'
import { springEasing } from '@util/lib/motion-spring'

import '@style/atelier.css'
import '@style/loops-section.css'

/* ------------------------------------------------------------------------------------------
   Loops section: a wall of looping animations. Every card can hand over its code (HTML + CSS that
   runs on its own, with the current theme colours and timing filled in) and the prompt it was made
   from. Everything on the page is generated from src/data/motion/loops.js.
------------------------------------------------------------------------------------------ */

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]'
const SNIPPET_BASE = `.lp-root { --T: calc(var(--m-dur) * 3.4); --ink: var(--foreground); --acc: var(--primary); --dim: color-mix(in oklab, var(--foreground) 20%, transparent); }
.lp-root [class^='lp-'] i, .lp-root [class^='lp-'] b { display: block; }
.lp-demo { display: grid; place-items: center; min-height: 180px; padding: 24px; border-radius: 20px; background: var(--card); color: var(--ink); }
@media (prefers-reduced-motion: reduce) { .lp-root *, .lp-root *::before, .lp-root *::after { animation: none !important; } }`

const VARS = ['--card', '--foreground', '--primary', '--radius', '--font-serif']

function codeFor(loop, style) {
  const root = [...VARS.map((key) => `  ${key}: ${style[key]};`), `  --sp: ${style['--sp']};`, `  --m-dur: ${style['--m-dur']};`, `  --m-stagger: ${style['--m-stagger']};`, `  --m-dist: 28px;`].join('\n')
  const property = loop.css.includes('--lp-n') ? "@property --lp-n { syntax: '<integer>'; inherits: true; initial-value: 0; }\n" : ''
  return `<!-- ${loop.title} · looping, plain HTML and CSS, no library -->
${loop.goo ? `${GOO_SVG}\n` : ''}<style>
.lp-root {
${root}
}
${property}${SNIPPET_BASE}

${loop.css}
</style>

<div class="lp-root"><div class="lp-demo" aria-hidden="true">${loop.html}</div></div>
`
}

function promptFor(loop) {
  return `Build a looping CSS animation called "${loop.title}" in plain HTML and CSS, with no animation library.

What it looks like: ${loop.spec}

Requirements:
- Monochrome and geometric. Take colours only from CSS variables so it can be re-themed: --card (surface), --foreground (shapes), --primary (accent).
- Take timing from variables too: --m-dur (base duration), --m-stagger (delay between items), --m-dist (travel distance), and --sp for spring easing, a CSS linear() easing.
- Spring or elastic easing with a little overshoot. Hold at rest for a beat, then loop seamlessly.
- Animate only transform, opacity, filter and colour where possible.
- Respect prefers-reduced-motion by disabling the animation.
- Output one HTML snippet with a <style> block.`
}

export default function MotionLoopsSection() {
  const themes = useMemo(() => listThemes(), [])
  const [themeId, setThemeId] = useState(themes.find((t) => t.id === 'sitecraft')?.id ?? themes[0].id)
  const [mode, setMode] = useState('light')
  const [bounce, setBounce] = useState(0.55)
  const [speed, setSpeed] = useState(900)
  const [accent, setAccent] = useState('')
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const theme = themes.find((t) => t.id === themeId) ?? themes[0]
  const style = useMemo(
    () => ({ ...previewVars(theme.styles, mode, accent ? { primary: accent } : {}), '--sp': springEasing(bounce), '--m-dur': `${speed}ms`, '--m-stagger': `${Math.round(speed / 10)}ms`, '--m-dist': '28px' }),
    [theme, mode, accent, bounce, speed]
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
    <section id="loops" aria-labelledby="loops-title" className="relative scroll-mt-20 bg-[#070b09] py-20 text-white [color-scheme:dark] sm:py-28">
      <style dangerouslySetInnerHTML={{ __html: `${BASE_CSS}\n${LOOPS.map((loop) => loop.css).join('\n')}` }} />
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <header className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--at-lime)]">Motion library · Loops</p>
            <h2 id="loops-title" className="at-serif mt-4 text-[clamp(38px,5.4vw,72px)] leading-[0.98]">Small things that <em className="text-[var(--at-lime)]">breathe</em>.</h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-white/60 lg:justify-self-end">
            {LOOPS.length} looping animations in plain HTML and CSS. Pick a theme, tune the spring, then copy the code or the prompt that made it. More land every week.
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
          <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} className={`ml-auto rounded-lg px-3 py-1.5 ${FOCUS} ${paused ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}>{paused ? 'Resume' : 'Pause'}</button>
        </div>

        <div dangerouslySetInnerHTML={{ __html: GOO_SVG }} />
        <div className={`lp-root mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4 ${paused ? 'lp-paused' : ''}`} style={style}>
          {LOOPS.map((loop) => (
            <figure key={loop.id} className="lp-card group" aria-label={loop.title}>
              <div className="lp-stage" aria-hidden="true" dangerouslySetInnerHTML={{ __html: loop.html }} />
              <figcaption className="lp-label"><b>{String(loop.n).padStart(2, '0')}</b> {loop.title}</figcaption>
              <div className="lp-actions">
                <button type="button" onClick={() => copy(codeFor(loop, style), `c${loop.id}`)} aria-label="Copy code" title="Copy code" className={FOCUS}>{done === `c${loop.id}` ? 'Copied' : 'Code'}</button>
                <button type="button" onClick={() => copy(promptFor(loop), `p${loop.id}`)} aria-label="Copy prompt" title="Copy the prompt that made this" className={FOCUS}>{done === `p${loop.id}` ? 'Copied' : 'Prompt'}</button>
              </div>
            </figure>
          ))}
        </div>
        <p className="mt-5 text-xs text-white/40">Free to use in your own projects. The code is plain HTML and CSS and follows reduced-motion settings.</p>
      </div>
    </section>
  )
}