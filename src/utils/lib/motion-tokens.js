/*
  Sitecraft motion language: the few numbers every component moves by.
  Four tokens (ease, duration, stagger, distance) plus an optional blur. Everything else is derived from them,
  so a whole page can be re-tuned by changing five values. Exporters below turn a set of tokens into CSS,
  Tailwind v3 config, or Motion (framer-motion) code.
*/

export const EASINGS = {
  'out-expo': { label: 'Out expo', curve: [0.16, 1, 0.3, 1], note: 'Fast start, long settle. The premium default.' },
  'out-quart': { label: 'Out quart', curve: [0.25, 1, 0.5, 1], note: 'Calm and natural.' },
  'in-out-quart': { label: 'In-out quart', curve: [0.76, 0, 0.24, 1], note: 'Deliberate, cinematic.' },
  'back-out': { label: 'Back out', curve: [0.34, 1.56, 0.64, 1], note: 'A small, friendly overshoot.' },
  standard: { label: 'Standard', curve: [0.4, 0, 0.2, 1], note: 'Neutral UI motion.' },
  linear: { label: 'Linear', curve: [0, 0, 1, 1], note: 'For loops and marquees only.' },
}

export const PRESETS = {
  calm: { label: 'Calm', ease: 'out-quart', duration: 600, stagger: 80, distance: 16, blur: 0 },
  snappy: { label: 'Snappy', ease: 'out-expo', duration: 280, stagger: 40, distance: 12, blur: 0 },
  editorial: { label: 'Editorial', ease: 'out-expo', duration: 900, stagger: 100, distance: 32, blur: 6 },
  dramatic: { label: 'Dramatic', ease: 'in-out-quart', duration: 1100, stagger: 120, distance: 48, blur: 10 },
  playful: { label: 'Playful', ease: 'back-out', duration: 520, stagger: 60, distance: 24, blur: 0 },
}

export const DEFAULT_TOKENS = { ...PRESETS.editorial, preset: 'editorial', curve: EASINGS['out-expo'].curve }

export const bezier = (curve) => `cubic-bezier(${curve.map((n) => +Number(n).toFixed(3)).join(', ')})`
const sec = (ms) => +(ms / 1000).toFixed(3)

/** CSS custom properties for a live preview. */
export function motionVars(t) {
  return {
    '--m-ease': bezier(t.curve),
    '--m-dur': `${t.duration}ms`,
    '--m-stagger': `${t.stagger}ms`,
    '--m-dist': `${t.distance}px`,
    '--m-blur': `${t.blur}px`,
  }
}

export function toCss(t) {
  return `:root {
  --motion-ease: ${bezier(t.curve)};
  --motion-duration: ${t.duration}ms;
  --motion-stagger: ${t.stagger}ms;
  --motion-distance: ${t.distance}px;
  --motion-blur: ${t.blur}px;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(var(--motion-distance)); filter: blur(var(--motion-blur)); }
  to   { opacity: 1; transform: none; filter: none; }
}

/* Put style="--i: 0", "--i: 1" ... on siblings to stagger them */
.reveal {
  animation: rise var(--motion-duration) var(--motion-ease) both;
  animation-delay: calc(var(--i, 0) * var(--motion-stagger));
}

@media (prefers-reduced-motion: reduce) {
  .reveal { animation: none; }
  * { scroll-behavior: auto !important; transition-duration: 1ms !important; }
}
`
}

export function toTailwind(t) {
  return `// tailwind.config.js  (Tailwind v3)
module.exports = {
  theme: {
    extend: {
      transitionTimingFunction: { sitecraft: '${bezier(t.curve)}' },
      transitionDuration: { sitecraft: '${t.duration}ms' },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(${t.distance}px)', filter: 'blur(${t.blur}px)' },
          to: { opacity: '1', transform: 'none', filter: 'none' },
        },
      },
      animation: {
        rise: 'rise ${t.duration}ms ${bezier(t.curve)} both',
      },
    },
  },
}

// Usage:  <div class="animate-rise motion-reduce:animate-none" style="animation-delay: ${t.stagger}ms">
//         <button class="transition duration-sitecraft ease-sitecraft hover:-translate-y-1">
`
}

export function toMotion(t) {
  return `// Motion (motion.dev), React:  npm i motion
import { motion, useReducedMotion } from 'motion/react'

export const transition = { duration: ${sec(t.duration)}, ease: [${t.curve.map((n) => +Number(n).toFixed(3)).join(', ')}] }
export const stagger = ${sec(t.stagger)}

export const container = {
  hidden: {},
  show: { transition: { staggerChildren: stagger } },
}

export const rise = {
  hidden: { opacity: 0, y: ${t.distance}, filter: 'blur(${t.blur}px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition },
}

export function Reveal({ children }) {
  const reduce = useReducedMotion()
  return (
    <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }}>
      {Array.isArray(children) ? children.map((child, i) => (
        <motion.div key={i} variants={reduce ? undefined : rise}>{child}</motion.div>
      )) : children}
    </motion.div>
  )
}
`
}