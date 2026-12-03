'use client'

import { useState } from 'react'

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || ''

const KINDS = ['Website', 'Product UI', 'Design + motion system', 'Not sure yet']
const WHEN = ['As soon as possible', 'This quarter', 'Later this year', 'Just exploring']

const field =
  'w-full rounded-xl border border-[var(--at-line)] bg-white/70 px-4 py-3 text-[15px] text-[var(--at-ink)] outline-none transition placeholder:text-[var(--at-mute)]/70 focus:border-[var(--at-forest)] focus:bg-white'

// No server needed: the brief opens in the visitor's own email app, addressed to you.
export default function WorkBrief() {
  const [sent, setSent] = useState(false)

  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const get = (key) => String(data.get(key) || '').trim()
    const subject = `Project brief: ${get('kind') || 'New project'}${get('company') ? ` (${get('company')})` : ''}`
    const body = [
      `Name: ${get('name')}`,
      `Company: ${get('company')}`,
      `Email: ${get('email')}`,
      `Looking for: ${get('kind')}`,
      `Timing: ${get('when')}`,
      '',
      'What we want to build:',
      get('about'),
    ].join('\n')
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <form onSubmit={submit} className="grid gap-4" aria-describedby="brief-note">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Your name
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Company
          <input name="company" autoComplete="organization" className={field} />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        Work email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          What do you need?
          <select name="kind" defaultValue={KINDS[0]} className={field}>
            {KINDS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          When
          <select name="when" defaultValue={WHEN[1]} className={field}>
            {WHEN.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        Tell us what you are building
        <textarea name="about" required rows={5} placeholder="What it is, who it is for, and what a great result looks like." className={`${field} resize-y`} />
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="at-btn at-btn-dark sc-focus" disabled={!EMAIL}>
          Send the brief <span aria-hidden="true">→</span>
        </button>
        <p id="brief-note" className="text-sm text-[var(--at-mute)]" role="status">
          {sent ? 'Your email app should have opened with the brief ready to send.' : 'This opens your email app with the brief filled in.'}
        </p>
      </div>
      {!EMAIL && <p className="text-sm text-red-700">Set NEXT_PUBLIC_CONTACT_EMAIL to turn this form on.</p>}
    </form>
  )
}