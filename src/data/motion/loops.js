/*
  The loops wall. One entry per animation: its markup, its CSS and the description its prompt is built from.
  The page, the "copy code" snippet and the "copy prompt" text all come from these entries.
  To add one: append an object here (CSS class names start with lp-), nothing else to wire up.
*/

export const BASE_CSS = `@property --lp-n { syntax: '<integer>'; inherits: true; initial-value: 0; }
.lp-root { --T: calc(var(--m-dur) * 3.4); --ink: var(--foreground); --acc: var(--primary); --dim: color-mix(in oklab, var(--foreground) 20%, transparent); }
.lp-paused * { animation-play-state: paused !important; }
.lp-card { position: relative; margin: 0; aspect-ratio: 1; border-radius: calc(var(--radius, .75rem) * 1.5); background: var(--card); color: var(--ink); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--foreground) 12%, transparent); overflow: hidden; }
.lp-stage { position: absolute; inset: 0 0 26px 0; display: grid; place-items: center; }
.lp-label { position: absolute; left: 12px; bottom: 9px; font: 500 10px/1 ui-monospace, monospace; letter-spacing: .02em; color: color-mix(in oklab, var(--foreground) 55%, transparent); }
.lp-label b { color: var(--acc); font-weight: 600; }
.lp-root [class^='lp-'] i, .lp-root [class^='lp-'] b { display: block; }`

