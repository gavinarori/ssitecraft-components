import { bezier } from '@util/lib/motion-tokens'

/*
  Copy-ready code for each studio scene: plain CSS plus a few lines of vanilla JavaScript, no library.
  Every scene reads the same five --m-* variables, so changing them retunes the effect.
*/

const vars = (t) => `:root {
  --m-ease: ${bezier(t.curve)};
  --m-dur: ${t.duration}ms;
  --m-stagger: ${t.stagger}ms;
  --m-dist: ${t.distance}px;
  --m-blur: ${t.blur}px;
}`

const TYPE = `/* Kinetic type: wrap each letter in <span class="ms-ltr ms-ltr-rise" style="--i:N"> */
@keyframes ms-l-rise { from { opacity: 0; transform: translateY(calc(var(--m-dist) * 1.2)); filter: blur(var(--m-blur)); } }
@keyframes ms-l-blur { from { opacity: 0; transform: scale(1.3); filter: blur(calc(var(--m-blur) * 2 + 8px)); } }
@keyframes ms-l-flip { from { opacity: 0; transform: rotateX(-100deg) translateY(.25em); } }
@keyframes ms-l-wave { 50% { transform: translateY(-.14em); } }
.ms-letters { perspective: 700px; }
.ms-ltr { display: inline-block; transform-origin: 50% 100%; animation-duration: var(--m-dur); animation-timing-function: var(--m-ease); animation-fill-mode: both; animation-delay: calc(var(--i) * var(--m-stagger) * .35); }
.ms-ltr-rise { animation-name: ms-l-rise; }
.ms-ltr-blur { animation-name: ms-l-blur; }
.ms-ltr-flip { animation-name: ms-l-flip; }
.ms-ltr-wave { animation-name: ms-l-rise, ms-l-wave; animation-duration: var(--m-dur), calc(var(--m-dur) * 1.8); animation-timing-function: var(--m-ease), ease-in-out; animation-fill-mode: both, none; animation-iteration-count: 1, infinite; animation-delay: calc(var(--i) * var(--m-stagger) * .35), calc(var(--m-dur) + var(--i) * var(--m-stagger) * .35); }
@media (prefers-reduced-motion: reduce) { .ms-ltr { animation: none; } }

/* ===== JavaScript: put this in a <script> tag. It splits any element with data-letters ===== */
document.querySelectorAll('[data-letters]').forEach((el) => {
  const text = el.textContent.trim()
  el.setAttribute('aria-label', text)
  el.classList.add('ms-letters')
  el.textContent = ''
  let i = 0
  text.split(/\\s+/).forEach((word) => {
    const w = document.createElement('span')
    w.setAttribute('aria-hidden', 'true')
    w.style.cssText = 'display:inline-block;white-space:nowrap;margin-right:.24em'
    for (const ch of word) {
      const s = document.createElement('span')
      s.className = 'ms-ltr ms-ltr-rise'
      s.style.setProperty('--i', i++)
      s.textContent = ch
      w.append(s)
    }
    el.append(w)
  })
})`

