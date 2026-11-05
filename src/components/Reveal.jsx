'use client'

import { useEffect, useRef } from 'react'

/**
 * Fades and lifts its children into view as they scroll in.
 * Server-rendered visible: it only hides what is below the fold once the browser has hydrated,
 * so nothing is ever stuck invisible without JavaScript, and above-the-fold content never flashes.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return // already on screen

    el.dataset.atState = 'hidden'
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        requestAnimationFrame(() => (el.dataset.atState = 'in'))
        observer.disconnect()
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={className} style={{ '--d': delay }} {...rest}>
      {children}
    </Tag>
  )
}