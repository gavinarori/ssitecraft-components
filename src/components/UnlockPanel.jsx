'use client'

import { useEffect, useState } from 'react'

import { openPurchase } from '../utils/lib/purchase'
import { SALES_EMAIL } from '../utils/lib/payments-status'
import RestoreForm from '@component/RestoreForm'

/**
 * Two ways to buy: the whole pack, or (when single.price is given) just this component.
 * single = { id, price } ; pack = { id, title, price, count }
 *
 * "Already bought?" opens a pre-filled "I have paid" email, so payments we handle by hand can be confirmed
 * and unlocked quickly. Buyers who paid online can still ask for their unlock link below it.
 */
const q = (value) => encodeURIComponent(value)

function paidEmail({ title, priceLabel, packId, componentId, page }) {
  const lines = [
    'Hi,',
    '',
    'I have paid and would like my code unlocked.',
    '',
    `Item: ${title}`,
    priceLabel ? `Price: ${priceLabel}` : null,
    `Pack: ${packId}`,
    componentId ? `Component number: ${componentId}` : null,
    page ? `Page: ${page}` : null,
    '',
    'Payment details (please fill in):',
    'My name:',
    'Email to send my unlock link to:',
    'How I paid (M-Pesa, PayPal, bank transfer, card):',
    'Amount and currency paid:',
    'Transaction reference or M-Pesa code:',
    'Date and time of payment:',
    '',
    'Please confirm my payment and unlock my code. Thank you!',
  ].filter((line) => line !== null)
  return { subject: `Payment confirmation: ${title}`, body: lines.join('\r\n') }
}

export default function UnlockPanel({ pack, single = null, compact = false }) {
  const loading = ''
  const [showPaid, setShowPaid] = useState(false)
  const [page, setPage] = useState('')

  useEffect(() => {
    setPage(`${window.location.origin}${window.location.pathname}${single?.id ? `#component-${single.id}` : ''}`)
  }, [single?.id])

  function buy(which) {
    openPurchase(
      which === 'single'
        ? { kind: 'component', pack: pack.id, component: single.id, title: `${pack.title}, component ${single.id}`, priceLabel: `$${single.price}` }
        : { kind: 'pack', pack: pack.id, title: `${pack.title}, all ${pack.count} components`, priceLabel: `$${pack.price}` }
    )
  }

  const dark = 'sc-focus inline-flex h-11 items-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60'
  const light = 'sc-focus inline-flex h-11 items-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 hover:bg-neutral-50 disabled:opacity-60'
  const canBuyPack = Boolean(pack.price)
  const canBuySingle = Boolean(single?.price)

  // what the buyer can confirm: the component, the pack, or both (whatever is on sale; at least the component)
  const paidItems = []
  if (single?.id && (canBuySingle || !canBuyPack)) {
    paidItems.push({ key: 'single', label: 'This component', title: `${pack.title}, component ${single.id}`, priceLabel: canBuySingle ? `$${single.price}` : '', componentId: single.id })
  }
  if (canBuyPack) {
    paidItems.push({ key: 'pack', label: `All ${pack.count} components`, title: `${pack.title}, all ${pack.count} components`, priceLabel: `$${pack.price}`, componentId: '' })
  }

  const small = 'sc-focus inline-flex h-9 items-center justify-center rounded-lg px-3 text-xs font-semibold'

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className="flex flex-wrap items-center gap-3">
        {canBuySingle && (
          <button type="button" onClick={() => buy('single')} disabled={Boolean(loading)} className={dark}>
            {loading === 'single' ? 'Opening checkout…' : `This component · $${single.price}`}
          </button>
        )}
        {canBuyPack && (
          <button type="button" onClick={() => buy('pack')} disabled={Boolean(loading)} className={canBuySingle ? light : dark}>
            {loading === 'pack' ? 'Opening checkout…' : `All ${pack.count} · $${pack.price}`}
            {canBuySingle && single.price * pack.count > pack.price && (
              <span className="ml-2 rounded-full bg-[var(--lf-lime)] px-2 py-0.5 text-[11px] font-semibold text-[var(--lf-forest)]">
                Save {Math.round((1 - pack.price / (single.price * pack.count)) * 100)}%
              </span>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowPaid((open) => !open)}
          aria-expanded={showPaid}
          className="sc-focus text-sm font-medium text-neutral-700 underline underline-offset-4"
        >
          Already bought?
        </button>
      </div>

      {showPaid && (
        <div className="space-y-4 rounded-xl bg-neutral-50 p-4 ring-1 ring-neutral-200">
          <div>
            <p className="text-sm font-semibold text-neutral-950">Paid already? Tell us.</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-600">
              Pick what you paid for. We open an email with the details filled in. Add your payment reference, press send, and we confirm your payment and send you an unlock link.
            </p>
          </div>

          <ul className="space-y-2">
            {paidItems.map((item) => {
              const { subject, body } = paidEmail({ ...item, packId: pack.id, page })
              const mailto = `mailto:${SALES_EMAIL}?subject=${q(subject)}&body=${q(body)}`
              const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${q(SALES_EMAIL)}&su=${q(subject)}&body=${q(body)}`
              return (
                <li key={item.key} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 ring-1 ring-neutral-200">
                  <span className="text-sm font-medium text-neutral-900">
                    I paid for: {item.label}
                    {item.priceLabel ? <span className="ml-1 font-normal text-neutral-500">· {item.priceLabel}</span> : null}
                  </span>
                  <span className="flex gap-2">
                    <a href={mailto} className={`${small} bg-neutral-950 text-white hover:bg-neutral-800`}>Email us</a>
                    <a href={gmail} target="_blank" rel="noreferrer" className={`${small} border border-neutral-300 text-neutral-900 hover:bg-neutral-50`}>Gmail</a>
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="border-t border-neutral-200 pt-3">
            <p className="mb-2 text-xs text-neutral-600">Paid online and already have a confirmation? Get your unlock link by email:</p>
            <RestoreForm />
          </div>
        </div>
      )}
    </div>
  )
}