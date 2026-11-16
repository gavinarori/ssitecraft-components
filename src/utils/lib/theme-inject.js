/*
  Re-colours a component preview with a theme, without touching the component's own markup.

  How it works: the preview HTML uses ordinary Tailwind palette classes (bg-indigo-600, text-gray-500,
  rounded-lg, shadow-md ...). We read the classes the HTML actually uses and generate one small
  override <style> (all rules !important) that maps each class to the theme's tokens
  (--primary, --background, --muted-foreground, --radius, --shadow-md ...). The copied code is unchanged.

  Rules in short
  - The accent family used most in the HTML becomes --primary. red/rose become --destructive. Any other
    accent family becomes --chart-1..5, in order of use.
  - gray / slate / zinc / neutral / stone map to background, card, muted, border and foreground tokens.
    A dark preview file reads those tokens "upside down" so bg-gray-900 stays the dark surface.
  - rounded-* follows --radius, shadow-* follows the theme shadows, font-sans/serif/mono follow the theme fonts.
  - Opacity (bg-indigo-600/50), hover/focus/active/group-hover and sm/md/lg/xl variants are supported.
  - Not handled (left as authored): arbitrary values (bg-[#fff]), dark: variants, inline styles.
*/

import { getTheme, previewVars, googleFontsHref } from './themes'

const ACCENTS = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose']
const NEUTRALS = ['gray', 'slate', 'zinc', 'neutral', 'stone']
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

const mix = (a, pct, b) => `color-mix(in oklab, ${a} ${pct}%, ${b})`
const V = (name) => `var(--${name})`

/* ---- colour ramps -------------------------------------------------------------------- */

function accentShade(token, shade, dark) {
  const T = V(token)
  const B = V('background')
  const F = V('foreground')
  if (shade === 500 || shade === 600) return T
  if (!dark) {
    const tint = { 50: 8, 100: 14, 200: 25, 300: 45, 400: 70 }
    if (tint[shade]) return mix(T, tint[shade], B)
    const deep = { 700: 85, 800: 70, 900: 55, 950: 40 }
    return mix(T, deep[shade], F)
  }
  const tint = { 50: 25, 100: 35, 200: 50, 300: 70, 400: 85 }
  if (tint[shade]) return mix(T, tint[shade], F)
  const deep = { 700: 80, 800: 60, 900: 40, 950: 25 }
  return mix(T, deep[shade], B)
}

function neutralShade(shade, dark) {
  const [B, F, C, M, MF, BD] = ['background', 'foreground', 'card', 'muted', 'muted-foreground', 'border'].map(V)
  if (!dark) {
    return {
      50: mix(M, 50, B), 100: M, 200: BD, 300: mix(BD, 60, MF), 400: mix(MF, 75, B), 500: MF,
      600: mix(MF, 60, F), 700: mix(F, 75, MF), 800: mix(F, 90, B), 900: F, 950: F,
    }[shade]
  }
  return {
    950: B, 900: C, 800: mix(C, 60, BD), 700: BD, 600: mix(BD, 50, MF), 500: MF,
    400: mix(MF, 75, F), 300: mix(F, 75, MF), 200: mix(F, 90, B), 100: F, 50: F,
  }[shade]
}

/* ---- class parsing -------------------------------------------------------------------- */

const COLOR_UTILS = {
  bg: ['background-color'],
  text: ['color'],
  border: ['border-color'],
  'border-x': ['border-left-color', 'border-right-color'],
  'border-y': ['border-top-color', 'border-bottom-color'],
  'border-t': ['border-top-color'],
  'border-r': ['border-right-color'],
  'border-b': ['border-bottom-color'],
  'border-l': ['border-left-color'],
  ring: ['--tw-ring-color'],
  outline: ['outline-color'],
  fill: ['fill'],
  stroke: ['stroke'],
  accent: ['accent-color'],
  caret: ['caret-color'],
  decoration: ['text-decoration-color'],
}

const STATES = {
  hover: ':hover',
  focus: ':focus',
  'focus-visible': ':focus-visible',
  'focus-within': ':focus-within',
  active: ':active',
  placeholder: '::placeholder',
}
const MEDIA = { sm: 640, md: 768, lg: 1024, xl: 1280 }