const GARDEN = `/* Pointer garden: markup is <div class="garden" data-cols="18" data-rows="10"></div> */
@keyframes ms-dotin { from { opacity: 0; transform: scale(0); } }
.garden { display: grid; width: 100%; height: 100%; padding: 24px; }
.ms-gd { --k: 0; display: grid; place-items: center; }
.ms-gd::before { content: ''; width: 8px; height: 8px; border-radius: 999px;
  background: color-mix(in srgb, #d7f26b calc(var(--k) * 100%), rgb(255 255 255 / .38));
  transform: scale(calc(1 + var(--k) * 3.6));
  transition: transform calc(var(--m-dur) * .9) var(--m-ease), background-color calc(var(--m-dur) * .9) var(--m-ease);
  animation: ms-dotin var(--m-dur) var(--m-ease) backwards; animation-delay: calc(var(--r) * var(--m-stagger) * .35); }

/* ===== JavaScript: put this in a <script> tag at the end of <body> ===== */
document.querySelectorAll('.garden').forEach((root) => {
  const cols = +root.dataset.cols || 18, rows = +root.dataset.rows || 10
  root.style.gridTemplateColumns = \`repeat(\${cols}, 1fr)\`
  root.style.gridTemplateRows = \`repeat(\${rows}, 1fr)\`
  const cells = []
  for (let n = 0; n < cols * rows; n++) {
    const c = document.createElement('span')
    c.className = 'ms-gd'
    c.style.setProperty('--r', Math.round(Math.hypot(n % cols - (cols - 1) / 2, (Math.floor(n / cols) - (rows - 1) / 2) * 1.7)))
    root.append(c); cells.push(c)
  }
  let centers = []
  const measure = () => (centers = cells.map((c) => [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2]))
  const light = (x, y, r) => centers.forEach(([cx, cy], n) => cells[n].style.setProperty('--k', ((k) => k * k)(Math.max(0, 1 - Math.hypot(x - cx, y - cy) / r)).toFixed(3)))
  measure(); new ResizeObserver(measure).observe(root)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  root.addEventListener('pointermove', (e) => { const b = root.getBoundingClientRect(); light(e.clientX - b.left, e.clientY - b.top, Math.max(150, b.width * .17)) })
  root.addEventListener('pointerleave', () => light(-999, -999, 1))
})`

const RIPPLES = `/* Ripples: put class="ripples" on any positioned container */
@keyframes ms-ring { from { transform: translate(-50%, -50%) scale(.02); opacity: .95; } to { transform: translate(-50%, -50%) scale(1); opacity: 0; } }
@keyframes ms-core { from { transform: translate(-50%, -50%) scale(0); opacity: 1; } to { transform: translate(-50%, -50%) scale(1); opacity: 0; } }
.ripples { position: relative; overflow: hidden; cursor: crosshair; }
.ms-ring { position: absolute; left: 0; top: 0; width: 560px; height: 560px; border-radius: 999px; border: 2px solid #d7f26b; pointer-events: none; animation: ms-ring calc(var(--m-dur) * 2.4) var(--m-ease) both; animation-delay: calc(var(--i) * var(--m-stagger) * 1.4); }
.ms-ring-soft { border-color: rgb(255 255 255 / .55); border-width: 1px; }
.ms-core { position: absolute; left: 0; top: 0; width: 18px; height: 18px; border-radius: 999px; background: #d7f26b; pointer-events: none; animation: ms-core calc(var(--m-dur) * 1.2) var(--m-ease) both; }

/* ===== JavaScript: put this in a <script> tag at the end of <body> ===== */
document.querySelectorAll('.ripples').forEach((box) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  box.addEventListener('pointerdown', (e) => {
    const b = box.getBoundingClientRect()
    const wrap = document.createElement('span')
    wrap.setAttribute('aria-hidden', 'true')
    wrap.style.cssText = \`position:absolute;left:\${e.clientX - b.left}px;top:\${e.clientY - b.top}px\`
    wrap.innerHTML = '<span class="ms-ring" style="--i:0"></span><span class="ms-ring ms-ring-soft" style="--i:1"></span><span class="ms-ring ms-ring-soft" style="--i:2"></span><span class="ms-core"></span>'
    box.append(wrap)
    setTimeout(() => wrap.remove(), 4000)
  })
})`

