'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/* ------------------------------------------------------------------------------------------
   Micro-interactions lab. Twelve small, common interface moments, written from scratch and all
   driven by the studio's five --m-* tokens (see the .mi-* rules in motion-studio.css).
------------------------------------------------------------------------------------------ */

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--at-lime)]'

function Tile({ title, note, children, className = '' }) {
  return (
    <section className={`flex min-h-[190px] flex-col rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10 ${className}`}>
      <header className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-medium text-white">{title}</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">{note}</span>
      </header>
      <div className="flex flex-1 items-center justify-center py-4">{children}</div>
    </section>
  )
}

/* 1. Toggle: the thumb stretches while pressed, then travels on your curve */
function Toggle() {
  const [on, setOn] = useState(true)
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Notifications" onClick={() => setOn(!on)} className={`mi-sw rounded-full ${FOCUS}`}>
      <span className="mi-thumb" />
    </button>
  )
}

/* 2. Like: a pop and a burst whose reach is the distance token */
function Like() {
  const [on, setOn] = useState(false)
  const [burst, setBurst] = useState(0)
  const press = () => {
    setOn(!on)
    if (!on) setBurst((n) => n + 1)
  }
  return (
    <button type="button" onClick={press} aria-pressed={on} aria-label="Like" className={`relative grid size-14 place-items-center rounded-full bg-white/10 ${FOCUS}`}>
      <svg key={`h${burst}`} viewBox="0 0 24 24" className={`mi-heart size-7 ${on ? 'on' : ''}`} fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 6.1-8 11-8 11z" /></svg>
      {burst > 0 && on && (
        <span key={burst} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {Array.from({ length: 8 }, (_, i) => <i key={i} className="mi-spark" style={{ '--a': `${i * 45}deg` }} />)}
        </span>
      )}
    </button>
  )
}

