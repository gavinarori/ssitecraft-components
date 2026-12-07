'use client'

import { useEffect, useRef } from 'react'

import '@style/cursor-studio.css'

const LINKS = ['Templates', 'Components', 'Work', 'Motion']
const CARDS = [
  { title: 'Design systems', note: 'Palettes, type, motion', tone: 'forest' },
  { title: 'Websites', note: 'Ready to launch', tone: 'lime' },
  { title: 'Product interfaces', note: 'States that feel right', tone: 'sage' },
]
const COLS = [
  ['Library', ['Components', 'Templates', 'Motion']],
  ['Studio', ['Work', 'Start a project', 'Community']],
  ['Elsewhere', ['YouTube', 'GitHub', 'Writing']],
]
const STEPS = ['Brief', 'Layout', 'Type', 'Motion', 'Launch']
// Cursor colours are the only place off-palette accents are used, so each person is easy to tell apart.
const CURSORS = [
  ['designer', 'Designer', '#ff7a59', '#ffffff'],
  ['developer', 'Developer', '#4f8cff', '#ffffff'],
  ['motion', 'Motion', '#a78bfa', '#ffffff'],
  ['creative', 'Creative', '#f5b83d', '#0b1a12'],
  ['uiux', 'UI/UX', '#22d3ee', '#0b1a12'],
  ['builder', 'Builder', '#d6f36b', '#0b1a12'],
]