const RADIUS = { sm: 'calc(var(--radius) - 4px)', DEFAULT: 'calc(var(--radius) - 2px)', md: 'calc(var(--radius) - 2px)', lg: 'var(--radius)', xl: 'calc(var(--radius) + 4px)', '2xl': 'calc(var(--radius) + 8px)', '3xl': 'calc(var(--radius) + 16px)' }
const RADIUS_PROPS = {
  '': ['border-radius'],
  t: ['border-top-left-radius', 'border-top-right-radius'],
  b: ['border-bottom-left-radius', 'border-bottom-right-radius'],
  l: ['border-top-left-radius', 'border-bottom-left-radius'],
  r: ['border-top-right-radius', 'border-bottom-right-radius'],
  tl: ['border-top-left-radius'],
  tr: ['border-top-right-radius'],
  bl: ['border-bottom-left-radius'],
  br: ['border-bottom-right-radius'],
}
const SHADOWS = { 'shadow-sm': 'shadow-sm', shadow: 'shadow', 'shadow-md': 'shadow-md', 'shadow-lg': 'shadow-lg', 'shadow-xl': 'shadow-xl', 'shadow-2xl': 'shadow-2xl' }

const escapeClass = (name) => name.replace(/[^a-zA-Z0-9_-]/g, '\\$&')
const CLASS_ATTR = /\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi

function collectClasses(html) {
  const found = new Set()
  const groups = []
  for (const match of html.matchAll(CLASS_ATTR)) {
    const list = (match[1] ?? match[2]).split(/\s+/).filter(Boolean)
    groups.push(list)
    list.forEach((name) => found.add(name))
  }
  return { classes: [...found], groups }
}

/** split "md:hover:bg-indigo-600/50" into { variants:['md','hover'], base:'bg-indigo-600', alpha:50 } */
function parseClass(name) {
  const parts = name.split(':')
  const body = parts.pop()
  const variants = parts
  const [base, alphaRaw] = body.split('/')
  const alpha = alphaRaw !== undefined && /^\d{1,3}$/.test(alphaRaw) ? Number(alphaRaw) : null
  if (alphaRaw !== undefined && alpha === null) return null // arbitrary opacity, leave alone
  return { variants, base, alpha }
}

const PALETTE = new RegExp(`^(?:(bg|text|border(?:-[xytrbl])?|ring|outline|fill|stroke|accent|caret|decoration|from|via|to|divide|placeholder)-)(${[...ACCENTS, ...NEUTRALS].join('|')})-(${SHADES.join('|')})$`)
const FLAT = /^(bg|text|border(?:-[xytrbl])?|ring|outline|fill|stroke|from|via|to|divide)-(white|black)$/

/* ---- main ------------------------------------------------------------------------------ */

