'use client'

import { useEffect, useRef } from 'react'

const CHARS = '01#S$+x=@%&'
const CELL = 20

// A quiet field of code-like glyphs in the brand lime that slowly shimmers behind the hero.
export default function GlyphField({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cols = 0
    let rows = 0
    let cells = []
    let timer = 0

    const pick = () => (Math.random() < 0.4 ? { c: CHARS[Math.floor(Math.random() * CHARS.length)], a: 0.14 + Math.random() * 0.4 } : null)

    const build = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      const { clientWidth: w, clientHeight: h } = canvas
      canvas.width = w * ratio
      canvas.height = h * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      cols = Math.ceil(w / CELL)
      rows = Math.ceil(h / CELL)
      cells = Array.from({ length: cols * rows }, pick)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = '13px ui-monospace, "JetBrains Mono", monospace'
      ctx.textBaseline = 'top'
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i]
        if (!cell) continue
        ctx.fillStyle = `rgba(214,243,107,${cell.a})`
        ctx.fillText(cell.c, (i % cols) * CELL + 3, Math.floor(i / cols) * CELL + 3)
      }
    }

    build()
    const resize = new ResizeObserver(build)
    resize.observe(canvas)
    if (!reduced) {
      timer = setInterval(() => {
        const count = Math.max(4, Math.floor(cells.length * 0.02))
        for (let n = 0; n < count; n += 1) cells[Math.floor(Math.random() * cells.length)] = pick()
        draw()
      }, 160)
    }
    return () => {
      clearInterval(timer)
      resize.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />
}