'use client'

import { toggleCompare, useCompare } from '@util/lib/compare-store'

const Icon = ({ on }) => (
  <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {on ? <path d="m4.5 10.5 3.5 3.5 7.5-8" /> : <path d="M10 4v12M4 10h12" />}
  </svg>
)

/**
 * Adds or removes a template from the compare tray.
 *   variant="dot"  round icon button for card corners
 *   variant="pill" labelled button for toolbars and the detail page
 */
export default function CompareToggle({ template, variant = 'pill', className = '' }) {
  const { has } = useCompare()
  const on = has(template.slug)
  const label = on ? 'In compare' : 'Compare'

  if (variant === 'dot') {
    return (
      <button type="button" aria-pressed={on} aria-label={`${on ? 'Remove' : 'Add'} ${template.title} ${on ? 'from' : 'to'} compare`} title={label} onClick={() => toggleCompare(template)} className={`at-check sc-focus ${className}`}>
        <Icon on={on} />
      </button>
    )
  }

  return (
    <button type="button" aria-pressed={on} onClick={() => toggleCompare(template)} className={`at-pill sc-focus ${className}`}>
      <Icon on={on} />
      {label}
    </button>
  )
}
