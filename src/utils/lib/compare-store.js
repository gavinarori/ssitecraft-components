import { useSyncExternalStore } from 'react'

/**
 * The two templates a visitor has lined up to compare. Lives in the browser (sessionStorage), so it
 * survives navigation without a provider or any layout change. Max two; adding a third drops the oldest.
 */
const KEY = 'sc_compare'
const EMPTY = []
let state = EMPTY
let loaded = false
const listeners = new Set()

const valid = (entry) => entry && typeof entry.slug === 'string' && typeof entry.title === 'string'

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) || '[]')
    if (Array.isArray(saved)) state = saved.filter(valid).slice(0, 2)
  } catch {}
}

function set(next) {
  state = next.length ? next : EMPTY
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(state))
  } catch {}
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const toggleCompare = (entry) => {
  load()
  set(state.some((item) => item.slug === entry.slug) ? state.filter((item) => item.slug !== entry.slug) : [...state, { slug: entry.slug, title: entry.title }].slice(-2))
}
export const removeCompare = (slug) => {
  load()
  set(state.filter((item) => item.slug !== slug))
}
export const clearCompare = () => {
  load()
  set([])
}

/** -> { items: [{slug,title}], has(slug) } */
export function useCompare() {
  const items = useSyncExternalStore(
    subscribe,
    () => {
      load()
      return state
    },
    () => EMPTY
  )
  return { items, has: (slug) => items.some((item) => item.slug === slug) }
}

export const compareHref = (items) => {
  const [a, b] = items
  const query = new URLSearchParams()
  if (a) query.set('a', a.slug)
  if (b) query.set('b', b.slug)
  return `/templates/compare${query.size ? `?${query}` : ''}`
}