/** Returns the override CSS for this html, or '' when there is nothing to do. */
export function themeOverrideCss(html, { themeId, fileIsDark = false } = {}) {
  const theme = getTheme(themeId)
  if (!theme) return ''
  const mode = fileIsDark ? 'dark' : 'light'
  const dark = fileIsDark

  const { classes, groups } = collectClasses(html)

  // which accent family is the brand colour?
  const counts = new Map()
  for (const name of classes) {
    const parsed = parseClass(name)
    const hit = parsed && PALETTE.exec(parsed.base)
    if (hit && ACCENTS.includes(hit[2])) counts.set(hit[2], (counts.get(hit[2]) || 0) + 1)
  }
  const order = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([family]) => family)
  const familyToken = new Map()
  let chart = 1
  order.forEach((family, index) => {
    if (index === 0) familyToken.set(family, 'primary')
    else if (family === 'red' || family === 'rose') familyToken.set(family, 'destructive')
    else familyToken.set(family, `chart-${((chart++ - 1) % 5) + 1}`)
  })
  if (order.length && (order[0] === 'red' || order[0] === 'rose')) familyToken.set(order[0], 'primary')

  const colorOf = (family, shade) => (NEUTRALS.includes(family) ? neutralShade(shade, dark) : accentShade(familyToken.get(family) || 'primary', shade, dark))
  const withAlpha = (value, alpha) => (alpha === null || alpha >= 100 ? value : mix(value, alpha, 'transparent'))

  const rules = { base: [], state: [], media: { sm: [], md: [], lg: [], xl: [] } }

  const emit = (variants, selectorBase, declarations, { combinator = '' } = {}) => {
    let suffix = ''
    let group = ''
    let media = null
    for (const variant of variants) {
      if (variant === 'group-hover') group = '.group:hover '
      else if (STATES[variant]) suffix += STATES[variant]
      else if (MEDIA[variant]) media = variant
      else return // dark:, peer-*, first: ... not supported, leave the class alone
    }
    const selector = `${group}${selectorBase}${suffix}${combinator}`
    const rule = `${selector}{${declarations.map(([prop, value]) => `${prop}:${value}!important`).join(';')}}`
    if (media) rules.media[media].push(rule)
    else if (suffix || group) rules.state.push(rule)
    else rules.base.push(rule)
  }

  for (const name of classes) {
    const parsed = parseClass(name)
    if (!parsed) continue
    const { variants, base, alpha } = parsed
    const sel = `.${escapeClass(name)}`

    // palette colours
    let hit = PALETTE.exec(base)
    if (hit) {
      const [, util, family, shadeText] = hit
      const shade = Number(shadeText)
      // pale text in a light file only ever sits on a dark surface, so tie it to the background colour
      const paleText = !dark && util === 'text' && NEUTRALS.includes(family) && shade <= 300
      // and the mirror image: dark text in a dark file only ever sits on a light surface
      const darkText = dark && util === 'text' && NEUTRALS.includes(family) && shade >= 700
      const value = withAlpha(darkText ? mix(V('background'), { 700: 70, 800: 85, 900: 95, 950: 100 }[shade], V('muted-foreground')) : paleText ? mix(V('background'), { 50: 100, 100: 95, 200: 85, 300: 70 }[shade], V('muted-foreground')) : colorOf(family, shade), alpha)
      if (util === 'from') emit(variants, sel, [['--tw-gradient-from', value], ['--tw-gradient-to', mix(value, 0, 'transparent')], ['--tw-gradient-stops', 'var(--tw-gradient-from), var(--tw-gradient-to)']])
      else if (util === 'via') emit(variants, sel, [['--tw-gradient-to', 'transparent'], ['--tw-gradient-stops', `var(--tw-gradient-from), ${value}, var(--tw-gradient-to)`]])
      else if (util === 'to') emit(variants, sel, [['--tw-gradient-to', value]])
      else if (util === 'divide') emit(variants, sel, [['border-color', value]], { combinator: '>:not([hidden])~:not([hidden])' })
      else if (util === 'placeholder') emit([...variants, 'placeholder'], sel, [['color', value]])
      else if (COLOR_UTILS[util]) emit(variants, sel, COLOR_UTILS[util].map((prop) => [prop, value]))
      continue
    }

    // white / black
    hit = FLAT.exec(base)
    if (hit) {
      const [, util, tone] = hit
      let value
      if (tone === 'white') value = dark ? V('foreground') : util === 'bg' ? V('card') : null
      else value = dark ? V('background') : V('foreground')
      if (!value || (util === 'bg' && tone === 'black' && alpha !== null)) continue // overlays and scrims stay as authored
      value = withAlpha(value, alpha)
      if (COLOR_UTILS[util]) emit(variants, sel, COLOR_UTILS[util].map((prop) => [prop, value]))
      else if (util === 'from') emit(variants, sel, [['--tw-gradient-from', value], ['--tw-gradient-to', mix(value, 0, 'transparent')], ['--tw-gradient-stops', 'var(--tw-gradient-from), var(--tw-gradient-to)']])
      else if (util === 'to') emit(variants, sel, [['--tw-gradient-to', value]])
      continue
    }

    // radius
    const radius = /^rounded(?:-(t|b|l|r|tl|tr|bl|br))?(?:-(sm|md|lg|xl|2xl|3xl))?$/.exec(base)
    if (radius && base !== 'rounded-none') {
      const size = radius[2] || 'DEFAULT'
      emit(variants, sel, RADIUS_PROPS[radius[1] || ''].map((prop) => [prop, `max(0px, ${RADIUS[size]})`]))
      continue
    }

    // shadow
    if (SHADOWS[base]) {
      emit(variants, sel, [['--tw-shadow', V(SHADOWS[base])], ['--tw-shadow-colored', V(SHADOWS[base])]])
      continue
    }

    // fonts
    const font = /^font-(sans|serif|mono)$/.exec(base)
    if (font) emit(variants, sel, [['font-family', V(`font-${font[1]}`)]])
  }

  // white text sitting on a coloured surface: pick the matching "on" colour
  const onSeen = new Set()
  for (const list of groups) {
    if (!list.includes('text-white')) continue
    let on = null
    for (const name of list) {
      const parsed = parseClass(name)
      if (!parsed || parsed.variants.length) continue
      const hit = PALETTE.exec(parsed.base)
      const flat = FLAT.exec(parsed.base)
      if (hit && ['bg', 'from', 'via', 'to'].includes(hit[1])) {
        const shade = Number(hit[3])
        if (NEUTRALS.includes(hit[2])) {
          if (!dark && shade >= 700) on = V('background')
        } else if (shade >= 500) {
          const token = familyToken.get(hit[2]) || 'primary'
          on = token === 'primary' ? V('primary-foreground') : token === 'destructive' ? V('destructive-foreground') : null
        }
      } else if (flat && flat[1] === 'bg' && flat[2] === 'black' && !dark && parsed.alpha === null) on = V('background')
      if (on) break
    }
    if (!on) continue
    const sel = list.filter((name) => name === 'text-white' || /^bg-|^from-|^via-|^to-/.test(name)).filter((name) => !name.includes(':')).map((name) => `.${escapeClass(name)}`).join('')
    const key = sel + on
    if (!onSeen.has(key)) {
      onSeen.add(key)
      rules.base.push(`${sel}{color:${on}!important}`)
    }
  }
  // the "on" selectors above have higher specificity than a plain text-white override, so they win

  const vars = previewVars(theme.styles, mode)
  const rootVars = Object.entries(vars).map(([key, value]) => `${key}:${value}`).join(';')
  const media = Object.entries(MEDIA).map(([key, width]) => (rules.media[key].length ? `@media (min-width:${width}px){${rules.media[key].join('')}}` : '')).join('')

  return [
    `:root{${rootVars};color-scheme:${mode}}`,
    `body{background-color:var(--background);color:var(--foreground);font-family:var(--font-sans)}`,
    rules.base.join(''),
    rules.state.join(''),
    media,
  ].join('\n')
}

