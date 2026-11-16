'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import Link from 'next/link'

import ButtonStyle from '@component/ButtonStyle'
import { listThemes, getTheme } from '@util/lib/themes'
import { usePreviewTheme } from '@util/lib/theme-store'

const swatch = (theme) => {
  const s = theme.styles.light
  return [s.primary, s.background, s.accent]
}

function Swatch({ theme }) {
  return (
    <span className="flex -space-x-1" aria-hidden>
      {swatch(theme).map((color, index) => (
        <span key={index} className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: color }} />
      ))}
    </span>
  )
}

export default function PreviewTheme() {
  const [themeId, setThemeId] = usePreviewTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const box = useRef(null)

  const themes = useMemo(() => listThemes(), [])
  const current = themeId ? getTheme(themeId) : null
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? themes.filter((theme) => theme.label.toLowerCase().includes(q)) : themes
  }, [themes, query])

  useEffect(() => {
    if (!open) return
    const onDown = (event) => box.current && !box.current.contains(event.target) && setOpen(false)
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (id) => {
    setThemeId(id)
    setOpen(false)
  }

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open}>
        <ButtonStyle buttonEmoji="🎨" buttonText={current ? current.label : 'Theme'} buttonActive={!!current} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search themes"
            aria-label="Search themes"
            className="mb-2 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-indigo-400"
          />
          <ul role="listbox" className="max-h-64 space-y-0.5 overflow-y-auto">
            {!query && (
              <li>
                <button
                  type="button"
                  role="option"
                  aria-selected={!current}
                  onClick={() => pick('')}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-slate-100 ${!current ? 'font-semibold text-slate-900' : 'text-slate-600'}`}
                >
                  Original colours
                  {!current && <span aria-hidden>✓</span>}
                </button>
              </li>
            )}
            {shown.map((theme) => (
              <li key={theme.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={theme.id === themeId}
                  onClick={() => pick(theme.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-slate-100 ${theme.id === themeId ? 'font-semibold text-slate-900' : 'text-slate-600'}`}
                >
                  <span className="truncate">{theme.label}</span>
                  <Swatch theme={theme} />
                </button>
              </li>
            ))}
            {!shown.length && <li className="px-2.5 py-3 text-sm text-slate-500">No theme matches “{query}”.</li>}
          </ul>
          <div className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
            Previews only: the code you copy keeps its original classes.{' '}
            <Link href={current ? `/themes?theme=${current.id}` : '/themes'} className="font-medium text-indigo-600 hover:underline">
              Open theme studio
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}