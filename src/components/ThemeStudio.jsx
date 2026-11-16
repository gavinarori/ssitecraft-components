'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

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

const FORMATS = ['oklch', 'hsl', 'rgb', 'hex']
const defaultFormat = (tailwind) => (tailwind === '3' ? 'hsl' : 'oklch')

function Segmented({ label, value, onChange, options }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-black/5 p-0.5">
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} data-active={value === id} onClick={() => onChange(id)} className="at-pill sc-focus !h-8 !px-3.5 !shadow-none">
          {text}
        </button>
      ))}
    </div>
  )
}

const Swatches = ({ styles }) => (
  <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
    {[styles.light.primary, styles.light.secondary, styles.light.accent, styles.dark.background].map((color, index) => (
      <i key={index} className="size-4 rounded-full ring-2 ring-[var(--at-paper)]" style={{ background: color }} />
    ))}
  </span>
)

export default function ThemeStudio({ initial }) {
  const themes = useMemo(() => listThemes(), [])
  const [id, setId] = useState(getTheme(initial.theme) ? initial.theme : defaultThemeId)
  const [mode, setMode] = useState(initial.mode)
  const [tailwind, setTailwind] = useState(initial.tw)
  const [format, setFormat] = useState(FORMATS.includes(initial.fmt) ? initial.fmt : defaultFormat(initial.tw))
  const [radius, setRadius] = useState(null) // rem override, null = the theme's own
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('css')
  const [copied, setCopied] = useState(false)
  const listRef = useRef(null)

  const theme = getTheme(id)
  const styles = useMemo(() => {
    if (radius == null) return theme.styles
    const value = `${radius}rem`
    return { light: { ...theme.styles.light, radius: value }, dark: { ...theme.styles.dark, radius: value } }
  }, [theme, radius])

  const vars = useMemo(() => previewVars(styles, mode), [styles, mode])
  const css = useMemo(() => generateCss(styles, { format, tailwind }), [styles, format, tailwind])
  const config = useMemo(() => generateTailwindConfig({ format }), [format])
  const install = registryUrl(theme)
  const installCommand = install ? `npx shadcn@latest add ${install}` : null

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return needle ? themes.filter((item) => item.label.toLowerCase().includes(needle) || item.id.includes(needle)) : themes
  }, [themes, query])

  // shareable URL
  useEffect(() => {
    const params = new URLSearchParams({ theme: id })
    if (mode !== 'light') params.set('mode', mode)
    if (tailwind !== '4') params.set('tw', tailwind)
    if (format !== defaultFormat(tailwind)) params.set('fmt', format)
    window.history.replaceState(null, '', `/themes?${params}`)
  }, [id, mode, tailwind, format])

  // load the theme's Google fonts for the preview
  useEffect(() => {
    const href = googleFontsHref(theme.styles)
    let link = document.getElementById('th-fonts')
    if (!href) return link?.remove()
    if (!link) {
      link = document.createElement('link')
      link.id = 'th-fonts'
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }
    if (link.href !== href) link.href = href
  }, [theme])

  // keep the selected row in view when it changes through prev / next / shuffle
  useEffect(() => {
    listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [id])

  const step = useCallback((delta) => {
    const index = themes.findIndex((item) => item.id === id)
    setId(themes[(index + delta + themes.length) % themes.length].id)
    setRadius(null)
  }, [themes, id])

  const shuffle = () => {
    const pool = themes.filter((item) => item.id !== id)
    setId(pool[Math.floor(Math.random() * pool.length)].id)
    setRadius(null)
  }

  const pickTailwind = (next) => {
    setTailwind(next)
    setFormat(defaultFormat(next))
    if (next === '4' && tab === 'config') setTab('css')
  }

  const code = tab === 'config' ? config : tab === 'install' ? installCommand ?? '' : css
  const filename = tab === 'config' ? 'tailwind.config.js' : 'globals.css'

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = tab === 'css' ? `${theme.id}-tailwind-v${tailwind}.css` : filename
    link.click()
    URL.revokeObjectURL(url)
  }

  const tabButton = (value, label, disabled, why) => (
    <button key={value} type="button" role="tab" aria-selected={tab === value} disabled={disabled} title={disabled ? why : undefined} onClick={() => setTab(value)} className={`sc-mono sc-focus rounded-md px-3 py-1.5 text-xs transition ${tab === value ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'} disabled:cursor-not-allowed disabled:opacity-30`}>
      {label}
    </button>
  )

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      {/* ---------- theme list ---------- */}
      <aside aria-label="Themes" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
        <label htmlFor="theme-search" className="sr-only">Search themes</label>
        <input id="theme-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${themes.length} themes`} className="sc-focus mb-3 h-10 w-full rounded-full bg-transparent px-4 text-sm text-[var(--at-ink)] placeholder:text-[var(--at-mute)] ring-1 ring-[var(--at-line)]" />

        <ul ref={listRef} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 lg:mx-0 lg:grid lg:max-h-[calc(100dvh-11rem)] lg:gap-1 lg:overflow-y-auto lg:overflow-x-hidden lg:px-0 lg:pb-0 lg:pr-1">
          {visible.map((item) => (
            <li key={item.id} className="shrink-0 lg:shrink">
              <button
                type="button"
                aria-current={item.id === id}
                onClick={() => {
                  setId(item.id)
                  setRadius(null)
                }}
                className={`sc-focus flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm transition ${item.id === id ? 'bg-[var(--at-ink)] text-[var(--at-paper)]' : 'text-[var(--at-ink)] hover:bg-black/5'}`}
              >
                <span className="min-w-0 truncate font-medium">{item.label}</span>
                <span className="flex items-center gap-2">
                  {item.source === 'sitecraft' && <span className="sc-mono rounded-full bg-[var(--at-lime)] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[var(--at-ink)]">Ours</span>}
                  <Swatches styles={item.styles} />
                </span>
              </button>
            </li>
          ))}
          {!visible.length && <li className="px-3 py-6 text-sm text-[var(--at-mute)]">No theme matches &ldquo;{query}&rdquo;.</li>}
        </ul>
      </aside>

      {/* ---------- stage + export ---------- */}
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          <div className="min-w-0">
            <p className="sc-mono text-[11px] uppercase tracking-[0.2em] text-[var(--at-mute)]">{theme.source === 'sitecraft' ? 'Sitecraft theme' : 'Built-in theme'}</p>
            <h2 className="at-serif text-4xl leading-none">{theme.label}</h2>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Segmented label="Colour mode" value={mode} onChange={setMode} options={[['light', 'Light'], ['dark', 'Dark']]} />
            <Segmented label="Tailwind version" value={tailwind} onChange={pickTailwind} options={[['4', 'Tailwind v4'], ['3', 'Tailwind v3']]} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => step(-1)} className="at-pill sc-focus" aria-label="Previous theme">&larr; Prev</button>
          <button type="button" onClick={() => step(1)} className="at-pill sc-focus" aria-label="Next theme">Next &rarr;</button>
          <button type="button" onClick={shuffle} className="at-pill sc-focus">Shuffle</button>

          <label className="ml-auto flex items-center gap-3 rounded-full px-4 py-1.5 text-sm ring-1 ring-[var(--at-line)]">
            <span className="sc-mono text-[11px] uppercase tracking-wider text-[var(--at-mute)]">Radius</span>
            <input type="range" min="0" max="2" step="0.125" value={radius ?? parseFloat(theme.styles.light.radius) ?? 0.5} onChange={(event) => setRadius(Number(event.target.value))} className="w-28 accent-[var(--at-ink)]" aria-label="Corner radius" />
            <span className="sc-mono w-14 text-xs tabular-nums">{radius != null ? `${radius}rem` : theme.styles.light.radius}</span>
            {radius != null && <button type="button" onClick={() => setRadius(null)} className="sc-focus text-xs underline underline-offset-2">Reset</button>}
          </label>
        </div>

        <div className="overflow-hidden rounded-[22px] bg-[#fbf9f3] p-2 shadow-[0_0_0_1px_var(--at-line),0_50px_80px_-45px_rgb(13_27_19/0.5)]">
          <div className="flex items-center gap-3 px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true"><i className="size-2.5 rounded-full bg-[#ff6b5e]" /><i className="size-2.5 rounded-full bg-[#ffc12f]" /><i className="size-2.5 rounded-full bg-[#2cc84d]" /></span>
            <span className="sc-mono mx-auto truncate rounded-full bg-[var(--at-paper)] px-4 py-1 text-[11px] text-[var(--at-mute)] ring-1 ring-[var(--at-line)]">acme.app · {theme.label} · {mode}</span>
          </div>
          <div className="max-h-[780px] overflow-y-auto rounded-xl ring-1 ring-[var(--at-line)]" tabIndex={0} aria-label={`Preview of the ${theme.label} theme`}>
            <ThemePreview style={vars} mode={mode} />
          </div>
        </div>

        {/* export */}
        <section aria-labelledby="export-title" className="overflow-hidden rounded-[22px] bg-[var(--at-ink)] text-[var(--at-paper)] shadow-[0_40px_70px_-40px_rgb(13_27_19/0.7)]">
          <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3">
            <h3 id="export-title" className="at-serif text-2xl">Use this theme</h3>
            <div role="tablist" aria-label="Export" className="flex gap-1">
              {tabButton('css', 'globals.css')}
              {tabButton('config', 'tailwind.config.js', tailwind === '4', 'Tailwind v4 reads the tokens from the CSS, so it needs no config file')}
              {tabButton('install', 'shadcn install', !installCommand, 'Only built-in tweakcn themes have an install URL. Download the CSS for ours.')}
            </div>

            <div className="ml-auto flex items-center gap-2">
              <label className="flex items-center gap-2 text-xs text-white/60">
                Colours
                <select value={format} onChange={(event) => setFormat(event.target.value)} className="sc-focus rounded-md bg-white/10 px-2 py-1 text-xs text-white">
                  {FORMATS.map((value) => <option key={value} value={value} className="text-black">{value}</option>)}
                </select>
              </label>
              <button type="button" onClick={download} disabled={tab === 'install'} className="sc-focus rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-white/25 hover:bg-white/10 disabled:opacity-30">Download</button>
              <button type="button" onClick={copy} className="at-btn sc-focus !h-8 !px-4 !text-xs">{copied ? 'Copied' : 'Copy'}</button>
            </div>
          </div>

          {tab === 'install' ? (
            <div className="space-y-3 p-5 text-sm">
              <p className="text-white/70">Run this in a project that already uses shadcn/ui. It adds the theme&rsquo;s variables to your CSS.</p>
              <pre className="sc-mono overflow-x-auto rounded-xl bg-black/30 p-4 text-[13px] text-[var(--at-lime)]">{installCommand}</pre>
            </div>
          ) : (
            <pre className="sc-mono max-h-[420px] overflow-auto p-5 text-[12.5px] leading-relaxed text-white/85"><code>{code}</code></pre>
          )}

          <p className="border-t border-white/10 px-5 py-3 text-xs text-white/50">
            {tailwind === '4'
              ? 'Tailwind v4: paste into your global CSS. Tokens are read from the CSS, so there is no tailwind.config.js.'
              : 'Tailwind v3: paste into your global CSS and add the colours from tailwind.config.js. Works with shadcn/ui.'}{' '}
            Presets from <a href="https://github.com/jnsahaj/tweakcn" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">tweakcn</a> (Apache-2.0).{' '}
            <a href={tweakcnEditorUrl(theme)} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">{theme.source === 'tweakcn' ? 'Fine-tune in tweakcn' : 'Open the tweakcn editor'} ↗</a>
          </p>
        </section>
      </div>
    </div>
  )
}