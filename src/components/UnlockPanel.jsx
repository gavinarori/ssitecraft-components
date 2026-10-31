'use client'

import { useState } from 'react'

import { openPurchase } from '../utils/lib/purchase'
import RestoreForm from '@component/RestoreForm'

/**
 * Two ways to buy: the whole pack, or (when `single` is given) just this component.
 * single = { id, price } ; pack = { id, title, price, count }
 */
export default function UnlockPanel({ pack, single = null, compact = false }) {
  const loading = ''
  const [showRestore, setShowRestore] = useState(false)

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
          onClick={() => setShowRestore((open) => !open)}
          className="sc-focus text-sm font-medium text-neutral-700 underline underline-offset-4"
        >
          Already bought?
        </button>
      </div>
      {showRestore && <RestoreForm />}
    </div>
  )
}