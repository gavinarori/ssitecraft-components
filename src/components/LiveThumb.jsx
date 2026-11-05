'use client'

import { useEffect, useRef, useState } from 'react'

import TemplateShot from '@component/TemplateShot'

/**
 * The real website, shown as a thumbnail: a live iframe rendered at a true desktop width and scaled
 * down to fit, so a template never needs a screenshot to look right. Falls back to the saved
 * screenshot when there is one (cheaper, and lets tall captures glide on hover).
 *
 *   <LiveThumb template={t} />                      16:10 window
 *   <LiveThumb template={t} width={1440} height={900} path="/pricing" />
 */
export default function LiveThumb({ template, width = 1440, height = 900, path, className = '', preferLive = false }) {
  const box = useRef(null)
  const [scale, setScale] = useState(0)
  const [near, setNear] = useState(false)
  const [ready, setReady] = useState(false)

  const shot = template.screenshots?.cover
  const useShot = Boolean(shot) && !preferLive
  const src = `${template.demo.origin}${path ?? template.demo.pages[0].path}`

  useEffect(() => {
    const el = box.current
    if (!el || useShot) return
    const measure = () => setScale(el.clientWidth / width)
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && (setNear(true), watch.disconnect()), { rootMargin: '300px' })
    watch.observe(el)
    return () => {
      resize.disconnect()
      watch.disconnect()
    }
  }, [useShot, width])

  if (useShot) return <TemplateShot template={template} className={className} />

  return (
    <div ref={box} className={`at-thumb relative w-full overflow-hidden bg-[var(--at-paper-2)] ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      {!ready && <div className="at-thumb-shimmer" aria-hidden="true" />}
      {near && scale > 0 && (
        <iframe
          src={src}
          title={`${template.title} preview`}
          tabIndex={-1}
          aria-hidden="true"
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="no-referrer"
          onLoad={() => setReady(true)}
          className="at-zoom"
          style={{ width, height, transform: `scale(${scale})`, opacity: ready ? 1 : 0, transition: 'opacity .8s' }}
        />
      )}
    </div>
  )
}