const Logo = ({ k }) => (
  <svg data-k={k} className="cs-el cs-pop cs-logo" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
    <rect width="30" height="30" rx="9" fill="#d6f36b" />
    <path d="M15 24v-9M15 15c0-4.5 3-7.500 8-8 0 5-3 8-8 8zM15 18c0-3.500-2.500-5.500-7-6 0 4 2.500 6 7 6z" fill="none" stroke="#0f3d2a" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function CursorStudio() {
  const rootRef = useRef(null)
  const vpRef = useRef(null)
  const stageRef = useRef(null)
  const pageRef = useRef(null)
  const trailRef = useRef(null)
  const replayRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const vp = vpRef.current
    const stage = stageRef.current
    const page = pageRef.current
    const canvas = trailRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const q = (k) => stage.querySelector(`[data-k="${k}"]`)
    const qa = (sel) => Array.from(page.querySelectorAll(sel))

    const PAGE_H = page.offsetHeight
    let gen = 0
    let scale = 1
    let H = 600
    let scrollY = 0
    let running = false
    let visible = false
    let destroyed = false
    const SP = 0.78 // overall tempo: lower is faster

    // ---------- measuring ----------
    const measure = () => {
      const w = vp.clientWidth || 1000
      scale = w / 1000
      H = w >= 720 ? 600 : 820
      stage.style.transform = `scale(${scale})`
      stage.style.height = `${H}px`
      vp.style.height = `${H * scale}px`
      root.style.setProperty('--px', `${(1.5 / scale).toFixed(2)}px`)
      root.style.setProperty('--ks', Math.min(2.4, Math.max(1, 0.85 / scale)).toFixed(2))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(vp)
    const maxScroll = () => Math.max(0, PAGE_H - H)

    // ---------- clock ----------
    const sleep = (ms) => {
      const g = gen
      return new Promise((res) => setTimeout(() => g === gen && res(), ms * SP))
    }
    const tween = (dur, fn) => {
      const g = gen
      return new Promise((res) => {
        const t0 = performance.now()
        const step = (now) => {
          if (g !== gen) return
          const u = Math.min(1, (now - t0) / (dur * SP))
          fn(u)
          if (u < 1) requestAnimationFrame(step)
          else res()
        }
        requestAnimationFrame(step)
      })
    }
    const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)
    const defer = () => {
      let r
      const p = new Promise((x) => (r = x))
      return { p, r }
    }

    // ---------- page + scroll ----------
    const setScroll = (y) => {
      scrollY = y
      page.style.transform = `translate3d(0,${-y}px,0)`
    }
    const scrollTo = (y, dur = 1400) => {
      const from = scrollY
      const to = Math.max(0, Math.min(maxScroll(), y))
      return tween(dur, (u) => setScroll(from + (to - from) * ease(u)))
    }
    const box = (el) => {
      const r = el.getBoundingClientRect()
      const p = page.getBoundingClientRect()
      return [(r.left - p.left) / scale, (r.top - p.top) / scale, r.width / scale, r.height / scale]
    }
    const anchor = (el, ax = 0.5, ay = 0.5) => {
      const b = box(el)
      return [b[0] + b[2] * ax, b[1] + b[3] * ay]
    }
    const setS = (el, s) => {
      if (s) el.dataset.s = s
      else delete el.dataset.s
    }

    // ---------- cursors ----------
    const C = {}
    CURSORS.forEach(([k, name, color], i) => {
      C[k] = {
        k, name, color, seed: i + 1, x: -80, y: -80, hist: [],
        el: page.querySelector(`[data-c="${k}"]`),
        lab: page.querySelector(`[data-c="${k}"] .cs-lab`),
        sel: page.querySelector(`[data-sel="${k}"]`),
      }
    })
    const ALL = Object.values(C)
    const setPos = (c) => {
      c.el.style.transform = `translate3d(${c.x}px,${c.y}px,0)`
      const last = c.hist[c.hist.length - 1]
      if (!last || Math.hypot(last.x - c.x, last.y - c.y) > 1.5) c.hist.push({ x: c.x, y: c.y, t: performance.now() })
    }
    const act = (c, text) => {
      c.lab.textContent = text ? `${c.name} · ${text}` : c.name
    }
    const move = (c, x, y, dur = 900) => {
      const x0 = c.x
      const y0 = c.y
      const dx = x - x0
      const dy = y - y0
      const d = Math.hypot(dx, dy) || 1
      const bend = (c.seed % 2 ? 1 : -1) * Math.min(110, d * 0.22)
      const cx = x0 + dx / 2 - (dy / d) * bend
      const cy = y0 + dy / 2 + (dx / d) * bend
      return tween(dur + d * 0.35, (u) => {
        const e = ease(u)
        const a = (1 - e) * (1 - e)
        const b = 2 * (1 - e) * e
        const m = e * e
        const wob = Math.sin(u * Math.PI * 3 + c.seed) * (1 - u) * 1.8
        c.x = a * x0 + b * cx + m * x + wob
        c.y = a * y0 + b * cy + m * y + wob * 0.6
        setPos(c)
      }).then(() => {
        c.x = x
        c.y = y
        setPos(c)
      })
    }
    const moveEl = (c, el, ax = 0.5, ay = 0.5, dur = 700) => {
      const [x, y] = anchor(el, ax, ay)
      return move(c, x, y, dur)
    }
    const ripple = (c) => {
      const r = document.createElement('i')
      r.className = 'cs-rip'
      r.style.cssText = `left:${c.x}px;top:${c.y}px;--c:${c.color}`
      page.appendChild(r)
      setTimeout(() => r.remove(), 800)
    }
    const click = async (c) => {
      c.el.classList.add('cs-press')
      ripple(c)
      await sleep(150)
      c.el.classList.remove('cs-press')
    }
    const selOn = (c, b) => {
      const s = c.sel
      const pad = 6
      s.style.left = `${b[0] - pad}px`
      s.style.top = `${b[1] - pad}px`
      s.style.width = `${b[2] + pad * 2}px`
      s.style.height = `${b[3] + pad * 2}px`
      s.style.transform = ''
      s.classList.add('on')
    }
    const selMove = (c, ox, oy) => {
      c.sel.style.transform = `translate3d(${ox}px,${oy}px,0)`
    }
    const selOff = (c) => c.sel.classList.remove('on')

    // ---------- guides, badge ----------
    const guides = { v: qa('.cs-gv'), h: qa('.cs-gh') }
    const guide = (c, kind, pos, ms = 1100, idx = 0) => {
      const g = guides[kind][idx]
      g.style.setProperty('--c', c.color)
      if (kind === 'v') g.style.left = `${pos}px`
      else g.style.top = `${pos}px`
      g.classList.add('on')
      setTimeout(() => g.classList.remove('on'), ms)
    }
    const badgeEl = q('badge')
    const badge = (x, y, text, ms = 1300) => {
      badgeEl.textContent = text
      badgeEl.style.left = `${x}px`
      badgeEl.style.top = `${y}px`
      badgeEl.classList.add('on')
      setTimeout(() => badgeEl.classList.remove('on'), ms)
    }

    // ---------- actions ----------
    const typeInto = async (c, el, text, cps = 18) => {
      const node = document.createTextNode('')
      const caret = document.createElement('i')
      caret.className = 'cs-caret'
      caret.style.background = c.color
      el.textContent = ''
      el.append(node, caret)
      for (let i = 0; i < text.length; i += 1) {
        node.data = text.slice(0, i + 1)
        await sleep((1000 / cps) * (0.6 + Math.random() * 0.9) + (text[i] === ' ' ? 45 : 0))
      }
      await sleep(260)
      caret.remove()
    }
    const dragIn = async (c, el, from, dur, grab = [0.5, 0.5]) => {
      const b = box(el)
      const gx = b[0] + b[2] * grab[0]
      const gy = b[1] + b[3] * grab[1]
      await move(c, gx + from[0], gy + from[1], 650)
      el.classList.add('cs-drag')
      setS(el, 'ghost')
      el.style.transform = `translate(${from[0]}px,${from[1]}px)`
      selOn(c, b)
      selMove(c, from[0], from[1])
      await click(c)
      await sleep(120)
      await tween(dur, (u) => {
        const e = ease(u)
        const ox = from[0] * (1 - e)
        const oy = from[1] * (1 - e)
        el.style.transform = `translate(${ox}px,${oy}px)`
        selMove(c, ox, oy)
        c.x = gx + ox
        c.y = gy + oy
        setPos(c)
      })
      el.style.transform = ''
      el.classList.remove('cs-drag')
      el.classList.add('cs-snap')
      setTimeout(() => el.classList.remove('cs-snap'), 600)
      selOff(c)
      return b
    }
    const pop = async (c, el, ax = 0.5, ay = 0.5) => {
      await moveEl(c, el, ax, ay, 520)
      await click(c)
      setS(el, 'done')
    }
    const setStep = (i) => {
      qa('.cs-step').forEach((s, n) => {
        s.dataset.on = n === i ? '1' : ''
        s.dataset.done = n < i ? '1' : ''
      })
      if (i >= 0) root.dataset.grid = 'off'
    }

    // ---------- reset to an empty canvas ----------
    const reset = () => {
      root.dataset.run = '1'
      root.dataset.grid = 'on'
      delete root.dataset.fade
      setScroll(0)
      qa('.cs-el').forEach((el) => {
        setS(el, '')
        el.style.transform = ''
        el.style.clipPath = ''
        el.classList.remove('cs-drag', 'cs-snap')
      })
      qa('[data-type]').forEach((el) => {
        if (!el.dataset.full) el.dataset.full = el.textContent
        el.textContent = ''
      })
      qa('.cs-mark,.cs-p,.cs-card,.cs-sw,.cs-btn,.cs-img').forEach((el) => {
        el.classList.remove('on', 'spaced', 'lift', 'play', 'hover', 'sunrise', 'sel')
        delete el.dataset.tone
      })
      q('toast').classList.remove('on')
      q('sheen').classList.remove('go')
      ALL.forEach((c) => {
        c.hist = []
        c.el.style.opacity = 0
        selOff(c)
        act(c, '')
      })
      guides.v.forEach((g) => g.classList.remove('on'))
      guides.h.forEach((g) => g.classList.remove('on'))
      badgeEl.classList.remove('on')
      setStep(-1)
      root.dataset.grid = 'on'
    }
    const START = { designer: [-70, 200], developer: [1070, 150], motion: [480, -70], creative: [1070, 520], uiux: [-70, 480], builder: [480, 700] }
    const REST = { designer: [150, 210], developer: [770, 170], motion: [480, 120], creative: [880, 430], uiux: [110, 400], builder: [440, 330] }

    // ---------- the build ----------
    async function play() {
      gen += 1
      running = true
      reset()
      ALL.forEach((c) => {
        ;[c.x, c.y] = START[c.k]
        setPos(c)
      })
      const nav = q('nav'), logo = q('logo'), logot = q('logot'), cta = q('cta')
      const img = q('img'), eye = q('eye'), h1 = q('h1'), h1a = q('h1a'), h1b = q('h1b'), mark = q('mark')
      const p = q('p'), b1 = q('b1'), b2 = q('b2')
      const sec2 = q('sec2'), h2 = q('h2'), foot = q('foot')
      const cards = [0, 1, 2].map((i) => q(`c${i}`))
      const full = (el) => el.dataset.full || ''

      await sleep(1100)

      // 1. cursors arrive
      await Promise.all(
        ALL.map((c, i) =>
          sleep(i * 260).then(() => {
            c.el.style.opacity = 1
            return move(c, REST[c.k][0], REST[c.k][1], 1300 + i * 90)
          })
        )
      )
      await sleep(450)

      // 2. layout: header, image, heading
      setStep(1)
      const navWork = async () => {
        const b = C.builder
        act(b, 'header')
        const bx = box(nav)
        await move(b, bx[0] + 500, bx[1] + 2, 700)
        setS(nav, 'ghost')
        selOn(b, bx)
        await click(b)
        nav.style.clipPath = 'inset(0 0 100% 0)'
        await tween(1000, (u) => {
          const e = ease(u)
          nav.style.clipPath = `inset(0 0 ${(1 - e) * 100}% 0)`
          b.x = bx[0] + 500
          b.y = bx[1] + bx[3] * e
          setPos(b)
        })
        nav.style.clipPath = ''
        setS(nav, 'done')
        selOff(b)
        guide(b, 'h', bx[1] + bx[3], 1200)
        badge(bx[0] + 880, bx[1] + bx[3] + 6, '72', 1200)
        await sleep(300)
        act(C.uiux, 'logo')
        await moveEl(C.uiux, logo, 0.5, 0.6, 700)
        await click(C.uiux)
        setS(logo, 'done')
        await moveEl(C.uiux, logot, 1, 0.6, 400)
        setS(logot, 'done')
        await typeInto(C.uiux, logot, full(logot), 12)
        act(C.uiux, '')
        act(b, 'navigation')
        for (const i of [0, 1, 2, 3]) await pop(b, q(`l${i}`), 0.5, 0.5)
        act(b, '')
        act(C.developer, 'button')
        selOn(C.developer, box(cta))
        setS(cta, 'ghost')
        await moveEl(C.developer, cta, 0.5, 0.5, 900)
        await click(C.developer)
        setS(cta, 'done')
        selOff(C.developer)
        act(C.developer, '')
      }
      const imageWork = async () => {
        const c = C.creative
        await sleep(700)
        act(c, 'image')
        const bx = await dragIn(c, img, [300, 30], 1300, [0.5, 0.5])
        guide(c, 'v', bx[0], 1300, 0)
        guide(c, 'h', bx[1], 1300, 0)
        badge(bx[0] - 78, bx[1] + 30, '48', 1300)
        setS(img, 'done')
        await sleep(1100)
        act(c, 'colour')
        await moveEl(c, img, 0.78, 0.3, 700)
        await click(c)
        img.classList.add('sunrise')
        await sleep(900)
        act(c, '')
        await moveEl(c, img, 0.9, 1, 600)
        selOn(c, box(img))
        await sleep(300)
        selOff(c)
      }
      const headingWork = async () => {
        const c = C.designer
        await sleep(900)
        act(c, 'label')
        await pop(c, eye, 0.5, 0.5)
        act(c, 'heading')
        const bx = await dragIn(c, h1, [-110, 30], 1000, [0.1, 0.5])
        setS(h1, 'done')
        guide(c, 'v', bx[0], 1300, 1)
        badge(bx[0] + 6, bx[1] - 26, '40', 1300)
        await sleep(400)
        act(c, 'typing')
        await typeInto(c, h1a, full(h1a), 15)
        await typeInto(c, h1b, full(h1b), 11)
        act(c, '')
      }
      await Promise.all([navWork(), imageWork(), headingWork()])
      await sleep(250)

      // 3. type: marker, spacing, copy, buttons
      setStep(2)
      const typeWork = async () => {
        const m = C.motion
        act(m, 'selecting')
        await moveEl(m, h1b, 0, 0.55, 800)
        await click(m)
        mark.classList.add('sel')
        await moveEl(m, h1b, 1, 0.55, 700)
        await sleep(250)
        await click(m)
        mark.classList.remove('sel')
        mark.classList.add('on')
        act(m, 'highlight')
        await sleep(1000)
        act(m, 'spacing')
        const hb = box(h1)
        await move(m, hb[0] + 20, hb[1] + hb[3] + 6, 700)
        await click(m)
        p.classList.add('spaced')
        guide(m, 'h', hb[1] + hb[3], 1300, 1)
        badge(hb[0] + 30, hb[1] + hb[3] - 6, '22px', 1400)
        await sleep(1300)
        act(m, '')
      }
      const copyWork = async () => {
        const c = C.uiux
        await sleep(2300)
        act(c, 'copy')
        selOn(c, box(p))
        setS(p, 'ghost')
        await moveEl(c, p, 0, 0.5, 800)
        await click(c)
        setS(p, 'done')
        selOff(c)
        await typeInto(c, p, full(p), 26)
        act(c, '')
      }
      const buttonWork = async () => {
        const c = C.developer
        await sleep(3300)
        act(c, 'buttons')
        for (const b of [b1, b2]) {
          selOn(c, box(b))
          setS(b, 'ghost')
          await moveEl(c, b, 0.5, 0.5, 750)
          await click(c)
          setS(b, 'done')
          selOff(c)
        }
        await sleep(500)
        await moveEl(c, b1, 0.5, 0.5, 600)
        b1.classList.add('hover')
        await sleep(600)
        await click(c)
        await sleep(500)
        b1.classList.remove('hover')
        act(c, '')
      }
      const alignWork = async () => {
        const c = C.creative
        await sleep(1500)
        act(c, 'align')
        const nb = box(nav)
        await move(c, nb[0] + 700, nb[1] + 36, 800)
        guide(c, 'h', nb[1] + 36, 1400, 0)
        await sleep(900)
        await move(c, 880, 430, 900)
        act(c, '')
        const bl = C.builder
        act(bl, 'grid')
        await sleep(600)
        await move(bl, 40, 300, 900)
        guide(bl, 'v', 40, 1300, 0)
        await sleep(300)
        await move(bl, 500, 440, 1100)
        act(bl, '')
      }
      await Promise.all([typeWork(), copyWork(), buttonWork(), alignWork()])
      await sleep(600)

      // 4. motion: the cards
      setStep(3)
      const sy = Math.min(maxScroll(), box(sec2)[1] - 24)
      const P3 = { designer: [200, 120], developer: [840, 150], motion: [520, 70], creative: [920, 330], uiux: [90, 330], builder: [440, 250] }
      await Promise.all([
        scrollTo(sy, 1500),
        ...Object.entries(P3).map(([k, [vx, vy]], i) => sleep(i * 70).then(() => move(C[k], vx, sy + vy, 1300))),
      ])
      const gates = [defer(), defer(), defer()]
      const titleWork = async () => {
        const c = C.designer
        act(c, 'title')
        selOn(c, box(h2))
        setS(h2, 'ghost')
        await moveEl(c, h2, 0, 0.5, 700)
        await click(c)
        setS(h2, 'done')
        selOff(c)
        await typeInto(c, h2, full(h2), 15)
        act(c, '')
      }
      const cardWork = async () => {
        const c = C.builder
        act(c, 'cards')
        for (let i = 0; i < 3; i += 1) {
          await dragIn(c, cards[i], [0, 150], 900, [0.5, 0.12])
          setS(cards[i], 'done')
          gates[i].r()
          if (i > 0) {
            const bx = box(cards[i])
            guide(c, 'v', bx[0] - 12, 1000, 0)
            badge(bx[0] - 34, bx[1] + 20, '24', 1000)
          }
        }
        act(c, '')
      }
      const toneWork = async () => {
        const c = C.creative
        for (let i = 0; i < 3; i += 1) {
          await gates[i].p
          await sleep(400)
          act(c, 'colour')
          await moveEl(c, cards[i], 0.8, 0.85, 700)
          await click(c)
          cards[i].dataset.tone = CARDS[i].tone
          await sleep(400)
        }
        act(c, '')
      }
      const liftWork = async () => {
        const c = C.motion
        for (let i = 0; i < 3; i += 1) {
          await gates[i].p
          await sleep(1400)
          act(c, 'motion')
          await moveEl(c, cards[i], 0.5, 0.45, 800)
          cards[i].classList.add('play', 'lift')
          await sleep(850)
          cards[i].classList.remove('lift')
        }
        act(c, '')
      }
      const switchWork = async () => {
        const c = C.developer
        await gates[2].p
        await sleep(2400)
        act(c, 'toggle')
        const sw = q('sw')
        await moveEl(c, sw, 0.5, 0.5, 900)
        await click(c)
        sw.classList.add('on')
        await sleep(700)
        act(c, '')
      }
      const arrowWork = async () => {
        const c = C.uiux
        for (let i = 0; i < 3; i += 1) {
          await gates[i].p
          await sleep(900)
          act(c, 'icons')
          await pop(c, q(`ar${i}`), 0.5, 0.5)
        }
        act(c, '')
      }
      await Promise.all([titleWork(), cardWork(), toneWork(), liftWork(), switchWork(), arrowWork()])
      await sleep(500)

      // 5. launch: the footer
      setStep(4)
      const fy = maxScroll()
      const P4 = { designer: [180, 160], developer: [820, 140], motion: [500, 90], creative: [900, 300], uiux: [90, 300], builder: [450, 220] }
      await Promise.all([
        scrollTo(fy, 1500),
        ...Object.entries(P4).map(([k, [vx, vy]], i) => sleep(i * 70).then(() => move(C[k], vx, fy + vy, 1300))),
      ])
      const fg = defer()
      const footBuilder = async () => {
        const c = C.builder
        act(c, 'footer')
        const bx = await dragIn(c, foot, [0, 260], 1200, [0.15, 0.1])
        setS(foot, 'done')
        guide(c, 'h', bx[1], 1200, 0)
        fg.r()
        act(c, '')
      }
      const footLogo = async () => {
        const c = C.uiux
        await fg.p
        act(c, 'logo')
        const fl = q('flogo')
        await pop(c, fl, 0.5, 0.5)
        const ft = q('flogot')
        setS(ft, 'done')
        await typeInto(c, ft, full(ft), 12)
        act(c, '')
      }
      const footCols = async () => {
        const c = C.developer
        await fg.p
        await sleep(600)
        act(c, 'links')
        for (const i of [0, 1, 2]) await pop(c, q(`f${i}`), 0.5, 0.3)
        act(c, '')
      }
      const footSocial = async () => {
        const c = C.designer
        await fg.p
        await sleep(1800)
        act(c, 'social')
        for (const i of [0, 1, 2, 3]) await pop(c, q(`s${i}`), 0.5, 0.5)
        act(c, '')
      }
      const footNews = async () => {
        const c = C.creative
        await fg.p
        await sleep(1200)
        act(c, 'form')
        await pop(c, q('fnews'), 0.2, 0.5)
        const fm = q('fmail')
        await sleep(200)
        await typeInto(c, fm, full(fm), 20)
        act(c, '')
      }
      const footMotion = async () => {
        const c = C.motion
        await fg.p
        await sleep(2400)
        act(c, 'hover')
        const sc = q('s1')
        await moveEl(c, sc, 0.5, 0.5, 800)
        sc.classList.add('hover')
        await sleep(700)
        sc.classList.remove('hover')
        act(c, '')
      }
      await Promise.all([footBuilder(), footLogo(), footCols(), footSocial(), footNews(), footMotion()])
      await sleep(500)

      // 6. it all comes together
      const mid = [500, 240]
      const ringAt = (i, u = 0) => {
        const a = (i / ALL.length) * Math.PI * 2 - Math.PI / 2 + u * Math.PI * 0.6
        return [mid[0] + Math.cos(a) * (200 - u * 40), mid[1] + Math.sin(a) * (120 - u * 20)]
      }
      // The page scrolls back to the top while the team gathers around the finished site.
      await Promise.all([scrollTo(0, 2200), ...ALL.map((c, i) => move(c, ringAt(i)[0], ringAt(i)[1], 1700))])
      q('sheen').classList.add('go')
      await sleep(500)
      q('toast').classList.add('on')
      setStep(5)
      await tween(1600, (u) => {
        ALL.forEach((c, i) => {
          ;[c.x, c.y] = ringAt(i, u)
          setPos(c)
        })
      })
      ALL.forEach((c) => (c.el.style.opacity = 0))
      await sleep(4200)
      root.dataset.fade = '1'
      await sleep(700)
      if (visible) play()
      else running = false
    }

    // ---------- trails ----------
    const ctx = canvas.getContext('2d')
    const R = 1.5
    canvas.width = 1000 * R
    canvas.height = PAGE_H * R
    let dirty = false
    const loop = (now) => {
      if (destroyed) return
      requestAnimationFrame(loop)
      if (!running) return
      let any = false
      ALL.forEach((c) => {
        while (c.hist.length && now - c.hist[0].t > 520) c.hist.shift()
        if (c.hist.length > 1) any = true
      })
      if (!any && !dirty) return
      ctx.setTransform(R, 0, 0, R, 0, 0)
      ctx.clearRect(0, 0, 1000, PAGE_H)
      dirty = any
      ctx.lineCap = 'round'
      ALL.forEach((c) => {
        const h = c.hist
        for (let i = 1; i < h.length; i += 1) {
          const age = (now - h[i].t) / 520
          ctx.globalAlpha = Math.max(0, 1 - age) * 0.5
          ctx.strokeStyle = c.color
          ctx.lineWidth = c.k === 'motion' ? 5 : 2.5
          ctx.beginPath()
          ctx.moveTo(h[i - 1].x, h[i - 1].y)
          ctx.lineTo(h[i].x, h[i].y)
          ctx.stroke()
        }
      })
      ctx.globalAlpha = 1
    }

    const halt = () => {
      gen += 1
      running = false
    }
    const start = () => {
      if (destroyed || reduced) return
      if (!running) play()
    }

    let io
    let onVis
    const replay = replayRef.current
    const onReplay = () => {
      halt()
      if (visible) play()
    }
    if (reduced) {
      // Show the finished site and park the cursors; nothing moves.
      ALL.forEach((c) => {
        ;[c.x, c.y] = REST[c.k]
        c.el.style.opacity = 1
        setPos(c)
      })
      if (replay) replay.hidden = true
    } else {
      requestAnimationFrame(loop)
      reset()
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting
          if (visible && !document.hidden) start()
          else if (!visible) halt()
        },
        { threshold: 0.35 }
      )
      io.observe(root)
      onVis = () => {
        if (document.hidden) halt()
        else if (visible) start()
      }
      document.addEventListener('visibilitychange', onVis)
      if (replay) replay.addEventListener('click', onReplay)
    }

    return () => {
      destroyed = true
      gen += 1
      ro.disconnect()
      io?.disconnect()
      if (onVis) document.removeEventListener('visibilitychange', onVis)
      replay?.removeEventListener('click', onReplay)
    }
  }, [])

  return (
    <section ref={rootRef} className="cs-root" aria-labelledby="cs-title">
      <div className="cs-wrap">
        <p className="cs-eyebrow">The studio, live</p>
        <h2 id="cs-title" className="cs-title">
          A website, built <em>together.</em>
        </h2>

        <div className="cs-frame">
          <div className="cs-bar">
            <span className="cs-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="cs-url" aria-hidden="true"><b /> sitecraft / new-site</span>
            <button ref={replayRef} type="button" className="cs-replay" aria-label="Replay the animation">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.700M3 4v5h5" /></svg>
            </button>
          </div>

          <div ref={vpRef} className="cs-vp" role="img" aria-label="Animation: six cursors, one for each role, build a Sitecraft website from an empty canvas to a finished page.">
            <div ref={stageRef} className="cs-stage" aria-hidden="true">
              <div className="cs-grid" />
              <p className="cs-untitled">Untitled page</p>

              <div ref={pageRef} className="cs-page">
                <header data-k="nav" className="cs-el cs-nav" data-s="done">
                  <div className="cs-brand">
                    <Logo k="logo" />
                    <b data-k="logot" data-type="1" className="cs-el cs-serif">Sitecraft</b>
                  </div>
                  <ul>
                    {LINKS.map((label, i) => (
                      <li key={label} data-k={`l${i}`} className="cs-el cs-pop">{label}</li>
                    ))}
                  </ul>
                  <span data-k="cta" className="cs-el cs-cta"><span>Start a project</span></span>
                </header>

                <section className="cs-hero">
                  <div className="cs-copy">
                    <span data-k="eye" className="cs-el cs-pop cs-eye"><i />Sitecraft studio</span>
                    <h1 data-k="h1" className="cs-el cs-serif cs-h1">
                      <span data-k="h1a" data-type="1">Websites that feel </span>
                      <span data-k="mark" className="cs-mark on"><span data-k="h1b" data-type="1">alive.</span></span>
                    </h1>
                    <p data-k="p" data-type="1" className="cs-el cs-p spaced">Templates, components and motion, made with care.</p>
                    <div className="cs-btns">
                      <span data-k="b1" className="cs-el cs-btn cs-b1"><span>Browse templates</span></span>
                      <span data-k="b2" className="cs-el cs-btn cs-b2"><span>Start a project</span></span>
                    </div>
                  </div>
                  <div data-k="img" className="cs-el cs-img sunrise">
                    <svg className="cs-art" viewBox="0 0 380 420" preserveAspectRatio="xMidYMid slice">
                      <defs>
                        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f3d2a" /><stop offset="1" stopColor="#2f9e5b" /></linearGradient>
                        <pattern id="cs-dot" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.600" fill="#d6f36b" opacity=".55" /></pattern>
                      </defs>
                      <rect width="380" height="420" fill="url(#cs-sky)" />
                      <rect width="380" height="260" fill="url(#cs-dot)" opacity=".5" />
                      <g className="cs-sun"><circle cx="250" cy="250" r="52" fill="#d6f36b" /></g>
                      <path d="M0 300 C70 250 150 290 230 262 S350 240 380 270 V420 H0Z" fill="#7fc59a" />
                      <path d="M0 340 C90 300 170 336 250 314 S340 306 380 322 V420 H0Z" fill="#2f9e5b" />
                      <path d="M0 385 C100 358 200 384 380 362 V420 H0Z" fill="#0b1a12" />
                    </svg>
                  </div>
                </section>

                <section data-k="sec2" className="cs-sec2">
                  <h2 data-k="h2" data-type="1" className="cs-el cs-serif cs-h2">What we make</h2>
                  <div className="cs-cards">
                    {CARDS.map((card, i) => (
                      <article key={card.title} data-k={`c${i}`} data-tone={card.tone} className="cs-el cs-card play">
                        <div className="cs-cart" aria-hidden="true">
                          {i === 0 && [46, 78, 38, 66, 54].map((h, n) => <i key={n} style={{ '--h': `${h}%`, '--n': n }} />)}
                          {i === 1 && <div className="cs-mini"><i /><i /><i /><b /></div>}
                          {i === 2 && (
                            <div className="cs-prod">
                              <span data-k="sw" className="cs-sw on"><i /></span>
                              <div>{[40, 70, 52, 88].map((h, n) => <i key={n} style={{ '--h': `${h}%`, '--n': n }} />)}</div>
                            </div>
                          )}
                        </div>
                        <div className="cs-cfoot">
                          <div><h3 className="cs-serif">{card.title}</h3><p>{card.note}</p></div>
                          <span data-k={`ar${i}`} className="cs-el cs-pop cs-arrow">→</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <footer data-k="foot" className="cs-el cs-foot">
                  <div className="cs-fl">
                    <div className="cs-brand">
                      <Logo k="flogo" />
                      <b data-k="flogot" data-type="1" className="cs-el cs-serif">Sitecraft</b>
                    </div>
                    <div data-k="fnews" className="cs-el cs-news">
                      <span data-k="fmail" data-type="1">you@example.com</span>
                      <i>→</i>
                    </div>
                    <ul className="cs-soc">
                      {[0, 1, 2, 3].map((i) => <li key={i} data-k={`s${i}`} className="cs-el cs-pop" />)}
                    </ul>
                  </div>
                  {COLS.map(([title, items], i) => (
                    <div key={title} data-k={`f${i}`} className="cs-el cs-pop cs-fc">
                      <h4><i />{title}</h4>
                      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  ))}
                </footer>

                <canvas ref={trailRef} className="cs-trail" style={{ width: 1000 }} />
                <i className="cs-gv" /><i className="cs-gv" />
                <i className="cs-gh" /><i className="cs-gh" />
                <span data-k="badge" className="cs-badge" />
                {CURSORS.map(([k, name, color, ink]) => (
                  <div key={`s-${k}`} data-sel={k} className="cs-sel" style={{ '--c': color, '--ink': ink }}>
                    <b>{name}</b><i /><i /><i /><i />
                  </div>
                ))}
                {CURSORS.map(([k, name, color, ink]) => (
                  <div key={k} data-c={k} className="cs-cur" style={{ '--c': color, '--ink': ink }}>
                    <div className="cs-cur-in">
                      <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M3 2v19l5.300-5 3.600 8 3.300-1.500-3.600-7.800H19z" fill="var(--c)" stroke="#fff" strokeWidth="1.800" strokeLinejoin="round" /></svg>
                      <span className="cs-lab">{name}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div data-k="sheen" className="cs-sheen" />
              <div data-k="toast" className="cs-toast"><i>✓</i> Published</div>
            </div>
          </div>

          <ol className="cs-steps" aria-hidden="true">
            {STEPS.map((s, i) => (
              <li key={s} className="cs-step"><b>{String(i + 1).padStart(2, '0')}</b>{s}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
