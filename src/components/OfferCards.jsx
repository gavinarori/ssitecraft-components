'use client'

import { useEffect, useState } from 'react'

const PALETTES = [
  ['#d6f36b', '#7fc59a', '#2f9e5b', '#0d1b13', '#f3efe6'],
  ['#0f3d2a', '#2f9e5b', '#d6f36b', '#f3efe6', '#7fc59a'],
  ['#a7c957', '#386641', '#f3efe6', '#d6f36b', '#0d1b13'],
  ['#7fc59a', '#d6f36b', '#0f3d2a', '#e9e2cf', '#2f9e5b'],
]
const HEIGHTS = [120, 170, 90, 150, 110]

function Systems() {
  const [i, setI] = useState(0)
  const palette = PALETTES[i]
  return (
    <button type="button" onClick={() => setI((i + 1) % PALETTES.length)} className="wk-card sc-focus" style={{ '--img': "url('https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D')", '--fb': 'linear-gradient(150deg,#2f9e5b,#0f3d2a)' }} aria-label="Design and motion systems. Click to remix the palette.">
      <div className="wk-art">
        <div className="wk-swatches" aria-hidden="true">
          {palette.map((color, k) => (
            <i key={k} style={{ '--c': color, '--h': `${HEIGHTS[k]}px`, '--k': k }} />
          ))}
        </div>
      </div>
      <div>
        <h3 className="at-serif text-3xl leading-tight">Design + motion systems</h3>
        <p className="wk-hint mt-3">Click to remix</p>
      </div>
    </button>
  )
}

function Websites() {
  return (
    <a href="/templates" className="wk-card sc-focus" style={{ '--img': "url('/templates/estate/1.png')", '--fb': 'linear-gradient(150deg,#7fc59a,#1d5236)' }} aria-label="Websites. See the templates.">
      <div className="wk-art">
        <div className="wk-browser" aria-hidden="true">
          <div className="wk-browser-bar"><i /><i /><i /></div>
          <div className="overflow-hidden" style={{ height: 160 }}>
            <div className="wk-scroll">
              <b style={{ width: '45%', height: 16 }} />
              <b style={{ width: '80%' }} />
              <div className="wk-block" />
              <b style={{ width: '65%' }} />
              <b style={{ width: '90%' }} />
              <div className="wk-block alt" />
              <b style={{ width: '55%' }} />
              <div className="wk-block" />
            </div>
          </div>
        </div>
      </div>
      <div>
        <h3 className="at-serif text-3xl leading-tight">Websites</h3>
        <p className="wk-hint mt-3">See the templates →</p>
      </div>
    </a>
  )
}

function Product() {
  const [on, setOn] = useState(false)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!auto) return undefined
    const timer = setInterval(() => setOn((value) => !value), 2600)
    return () => clearInterval(timer)
  }, [auto])

  const A = [40, 70, 55, 90, 60]
  const B = [95, 60, 110, 45, 120]
  return (
    <div className="wk-card" style={{ cursor: 'default', '--img': "url('https://images.unsplash.com/photo-1573867607590-361ea324975e?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D')", '--fb': 'linear-gradient(150deg,#12281c,#2f6a49)' }}>
      <div className="wk-art">
        <div className="wk-dash" data-on={on} aria-hidden="false">
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Switch the dashboard view"
            className="wk-switch sc-focus"
            onClick={() => {
              setAuto(false)
              setOn((value) => !value)
            }}
          />
          <div className="wk-bars" aria-hidden="true">
            {A.map((a, k) => (
              <i key={k} style={{ '--a': `${a}px`, '--b': `${B[k]}px`, '--k': k }} />
            ))}
          </div>
        </div>
      </div>
      <div>
        <h3 className="at-serif text-3xl leading-tight">Product interfaces</h3>
        <p className="wk-hint mt-3">Flip the switch</p>
      </div>
    </div>
  )
}

export default function OfferCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <Systems />
      <Websites />
      <Product />
    </div>
  )
}