/* 3. Accordion: height animates through grid rows, so nothing is measured */
function Accordion() {
  const [open, setOpen] = useState(0)
  const items = [['Shipping', 'Free over $50, tracked, 2 to 4 days.'], ['Returns', 'Thirty days, no questions asked.'], ['Care', 'Cold wash, line dry, never bleach.']]
  return (
    <div className="w-full max-w-xs divide-y divide-white/10 rounded-xl ring-1 ring-white/10">
      {items.map(([label, body], i) => (
        <div key={label} className="mi-acc" data-open={open === i}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm text-white ${FOCUS}`}>
            {label}
            <svg viewBox="0 0 24 24" className="mi-chev size-4 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <div className="mi-acc-body"><div><p className="px-3.5 pb-3 text-xs leading-relaxed text-white/55">{body}</p></div></div>
        </div>
      ))}
    </div>
  )
}

/* 4. Toast stack: newest on top, older ones tuck behind it */
function Toasts() {
  const [list, setList] = useState([])
  const id = useRef(0)
  const messages = ['Saved to drafts', 'Link copied', 'Invite sent', 'Theme applied']
  const push = () => {
    const n = ++id.current
    setList((items) => [...items.filter((t) => !t.leaving).slice(-2), { id: n, text: messages[n % messages.length] }])
    setTimeout(() => setList((items) => items.map((t) => (t.id === n ? { ...t, leaving: true } : t))), 3000)
    setTimeout(() => setList((items) => items.filter((t) => t.id !== n)), 3600)
  }
  const live = list.filter((t) => !t.leaving)
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="relative h-14 w-56">
        {list.map((toast) => {
          const depth = live.length - 1 - live.findIndex((t) => t.id === toast.id)
          return (
            <div key={toast.id} className="mi-toast" data-leaving={toast.leaving || undefined} style={{ '--n': toast.leaving ? 0 : depth }} role="status">
              <span className="size-2 rounded-full bg-[var(--at-lime)]" aria-hidden="true" />
              {toast.text}
            </div>
          )
        })}
      </div>
      <button type="button" onClick={push} className={`rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-[var(--at-lime)] ${FOCUS}`}>Notify</button>
    </div>
  )
}

/* 5. Number drum: each digit rolls to its value, ones first */
function Drum() {
  const [value, setValue] = useState(2481)
  const digits = String(value).split('').reverse()
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="at-serif flex text-5xl text-white" aria-live="polite" aria-label={String(value)}>
        {digits.map((_, i) => digits[digits.length - 1 - i]).map((digit, i) => (
          <span key={`${digits.length}-${i}`} className="mi-drum" aria-hidden="true">
            <span className="mi-col" style={{ '--v': Number(digit), '--p': digits.length - 1 - i }}>
              {Array.from({ length: 10 }, (_, d) => <span key={d}>{d}</span>)}
            </span>
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setValue((v) => Math.max(0, v - 137))} className={`rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20 ${FOCUS}`}>− 137</button>
        <button type="button" onClick={() => setValue((v) => Math.min(99999, v + 137))} className={`rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20 ${FOCUS}`}>+ 137</button>
        <button type="button" onClick={() => setValue(Math.floor(Math.random() * 9000) + 100)} className={`rounded-lg bg-[var(--at-lime)] px-3 py-1.5 text-xs font-semibold text-[var(--at-ink)] ${FOCUS}`}>Random</button>
      </div>
    </div>
  )
}

/* 6. Text swap: the old line blurs up and away while the new one settles in */
const LINES = ['Designing the details', 'Tuning the easing', 'Shipping something calm']
function TextSwap() {
  const [state, setState] = useState({ n: 0, prev: null })
  const next = () => setState(({ n }) => ({ n: (n + 1) % LINES.length, prev: LINES[n] }))
  return (
    <button type="button" onClick={next} aria-label="Next line" className={`relative block h-9 w-64 rounded-lg text-center ${FOCUS}`}>
      {state.prev && <span key={`o${state.n}`} aria-hidden="true" className="mi-out at-serif text-2xl text-white/80">{state.prev}</span>}
      <span key={`i${state.n}`} className={`${state.prev ? 'mi-in' : ''} at-serif block text-2xl text-white`}>{LINES[state.n]}</span>
    </button>
  )
}

/* 7. Checkbox: the tick draws itself along its path */
function Check() {
  const [items, setItems] = useState([true, false, false])
  const labels = ['Easing set', 'Duration tuned', 'Reduced motion tested']
  return (
    <ul className="space-y-2.5">
      {labels.map((label, i) => (
        <li key={label}>
          <button type="button" role="checkbox" aria-checked={items[i]} onClick={() => setItems((all) => all.map((v, j) => (j === i ? !v : v)))} className={`flex items-center gap-3 rounded-lg text-sm text-white ${FOCUS}`}>
            <span className="mi-box">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="#10170f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
            </span>
            {label}
          </button>
        </li>
      ))}
    </ul>
  )
}

/* 8. Error shake: the amplitude follows the distance token */
function Shake() {
  const [tries, setTries] = useState(0)
  const [value, setValue] = useState('')
  const submit = (event) => {
    event.preventDefault()
    if (!value.trim()) setTries((n) => n + 1)
    else setValue('')
  }
  return (
    <form onSubmit={submit} className="w-full max-w-[15rem] space-y-2" noValidate>
      <div key={tries} className={tries ? 'mi-shake' : ''}>
        <input value={value} onChange={(event) => setValue(event.target.value)} aria-invalid={tries > 0 && !value} placeholder="Email address" className={`w-full rounded-lg bg-black/30 px-3 py-2 text-sm text-white outline-none ring-1 transition placeholder:text-white/30 ${tries > 0 && !value ? 'ring-rose-400' : 'ring-white/15'} focus:ring-[var(--at-lime)]`} />
      </div>
      <p className={`h-4 text-xs text-rose-300 transition-opacity ${tries > 0 && !value ? 'opacity-100' : 'opacity-0'}`} role="alert">{tries > 0 && !value ? 'We need an address to continue.' : ''}</p>
      <button type="submit" className={`w-full rounded-lg bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-[var(--at-lime)] ${FOCUS}`}>Submit empty</button>
    </form>
  )
}

/* 9. Shimmer text: a masked highlight sweeps across the letters */
function Shimmer() {
  return <p className="mi-shimmer at-serif text-3xl">Thinking it through…</p>
}

/* 10. Icon swap: scale and blur, no jump */
function IconSwap() {
  const [playing, setPlaying] = useState(false)
  return (
    <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'} aria-pressed={playing} className={`relative size-14 rounded-full bg-white text-[var(--at-ink)] ${FOCUS}`}>
      <span className="mi-ic" data-on={!playing}><svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg></span>
      <span className="mi-ic" data-on={playing}><svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg></span>
    </button>
  )
}

/* 11. Avatar group: neighbours lift with distance falloff */
function Avatars() {
  const group = useRef(null)
  const tones = ['#d7f26b', '#7dd3fc', '#fda4af', '#c4b5fd', '#fcd34d']
  const move = (event) => {
    const items = group.current.querySelectorAll('.mi-av')
    items.forEach((el) => {
      const box = el.getBoundingClientRect()
      const k = Math.max(0, 1 - Math.abs(event.clientX - (box.left + box.width / 2)) / 90)
      el.style.setProperty('--k', (k * k).toFixed(3))
    })
  }
  const leave = () => group.current.querySelectorAll('.mi-av').forEach((el) => el.style.setProperty('--k', '0'))
  return (
    <div ref={group} onPointerMove={move} onPointerLeave={leave} className="flex -space-x-3 px-4 py-6" role="group" aria-label="Team">
      {tones.map((tone, i) => (
        <span key={tone} className="mi-av grid size-12 place-items-center rounded-full text-sm font-semibold text-[var(--at-ink)] ring-2 ring-[#10170f]" style={{ background: tone }}>{'ABCDE'[i]}</span>
      ))}
    </div>
  )
}

/* 12. Tilt: pointer-driven 3D with a cursor glare */
function Tilt() {
  const card = useRef(null)
  const move = (event) => {
    const box = card.current.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    const el = card.current
    el.style.setProperty('--rx', ((x - 0.5) * 2).toFixed(3))
    el.style.setProperty('--ry', ((y - 0.5) * 2).toFixed(3))
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
  }
  const leave = () => ['--rx', '--ry'].forEach((k) => card.current.style.setProperty(k, '0'))
  return (
    <div className="[perspective:700px]">
      <div ref={card} onPointerMove={move} onPointerLeave={leave} className="mi-tilt relative h-28 w-48 overflow-hidden rounded-2xl bg-gradient-to-br from-[#d7f26b] to-[#34d399] p-4 text-[var(--at-ink)] shadow-2xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em]">Atelier</p>
        <p className="at-serif mt-6 text-2xl leading-none">Member</p>
        <span aria-hidden="true" className="mi-glare pointer-events-none absolute inset-0" />
      </div>
    </div>
  )
}

export default function MicroScene() {
  return (
    <div className="h-full min-h-[440px] overflow-y-auto p-3 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Tile title="Toggle" note="press + travel"><Toggle /></Tile>
        <Tile title="Like" note="pop + burst"><Like /></Tile>
        <Tile title="Accordion" note="grid rows"><Accordion /></Tile>
        <Tile title="Toast stack" note="rise + tuck"><Toasts /></Tile>
        <Tile title="Number drum" note="roll, ones first"><Drum /></Tile>
        <Tile title="Text swap" note="blur through"><TextSwap /></Tile>
        <Tile title="Checkbox" note="path draw"><Check /></Tile>
        <Tile title="Error shake" note="distance = reach"><Shake /></Tile>
        <Tile title="Shimmer" note="masked sweep"><Shimmer /></Tile>
        <Tile title="Icon swap" note="scale + blur"><IconSwap /></Tile>
        <Tile title="Avatar group" note="distance falloff"><Avatars /></Tile>
        <Tile title="Tilt + glare" note="pointer 3D"><Tilt /></Tile>
      </div>
    </div>
  )
}