/** Returns the html with the theme override (and the theme's Google Fonts) injected. Original html when themeId is empty/unknown. */
export function applyThemeToHtml(html, { themeId, fileIsDark = false } = {}) {
  if (!html || !themeId) return html
  const theme = getTheme(themeId)
  if (!theme) return html
  const css = themeOverrideCss(html, { themeId, fileIsDark })
  if (!css) return html
  const fonts = googleFontsHref(theme.styles)
  const tags = `${fonts ? `<link rel="stylesheet" href="${fonts}">` : ''}<style data-sitecraft-theme="${theme.id}">${css}</style>`
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `${tags}</head>`)
  if (/<body[\s>]/i.test(html)) return html.replace(/<body[\s>]/i, (m) => `${tags}${m}`)
  return `${html}${tags}`
}

/* ---- Phase 3: rewrite palette classes to shadcn / tweakcn token classes ----------------- */

// Works on html, jsx (className=) and vue (class=). Only classes with a clean token equivalent are rewritten;
// everything else (other accent colours, arbitrary values, opacity modifiers on palette colours) is left as it was.
const TOKEN_ATTR = /(\sclass(?:Name)?\s*=\s*)(?:"([^"]*)"|'([^']*)')/g

function tokenFor(util, family, shade, { dark, primary, destructive }) {
  const neutral = NEUTRALS.includes(family)
  const isText = util === 'text'
  if (!neutral) {
    const token = family === primary ? 'primary' : destructive.includes(family) ? 'destructive' : null
    if (!token) return null
    if (['bg', 'text', 'border', 'ring', 'outline', 'fill', 'stroke', 'accent', 'caret', 'decoration', 'from', 'via', 'to'].includes(util) === false) return null
    if (shade >= 500 && shade <= 600) return `${util}-${token}`
    if (shade >= 700) return util === 'bg' ? `bg-${token}/90` : `${util}-${token}`
    if (isText) return `text-${token}`
    return `${util}-${token}/${shade <= 100 ? 10 : shade === 200 ? 20 : 40}`
  }
  if (!dark) {
    if (isText) return shade <= 300 ? null : shade <= 600 ? 'text-muted-foreground' : 'text-foreground'
    if (util === 'bg') return shade <= 50 ? 'bg-muted/50' : shade <= 200 && shade !== 200 ? 'bg-muted' : shade === 200 ? 'bg-muted' : shade >= 800 ? 'bg-foreground' : null
    if (util.startsWith('border') || util === 'divide' || util === 'ring' || util === 'outline') return shade <= 300 ? `${util}-border` : null
    return null
  }
  if (isText) return shade >= 700 ? null : shade >= 400 ? (shade >= 500 ? 'text-muted-foreground' : 'text-foreground') : 'text-foreground'
  if (util === 'bg') return shade >= 950 ? 'bg-background' : shade >= 800 ? 'bg-card' : shade >= 700 ? 'bg-muted' : null
  if (util.startsWith('border') || util === 'divide') return shade >= 700 ? `${util}-border` : null
  return null
}

