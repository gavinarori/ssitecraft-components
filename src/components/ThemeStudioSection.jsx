'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { formatHex, parse, wcagContrast } from 'culori'

import {
  defaultThemeId,
  generateCss,
  generateTailwindConfig,
  getTheme,
  googleFontsHref,
  listThemes,
  previewVars,
  registryUrl,
  tweakcnEditorUrl,
} from '@util/lib/themes'

import ThemePreview from '@component/ThemePreview'

import '@style/atelier.css'

/* ------------------------------------------------------------------------------------------
   Theme studio: a full-width section for the landing page.
   Left: a rail of icon tools (name shows on hover). Middle: the active tool's panel.
   Right: a large live preview of a whole site. Everything is non-destructive: edits are layered
   over the chosen theme, with undo / redo, reset and "hold to compare with the original".
------------------------------------------------------------------------------------------ */

const ICONS = {
  themes: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  colors: 'M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A3.6 3.6 0 0 0 21 11 9 9 0 0 0 12 3z M7.5 11h.01 M10 7.5h.01 M14.5 7.5h.01',
  type: 'M4 7V5h16v2 M9 19h6 M12 5v14',
  shape: 'M4 20V10a6 6 0 0 1 6-6h10',
  generate: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z',
  import: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
  code: 'M8 8l-5 4 5 4 M16 8l5 4-5 4 M14 5l-4 14',
  undo: 'M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3',
  reset: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  monitor: 'M3 4h18v12H3z M8 20h8 M12 16v4',
  tablet: 'M6 2h12v20H6z M11 18h2',
  phone: 'M8 2h8v20H8z M11 18h2',
  expand: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5',
  collapse: 'M9 4v5H4 M15 4v5h5 M9 20v-5H4 M15 20v-5h5',
  shuffle: 'M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5',
  prev: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  download: 'M12 4v12 M7 11l5 5 5-5 M4 20h16',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12 M18 6 6 18',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5',
}

