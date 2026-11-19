'use client'

import { useEffect, useRef, useState } from 'react'

import ButtonStyle from '@component/ButtonStyle'

/*
  "Use with AI": hands a component to an assistant or editor without copying code around. The prompt
  carries a link to the component's registry item (not the code), so it stays short and the assistant
  fetches the real thing. Shown only when the code is open to this visitor.
*/

const ITEM = 'block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-none dark:text-gray-200 dark:hover:bg-white/10 dark:focus-visible:bg-white/10'

export function buildPrompt({ origin, name, title, pageUrl, premium }) {
  return [
    `Add the Sitecraft component "${title}" to my project.`,
    '',
    `1. Fetch ${origin}/r/${name}.json. Each entry in "files" has the component's HTML in "content" (Tailwind CSS v3 classes).`,
    '2. Rebuild it in this project’s framework and conventions (React, Vue, ...), keeping the Tailwind classes, spacing and motion exactly as they are.',
    '3. Use my theme tokens where the project has them. Do not add libraries for effects that the CSS already does.',
    '4. Keep inline <style> and <script> behaviour, and respect prefers-reduced-motion.',
    ...(premium ? ['', 'This is a premium component. If the fetch answers 401, ask me for my Sitecraft registry key and send it as "Authorization: Bearer <key>".'] : []),
    '',
    `Preview: ${pageUrl}`,
  ].join('\n')
}

export default function PreviewAgent({ componentData }) {
  const { id, title, slug, category, pro, open: isOpen } = componentData
  const [menu, setMenu] = useState(false)
  const [note, setNote] = useState('')
  const root = useRef(null)

  useEffect(() => {
    if (!menu) return
    const away = (event) => { if (!root.current?.contains(event.target)) setMenu(false) }
    const key = (event) => { if (event.key === 'Escape') { setMenu(false); root.current?.querySelector('button')?.focus() } }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key) }
  }, [menu])

  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const name = `${category}-${slug}-${id}`
  const pageUrl = `${origin}/components/${category}/${slug}#component-${id}`
  const prompt = buildPrompt({ origin, name, title: title || `Component ${id}`, pageUrl, premium: Boolean(pro && !isOpen) })
  const encoded = encodeURIComponent(prompt)

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text)
      setNote(`${label} copied`)
    } catch {
      setNote('Copy failed')
    }
    setMenu(false)
    setTimeout(() => setNote(''), 1800)
  }

  return (
    <div ref={root} className="relative">
      <button type="button" onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} title="Hand this component to an AI assistant or editor">
        <ButtonStyle buttonEmoji={note ? '✅' : '✨'} buttonText={note || 'Use with AI'} buttonActive={menu || Boolean(note)} />
      </button>
      {menu && (
        <div role="menu" aria-label="Use with AI" className="absolute left-0 top-full z-30 mt-2 w-60 rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-white/10">
          <button type="button" role="menuitem" className={ITEM} onClick={() => copy(prompt, 'Prompt')}>Copy as prompt</button>
          <button type="button" role="menuitem" className={ITEM} onClick={() => copy(`npx shadcn@latest add ${origin}/r/${name}.json`, 'Install command')}>Copy install command</button>
          <div className="my-1 h-px bg-gray-200 dark:bg-white/10" role="separator" />
          <a role="menuitem" className={ITEM} href={`https://claude.ai/new?q=${encoded}`} target="_blank" rel="noreferrer">Open in Claude</a>
          <a role="menuitem" className={ITEM} href={`cursor://anysphere.cursor-deeplink/prompt?text=${encoded}`}>Open in Cursor</a>
          <a role="menuitem" className={ITEM} href={`https://v0.dev/chat?q=${encoded}`} target="_blank" rel="noreferrer">Open in v0</a>
        </div>
      )}
    </div>
  )
}