export function toTokenClasses(code, { fileIsDark = false } = {}) {
  if (!code) return code
  const { classes } = collectClasses(code.replace(/classNames?=/g, 'class='))
  const counts = new Map()
  for (const name of classes) {
    const parsed = parseClass(name)
    const hit = parsed && PALETTE.exec(parsed.base)
    if (hit && ACCENTS.includes(hit[2])) counts.set(hit[2], (counts.get(hit[2]) || 0) + 1)
  }
  const order = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([family]) => family)
  const ctx = { dark: fileIsDark, primary: order[0], destructive: ['red', 'rose'].filter((family) => family !== order[0]) }

  return code.replace(TOKEN_ATTR, (whole, head, double, single) => {
    const quote = double !== undefined ? '"' : "'"
    const list = (double ?? single).split(/\s+/).filter(Boolean)
    const onPrimary = list.some((name) => {
      const parsed = parseClass(name)
      const hit = parsed && !parsed.variants.length && PALETTE.exec(parsed.base)
      return hit && ['bg', 'from', 'to'].includes(hit[1]) && hit[2] === ctx.primary && Number(hit[3]) >= 500 && parsed.alpha === null
    })
    const onDestructive = !onPrimary && list.some((name) => {
      const hit = PALETTE.exec(name)
      return hit && hit[1] === 'bg' && ctx.destructive.includes(hit[2]) && Number(hit[3]) >= 500
    })
    const next = list.map((name) => {
      const parsed = parseClass(name)
      if (!parsed || parsed.alpha !== null) return name
      const prefix = parsed.variants.length ? `${parsed.variants.join(':')}:` : ''
      if (parsed.base === 'text-white' && onPrimary) return `${prefix}text-primary-foreground`
      if (parsed.base === 'text-white' && onDestructive) return `${prefix}text-destructive-foreground`
      if (!fileIsDark && parsed.base === 'bg-white') return `${prefix}bg-card`
      if (fileIsDark && parsed.base === 'text-white') return `${prefix}text-foreground`
      const hit = PALETTE.exec(parsed.base)
      if (!hit || hit[1] === 'placeholder') return name
      const token = tokenFor(hit[1], hit[2], Number(hit[3]), ctx)
      if (token === 'bg-muted' && parsed.variants.includes('hover')) return `${prefix}bg-accent`
      return token ? `${prefix}${token}` : name
    })
    return `${head}${quote}${next.join(' ')}${quote}`
  })
}