const Icon = ({ name, className = 'size-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]'

/** Icon button with a name that appears on hover / keyboard focus. */
function Tool({ icon, label, onClick, active, disabled, tip = 'bottom', hold, children, className = '' }) {
  const holdProps = hold ? { onPointerDown: hold[0], onPointerUp: hold[1], onPointerLeave: hold[1], onPointerCancel: hold[1] } : {}
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      onClick={onClick}
      {...holdProps}
      className={`group relative grid h-9 min-w-9 shrink-0 place-items-center rounded-lg px-2 transition disabled:cursor-not-allowed disabled:opacity-30 ${FOCUS} ${active ? 'bg-[var(--at-lime)] text-[var(--at-ink)]' : 'text-white/70 hover:bg-white/10 hover:text-white'} ${className}`}
    >
      {icon ? <Icon name={icon} /> : null}
      {children}
      <span role="tooltip" className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-black px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg ring-1 ring-white/15 transition group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:hidden ${tip === 'right' ? 'left-full top-1/2 ml-2 -translate-y-1/2' : 'left-1/2 top-full mt-2 -translate-x-1/2'}`}>
        {label}
      </span>
    </button>
  )
}

const Bar = () => <span className="mx-1 h-5 w-px shrink-0 bg-white/10" aria-hidden="true" />

/* ---------- colour helpers ---------- */

const toHex = (value) => {
  try {
    return formatHex(parse(value)) || '#000000'
  } catch {
    return '#000000'
  }
}
const ratio = (a, b) => {
  try {
    return wcagContrast(parse(a), parse(b))
  } catch {
    return null
  }
}

const GROUPS = [
  ['Brand', ['primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'accent', 'accent-foreground']],
  ['Surfaces', ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'muted', 'muted-foreground']],
  ['Lines', ['border', 'input', 'ring']],
  ['Status', ['destructive', 'destructive-foreground']],
  ['Charts', ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']],
  ['Sidebar', ['sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground', 'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring']],
]
const COLOR_KEYS = GROUPS.flatMap(([, keys]) => keys)
const PAIRS = {}
for (const key of COLOR_KEYS) {
  if (key.endsWith('-foreground')) {
    const base = key.slice(0, -'-foreground'.length)
    PAIRS[key] = base
    PAIRS[base] = key
  }
}
PAIRS.background = 'foreground'
PAIRS.foreground = 'background'

const SHARED = ['radius', 'font-sans', 'font-serif', 'font-mono', 'letter-spacing', 'shadow-color', 'shadow-opacity', 'shadow-blur', 'shadow-spread', 'shadow-offset-x', 'shadow-offset-y']

const FONTS = {
  'font-sans': ['Inter', 'DM Sans', 'Geist', 'Poppins', 'Plus Jakarta Sans', 'Manrope', 'Outfit', 'Space Grotesk', 'Montserrat', 'Open Sans', 'Roboto', 'Work Sans'].map((n) => [n, `'${n}', ui-sans-serif, system-ui, sans-serif`]),
  'font-serif': ['Playfair Display', 'Merriweather', 'Lora', 'Fraunces', 'DM Serif Display', 'Source Serif 4', 'Libre Baskerville', 'Cormorant Garamond'].map((n) => [n, `'${n}', ui-serif, Georgia, serif`]),
  'font-mono': ['JetBrains Mono', 'Fira Code', 'IBM Plex Mono', 'Space Mono', 'Roboto Mono', 'Source Code Pro', 'Geist Mono'].map((n) => [n, `'${n}', ui-monospace, monospace`]),
}

const SHADOW_PRESETS = {
  None: { 'shadow-opacity': '0', 'shadow-blur': '0px', 'shadow-spread': '0px', 'shadow-offset-x': '0px', 'shadow-offset-y': '0px' },
  Crisp: { 'shadow-opacity': '0.18', 'shadow-blur': '2px', 'shadow-spread': '0px', 'shadow-offset-x': '0px', 'shadow-offset-y': '1px', 'shadow-color': 'oklch(0 0 0)' },
  Soft: { 'shadow-opacity': '0.12', 'shadow-blur': '18px', 'shadow-spread': '0px', 'shadow-offset-x': '0px', 'shadow-offset-y': '6px', 'shadow-color': 'oklch(0 0 0)' },
  Hard: { 'shadow-opacity': '1', 'shadow-blur': '0px', 'shadow-spread': '0px', 'shadow-offset-x': '4px', 'shadow-offset-y': '4px', 'shadow-color': 'oklch(0 0 0)' },
}

/** A whole palette (light + dark) from one hue, a vibrance and a neutral tint. */
function paletteFrom(h, c, t) {
  const hue = (n) => (h + n) % 360
  const light = {
    background: `oklch(0.985 ${t} ${h})`, foreground: `oklch(0.21 ${t * 2} ${h})`,
    card: `oklch(1 ${t / 2} ${h})`, 'card-foreground': `oklch(0.21 ${t * 2} ${h})`,
    popover: `oklch(1 ${t / 2} ${h})`, 'popover-foreground': `oklch(0.21 ${t * 2} ${h})`,
    primary: `oklch(0.55 ${c} ${h})`, 'primary-foreground': `oklch(0.985 0.01 ${h})`,
    secondary: `oklch(0.95 ${t * 2} ${hue(40)})`, 'secondary-foreground': `oklch(0.21 ${t * 2} ${h})`,
    muted: `oklch(0.955 ${t * 1.5} ${h})`, 'muted-foreground': `oklch(0.5 ${t * 2} ${h})`,
    accent: `oklch(0.94 ${c * 0.3} ${hue(60)})`, 'accent-foreground': `oklch(0.21 ${t * 2} ${h})`,
    border: `oklch(0.905 ${t * 1.5} ${h})`, input: `oklch(0.905 ${t * 1.5} ${h})`, ring: `oklch(0.65 ${c * 0.8} ${h})`,
    sidebar: `oklch(0.97 ${t} ${h})`, 'sidebar-foreground': `oklch(0.21 ${t * 2} ${h})`, 'sidebar-primary': `oklch(0.55 ${c} ${h})`, 'sidebar-primary-foreground': `oklch(0.985 0.01 ${h})`,
    'sidebar-accent': `oklch(0.94 ${c * 0.3} ${hue(60)})`, 'sidebar-accent-foreground': `oklch(0.21 ${t * 2} ${h})`, 'sidebar-border': `oklch(0.905 ${t * 1.5} ${h})`, 'sidebar-ring': `oklch(0.65 ${c * 0.8} ${h})`,
  }
  const dark = {
    background: `oklch(0.16 ${t} ${h})`, foreground: `oklch(0.96 ${t / 2} ${h})`,
    card: `oklch(0.2 ${t} ${h})`, 'card-foreground': `oklch(0.96 ${t / 2} ${h})`,
    popover: `oklch(0.23 ${t} ${h})`, 'popover-foreground': `oklch(0.96 ${t / 2} ${h})`,
    primary: `oklch(0.72 ${c} ${h})`, 'primary-foreground': `oklch(0.16 ${t} ${h})`,
    secondary: `oklch(0.27 ${t * 2} ${hue(40)})`, 'secondary-foreground': `oklch(0.96 ${t / 2} ${h})`,
    muted: `oklch(0.27 ${t} ${h})`, 'muted-foreground': `oklch(0.72 ${t * 2} ${h})`,
    accent: `oklch(0.32 ${c * 0.4} ${hue(60)})`, 'accent-foreground': `oklch(0.96 ${t / 2} ${h})`,
    border: `oklch(0.3 ${t} ${h})`, input: `oklch(0.34 ${t} ${h})`, ring: `oklch(0.6 ${c * 0.8} ${h})`,
    sidebar: `oklch(0.2 ${t} ${h})`, 'sidebar-foreground': `oklch(0.96 ${t / 2} ${h})`, 'sidebar-primary': `oklch(0.72 ${c} ${h})`, 'sidebar-primary-foreground': `oklch(0.16 ${t} ${h})`,
    'sidebar-accent': `oklch(0.32 ${c * 0.4} ${hue(60)})`, 'sidebar-accent-foreground': `oklch(0.96 ${t / 2} ${h})`, 'sidebar-border': `oklch(0.3 ${t} ${h})`, 'sidebar-ring': `oklch(0.6 ${c * 0.8} ${h})`,
  }
  for (let i = 0; i < 5; i += 1) {
    light[`chart-${i + 1}`] = `oklch(0.68 ${Math.min(c, 0.2)} ${hue(i * 72)})`
    dark[`chart-${i + 1}`] = `oklch(0.74 ${Math.min(c, 0.2)} ${hue(i * 72)})`
  }
  return { light, dark }
}

/** Reads a pasted globals.css (:root / .dark blocks, Tailwind v3 or v4) into token overrides. */
function parseCss(text) {
  const out = { light: {}, dark: {} }
  const alias = { 'shadow-x': 'shadow-offset-x', 'shadow-y': 'shadow-offset-y', 'shadow-blur': 'shadow-blur', 'shadow-spread': 'shadow-spread', 'shadow-opacity': 'shadow-opacity', 'shadow-color': 'shadow-color', 'tracking-normal': 'letter-spacing' }
  let found = 0
  for (const [, selector, body] of text.matchAll(/(:root|\.dark)\s*\{([^}]*)\}/g)) {
    const target = selector === '.dark' ? out.dark : out.light
    for (const [, rawName, rawValue] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
      const key = alias[rawName] ?? rawName
      if (!COLOR_KEYS.includes(key) && !SHARED.includes(key)) continue
      let value = rawValue.trim()
      if (/^[\d.]+\s+[\d.]+%\s+[\d.]+%$/.test(value)) value = `hsl(${value})` // Tailwind v3 bare hsl components
      target[key] = value
      found += 1
    }
  }
  return found ? out : null
}

const EMPTY = { light: {}, dark: {} }
const count = (edits) => Object.keys(edits.light).length + Object.keys(edits.dark).length

/* ---------- panels ---------- */

function Slider({ label, value, min, max, step, onChange, format }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs text-white/60">
        {label}
        <span className="font-mono tabular-nums text-white/80">{format ? format(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-1.5 w-full accent-[var(--at-lime)]" />
    </label>
  )
}

function ColorRow({ token, value, edited, pairValue, pairToken, onChange, onReset }) {
  const contrast = pairValue ? ratio(value, pairValue) : null
  const grade = contrast == null ? null : contrast >= 7 ? 'AAA' : contrast >= 4.5 ? 'AA' : contrast >= 3 ? 'AA large' : 'Low'
  return (
    <li className="flex items-center gap-2.5">
      <label className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-white/20" style={{ background: value }}>
        <input type="color" aria-label={`${token} colour`} value={toHex(value)} onChange={(event) => onChange(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </label>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-[13px] text-white">
          {token}
          {edited && <i className="size-1.5 rounded-full bg-[var(--at-lime)]" title="Edited" />}
        </p>
        <input
          key={value}
          defaultValue={value}
          aria-label={`${token} value`}
          spellCheck={false}
          onBlur={(event) => event.target.value !== value && parse(event.target.value) && onChange(event.target.value.trim())}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          className={`w-full truncate bg-transparent font-mono text-[11px] text-white/50 outline-none focus:text-white ${FOCUS}`}
        />
      </div>
      {grade && (
        <span title={`Contrast with ${pairToken}: ${contrast.toFixed(2)}:1`} className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${grade === 'Low' ? 'bg-red-500/20 text-red-300' : 'bg-white/10 text-white/70'}`}>
          {grade}
        </span>
      )}
      {edited && (
        <button type="button" onClick={onReset} aria-label={`Reset ${token}`} className={`grid size-6 shrink-0 place-items-center rounded-md text-white/40 hover:bg-white/10 hover:text-white ${FOCUS}`}>
          <Icon name="x" className="size-3.5" />
        </button>
      )}
    </li>
  )
}

