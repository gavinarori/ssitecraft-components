/** A damped spring as a CSS linear() easing. bounce 0 = no overshoot, 1 = very springy. */
export function springEasing(bounce) {
  if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('animation-timing-function', 'linear(0, 1)')) return 'cubic-bezier(.34, 1.56, .64, 1)'
  const zeta = 1 - Math.min(1, Math.max(0, bounce)) * 0.82
  const w = 3.9 / zeta
  const points = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    let x
    if (zeta >= 0.999) x = 1 - (1 + 6 * t) * Math.exp(-6 * t)
    else {
      const wd = w * Math.sqrt(1 - zeta * zeta)
      x = 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t))
    }
    points.push(i === 48 ? 1 : +x.toFixed(3))
  }
  return `linear(${points.join(', ')})`
}