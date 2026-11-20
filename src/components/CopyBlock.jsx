'use client'

import { useEffect, useState } from 'react'

/* A code block with a copy button. "{{origin}}" in the text becomes this site's address in the browser. */
export default function CopyBlock({ text, label }) {
  const [origin, setOrigin] = useState('https://your-site.com')
  const [done, setDone] = useState(false)
  useEffect(() => setOrigin(window.location.origin), [])
  const value = text.replaceAll('{{origin}}', origin)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    } catch {}
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-[var(--at-ink)] text-white ring-1 ring-black/10">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 pl-4 pr-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">{label || 'Code'}</p>
        <button type="button" onClick={copy} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[var(--at-lime)] hover:text-[var(--at-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]">
          {done ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-white/90"><code>{value}</code></pre>
    </div>
  )
}