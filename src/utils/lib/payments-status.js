/**
 * One switch for "online payment is paused".
 * Payments are in MAINTENANCE unless NEXT_PUBLIC_PAYMENTS_LIVE=1. Set that variable (and redeploy)
 * when Paystack / Lemon Squeezy are ready again; nothing else needs to change.
 */
export const PAYMENTS_LIVE = process.env.NEXT_PUBLIC_PAYMENTS_LIVE === '1'

export const SALES_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'arorigavin@gmail.com'