const COMPOSE = `/* Compose: position eases on your curve, so moving an element (change --x / --y) shows it.
   <div class="stage"><button class="ms-el" style="--x:30;--y:40"><span class="ms-pop"><span class="ms-loop-float">...</span></span></button></div> */
@keyframes ms-pop { from { opacity: 0; transform: translateY(var(--m-dist)) scale(.9); filter: blur(var(--m-blur)); } }
@keyframes ms-float { 0%, 100% { transform: translateY(-10px); } 50% { transform: translateY(10px); } }
@keyframes ms-spin { to { transform: rotate(360deg); } }
@keyframes ms-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.14); } }
.stage { position: relative; min-height: 440px; }
.ms-pop { display: block; animation: ms-pop var(--m-dur) var(--m-ease) backwards; animation-delay: calc(var(--i, 0) * var(--m-stagger)); }
.ms-el { position: absolute; left: calc(var(--x) * 1%); top: calc(var(--y) * 1%); transform: translate(-50%, -50%); transition: left calc(var(--m-dur) * 1.3) var(--m-ease), top calc(var(--m-dur) * 1.3) var(--m-ease); }
.ms-loop-float { display: block; animation: ms-float calc(var(--m-dur) * 4) ease-in-out infinite; }
.ms-loop-spin { display: block; animation: ms-spin calc(var(--m-dur) * 8) linear infinite; }
.ms-loop-pulse { display: block; animation: ms-pulse calc(var(--m-dur) * 2.2) ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ms-pop, .ms-loop-float, .ms-loop-spin, .ms-loop-pulse { animation: none; } }`

const TRAIL = `/* Ink trail: put class="trail" on a positioned container */
@keyframes ms-ink { from { transform: translate(-50%, -50%) scale(1); opacity: .95; } to { transform: translate(-50%, -50%) scale(0); opacity: 0; } }
.trail { position: relative; overflow: hidden; }
.ms-ink { position: absolute; width: 26px; height: 26px; border-radius: 999px; pointer-events: none; mix-blend-mode: screen; animation: ms-ink calc(var(--m-dur) * 1.5) var(--m-ease) both; }
@media (prefers-reduced-motion: reduce) { .ms-ink { display: none; } }

/* ===== JavaScript: put this in a <script> tag at the end of <body> ===== */
const colors = ['#d7f26b', '#ffffff', '#7dd3fc', '#fda4af']
document.querySelectorAll('.trail').forEach((box) => {
  let last, n = 0
  box.addEventListener('pointermove', (e) => {
    const b = box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
    if (last && Math.hypot(x - last.x, y - last.y) < 16) return
    last = { x, y }
    const dot = document.createElement('span')
    dot.className = 'ms-ink'
    dot.style.cssText = \`left:\${x}px;top:\${y}px;background:\${colors[n++ % colors.length]}\`
    dot.addEventListener('animationend', () => dot.remove())
    box.append(dot)
  })
})`

const DEPTH = `/* Depth: put class="depth" on a container. Children with class "layer" and style="--z:N" (negative = far, positive = near) lean with the pointer.
   Distance = how far layers travel, duration = how lazily they follow. */
.depth { --px: 0; --py: 0; perspective: 1100px; overflow: hidden; }
.layer { transform: translate3d(calc(var(--px) * var(--z) * var(--m-dist)), calc(var(--py) * var(--z) * var(--m-dist)), 0); transition: transform calc(var(--m-dur) * .8) var(--m-ease); }
.depth .card { transform: rotateY(calc(var(--px) * 7deg)) rotateX(calc(var(--py) * -7deg)); transition: transform calc(var(--m-dur) * .8) var(--m-ease); transform-style: preserve-3d; }
@media (prefers-reduced-motion: reduce) { .layer, .depth .card { transform: none; } }

/* ===== JavaScript: put this in a <script> tag at the end of <body> ===== */
document.querySelectorAll('.depth').forEach((box) => {
  const set = (x, y) => { box.style.setProperty('--px', x); box.style.setProperty('--py', y) }
  box.addEventListener('pointermove', (e) => { const b = box.getBoundingClientRect(); set(((e.clientX - b.left) / b.width - .5) * 2, ((e.clientY - b.top) / b.height - .5) * 2) })
  box.addEventListener('pointerleave', () => set(0, 0))
})`

