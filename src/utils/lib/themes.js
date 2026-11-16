/*
  Theme engine for the Sitecraft theme studio.

  The token model, the built-in presets (src/data/themes/presets.json) and the Tailwind v3 / v4 export
  format follow tweakcn (https://github.com/jnsahaj/tweakcn, Apache-2.0), so a theme exported here
  drops into any shadcn/ui project exactly as one exported from tweakcn does.
  See src/data/themes/NOTICE.md.
*/
import * as culori from 'culori'

import custom from '@data/themes/custom.json'
import presets from '@data/themes/presets.json'

/* ---------- defaults (a preset only stores what differs) ---------- */

const DEFAULT_FONT_SANS =
  "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'"
const DEFAULT_FONT_SERIF = 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif'
const DEFAULT_FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'

const DEFAULT_LIGHT = {
  background: 'oklch(1 0 0)',
  foreground: 'oklch(0.145 0 0)',
  card: 'oklch(1 0 0)',
  'card-foreground': 'oklch(0.145 0 0)',
  popover: 'oklch(1 0 0)',
  'popover-foreground': 'oklch(0.145 0 0)',
  primary: 'oklch(0.205 0 0)',
  'primary-foreground': 'oklch(0.985 0 0)',
  secondary: 'oklch(0.97 0 0)',
  'secondary-foreground': 'oklch(0.205 0 0)',
  muted: 'oklch(0.97 0 0)',
  'muted-foreground': 'oklch(0.556 0 0)',
  accent: 'oklch(0.97 0 0)',
  'accent-foreground': 'oklch(0.205 0 0)',
  destructive: 'oklch(0.577 0.245 27.325)',
  'destructive-foreground': 'oklch(1 0 0)',
  border: 'oklch(0.922 0 0)',
  input: 'oklch(0.922 0 0)',
  ring: 'oklch(0.708 0 0)',
  'chart-1': 'oklch(0.81 0.10 252)',
  'chart-2': 'oklch(0.62 0.19 260)',
  'chart-3': 'oklch(0.55 0.22 263)',
  'chart-4': 'oklch(0.49 0.22 264)',
  'chart-5': 'oklch(0.42 0.18 266)',
  radius: '0.625rem',
  sidebar: 'oklch(0.985 0 0)',
  'sidebar-foreground': 'oklch(0.145 0 0)',
  'sidebar-primary': 'oklch(0.205 0 0)',
  'sidebar-primary-foreground': 'oklch(0.985 0 0)',
  'sidebar-accent': 'oklch(0.97 0 0)',
  'sidebar-accent-foreground': 'oklch(0.205 0 0)',
  'sidebar-border': 'oklch(0.922 0 0)',
  'sidebar-ring': 'oklch(0.708 0 0)',
  'font-sans': DEFAULT_FONT_SANS,
  'font-serif': DEFAULT_FONT_SERIF,
  'font-mono': DEFAULT_FONT_MONO,
  'shadow-color': 'oklch(0 0 0)',
  'shadow-opacity': '0.1',
  'shadow-blur': '3px',
  'shadow-spread': '0px',
  'shadow-offset-x': '0',
  'shadow-offset-y': '1px',
  'letter-spacing': '0em',
  spacing: '0.25rem',
}

const DEFAULT_DARK = {
  ...DEFAULT_LIGHT,
  background: 'oklch(0.145 0 0)',
  foreground: 'oklch(0.985 0 0)',
  card: 'oklch(0.205 0 0)',
  'card-foreground': 'oklch(0.985 0 0)',
  popover: 'oklch(0.269 0 0)',
  'popover-foreground': 'oklch(0.985 0 0)',
  primary: 'oklch(0.922 0 0)',
  'primary-foreground': 'oklch(0.205 0 0)',
  secondary: 'oklch(0.269 0 0)',
  'secondary-foreground': 'oklch(0.985 0 0)',
  muted: 'oklch(0.269 0 0)',
  'muted-foreground': 'oklch(0.708 0 0)',
  accent: 'oklch(0.371 0 0)',
  'accent-foreground': 'oklch(0.985 0 0)',
  destructive: 'oklch(0.704 0.191 22.216)',
  'destructive-foreground': 'oklch(0.985 0 0)',
  border: 'oklch(0.275 0 0)',
  input: 'oklch(0.325 0 0)',
  ring: 'oklch(0.556 0 0)',
  sidebar: 'oklch(0.205 0 0)',
  'sidebar-foreground': 'oklch(0.985 0 0)',
  'sidebar-primary': 'oklch(0.488 0.243 264.376)',
  'sidebar-primary-foreground': 'oklch(0.985 0 0)',
  'sidebar-accent': 'oklch(0.269 0 0)',
  'sidebar-accent-foreground': 'oklch(0.985 0 0)',
  'sidebar-border': 'oklch(0.275 0 0)',
  'sidebar-ring': 'oklch(0.439 0 0)',
}

