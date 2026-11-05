'use client'

import { useState } from 'react'

import Link from 'next/link'

import { formatPrice } from '@util/lib/format'
import { TIERS, availableTiers } from '@util/lib/licenses'
import { PAYMENTS_LIVE } from '@util/lib/payments-status'
import { useCheckout } from '@util/lib/use-checkout'

import CompareToggle from '@component/CompareToggle'

const Check = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 size-4 shrink-0 text-[var(--at-lime)]" aria-hidden="true">
    <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
  </svg>
)

export default function BuyBox({ template }) {
  const tiers = availableTiers(template)
  const [tier, setTier] = useState(tiers[0])
  const { start, error, loading } = useCheckout(template.slug, { title: template.title, priceFor: (value) => formatPrice(template.price[value], template.currency) })

  return (
    <aside aria-label="Purchase" className="relative overflow-hidden rounded-[28px] bg-[var(--at-ink)] p-6 text-[var(--at-paper)] shadow-[0_40px_80px_-30px_rgb(13_27_19/0.6)] sm:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full bg-[var(--at-lime)] opacity-25 blur-3xl" />

      <p className="sc-mono relative text-[11px] uppercase tracking-[0.2em] text-white/50">Own it</p>
      <p className="at-serif relative mt-1 text-[64px] leading-none tabular-nums">{formatPrice(template.price[tier], template.currency)}</p>
      <p className="relative mt-1 text-sm text-white/60">One payment. Full source. Yours to keep.</p>

      <fieldset className="relative mt-6">
        <legend className="sr-only">License</legend>
        <div className="space-y-2">
          {tiers.map((value) => (
            <label key={value} className="block cursor-pointer">
              <input type="radio" name="tier" value={value} checked={tier === value} onChange={() => setTier(value)} className="peer sr-only" />
              <span className="flex items-start justify-between gap-3 rounded-2xl p-3.5 ring-1 ring-white/15 transition peer-checked:bg-white/10 peer-checked:ring-2 peer-checked:ring-[var(--at-lime)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--at-lime)]">
                <span>
                  <span className="block text-sm font-semibold">{TIERS[value].label}</span>
                  <span className="mt-0.5 block text-xs text-white/55">{TIERS[value].blurb}</span>
                </span>
                <span className="text-sm font-semibold tabular-nums">{formatPrice(template.price[value], template.currency)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button type="button" onClick={() => start(tier)} disabled={loading} className="at-btn sc-focus relative mt-5 w-full disabled:opacity-70">
        {`Buy ${TIERS[tier].label} · ${formatPrice(template.price[tier], template.currency)}`}
      </button>

      <p role="alert" className="relative mt-2 min-h-5 text-sm text-red-300">{error}</p>

      <div className="relative mt-1 grid grid-cols-2 gap-2">
        <Link href={`/templates/${template.slug}/preview`} className="sc-focus inline-flex h-11 items-center justify-center rounded-full text-sm font-semibold ring-1 ring-white/25 transition hover:bg-white/10">
          Live preview
        </Link>
        <CompareToggle template={template} className="!h-11 !justify-center !text-[var(--at-paper)] !shadow-[0_0_0_1px_rgb(255_255_255/0.25)] hover:!bg-white/10 aria-pressed:!bg-[var(--at-lime)] aria-pressed:!text-[var(--at-ink)]" />
      </div>

      {template.included.length ? (
        <div className="relative mt-6 border-t border-white/10 pt-5">
          <p className="sc-mono text-[11px] uppercase tracking-[0.2em] text-white/50">What you get</p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {template.included.map((item) => (
              <li key={item} className="flex gap-2"><Check />{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="relative mt-6 text-xs leading-relaxed text-white/45">
        {PAYMENTS_LIVE
          ? 'Pay with M-Pesa, mobile money or card in Africa, or send us a request from anywhere else. We email your sign-in link to your downloads.'
          : 'Online payment is being fixed, so for now you buy by email: press Buy and the message is filled in for you. We unlock your download as soon as payment is confirmed.'}{' '}
        <Link href="/legal/license" className="underline underline-offset-2 hover:text-white">License</Link>
        {' · '}
        <Link href="/legal/refunds" className="underline underline-offset-2 hover:text-white">Refunds</Link>
      </p>
    </aside>
  )
}