export const LOOPS = [
  {
    "n": 1,
    "id": "bars-fade",
    "title": "Bars fade",
    "blurb": "Three rounded bars breathe in sequence.",
    "goo": false,
    "html": "<div class=\"lp-bars\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i></div>",
    "css": "@keyframes lp-fade { 0%, 100% { opacity: .18; } 40%, 60% { opacity: 1; } }\n.lp-bars { display: flex; gap: 9px; }\n.lp-bars i { width: 12px; height: 48px; border-radius: 99px; background: var(--ink); animation: lp-fade var(--T) ease-in-out infinite; animation-delay: calc(var(--i) * var(--m-stagger) * 1.6); }",
    "spec": "Three vertical rounded bars of equal height (12px wide, 48px tall) side by side. They fade in and out with staggered opacity from left to right, a soft equalizer-like breathing pulse. The bars never move, only their opacity changes."
  },
  {
    "n": 2,
    "id": "bloom",
    "title": "Bloom",
    "blurb": "A flower of petals opens and closes.",
    "goo": false,
    "html": "<div class=\"lp-bloom\"><i style=\"--a:0deg\"></i><i style=\"--a:45deg\"></i><i style=\"--a:90deg\"></i><i style=\"--a:135deg\"></i><i style=\"--a:180deg\"></i><i style=\"--a:225deg\"></i><i style=\"--a:270deg\"></i><i style=\"--a:315deg\"></i></div>",
    "css": "@keyframes lp-bloom { 0%, 12% { transform: rotate(var(--a)) scale(.55, .45); } 45%, 62% { transform: rotate(calc(var(--a) + 20deg)) scale(1, 1); } 100% { transform: rotate(var(--a)) scale(.55, .45); } }\n.lp-bloom { position: relative; width: 0; height: 0; }\n.lp-bloom i { position: absolute; left: -6px; top: -30px; width: 12px; height: 30px; border-radius: 99px; background: var(--ink); transform-origin: 50% 100%; animation: lp-bloom var(--T) var(--sp) infinite; }\n.lp-bloom i:nth-child(even) { background: var(--acc); }",
    "spec": "A flower made of eight soft petals arranged in a circle, alternating the foreground and primary colours. It expands outward (petals scale up and rotate a little), holds, then contracts to a tight centre. Organic and springy."
  },
  {
    "n": 3,
    "id": "snap-grid",
    "title": "Snap grid",
    "blurb": "One tile snaps into a 3x3 grid.",
    "goo": false,
    "html": "<div class=\"lp-snap\"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>",
    "css": "@keyframes lp-snap { 0%, 8% { transform: translate(-36px, -32px) scale(.4) rotate(-25deg); opacity: 0; } 30%, 70% { transform: none; opacity: 1; } 82%, 100% { transform: translate(-36px, -32px) scale(.4) rotate(-25deg); opacity: 0; } }\n.lp-snap { display: grid; grid-template-columns: repeat(3, 15px); gap: 7px; }\n.lp-snap i { width: 15px; height: 15px; border-radius: 4px; background: var(--dim); }\n.lp-snap i:last-child { background: var(--acc); animation: lp-snap var(--T) var(--sp) infinite; }",
    "spec": "A 3x3 grid of small rounded squares where eight are static and dim. The ninth, in the primary colour, flies in from the top left, scales up with a short overshoot and snaps into place like a magnet, holds, then lifts out again."
  },
  {
    "n": 4,
    "id": "card-fan",
    "title": "Card fan",
    "blurb": "Stacked cards spread like a hand of cards.",
    "goo": false,
    "html": "<div class=\"lp-fan\"><i style=\"--i:0;--f:-1.5\"></i><i style=\"--i:1;--f:-0.5\"></i><i style=\"--i:2;--f:0.5\"></i><i style=\"--i:3;--f:1.5\"></i></div>",
    "css": "@keyframes lp-fan { 0%, 8% { transform: none; } 38%, 62% { transform: translateX(calc(var(--f) * 15px)) rotate(calc(var(--f) * 15deg)); } 100% { transform: none; } }\n.lp-fan { position: relative; width: 46px; height: 66px; }\n.lp-fan i { position: absolute; inset: 0; border-radius: 9px; transform-origin: 50% 115%; background: color-mix(in oklab, var(--ink) calc(10% + var(--i) * 9%), var(--card)); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 30%, transparent); animation: lp-fan var(--T) var(--sp) infinite; }\n.lp-fan i:last-child { background: var(--acc); }",
    "spec": "Four overlapping rounded cards stacked together. They rotate and spread apart like a hand of playing cards from a pivot below the stack, hold, then collapse back into a neat stack with a soft elastic settle. The top card uses the primary colour."
  },
  {
    "n": 5,
    "id": "gooey-tabs",
    "title": "Gooey tabs",
    "blurb": "A liquid highlight slides across a pill.",
    "goo": true,
    "html": "<div class=\"lp-gbar\"><div class=\"lp-gooey\"><i></i><i class=\"lp-trail-blob\"></i></div><span></span><span></span><span></span></div>",
    "css": "@keyframes lp-slide { 0%, 10% { transform: translateX(6px); } 42%, 60% { transform: translateX(102px); } 92%, 100% { transform: translateX(6px); } }\n.lp-gbar { position: relative; width: 140px; height: 40px; border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--dim); }\n.lp-gbar > span { position: absolute; top: 18px; width: 4px; height: 4px; border-radius: 99px; background: var(--dim); }\n.lp-gbar > span:nth-of-type(1) { left: 19px; } .lp-gbar > span:nth-of-type(2) { left: 68px; } .lp-gbar > span:nth-of-type(3) { left: 117px; }\n.lp-gooey { position: absolute; inset: 0; filter: url(#lp-goo); }\n.lp-gooey i { position: absolute; top: 6px; width: 28px; height: 28px; border-radius: 99px; background: var(--acc); animation: lp-slide var(--T) cubic-bezier(.7, 0, .2, 1) infinite; }\n.lp-gooey .lp-trail-blob { animation-delay: calc(var(--m-stagger) * 2.4); }",
    "spec": "A long pill-shaped container with a liquid highlight blob inside. The blob stretches and slides left to right with heavy viscosity, like molasses, morphing as it moves, then slides back. Use an SVG gooey filter (blur plus contrast) on two blobs, one trailing the other."
  },
  {
    "n": 6,
    "id": "blocks-scale",
    "title": "Blocks scale",
    "blurb": "Four squares pulse in a wave.",
    "goo": false,
    "html": "<div class=\"lp-blocks\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i><i style=\"--i:3\"></i></div>",
    "css": "@keyframes lp-bscale { 0%, 8% { transform: scale(1); } 28% { transform: scale(.42); } 52%, 100% { transform: scale(1); } }\n.lp-blocks { display: grid; grid-template-columns: repeat(2, 27px); gap: 9px; }\n.lp-blocks i { width: 27px; height: 27px; border-radius: 8px; background: var(--ink); animation: lp-bscale var(--T) var(--sp) infinite; animation-delay: calc(var(--i) * var(--m-stagger) * 1.4); }\n.lp-blocks i:nth-child(4) { background: var(--acc); }",
    "spec": "Four small rounded squares in a 2x2 grid. They scale down and back up in a staggered wave (top-left, top-right, bottom-left, bottom-right) with spring physics. The last one uses the primary colour."
  },
  {
    "n": 7,
    "id": "stretch-toggle",
    "title": "Stretch toggle",
    "blurb": "A toggle knob stretches like rubber.",
    "goo": false,
    "html": "<div class=\"lp-sw\"><i></i></div>",
    "css": "@keyframes lp-knob { 0%, 8% { left: 5px; width: 28px; } 14% { left: 5px; width: 56px; } 22%, 48% { left: 35px; width: 28px; } 56% { left: 7px; width: 56px; } 64%, 100% { left: 5px; width: 28px; } }\n@keyframes lp-swbg { 0%, 12% { background-color: color-mix(in oklab, var(--ink) 22%, transparent); } 24%, 52% { background-color: var(--acc); } 62%, 100% { background-color: color-mix(in oklab, var(--ink) 22%, transparent); } }\n.lp-sw { position: relative; width: 68px; height: 38px; border-radius: 99px; animation: lp-swbg var(--T) ease-in-out infinite; }\n.lp-sw i { position: absolute; top: 5px; left: 5px; width: 28px; height: 28px; border-radius: 99px; background: #fff; box-shadow: 0 2px 6px rgb(0 0 0 / .3); animation: lp-knob var(--T) var(--sp) infinite; }",
    "spec": "A classic pill toggle with a round knob. When it switches, the knob stretches horizontally like rubber across the track, then snaps to the other side with an elastic settle. The track colour changes to the primary colour when on. It switches on, then back off, in a loop."
  },
  {
    "n": 8,
    "id": "merge-drops",
    "title": "Merge drops",
    "blurb": "Two drops touch and become one.",
    "goo": true,
    "html": "<div class=\"lp-drops\"><i></i><i></i></div>",
    "css": "@keyframes lp-dl { 0%, 10% { transform: translateX(-32px); } 36%, 56% { transform: translateX(-4px) scale(1.15); } 84%, 100% { transform: translateX(-32px); } }\n@keyframes lp-dr { 0%, 10% { transform: translateX(32px); } 36%, 56% { transform: translateX(4px) scale(1.15); } 84%, 100% { transform: translateX(32px); } }\n.lp-drops { position: relative; width: 120px; height: 64px; filter: url(#lp-goo); }\n.lp-drops i { position: absolute; top: 15px; left: calc(50% - 17px); width: 34px; height: 34px; border-radius: 99px; background: var(--acc); }\n.lp-drops i:first-child { animation: lp-dl var(--T) cubic-bezier(.6, 0, .3, 1) infinite; }\n.lp-drops i:last-child { animation: lp-dr var(--T) cubic-bezier(.6, 0, .3, 1) infinite; }",
    "spec": "Two soft circular drops side by side. They move toward each other, touch and merge into one larger drop with a liquid blob effect (SVG gooey filter), then separate again."
  },
  {
    "n": 9,
    "id": "paper-plane",
    "title": "Paper plane",
    "blurb": "The plane takes off and the label says Sent.",
    "goo": false,
    "html": "<div class=\"lp-plane\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M22 2 11 13M22 2l-7 20-4-9-9-4z\"/></svg><b class=\"lp-wake\"></b><span class=\"lp-say lp-send\">Send</span><span class=\"lp-say lp-sent\">Sent</span></div>",
    "css": "@keyframes lp-fly { 0%, 10% { transform: none; opacity: 1; } 34% { transform: translate(38px, -38px) scale(.8); opacity: 0; } 35% { transform: translate(-38px, 38px) scale(.8); opacity: 0; } 62%, 100% { transform: none; opacity: 1; } }\n@keyframes lp-wake { 0%, 10% { opacity: 0; transform: rotate(-45deg) scaleX(0); } 22% { opacity: .8; transform: rotate(-45deg) scaleX(1); } 36%, 100% { opacity: 0; transform: rotate(-45deg) scaleX(1); } }\n@keyframes lp-sendout { 0%, 24% { opacity: 1; filter: blur(0); } 34%, 60% { opacity: 0; filter: blur(4px); } 72%, 100% { opacity: 1; filter: blur(0); } }\n@keyframes lp-sentin { 0%, 24% { opacity: 0; filter: blur(4px); } 36%, 56% { opacity: 1; filter: blur(0); } 68%, 100% { opacity: 0; filter: blur(4px); } }\n.lp-plane { position: relative; width: 90px; height: 90px; display: grid; place-items: center; }\n.lp-plane svg { position: absolute; top: 12px; width: 34px; height: 34px; color: var(--acc); animation: lp-fly var(--T) ease-in-out infinite; }\n.lp-wake { position: absolute; top: 28px; left: 14px; width: 28px; height: 2px; border-radius: 2px; background: var(--acc); transform-origin: 100% 50%; animation: lp-wake var(--T) ease-out infinite; }\n.lp-say { position: absolute; bottom: 8px; font: 600 12px ui-sans-serif, system-ui; }\n.lp-send { animation: lp-sendout var(--T) ease-in-out infinite; }\n.lp-sent { color: var(--acc); animation: lp-sentin var(--T) ease-in-out infinite; }",
    "spec": "A paper-plane icon that flies up and to the right with a short trail while the label under it switches from \"Send\" to \"Sent\" with a blur cross-fade. The plane then resets with a soft fade and the label returns."
  },
  {
    "n": 10,
    "id": "detent-dial",
    "title": "Detent dial",
    "blurb": "A needle clicks through 0 to 10.",
    "goo": false,
    "html": "<div class=\"lp-dial\"><div class=\"lp-hand\"><i></i></div></div>",
    "css": "@keyframes lp-count { from { --lp-n: 0; } to { --lp-n: 11; } }\n@keyframes lp-tick { 0% { transform: rotate(-8deg); } 38% { transform: rotate(3deg); } 100% { transform: rotate(0); } }\n.lp-dial { position: relative; width: 84px; height: 84px; border-radius: 99px; box-shadow: inset 0 0 0 2px var(--dim); counter-reset: lp var(--lp-n); animation: lp-count var(--T) steps(11, end) infinite; }\n.lp-dial::after { content: counter(lp); position: absolute; inset: 0; display: grid; place-items: center; font: 600 22px/1 var(--font-serif, serif); color: var(--ink); }\n.lp-hand { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform: rotate(calc(var(--lp-n) * 27deg - 135deg)); }\n.lp-hand i { position: absolute; left: -2px; top: -39px; width: 4px; height: 13px; border-radius: 3px; background: var(--acc); transform-origin: 50% 100%; animation: lp-tick calc(var(--T) / 11) ease-out infinite; }",
    "spec": "A circular dial with a needle on its rim and a large number in the centre. The number ticks through 0 to 10 in clear detent steps, and the needle gives a tiny overshoot at each step like a mechanical click. Use a registered CSS integer property for the count."
  },
  {
    "n": 11,
    "id": "domino-row",
    "title": "Domino row",
    "blurb": "Bars fall one after another.",
    "goo": false,
    "html": "<div class=\"lp-dom\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i><i style=\"--i:3\"></i><i style=\"--i:4\"></i><i style=\"--i:5\"></i><i style=\"--i:6\"></i></div>",
    "css": "@keyframes lp-fall { 0%, 6% { transform: rotate(0); background: var(--ink); } 22%, 64% { transform: rotate(58deg); background: var(--acc); } 84%, 100% { transform: rotate(0); background: var(--ink); } }\n.lp-dom { display: flex; align-items: flex-end; gap: 12px; height: 58px; }\n.lp-dom i { width: 9px; height: 52px; border-radius: 3px; transform-origin: 100% 100%; background: var(--ink); animation: lp-fall var(--T) var(--sp) infinite; animation-delay: calc(var(--i) * var(--m-stagger) * .7); }",
    "spec": "A horizontal row of seven vertical bars that fall over one after another from left to right like dominos, pivoting on their bottom right corner, with a short delay between each. Fallen bars take the primary colour. Then they stand back up."
  },
  {
    "n": 12,
    "id": "pebble-rating",
    "title": "Pebble rating",
    "blurb": "Five dots light up in turn.",
    "goo": false,
    "html": "<div class=\"lp-peb\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i><i style=\"--i:3\"></i><i style=\"--i:4\"></i></div>",
    "css": "@keyframes lp-peb { 0%, 6% { background: var(--dim); scale: 1; } 16% { background: var(--acc); scale: 1.45; } 26%, 70% { background: var(--acc); scale: 1; } 84%, 100% { background: var(--dim); scale: 1; } }\n.lp-peb { display: flex; gap: 10px; }\n.lp-peb i { width: 17px; height: 17px; border-radius: 99px; background: var(--dim); animation: lp-peb var(--T) var(--sp) infinite; animation-delay: calc(var(--i) * var(--m-stagger) * 1.1); }",
    "spec": "Five small circles in a row, like a rating. They light up in the primary colour one after another from left to right with a soft scale pop, hold, then reset."
  }
]

export const GOO_SVG =
  '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><filter id="lp-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></defs></svg>'