const COLOR_KEYS = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
  'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
  'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground', 'sidebar-accent',
  'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
]

/* ---------- the catalogue ---------- */

const SOURCES = [
  ...Object.entries(custom).map(([id, preset]) => [id, preset, 'sitecraft']),
  ...Object.entries(presets).map(([id, preset]) => [id, preset, 'tweakcn']),
]

// same merge rule as tweakcn: dark inherits the shared (non-colour) values from light
function merge(preset) {
  return {
    light: { ...DEFAULT_LIGHT, ...preset.light },
    dark: { ...DEFAULT_DARK, ...preset.light, ...preset.dark },
  }
}

const cache = new Map()
const build = ([id, preset, source]) => ({ id, label: preset.label || id, source, styles: merge(preset) })

export function listThemes() {
  return SOURCES.map(([id, preset, source]) => {
    if (!cache.has(id)) cache.set(id, build([id, preset, source]))
    return cache.get(id)
  })
}

export const getTheme = (id) => listThemes().find((theme) => theme.id === id) ?? null
export const defaultThemeId = 'sitecraft'

/* ---------- colour ---------- */

const num = (value) => (!value ? '0' : value % 1 === 0 ? String(value) : value.toFixed(4))

/** format: 'hsl' | 'oklch' | 'rgb' | 'hex'. For Tailwind v3 + hsl the output is bare "H S% L%" components. */
export function formatColor(value, format = 'oklch', tailwind = '4') {
  try {
    const color = culori.parse(value)
    if (!color) throw new Error('bad colour')
    switch (format) {
      case 'hsl': {
        const hsl = culori.converter('hsl')(color)
        const parts = `${num(hsl.h)} ${num(hsl.s * 100)}% ${num(hsl.l * 100)}%`
        return tailwind === '4' ? `hsl(${parts})` : parts
      }
      case 'rgb':
        return culori.formatRgb(color)
      case 'oklch': {
        const o = culori.converter('oklch')(color)
        return `oklch(${num(o.l)} ${num(o.c)} ${num(o.h)})`
      }
      case 'hex':
        return culori.formatHex(color)
      default:
        return value
    }
  } catch {
    return value
  }
}

/* ---------- shadows ---------- */

export function shadowMap(styles) {
  const hsl = formatColor(styles['shadow-color'], 'hsl', '3')
  const x = styles['shadow-offset-x']
  const y = styles['shadow-offset-y']
  const blur = styles['shadow-blur']
  const spread = styles['shadow-spread']
  const opacity = parseFloat(styles['shadow-opacity'])
  const color = (k) => `hsl(${hsl} / ${(opacity * k).toFixed(2)})`
  const second = (oy, ob) => `${x} ${oy} ${ob} ${(parseFloat(String(spread).replace('px', '')) - 1).toString()}px ${color(1)}`
  const base = (k) => `${x} ${y} ${blur} ${spread} ${color(k)}`

  return {
    'shadow-2xs': base(0.5),
    'shadow-xs': base(0.5),
    'shadow-sm': `${base(1)}, ${second('1px', '2px')}`,
    shadow: `${base(1)}, ${second('1px', '2px')}`,
    'shadow-md': `${base(1)}, ${second('2px', '4px')}`,
    'shadow-lg': `${base(1)}, ${second('4px', '6px')}`,
    'shadow-xl': `${base(1)}, ${second('8px', '10px')}`,
    'shadow-2xl': base(2.5),
  }
}

/* ---------- live preview ---------- */

/** CSS custom properties for one mode, ready for a style attribute on the preview scope. */
export function previewVars(styles, mode, overrides = {}) {
  const s = { ...styles[mode], ...overrides }
  const vars = {}
  for (const key of COLOR_KEYS) vars[`--${key}`] = s[key]
  vars['--radius'] = s.radius
  vars['--font-sans'] = s['font-sans']
  vars['--font-serif'] = s['font-serif']
  vars['--font-mono'] = s['font-mono']
  vars['--tracking-normal'] = styles.light['letter-spacing']
  for (const [name, value] of Object.entries(shadowMap(s))) vars[`--${name}`] = value
  return vars
}

const SYSTEM_FONT = /^(ui-|system-|-apple|blinkmacsystemfont|sans-serif|serif|monospace|georgia|cambria|times|arial|helvetica|menlo|monaco|consolas|courier|segoe)/i

