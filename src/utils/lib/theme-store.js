'use client'

import { useCallback, useSyncExternalStore } from 'react'

// The theme chosen for component previews. '' means "original colours". Shared by every preview on the page
// and remembered in localStorage, so the choice follows the visitor around the site.
const KEY = 'sc_theme'
const listeners = new Set()

function read() {
  try {
    return window.localStorage.getItem(KEY) || ''
  } catch {
    return ''
  }
}

function subscribe(callback) {
  listeners.add(callback)
  const onStorage = (event) => event.key === KEY && callback()
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', onStorage)
  }
}

export function setPreviewTheme(id) {
  try {
    if (id) window.localStorage.setItem(KEY, id)
    else window.localStorage.removeItem(KEY)
  } catch {}
  listeners.forEach((callback) => callback())
}

export function usePreviewTheme() {
  const themeId = useSyncExternalStore(subscribe, read, () => '')
  const set = useCallback((id) => setPreviewTheme(id), [])
  return [themeId, set]
}