const MICRO = `/* Micro-interactions: the whole look in CSS. Use the class names with your own markup:
   .mi-sw (switch, aria-checked) · .mi-heart/.mi-spark · .mi-acc + .mi-acc-body (data-open) · .mi-toast (--n = toasts in front)
   .mi-drum/.mi-col (--v digit, --p place) · .mi-in/.mi-out · .mi-box (checkbox, aria-checked on parent) · .mi-shake · .mi-shimmer
   .mi-ic (data-on) · .mi-av (--k 0..1 from the pointer) · .mi-tilt + .mi-glare (--rx --ry --gx --gy from the pointer) */
/* toggle */
.mi-sw { position: relative; width: 56px; height: 32px; background: rgb(255 255 255 / .18); transition: background-color calc(var(--m-dur) * .5) var(--m-ease); }
.mi-sw[aria-checked='true'] { background: var(--at-lime); }
.mi-thumb { position: absolute; left: 4px; top: 4px; width: 24px; height: 24px; border-radius: 999px; background: #fff; box-shadow: 0 2px 6px rgb(0 0 0 / .35); transition: transform calc(var(--m-dur) * .7) var(--m-ease), width calc(var(--m-dur) * .35) var(--m-ease); }
.mi-sw[aria-checked='true'] .mi-thumb { transform: translateX(24px); }
.mi-sw:active .mi-thumb { width: 32px; }
.mi-sw[aria-checked='true']:active .mi-thumb { transform: translateX(16px); }
/* like */
@keyframes mi-pop { 0% { transform: scale(1); } 35% { transform: scale(1.35); } 100% { transform: scale(1); } }
@keyframes mi-burst { from { transform: translate(-50%, -50%) rotate(var(--a)) translateX(10px) scale(1); opacity: 1; } to { transform: translate(-50%, -50%) rotate(var(--a)) translateX(calc(var(--m-dist) * 1.5 + 12px)) scale(.2); opacity: 0; } }
.mi-heart { color: rgb(255 255 255 / .85); }
.mi-heart.on { color: #fb7185; animation: mi-pop calc(var(--m-dur) * .7) var(--m-ease); }
.mi-spark { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; border-radius: 999px; background: #fb7185; animation: mi-burst calc(var(--m-dur) * .9) var(--m-ease) both; }
/* accordion */
.mi-acc-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows calc(var(--m-dur) * .7) var(--m-ease); }
.mi-acc-body > div { overflow: hidden; }
.mi-acc[data-open='true'] .mi-acc-body { grid-template-rows: 1fr; }
.mi-chev { transition: transform calc(var(--m-dur) * .7) var(--m-ease); }
.mi-acc[data-open='true'] .mi-chev { transform: rotate(180deg); }
/* toast stack: --n is how many toasts sit in front of this one */
@keyframes mi-toast-in { from { opacity: 0; transform: translateY(var(--m-dist)) scale(.94); filter: blur(var(--m-blur)); } }
.mi-toast { position: absolute; inset: 0 0 auto 0; display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 16px; border-radius: 14px; background: #1b261d; color: #fff; font-size: 13px; box-shadow: 0 14px 30px -12px rgb(0 0 0 / .6), inset 0 0 0 1px rgb(255 255 255 / .1);
  transform: translateY(calc(var(--n) * -10px)) scale(calc(1 - var(--n) * .06)); opacity: calc(1 - var(--n) * .3); z-index: calc(10 - var(--n)); transform-origin: 50% 100%;
  transition: transform calc(var(--m-dur) * .8) var(--m-ease), opacity calc(var(--m-dur) * .8) var(--m-ease); animation: mi-toast-in calc(var(--m-dur) * .8) var(--m-ease) backwards; }
.mi-toast[data-leaving] { opacity: 0; transform: translateY(calc(var(--m-dist) * .5)) scale(.96); }
/* number drum */
.mi-drum { display: inline-block; height: 1em; line-height: 1; overflow: hidden; font-variant-numeric: tabular-nums; }
.mi-col { display: block; transform: translateY(calc(var(--v) * -1em)); transition: transform calc(var(--m-dur) * 1.1) var(--m-ease); transition-delay: calc(var(--p) * var(--m-stagger) * .5); }
.mi-col > span { display: block; height: 1em; }
/* text swap */
@keyframes mi-in { from { opacity: 0; transform: translateY(calc(var(--m-dist) * .5)); filter: blur(calc(var(--m-blur) + 4px)); } }
@keyframes mi-out { to { opacity: 0; transform: translateY(calc(var(--m-dist) * -.5)); filter: blur(calc(var(--m-blur) + 4px)); } }
.mi-in { animation: mi-in calc(var(--m-dur) * .8) var(--m-ease) backwards; }
.mi-out { position: absolute; inset: 0; animation: mi-out calc(var(--m-dur) * .8) var(--m-ease) forwards; pointer-events: none; }
/* checkbox */
.mi-box { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; border: 2px solid rgb(255 255 255 / .4); transition: background-color calc(var(--m-dur) * .5) var(--m-ease), border-color calc(var(--m-dur) * .5) var(--m-ease); }
.mi-box path { stroke-dasharray: 22; stroke-dashoffset: 22; transition: stroke-dashoffset calc(var(--m-dur) * .7) var(--m-ease) calc(var(--m-dur) * .12); }
[aria-checked='true'] > .mi-box { background: var(--at-lime); border-color: var(--at-lime); }
[aria-checked='true'] > .mi-box path { stroke-dashoffset: 0; }
/* error shake */
@keyframes mi-shake { 10%, 90% { transform: translateX(calc(var(--m-dist) * -.1)); } 20%, 80% { transform: translateX(calc(var(--m-dist) * .2)); } 30%, 50%, 70% { transform: translateX(calc(var(--m-dist) * -.35)); } 40%, 60% { transform: translateX(calc(var(--m-dist) * .35)); } }
.mi-shake { animation: mi-shake calc(var(--m-dur) * .7) var(--m-ease); }
/* shimmer */
@keyframes mi-shim { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.mi-shimmer { background: linear-gradient(100deg, rgb(255 255 255 / .5) 35%, #fff 50%, rgb(255 255 255 / .5) 65%) 0 0 / 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: mi-shim calc(var(--m-dur) * 3) linear infinite; }
/* icon swap */
.mi-ic { position: absolute; inset: 0; display: grid; place-items: center; transition: opacity calc(var(--m-dur) * .5) var(--m-ease), transform calc(var(--m-dur) * .5) var(--m-ease), filter calc(var(--m-dur) * .5) var(--m-ease); }
.mi-ic[data-on='false'] { opacity: 0; transform: scale(.5); filter: blur(calc(var(--m-blur) + 3px)); }
/* avatar group */
.mi-av { --k: 0; transform: translateY(calc(var(--k) * var(--m-dist) * -.6)) scale(calc(1 + var(--k) * .25)); transition: transform calc(var(--m-dur) * .8) var(--m-ease); }
/* tilt + glare */
.mi-tilt { --rx: 0; --ry: 0; --gx: 50%; --gy: 50%; transform: rotateY(calc(var(--rx) * 12deg)) rotateX(calc(var(--ry) * -12deg)); transition: transform calc(var(--m-dur) * .8) var(--m-ease); }
.mi-glare { background: radial-gradient(circle at var(--gx) var(--gy), rgb(255 255 255 / .55), transparent 55%); opacity: calc(var(--rx) * var(--rx) * .6 + var(--ry) * var(--ry) * .6); transition: opacity calc(var(--m-dur) * .8) var(--m-ease); }
`

const BODY = { micro: MICRO, type: TYPE, garden: GARDEN, ripples: RIPPLES, trail: TRAIL, depth: DEPTH, compose: COMPOSE }
const NAME = { type: 'Kinetic type', garden: 'Pointer garden', ripples: 'Ripples', trail: 'Ink trail', depth: 'Depth', micro: 'Micro-interactions', compose: 'Compose' }

/** The CSS (and JS) for one scene, with the current tokens on :root. Null for the gallery. */
export function sceneCode(scene, tokens) {
  if (!BODY[scene]) return null
  return `/* Sitecraft motion: ${NAME[scene]} */\n${vars(tokens)}\n\n${BODY[scene]}\n`
}