const PanelTitle = ({ children, hint }) => (
  <div className="mb-4">
    <h3 className="text-sm font-semibold text-white">{children}</h3>
    {hint ? <p className="mt-0.5 text-xs text-white/45">{hint}</p> : null}
  </div>
)

/* ---------- main ---------- */

const TABS = [
  ['themes', 'Themes'],
  ['colors', 'Colours'],
  ['type', 'Typography'],
  ['shape', 'Shape & shadow'],
  ['generate', 'Generate palette'],
  ['import', 'Import CSS'],
]
const DEVICES = [['desktop', 'monitor', 'Desktop', '100%'], ['tablet', 'tablet', 'Tablet', '820px'], ['phone', 'phone', 'Phone', '390px']]
const defaultFormat = (tailwind) => (tailwind === '3' ? 'hsl' : 'oklch')

export default function ThemeStudioSection() {
  const themes = useMemo(() => listThemes(), [])
  const [tab, setTab] = useState('themes')
  const [mode, setMode] = useState('light')
  const [device, setDevice] = useState('desktop')
  const [focus, setFocus] = useState(false)
  const [peek, setPeek] = useState(false)
  const [query, setQuery] = useState('')
  const [exportOpen, setExportOpen] = useState(false)
  const [exportTab, setExportTab] = useState('css')
  const [tailwind, setTailwind] = useState('4')
  const [format, setFormat] = useState('oklch')
  const [copied, setCopied] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const [gen, setGen] = useState({ h: 160, c: 0.15, t: 0.01 })

  // history: current state + undo / redo stacks. Slider drags share a key so they collapse into one step.
  const [hist, setHist] = useState({ cur: { id: defaultThemeId, edits: EMPTY }, past: [], future: [], key: null, at: 0 })
  const { id, edits } = hist.cur
  const commit = useCallback((next, key = null) => {
    setHist((s) => {
      const now = Date.now()
      if (key && s.key === key && now - s.at < 800) return { ...s, cur: next, at: now, future: [] }
      return { cur: next, past: [...s.past.slice(-99), s.cur], future: [], key, at: now }
    })
  }, [])
  const undo = () => setHist((s) => (s.past.length ? { cur: s.past[s.past.length - 1], past: s.past.slice(0, -1), future: [s.cur, ...s.future], key: null, at: 0 } : s))
  const redo = () => setHist((s) => (s.future.length ? { cur: s.future[0], past: [...s.past, s.cur], future: s.future.slice(1), key: null, at: 0 } : s))

  const theme = getTheme(id)
  const styles = useMemo(
    () => ({ light: { ...theme.styles.light, ...edits.light }, dark: { ...theme.styles.dark, ...edits.dark } }),
    [theme, edits],
  )
  const shown = peek ? theme.styles : styles
  const vars = useMemo(() => previewVars(shown, mode), [shown, mode])
  const edited = count(edits)

  const setTokens = (patch, { both = false, key = null } = {}) => {
    const next = { light: { ...edits.light }, dark: { ...edits.dark } }
    for (const [name, value] of Object.entries(patch)) {
      if (both || SHARED.includes(name)) {
        next.light[name] = value
        next.dark[name] = value
      } else next[mode][name] = value
    }
    commit({ id, edits: next }, key)
  }
  const unsetToken = (name) => {
    const next = { light: { ...edits.light }, dark: { ...edits.dark } }
    delete next[mode][name]
    if (SHARED.includes(name)) delete next[mode === 'light' ? 'dark' : 'light'][name]
    commit({ id, edits: next })
  }
  const chooseTheme = (nextId) => commit({ id: nextId, edits: EMPTY })
  const step = (delta) => {
    const index = themes.findIndex((item) => item.id === id)
    chooseTheme(themes[(index + delta + themes.length) % themes.length].id)
  }
  const shuffle = () => chooseTheme(themes.filter((item) => item.id !== id)[Math.floor(Math.random() * (themes.length - 1))].id)

  const applyPalette = (next, key) => {
    const merged = { light: { ...edits.light, ...next.light }, dark: { ...edits.dark, ...next.dark } }
    commit({ id, edits: merged }, key)
  }
  const randomize = () => {
    const next = { h: Math.floor(Math.random() * 360), c: 0.1 + Math.random() * 0.12, t: Math.random() * 0.03 }
    setGen(next)
    applyPalette(paletteFrom(next.h, next.c, next.t))
  }
  const tuneGenerator = (patch) => {
    const next = { ...gen, ...patch }
    setGen(next)
    applyPalette(paletteFrom(next.h, next.c, next.t), 'gen')
  }

  const runImport = () => {
    const parsed = parseCss(importText)
    if (!parsed) return setImportError('No theme variables found. Paste the :root { … } and .dark { … } blocks from a globals.css.')
    setImportError('')
    commit({ id, edits: { light: { ...edits.light, ...parsed.light }, dark: { ...edits.dark, ...parsed.dark } } })
    setTab('colors')
  }

  // theme fonts for the preview
  useEffect(() => {
    const href = googleFontsHref(styles)
    let link = document.getElementById('sc-studio-fonts')
    if (!href) return link?.remove()
    if (!link) {
      link = document.createElement('link')
      link.id = 'sc-studio-fonts'
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }
    if (link.href !== href) link.href = href
  }, [styles])

  // on phones start with the preview, not the panel
  useEffect(() => {
    if (window.innerWidth < 1024) setTab(null)
  }, [])

  // focus mode: full screen, Escape to leave
  useEffect(() => {
    if (!focus) return
    const onKey = (event) => event.key === 'Escape' && setFocus(false)
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [focus])

  // export
  const css = useMemo(() => generateCss(styles, { format, tailwind }), [styles, format, tailwind])
  const config = useMemo(() => generateTailwindConfig({ format }), [format])
  const install = !edited && registryUrl(theme) ? `npx shadcn@latest add ${registryUrl(theme)}` : null
  const code = exportTab === 'config' ? config : exportTab === 'install' ? install ?? '' : css
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = exportTab === 'config' ? 'tailwind.config.js' : `${theme.id}${edited ? '-custom' : ''}-tailwind-v${tailwind}.css`
    link.click()
    URL.revokeObjectURL(url)
  }

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return needle ? themes.filter((item) => item.label.toLowerCase().includes(needle) || item.id.includes(needle)) : themes
  }, [themes, query])

  const cur = styles[mode]
  const devWidth = DEVICES.find(([key]) => key === device)[3]
  const num = (value) => parseFloat(String(value)) || 0

  return (
    <section id="studio" aria-labelledby="studio-title" className="scroll-mt-20 bg-[#070b09] py-12 text-white [color-scheme:dark] lg:py-16">
      <div className="mx-auto w-full max-w-[1680px] px-3 sm:px-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-1">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--at-lime)]">Theme studio · live</p>
            <h2 id="studio-title" className="at-serif mt-3 text-[clamp(34px,4.6vw,62px)] leading-[0.95]">
              Make it <em className="text-[var(--at-lime)]">yours</em>, then ship it.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-white/60">
            Pick from {themes.length}+ themes, change any colour, font, radius or shadow, and watch a whole site follow. Export the CSS for Tailwind v3 or v4, ready for shadcn/ui.
          </p>
        </header>

        <div className={focus ? 'fixed inset-0 z-[80] flex flex-col bg-[#070b09] p-2 lg:flex-row' : 'flex flex-col overflow-visible rounded-3xl bg-[#0d1410] p-2 ring-1 ring-white/10 shadow-[0_60px_120px_-60px_rgb(0,0,0)] lg:h-[min(90vh,1040px)] lg:min-h-[720px] lg:flex-row'}>
          {/* ---------- rail ---------- */}
          <nav aria-label="Studio tools" className="flex shrink-0 gap-1 overflow-x-auto p-1 lg:w-12 lg:flex-col lg:overflow-visible">
            {TABS.map(([key, label]) => (
              <Tool key={key} icon={key} label={label} tip="right" active={tab === key} onClick={() => setTab(tab === key ? null : key)} />
            ))}
            <span className="hidden flex-1 lg:block" />
            <Tool icon="code" label="Export code" tip="right" active={exportOpen} onClick={() => setExportOpen(!exportOpen)} />
          </nav>

          {/* ---------- panel ---------- */}
          {tab && (
            <aside aria-label={TABS.find(([key]) => key === tab)[1]} className="max-h-[46vh] shrink-0 overflow-y-auto rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10 lg:mr-2 lg:max-h-none lg:w-[21rem]">
              {tab === 'themes' && (
                <>
                  <PanelTitle hint="Choosing a theme clears your edits. You can undo it.">Themes</PanelTitle>
                  <label className="relative mb-3 block">
                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/40" />
                    <span className="sr-only">Search themes</span>
                    <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${themes.length} themes`} className={`h-10 w-full rounded-xl bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-white/35 ${FOCUS}`} />
                  </label>
                  <ul className="grid gap-1">
                    {visible.map((item) => (
                      <li key={item.id}>
                        <button type="button" aria-current={item.id === id} onClick={() => chooseTheme(item.id)} className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${FOCUS} ${item.id === id ? 'bg-[var(--at-lime)] text-[var(--at-ink)]' : 'text-white/80 hover:bg-white/8'}`}>
                          <span className="truncate font-medium">{item.label}</span>
                          <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
                            {[item.styles.light.primary, item.styles.light.secondary, item.styles.light.accent, item.styles.dark.background].map((color, index) => (
                              <i key={index} className="size-4 rounded-full ring-2 ring-[#0d1410]" style={{ background: color }} />
                            ))}
                          </span>
                        </button>
                      </li>
                    ))}
                    {!visible.length && <li className="px-3 py-6 text-sm text-white/50">No theme matches “{query}”.</li>}
                  </ul>
                </>
              )}

              {tab === 'colors' && (
                <>
                  <PanelTitle hint={`Editing the ${mode} palette. Switch Light / Dark in the toolbar. Badges show text contrast.`}>Colours</PanelTitle>
                  <div className="space-y-5">
                    {GROUPS.map(([group, keys]) => (
                      <div key={group}>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">{group}</p>
                        <ul className="space-y-2.5">
                          {keys.map((token) => (
                            <ColorRow
                              key={token}
                              token={token}
                              value={cur[token]}
                              edited={token in edits[mode]}
                              pairToken={PAIRS[token]}
                              pairValue={PAIRS[token] ? cur[PAIRS[token]] : null}
                              onChange={(value) => setTokens({ [token]: value }, { key: `c:${token}:${mode}` })}
                              onReset={() => unsetToken(token)}
                            />
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {tab === 'type' && (
                <>
                  <PanelTitle hint="Fonts load from Google Fonts. They apply to both light and dark.">Typography</PanelTitle>
                  <div className="space-y-4">
                    {[['font-sans', 'Sans (body & headings)'], ['font-serif', 'Serif'], ['font-mono', 'Mono (code)']].map(([slot, label]) => {
                      const picked = FONTS[slot].find(([, value]) => value === cur[slot])
                      return (
                        <label key={slot} className="block text-xs text-white/60">
                          {label}
                          <select value={picked ? picked[1] : 'default'} onChange={(event) => (event.target.value === 'default' ? unsetToken(slot) : setTokens({ [slot]: event.target.value }))} className={`mt-1.5 h-10 w-full rounded-xl bg-white/8 px-3 text-sm text-white ${FOCUS}`}>
                            <option value="default" className="text-black">Theme default</option>
                            {FONTS[slot].map(([name, value]) => <option key={name} value={value} className="text-black">{name}</option>)}
                          </select>
                        </label>
                      )
                    })}
                    <Slider label="Letter spacing" min={-0.05} max={0.1} step={0.005} value={num(cur['letter-spacing'])} format={(v) => `${v.toFixed(3)}em`} onChange={(v) => setTokens({ 'letter-spacing': `${v}em` }, { key: 'ls' })} />
                  </div>
                </>
              )}

              {tab === 'shape' && (
                <>
                  <PanelTitle hint="Radius and shadows apply to both light and dark.">Shape &amp; shadow</PanelTitle>
                  <div className="space-y-5">
                    <Slider label="Corner radius" min={0} max={2} step={0.05} value={num(cur.radius)} format={(v) => `${v.toFixed(2)}rem`} onChange={(v) => setTokens({ radius: `${v}rem` }, { key: 'radius' })} />
                    <div>
                      <p className="mb-2 text-xs text-white/60">Shadow style</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {Object.entries(SHADOW_PRESETS).map(([name, patch]) => (
                          <button key={name} type="button" onClick={() => setTokens(patch)} className={`h-9 rounded-lg bg-white/8 text-xs text-white/80 hover:bg-white/15 ${FOCUS}`}>{name}</button>
                        ))}
                      </div>
                    </div>
                    <Slider label="Opacity" min={0} max={1} step={0.01} value={num(cur['shadow-opacity'])} format={(v) => v.toFixed(2)} onChange={(v) => setTokens({ 'shadow-opacity': String(v) }, { key: 'so' })} />
                    <Slider label="Blur" min={0} max={60} step={1} value={num(cur['shadow-blur'])} format={(v) => `${v}px`} onChange={(v) => setTokens({ 'shadow-blur': `${v}px` }, { key: 'sb' })} />
                    <Slider label="Spread" min={-10} max={20} step={1} value={num(cur['shadow-spread'])} format={(v) => `${v}px`} onChange={(v) => setTokens({ 'shadow-spread': `${v}px` }, { key: 'ss' })} />
                    <Slider label="Offset X" min={-20} max={20} step={1} value={num(cur['shadow-offset-x'])} format={(v) => `${v}px`} onChange={(v) => setTokens({ 'shadow-offset-x': `${v}px` }, { key: 'sx' })} />
                    <Slider label="Offset Y" min={-20} max={30} step={1} value={num(cur['shadow-offset-y'])} format={(v) => `${v}px`} onChange={(v) => setTokens({ 'shadow-offset-y': `${v}px` }, { key: 'sy' })} />
                    <ul>
                      <ColorRow token="shadow-color" value={cur['shadow-color']} edited={'shadow-color' in edits[mode]} onChange={(value) => setTokens({ 'shadow-color': value }, { key: 'sc' })} onReset={() => unsetToken('shadow-color')} />
                    </ul>
                  </div>
                </>
              )}

              {tab === 'generate' && (
                <>
                  <PanelTitle hint="Builds a full light + dark palette from one brand hue. Fine-tune it in Colours afterwards.">Generate palette</PanelTitle>
                  <button type="button" onClick={randomize} className={`mb-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--at-lime)] text-sm font-semibold text-[var(--at-ink)] ${FOCUS}`}>
                    <Icon name="generate" /> Surprise me
                  </button>
                  <div className="space-y-5">
                    <label className="block">
                      <span className="flex justify-between text-xs text-white/60">Brand hue <span className="font-mono text-white/80">{Math.round(gen.h)}°</span></span>
                      <input type="range" min="0" max="360" step="1" value={gen.h} onChange={(event) => tuneGenerator({ h: Number(event.target.value) })} aria-label="Brand hue" className="mt-2 h-3 w-full cursor-pointer appearance-none rounded-full" style={{ background: 'linear-gradient(90deg,oklch(.7 .15 0),oklch(.7 .15 60),oklch(.7 .15 120),oklch(.7 .15 180),oklch(.7 .15 240),oklch(.7 .15 300),oklch(.7 .15 360))' }} />
                    </label>
                    <Slider label="Vibrance" min={0.02} max={0.28} step={0.005} value={gen.c} format={(v) => v.toFixed(2)} onChange={(v) => tuneGenerator({ c: v })} />
                    <Slider label="Neutral tint" min={0} max={0.04} step={0.001} value={gen.t} format={(v) => v.toFixed(3)} onChange={(v) => tuneGenerator({ t: v })} />
                  </div>
                </>
              )}

              {tab === 'import' && (
                <>
                  <PanelTitle hint="Paste a globals.css from tweakcn or any shadcn project (Tailwind v3 or v4).">Import CSS</PanelTitle>
                  <label className="sr-only" htmlFor="studio-import">Theme CSS</label>
                  <textarea id="studio-import" value={importText} onChange={(event) => setImportText(event.target.value)} spellCheck={false} rows={12} placeholder={':root {\n  --background: oklch(1 0 0);\n  --primary: oklch(0.55 0.2 260);\n}\n\n.dark {\n  --background: oklch(0.15 0 0);\n}'} className={`w-full rounded-xl bg-black/30 p-3 font-mono text-xs text-white placeholder:text-white/25 ${FOCUS}`} />
                  {importError && <p role="alert" className="mt-2 text-xs text-red-300">{importError}</p>}
                  <button type="button" onClick={runImport} disabled={!importText.trim()} className={`mt-3 h-10 w-full rounded-xl bg-white text-sm font-semibold text-black disabled:opacity-30 ${FOCUS}`}>Apply to preview</button>
                  <a href={tweakcnEditorUrl(theme)} target="_blank" rel="noreferrer" className="mt-3 block text-center text-xs text-white/50 underline underline-offset-2 hover:text-white">Open the tweakcn editor ↗</a>
                </>
              )}
            </aside>
          )}

          {/* ---------- stage ---------- */}
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex flex-wrap items-center gap-x-1 gap-y-1 px-1 pb-2 pt-1">
              <div className="mr-2 flex min-w-0 items-center gap-1">
                <Tool icon="prev" label="Previous theme" onClick={() => step(-1)} />
                <Tool icon="next" label="Next theme" onClick={() => step(1)} />
                <Tool icon="shuffle" label="Random theme" onClick={shuffle} />
                <p className="ml-2 min-w-0 truncate text-sm font-medium text-white">
                  {theme.label}
                  {edited ? <span className="ml-2 font-mono text-[11px] font-normal text-[var(--at-lime)]">· {edited} edit{edited === 1 ? '' : 's'}</span> : null}
                </p>
              </div>

              <div className="ml-auto flex flex-wrap items-center gap-0.5">
                <Tool icon="undo" label="Undo" onClick={undo} disabled={!hist.past.length} />
                <Tool icon="redo" label="Redo" onClick={redo} disabled={!hist.future.length} />
                <Tool icon="reset" label="Reset to theme" onClick={() => commit({ id, edits: EMPTY })} disabled={!edited} />
                <Tool icon="eye" label="Hold to compare with original" active={peek} hold={[() => setPeek(true), () => setPeek(false)]} disabled={!edited} />
                <Bar />
                <Tool icon="sun" label="Light mode" active={mode === 'light'} onClick={() => setMode('light')} />
                <Tool icon="moon" label="Dark mode" active={mode === 'dark'} onClick={() => setMode('dark')} />
                <Bar />
                {DEVICES.map(([key, icon, label]) => (
                  <Tool key={key} icon={icon} label={label} active={device === key} onClick={() => setDevice(key)} className="max-sm:hidden" />
                ))}
                <Bar />
                <Tool icon={focus ? 'collapse' : 'expand'} label={focus ? 'Exit full screen (Esc)' : 'Full screen'} onClick={() => setFocus(!focus)} />
                <button type="button" onClick={() => setExportOpen(!exportOpen)} className={`ml-1 inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-sm font-semibold text-black transition hover:bg-[var(--at-lime)] ${FOCUS}`}>
                  <Icon name="code" /> Export
                </button>
              </div>
            </div>

            <div className="relative min-h-[560px] flex-1 overflow-hidden rounded-2xl bg-[#161e19] ring-1 ring-white/10 lg:min-h-0">
              <div className="h-full overflow-auto p-2 sm:p-4">
                <div className="mx-auto h-full min-h-[560px] overflow-hidden rounded-xl bg-white shadow-[0_30px_80px_-30px_rgb(0,0,0,0.8)] ring-1 ring-black/20 transition-[max-width] duration-500 ease-out" style={{ maxWidth: devWidth }}>
                  <div className="h-full overflow-y-auto" tabIndex={0} aria-label={`Live preview of ${theme.label}`}>
                    <ThemePreview style={vars} mode={mode} />
                  </div>
                </div>
              </div>
              {peek && <span className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/80 px-3 py-1 font-mono text-[11px] text-white">Original · {theme.label}</span>}

              {/* export drawer */}
              {exportOpen && (
                <section aria-label="Export" className="absolute inset-x-2 bottom-2 z-30 flex max-h-[55%] flex-col overflow-hidden rounded-2xl bg-[#070b09]/95 ring-1 ring-white/15 backdrop-blur-xl">
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 px-3 py-2">
                    {[['css', 'globals.css'], ['config', 'tailwind.config.js'], ['install', 'shadcn install']].map(([key, label]) => {
                      const off = (key === 'config' && tailwind === '4') || (key === 'install' && !install)
                      const why = key === 'config' ? 'Tailwind v4 reads tokens from the CSS, so no config file.' : edited ? 'You have edits, so the one-line install no longer matches. Use the CSS.' : 'Only built-in tweakcn themes have an install URL.'
                      return (
                        <button key={key} type="button" disabled={off} title={off ? why : undefined} onClick={() => setExportTab(key)} aria-pressed={exportTab === key} className={`rounded-md px-2.5 py-1.5 font-mono text-xs ${FOCUS} ${exportTab === key ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'} disabled:cursor-not-allowed disabled:opacity-30`}>{label}</button>
                      )
                    })}
                    <div className="ml-auto flex flex-wrap items-center gap-1.5">
                      <div role="group" aria-label="Tailwind version" className="flex rounded-lg bg-white/8 p-0.5">
                        {[['4', 'v4'], ['3', 'v3']].map(([value, label]) => (
                          <button key={value} type="button" aria-pressed={tailwind === value} onClick={() => { setTailwind(value); setFormat(defaultFormat(value)); if (value === '4' && exportTab === 'config') setExportTab('css') }} className={`rounded-md px-2.5 py-1 text-xs ${FOCUS} ${tailwind === value ? 'bg-white text-black' : 'text-white/60'}`}>Tailwind {label}</button>
                        ))}
                      </div>
                      <select aria-label="Colour format" value={format} onChange={(event) => setFormat(event.target.value)} className={`h-8 rounded-lg bg-white/8 px-2 text-xs text-white ${FOCUS}`}>
                        {['oklch', 'hsl', 'rgb', 'hex'].map((value) => <option key={value} className="text-black">{value}</option>)}
                      </select>
                      <Tool icon="download" label="Download" onClick={download} disabled={exportTab === 'install'} />
                      <Tool icon={copied ? 'check' : 'copy'} label={copied ? 'Copied' : 'Copy'} onClick={copy} active={copied} />
                      <Tool icon="x" label="Close" onClick={() => setExportOpen(false)} />
                    </div>
                  </div>
                  {exportTab === 'install' ? (
                    <div className="space-y-2 p-4 text-sm text-white/70">
                      <p>Run this in a project that already uses shadcn/ui:</p>
                      <pre className="overflow-x-auto rounded-xl bg-black/40 p-3 font-mono text-[13px] text-[var(--at-lime)]">{install}</pre>
                    </div>
                  ) : (
                    <pre className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-white/85"><code>{code}</code></pre>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>

        <p className="mt-4 px-1 text-xs text-white/40">
          Token model and built-in presets from <a href="https://github.com/jnsahaj/tweakcn" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">tweakcn</a> (Apache-2.0). Exports match tweakcn&rsquo;s format, so they drop into any shadcn/ui project.
        </p>
      </div>
    </section>
  )
}