/** Google Fonts stylesheet for the theme's non-system fonts, or null. */
export function googleFontsHref(styles) {
  const families = new Set()
  for (const slot of ['font-sans', 'font-serif', 'font-mono']) {
    const first = String(styles.light[slot] || '').split(',')[0].trim().replace(/^['"]|['"]$/g, '')
    if (first && !SYSTEM_FONT.test(first)) families.add(first)
  }
  if (!families.size) return null
  const query = [...families].map((family) => `family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@400;500;600;700`).join('&')
  return `https://fonts.googleapis.com/css2?${query}&display=swap`
}

/* ---------- export ---------- */

function variables(styles, mode, format, tailwind) {
  const s = styles[mode]
  const f = (value) => formatColor(value, format, tailwind)
  const lines = COLOR_KEYS.map((key) => `  --${key}: ${f(s[key])};`)
  lines.push(`  --font-sans: ${s['font-sans']};`, `  --font-serif: ${s['font-serif']};`, `  --font-mono: ${s['font-mono']};`)
  lines.push(`  --radius: ${s.radius};`)
  lines.push(
    `  --shadow-x: ${s['shadow-offset-x']};`,
    `  --shadow-y: ${s['shadow-offset-y']};`,
    `  --shadow-blur: ${s['shadow-blur']};`,
    `  --shadow-spread: ${s['shadow-spread']};`,
    `  --shadow-opacity: ${s['shadow-opacity']};`,
    `  --shadow-color: ${s['shadow-color']};`
  )
  for (const [name, value] of Object.entries(shadowMap(s))) lines.push(`  --${name}: ${value};`)
  if (mode === 'light') {
    lines.push(`  --tracking-normal: ${s['letter-spacing'] ?? DEFAULT_LIGHT['letter-spacing']};`)
    lines.push(`  --spacing: ${s.spacing ?? DEFAULT_LIGHT.spacing};`)
  }
  return `${mode === 'dark' ? '.dark' : ':root'} {\n${lines.join('\n')}\n}`
}

const indent = (text) => text.split('\n').map((line) => (line ? `  ${line}` : line)).join('\n')

function v4Inline(styles) {
  const tracking =
    styles.light['letter-spacing'] === '0em'
      ? ''
      : `
  --tracking-tighter: calc(var(--tracking-normal) - 0.05em);
  --tracking-tight: calc(var(--tracking-normal) - 0.025em);
  --tracking-normal: var(--tracking-normal);
  --tracking-wide: calc(var(--tracking-normal) + 0.025em);
  --tracking-wider: calc(var(--tracking-normal) + 0.05em);
  --tracking-widest: calc(var(--tracking-normal) + 0.1em);`
  const colors = COLOR_KEYS.map((key) => `  --color-${key}: var(--${key});`).join('\n')
  const shadows = ['shadow-2xs', 'shadow-xs', 'shadow-sm', 'shadow', 'shadow-md', 'shadow-lg', 'shadow-xl', 'shadow-2xl'].map((n) => `  --${n}: var(--${n});`).join('\n')
  return `@theme inline {
${colors}

  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
  --font-serif: var(--font-serif);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

${shadows}${tracking}
}`
}

/** The globals.css a project pastes in. tailwind: '3' | '4'. */
export function generateCss(styles, { format = 'oklch', tailwind = '4' } = {}) {
  const light = variables(styles, 'light', format, tailwind)
  const dark = variables(styles, 'dark', format, tailwind)

  if (tailwind === '4') {
    const spacing = styles.light['letter-spacing'] !== '0em' ? '\n    letter-spacing: var(--tracking-normal);' : ''
    return `@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

${light}

${dark}

${v4Inline(styles)}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;${spacing}
  }
}`
  }

  return `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
${indent(light)}

${indent(dark)}
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}`
}

/** tailwind.config.js (Tailwind v3 only; v4 reads the tokens from the CSS). */
export function generateTailwindConfig({ format = 'hsl' } = {}) {
  const t = (key) => (format === 'hsl' ? `"hsl(var(--${key}))"` : `"var(--${key})"`)
  const pair = (name) => `        ${name}: {\n          DEFAULT: ${t(name)},\n          foreground: ${t(`${name}-foreground`)},\n        },`
  return `/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        border: ${t('border')},
        input: ${t('input')},
        ring: ${t('ring')},
        background: ${t('background')},
        foreground: ${t('foreground')},
${['primary', 'secondary', 'destructive', 'muted', 'accent', 'popover', 'card'].map(pair).join('\n')}
        sidebar: {
          DEFAULT: ${t('sidebar')},
          foreground: ${t('sidebar-foreground')},
          primary: ${t('sidebar-primary')},
          "primary-foreground": ${t('sidebar-primary-foreground')},
          accent: ${t('sidebar-accent')},
          "accent-foreground": ${t('sidebar-accent-foreground')},
          border: ${t('sidebar-border')},
          ring: ${t('sidebar-ring')},
        },
        chart: {
          1: ${t('chart-1')},
          2: ${t('chart-2')},
          3: ${t('chart-3')},
          4: ${t('chart-4')},
          5: ${t('chart-5')},
        },
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
      },
    },
  },
}`
}

/** Built-in tweakcn themes are installable as a shadcn registry item. */
export const registryUrl = (theme) => (theme.source === 'tweakcn' ? `https://tweakcn.com/r/themes/${theme.id}.json` : null)
export const tweakcnEditorUrl = (theme) => (theme.source === 'tweakcn' ? `https://tweakcn.com/editor/theme?theme=${theme.id}` : 'https://tweakcn.com/editor/theme')