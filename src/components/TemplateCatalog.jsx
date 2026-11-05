'use client'

import { useMemo, useState } from 'react'

import CompareDock from '@component/CompareDock'
import Reveal from '@component/Reveal'
import TemplateCard from '@component/TemplateCard'

// templates arrive already stripped of provider data, so this is safe to ship to the browser
export default function TemplateCatalog({ templates, categories }) {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return templates.filter((template) => {
      if (category !== 'all' && template.category !== category) return false
      if (!needle) return true
      return [template.title, template.tagline, ...template.stack].some((text) => text.toLowerCase().includes(needle))
    })
  }, [templates, category, query])

  const pill = (active) => `at-pill sc-focus ${active ? '' : ''}`

  return (
    <div className="space-y-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')} className={pill(category === 'all')}>
            All <span className="tabular-nums opacity-60">{templates.length}</span>
          </button>
          {categories.map(({ value, label, count }) => (
            <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)} className={pill(category === value)}>
              {label} <span className="tabular-nums opacity-60">{count}</span>
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="template-filter" className="sr-only">Filter templates</label>
          <input
            id="template-filter"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or stack"
            className="sc-focus h-[38px] w-full rounded-full bg-transparent px-4 text-sm text-[var(--at-ink)] placeholder:text-[var(--at-mute)] ring-1 ring-[var(--at-line)] sm:w-64"
          />
        </div>
      </div>

      {visible.length ? (
        <ul className="grid gap-x-10 gap-y-20 lg:grid-cols-2">
          {visible.map((template, index) => (
            <li key={template.slug} className={`flex ${index % 2 ? 'lg:mt-24' : ''}`}>
              <Reveal delay={index % 2} className="flex w-full">
                <TemplateCard template={template} index={templates.indexOf(template)} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="rounded-3xl p-12 text-center text-sm text-[var(--at-mute)] ring-1 ring-[var(--at-line)]">
          Nothing matches. Try clearing the filter.
        </p>
      )}

      <CompareDock />
    </div>
  )
}