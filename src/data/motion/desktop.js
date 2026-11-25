/*
  Desktop: interactions inspired by the feel of a desktop operating system. Original work: no vendor
  artwork, icons or names. One entry per interaction: markup, CSS, a small script (function body that
  receives `root` and may return a cleanup function) and the description its prompt is built from.
  Everything on the page, in "copy code" and in "copy prompt" comes from here.
*/

export const BASE_CSS = `
.dk-root { --T: calc(var(--m-dur) * 3.4); --ink: var(--foreground); --acc: var(--primary); --acc-ink: var(--primary-foreground, #fff); --hair: color-mix(in oklab, var(--foreground) 14%, transparent);
  --glass: color-mix(in oklab, var(--card) 66%, transparent); font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.dk-wall { position: relative; overflow: hidden; color: var(--ink); isolation: isolate;
  background: radial-gradient(120% 90% at 8% 0%, color-mix(in oklab, var(--wc, var(--primary)) 52%, var(--background)), transparent 62%),
              radial-gradient(90% 80% at 100% 100%, color-mix(in oklab, var(--wc, var(--primary)) 34%, var(--wc2, #5b6cff)), transparent 60%),
              radial-gradient(70% 70% at 60% 40%, color-mix(in oklab, var(--wc, var(--primary)) 14%, var(--card)), transparent 70%), var(--background); }
.dk-wall :where(button) { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
.dk-win { background: var(--glass); backdrop-filter: blur(26px) saturate(1.7); -webkit-backdrop-filter: blur(26px) saturate(1.7); border-radius: 12px; box-shadow: 0 0 0 .5px var(--hair), 0 26px 60px -22px rgb(0 0 0 / .55), 0 2px 6px rgb(0 0 0 / .12); }
.dk-lights { display: flex; gap: 7px; }
.dk-lights i { width: 11px; height: 11px; border-radius: 99px; background: #ff5f57; box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .18); }
.dk-lights i:nth-child(2) { background: #febc2e; } .dk-lights i:nth-child(3) { background: #28c840; }
.dk-line { height: 7px; border-radius: 99px; background: color-mix(in oklab, var(--foreground) 14%, transparent); }
@keyframes dk-rise { from { opacity: 0; transform: translateY(calc(var(--m-dist) * .4)); filter: blur(calc(var(--m-blur) * .6)); } }
@media (prefers-reduced-motion: reduce) { .dk-root *, .dk-root *::before, .dk-root *::after { animation: none !important; transition-duration: .01ms !important; } }
`

const ICONS = [
  ['Files', 'linear-gradient(160deg,#6cc4ff,#2563eb)', 'M3 7.5h6l2 2h10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  ['Chat', 'linear-gradient(160deg,#7ef0a8,#15a34a)', 'M4.5 5.5h15v10.5H9.5l-5 4z'],
  ['Calendar', 'linear-gradient(160deg,#ffc27a,#ea580c)', 'M5 6.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1zM4 10.5h16M8.5 4v4M15.5 4v4'],
  ['Music', 'linear-gradient(160deg,#ff86bd,#db2777)', 'M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 17.5zM19 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
  ['Canvas', 'linear-gradient(160deg,#cdbcff,#7c3aed)', 'M12 4.5l7.5 4.2v6.6L12 19.5l-7.5-4.2V8.7zM12 12l7.5-3.3M12 12L4.5 8.7M12 12v7.5'],
  ['Terminal', 'linear-gradient(160deg,#5b5b66,#18181b)', 'M5.5 8l4 4-4 4M12.5 16.5h6'],
  ['Settings', 'linear-gradient(160deg,#c8ccd4,#6b7280)', 'M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6'],
]
const icon = ([name, bg, path], extra = '') =>
  '<button type="button" class="dk-app" aria-label="' + name + '"><i class="dk-ic" style="background:' + bg + '"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg></i><span class="dk-tip">' + name + '</span></button>'

const DOCK_HTML = '<div class="dk-dockstage"><div class="dk-dock" data-dock>' + ICONS.map((item) => icon(item)).join('') + '</div></div>'

const LP = [
  ...ICONS,
  ['Notes', 'linear-gradient(160deg,#ffe27a,#f59e0b)', 'M6 4.5h12v15H6zM9 9h6M9 12.5h6M9 16h3.5'],
  ['Photos', 'linear-gradient(160deg,#ff9a9e,#a855f7)', 'M12 4.5v5M12 14.5v5M4.5 12h5M14.5 12h5M6.7 6.7l3.5 3.5M13.8 13.8l3.5 3.5M6.7 17.3l3.5-3.5M13.8 10.2l3.5-3.5'],
  ['Maps', 'linear-gradient(160deg,#9be7c4,#0d9488)', 'M12 20.5s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10zM12 12.3a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z'],
  ['Mail', 'linear-gradient(160deg,#8fb8ff,#4f46e5)', 'M4.5 6.5h15v11h-15zM4.5 7.5l7.5 6 7.5-6'],
  ['Clock', 'linear-gradient(160deg,#9aa0ac,#27272a)', 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 8v4.3l2.8 1.7'],
]

const ROWS = [
  ['Ada Lovelace', 'Launch notes are ready for review', '#f472b6', '9:41'],
  ['Studio Team', 'New motion tokens shipped', '#60a5fa', '9:12'],
  ['Grace Hopper', 'Re: spring curves for the dock', '#34d399', '8:55'],
  ['Calendar', 'Design review in 15 minutes', '#fb923c', '8:30'],
  ['Linus', 'Pull request approved', '#a78bfa', 'Yesterday'],
  ['Margaret H.', 'Can you send the palette?', '#f87171', 'Yesterday'],
  ['Billing', 'Your invoice is available', '#facc15', 'Mon'],
  ['Alan T.', 'Notes from the workshop', '#2dd4bf', 'Mon'],
  ['Hedy L.', 'Frequency hopping demo', '#c084fc', 'Sun'],
  ['Katherine J.', 'Orbit numbers double-checked', '#38bdf8', 'Sun'],
  ['Release Bot', 'v2.4.0 is live', '#4ade80', 'Fri'],
  ['Dorothy V.', 'Welcome aboard!', '#fda4af', 'Thu'],
]
const PEEK = [['Dune', 36], ['Coral', 8], ['Dusk', 262], ['Moss', 130], ['Ember', 18], ['Frost', 200]]
const COVERS = [['Midnight Garden', 280], ['Paper Moons', 34], ['Salt & Sage', 150], ['Neon Tide', 190], ['Quiet Machines', 320], ['Slow Orbit', 60], ['Amber Hours', 14]]

export const DESKTOP = [
  {
    n: 1,
    id: 'dock-magnify',
    title: 'Dock magnify',
    blurb: 'Icons swell around your pointer and push their neighbours aside.',
    html: DOCK_HTML,
    css: `
.dk-dockstage { position: absolute; inset: 0; display: grid; place-items: end center; padding-bottom: 26px; }
.dk-dock { --d: 46px; --g: 0px; position: relative; display: flex; gap: 8px; padding: 8px 10px; }
.dk-dock::before { content: ''; position: absolute; top: 0; bottom: 0; left: calc(var(--g) / -2); right: calc(var(--g) / -2); border-radius: 22px; background: var(--glass); backdrop-filter: blur(24px) saturate(1.7); -webkit-backdrop-filter: blur(24px) saturate(1.7); box-shadow: 0 0 0 .5px var(--hair), 0 20px 50px -18px rgb(0 0 0 / .6); }
.dk-app { position: relative; z-index: 1; width: var(--d); height: var(--d); padding: 0; transform-origin: 50% 100%; transform: translateX(var(--x, 0px)) scale(var(--s, 1)); will-change: transform; }
.dk-ic { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 22.4%; box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .35), 0 4px 10px -4px rgb(0 0 0 / .5); }
.dk-ic svg { width: 52%; height: 52%; }
.dk-app[data-run]::after { content: ''; position: absolute; left: 50%; bottom: -6px; width: 4px; height: 4px; margin-left: -2px; border-radius: 99px; background: var(--ink); opacity: .7; }
.dk-tip { position: absolute; left: 50%; bottom: calc(100% + 10px); padding: 4px 9px; border-radius: 8px; white-space: nowrap; font-size: 12px; background: var(--glass); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--hair); opacity: 0; transform: translate(-50%, 4px); transition: opacity .18s ease, transform .18s ease; pointer-events: none; }
.dk-app:hover .dk-tip, .dk-app:focus-visible .dk-tip { opacity: 1; transform: translate(-50%, 0); }
@keyframes dk-hop { 0%, 100% { transform: translateY(0); } 22% { transform: translateY(-26px); } 44% { transform: translateY(0); } 62% { transform: translateY(-12px); } 80% { transform: translateY(0); } }
.dk-app.is-hop .dk-ic { animation: dk-hop calc(var(--m-dur) * 1.3) var(--sp); }
`,
    js: `
var dock = root.querySelector('[data-dock]'), apps = [].slice.call(dock.querySelectorAll('.dk-app')), n = apps.length;
var cur = apps.map(function () { return 1 }), tar = cur.slice(), centers = [], raf = 0, last = 0, spread = 1.0, reach = 120, timer = 0, auto = true;
function measure() { var d = dock.getBoundingClientRect(); centers = apps.map(function (a) { return a.offsetLeft + a.offsetWidth / 2 }); return d }
function layout() {
  var base = apps[0].offsetWidth, extra = cur.map(function (s) { return (s - 1) * base }), total = extra.reduce(function (a, b) { return a + b }, 0), run = 0;
  dock.style.setProperty('--g', total.toFixed(1) + 'px');
  apps.forEach(function (a, i) { var x = run - total / 2 + extra[i] / 2; run += extra[i]; a.style.setProperty('--s', cur[i].toFixed(3)); a.style.setProperty('--x', x.toFixed(2) + 'px') })
}
function frame(t) {
  var dt = Math.min(.05, (t - last) / 1000 || .016), moving = false; last = t;
  for (var i = 0; i < n; i++) { var d = tar[i] - cur[i]; if (Math.abs(d) > .002) { cur[i] += d * (1 - Math.exp(-dt * 15)); moving = true } else cur[i] = tar[i] }
  layout(); raf = moving ? requestAnimationFrame(frame) : 0
}
function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
function aim(x) { for (var i = 0; i < n; i++) { var k = Math.max(0, 1 - Math.abs(x - centers[i]) / reach); tar[i] = 1 + spread * k * k * (3 - 2 * k) } kick() }
function rest() { for (var i = 0; i < n; i++) tar[i] = 1; kick() }
function hop(a) { a.setAttribute('data-run', ''); a.classList.remove('is-hop'); void a.offsetWidth; a.classList.add('is-hop') }
if (dock.parentNode.clientWidth < 460) { spread = .5; reach = 80 }
measure();
dock.addEventListener('pointerenter', function () { auto = false; clearInterval(timer); measure() });
dock.addEventListener('pointermove', function (e) { auto = false; aim(e.clientX - dock.getBoundingClientRect().left) });
dock.addEventListener('pointerleave', rest);
apps.forEach(function (a) { a.addEventListener('click', function () { hop(a) }) });
// before anyone touches it, a ghost pointer sweeps the dock
var t0 = performance.now();
timer = setInterval(function () { if (!auto) return; var w = dock.offsetWidth, t = (performance.now() - t0) / 1000; var x = w * (.5 + .42 * Math.sin(t * 1.1)); aim(x); if (Math.random() < .01) hop(apps[Math.floor(Math.random() * n)]) }, 16);
return function () { clearInterval(timer); cancelAnimationFrame(raf) };
`,
    spec: 'A macOS-style dock: a frosted glass pill at the bottom holding seven squircle app icons. As the pointer moves along it, icons swell with a smooth bell-shaped falloff (the one under the pointer largest, neighbours partly) and push their neighbours sideways so the row keeps its centre. Magnification follows the pointer with a short smoothing lag, not instantly. A tooltip label rises above the hovered icon. Clicking an icon makes it hop three times with decaying height and leaves a small running dot beneath it. Before any interaction a ghost pointer sweeps the dock on its own.',
  },
  {
    n: 2,
    id: 'funnel-minimize',
    title: 'Funnel minimize',
    blurb: 'A window pours into its dock icon, and back out again.',
    html: '<div class="dk-fstage"><div class="dk-fwin dk-win" data-win><div class="dk-fbar"><div class="dk-lights"><i></i><i data-min role="button" tabindex="0" aria-label="Minimize"></i><i></i></div><span>Notes</span></div><div class="dk-fbody"><div class="dk-fside"><i class="dk-line"></i><i class="dk-line"></i><i class="dk-line"></i><i class="dk-line"></i></div><div class="dk-fmain"><i class="dk-line" style="width:58%;height:11px"></i><i class="dk-line"></i><i class="dk-line"></i><i class="dk-line" style="width:82%"></i><i class="dk-fimg"></i></div></div></div><div class="dk-fdock"><button type="button" class="dk-app dk-ficon" data-icon aria-label="Notes"><i class="dk-ic" style="background:linear-gradient(160deg,#ffe27a,#f59e0b)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M7 8h10M7 12h10M7 16h6"/></svg></i></button></div></div>',
    css: `
.dk-fstage { position: absolute; inset: 0; }
.dk-fwin { position: absolute; left: 50%; top: 9%; width: min(78%, 420px); height: 62%; margin-left: calc(min(78%, 420px) / -2); display: flex; flex-direction: column; overflow: hidden; will-change: transform, clip-path; }
.dk-fbar { display: flex; align-items: center; gap: 12px; height: 34px; padding: 0 12px; box-shadow: 0 .5px 0 var(--hair); font-size: 12px; font-weight: 600; }
.dk-fbar span { margin: 0 auto; transform: translateX(-24px); opacity: .7; }
.dk-fbar [data-min] { cursor: pointer; }
.dk-fbody { display: flex; flex: 1; min-height: 0; }
.dk-fside { width: 28%; padding: 12px; display: grid; align-content: start; gap: 10px; box-shadow: .5px 0 0 var(--hair); }
.dk-fmain { flex: 1; padding: 14px; display: grid; align-content: start; gap: 10px; }
.dk-fimg { height: 58px; border-radius: 8px; background: linear-gradient(135deg, color-mix(in oklab, var(--primary) 70%, #fff), color-mix(in oklab, var(--primary) 30%, #5b6cff)); }
.dk-fdock { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); padding: 7px 9px; border-radius: 20px; background: var(--glass); backdrop-filter: blur(24px) saturate(1.7); -webkit-backdrop-filter: blur(24px) saturate(1.7); box-shadow: 0 0 0 .5px var(--hair); }
.dk-ficon { --d: 40px; transform: none; }
`,
    js: `
var win = root.querySelector('[data-win]'), icon = root.querySelector('[data-icon]'), light = root.querySelector('[data-min]');
var anim = null, minimized = false, auto = true, timer = 0;
function build() {
  if (anim) anim.cancel();
  var w = win.getBoundingClientRect(), i = icon.getBoundingClientRect();
  var dx = (i.left + i.width / 2) - (w.left + w.width / 2), dy = (i.top + i.height / 2) - (w.top + w.height / 2);
  var T = function (p, sx, sy) { return 'translate(' + (dx * p).toFixed(1) + 'px,' + (dy * p).toFixed(1) + 'px) scale(' + sx + ',' + sy + ')' };
  anim = win.animate([
    { transform: T(0, 1, 1), clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', opacity: 1, offset: 0 },
    { transform: T(.18, .96, .92), clipPath: 'polygon(4% 0,96% 0,78% 100%,22% 100%)', opacity: 1, offset: .3 },
    { transform: T(.52, .62, .5), clipPath: 'polygon(18% 0,82% 0,62% 100%,38% 100%)', opacity: 1, offset: .62 },
    { transform: T(.86, .24, .2), clipPath: 'polygon(32% 0,68% 0,56% 100%,44% 100%)', opacity: .9, offset: .88 },
    { transform: T(1, .1, .08), clipPath: 'polygon(42% 0,58% 0,54% 100%,46% 100%)', opacity: 0, offset: 1 }
  ], { duration: parseFloat(getComputedStyle(root).getPropertyValue('--m-dur')) * 1.25 || 1100, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'both' });
  anim.pause(); anim.currentTime = minimized ? anim.effect.getTiming().duration : 0;
}
function go(to) {
  if (!anim) build(); minimized = to;
  anim.playbackRate = to ? 1 : -1;
  if (!to) { anim.effect.updateTiming({ easing: getComputedStyle(root).getPropertyValue('--sp') || 'ease-out' }) } else anim.effect.updateTiming({ easing: 'cubic-bezier(.55,0,.25,1)' });
  anim.play();
  if (to) setTimeout(function () { icon.classList.remove('is-hop'); void icon.offsetWidth; icon.classList.add('is-hop') }, parseFloat(getComputedStyle(root).getPropertyValue('--m-dur')) * 1.1 || 900);
}
function user(fn) { return function () { auto = false; clearInterval(timer); fn() } }
light.addEventListener('click', user(function () { go(true) }));
light.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); user(function () { go(true) })() } });
icon.addEventListener('click', user(function () { go(!minimized) }));
build();
timer = setInterval(function () { if (auto) go(!minimized) }, 3400);
var ro = new ResizeObserver(function () { if (!anim || anim.playState === 'running') return; var t = anim.currentTime; build(); anim.currentTime = t });
ro.observe(root);
return function () { clearInterval(timer); ro.disconnect(); if (anim) anim.cancel() };
`,
    spec: 'A window minimizing into the dock the way a genie effect does. The window (frosted glass, traffic-light buttons, a sidebar and a few skeleton lines) is clicked on its yellow button; it narrows into a funnel shape from the top down while sliding and shrinking toward a single dock icon below it, fading at the very end, and the icon gives a little bounce on arrival. Clicking the dock icon pours the window back out with a spring. Animate with the Web Animations API using clip-path polygons with the same number of points in every keyframe, plus a transform. Before any interaction it minimizes and restores on a timer.',
  },
  {
    n: 3,
    id: 'spotlight',
    title: 'Spotlight search',
    blurb: 'A search bar that springs open, filters live and slides its highlight.',
    html: '<div class="dk-spot" data-spot><button type="button" class="dk-sphint" data-open aria-label="Open search"><kbd>⌘</kbd><kbd>Space</kbd></button><div class="dk-spbox dk-win" data-box><label class="dk-spbar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input data-q placeholder="Spotlight Search" aria-label="Search" autocomplete="off" spellcheck="false"></label><div class="dk-splist" data-list><i class="dk-sphl" data-hl></i><ul data-ul></ul></div></div></div>',
    css: `
.dk-spot { position: absolute; inset: 0; display: grid; justify-items: center; align-content: start; padding-top: 12%; }
.dk-sphint { position: absolute; right: 14px; bottom: 14px; display: flex; gap: 4px; padding: 6px 8px; border-radius: 10px; background: color-mix(in oklab, var(--card) 82%, transparent); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--hair); transition: opacity .3s ease, transform calc(var(--m-dur) * .6) var(--sp); }
.dk-spot.is-open .dk-sphint { opacity: 0; transform: translateY(6px); pointer-events: none; }
.dk-sphint kbd { font: 600 11px ui-sans-serif, system-ui; padding: 2px 6px; border-radius: 6px; background: color-mix(in oklab, var(--foreground) 12%, transparent); }
.dk-spbox { width: min(400px, 88%); overflow: hidden; border-radius: 18px; opacity: 0; transform: translateY(12px) scale(.93); filter: blur(var(--m-blur)); pointer-events: none; transform-origin: 50% 0; transition: opacity calc(var(--m-dur) * .45) ease, transform calc(var(--m-dur) * .85) var(--sp), filter calc(var(--m-dur) * .5) ease; }
.dk-spot.is-open .dk-spbox { opacity: 1; transform: none; filter: none; pointer-events: auto; }
.dk-spbar { display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 16px; color: color-mix(in oklab, var(--foreground) 55%, transparent); }
.dk-spbar svg { width: 20px; height: 20px; flex: none; }
.dk-spbar input { flex: 1; min-width: 0; font: 400 18px/1 inherit; background: transparent; border: 0; outline: 0; color: var(--ink); }
.dk-spbar input::placeholder { color: color-mix(in oklab, var(--foreground) 40%, transparent); }
.dk-splist { position: relative; height: 0; padding: 0 6px; overflow: hidden; transition: height calc(var(--m-dur) * .7) var(--sp); box-shadow: inset 0 .5px 0 var(--hair); }
.dk-splist ul { margin: 0; padding: 6px 0; list-style: none; }
.dk-splist li { position: relative; display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 10px; border-radius: 10px; font-size: 14px; animation: dk-rise calc(var(--m-dur) * .7) var(--sp) backwards; animation-delay: calc(var(--i) * var(--m-stagger) * .5); transition: color .2s ease; }
.dk-splist li i { display: block; width: 22px; height: 22px; border-radius: 7px; flex: none; background: color-mix(in oklab, var(--foreground) 16%, transparent); }
.dk-splist li small { margin-left: auto; font-size: 11px; opacity: .55; }
.dk-splist li[data-on] { color: var(--acc-ink); }
.dk-splist li[data-on] i { background: rgb(255 255 255 / .3); }
.dk-sphl { position: absolute; left: 6px; right: 6px; top: 6px; height: 44px; border-radius: 10px; background: var(--acc); transform: translateY(calc(var(--hi, 0) * 44px)); transition: transform calc(var(--m-dur) * .55) var(--sp), opacity .2s ease; }
@keyframes dk-flash { 40% { transform: translateY(calc(var(--hi, 0) * 44px)) scale(1.03); filter: brightness(1.25); } }
.dk-spot.is-flash .dk-sphl { animation: dk-flash calc(var(--m-dur) * .6) ease-out; }
`,
    js: `
var spot = root.querySelector('[data-spot]'), q = root.querySelector('[data-q]'), list = root.querySelector('[data-list]'), ul = root.querySelector('[data-ul]'), hl = root.querySelector('[data-hl]');
var ITEMS = [['Motion Studio', 'App'], ['Moodboard.fig', 'Document'], ['Monthly report.pdf', 'Document'], ['Open Terminal', 'Action'], ['New Message', 'Action'], ['Calculator', 'App'], ['System Settings', 'App']];
var shown = [], hi = 0, timers = [], auto = true, open = false;
function render() {
  var term = q.value.trim().toLowerCase();
  shown = ITEMS.filter(function (it) { return !term || it[0].toLowerCase().indexOf(term) > -1 });
  hi = Math.min(hi, Math.max(0, shown.length - 1));
  ul.innerHTML = shown.length ? shown.map(function (it, i) { return '<li style="--i:' + i + '"' + (i === hi ? ' data-on' : '') + '><i></i>' + it[0] + '<small>' + it[1] + '</small></li>' }).join('') : '<li style="--i:0"><i></i>No results</li>';
  hl.style.opacity = shown.length ? 1 : 0; mark();
  list.style.height = open && (term || true) ? ((shown.length || 1) * 44 + 12) + 'px' : '0px';
}
function mark() { hl.style.setProperty('--hi', hi); [].forEach.call(ul.children, function (li, i) { if (i === hi && shown.length) li.setAttribute('data-on', ''); else li.removeAttribute('data-on') }) }
function setOpen(v) { open = v; spot.classList.toggle('is-open', v); if (v) { render() } else { list.style.height = '0px' } }
function later(fn, ms) { timers.push(setTimeout(fn, ms)) }
function stopAuto() { auto = false; timers.forEach(clearTimeout); timers = [] }
function choose() { spot.classList.add('is-flash'); later(function () { spot.classList.remove('is-flash'); setOpen(false); q.value = ''; hi = 0 }, 700) }
root.querySelector('[data-open]').addEventListener('click', function () { stopAuto(); setOpen(true); q.focus() });
q.addEventListener('input', function () { stopAuto(); hi = 0; render() });
q.addEventListener('keydown', function (e) {
  stopAuto();
  if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(shown.length - 1, hi + 1); mark() }
  if (e.key === 'ArrowUp') { e.preventDefault(); hi = Math.max(0, hi - 1); mark() }
  if (e.key === 'Enter' && shown.length) choose();
  if (e.key === 'Escape') { setOpen(false); q.value = '' }
});
q.addEventListener('pointerdown', stopAuto);
ul.addEventListener('pointermove', function (e) { var li = e.target.closest('li'); if (!li || !shown.length) return; var i = [].indexOf.call(ul.children, li); if (i !== hi) { hi = i; mark() } });
ul.addEventListener('click', function () { stopAuto(); if (shown.length) choose() });
function demo() {
  if (!auto) return; var t = 0, step = function (fn, ms) { t += ms; later(function () { if (auto) fn() }, t) };
  step(function () { setOpen(true) }, 500);
  step(function () { q.value = 'm'; hi = 0; render() }, 800);
  step(function () { q.value = 'mo'; hi = 0; render() }, 330);
  step(function () { hi = 1; mark() }, 900);
  step(function () { choose() }, 800);
  step(function () { demo() }, 2200);
}
render(); demo();
return function () { timers.forEach(clearTimeout) };
`,
    spec: 'A Spotlight-style search. A small keyboard hint chip (command + space) sits in a corner of a desktop. Opening it makes a frosted glass search box spring down and in from slightly above, scaled and blurred, settling sharp. Typing filters a list of seven items (apps, documents, actions) live. The results area grows and shrinks to fit with a spring, each row rising in with a short stagger. A single highlight pill in the primary colour slides between rows on a spring as you move with the arrow keys or the pointer, and pressing Enter makes the pill pulse before the box closes. Before any interaction a script types "mo", moves the highlight and picks a row, then repeats.',
  },
  {
    n: 4,
    id: 'mission-spread',
    title: 'Mission spread',
    blurb: 'A pile of windows fans out into a tidy grid, and back.',
    html: '<div class="dk-mc" data-mc><button type="button" class="dk-mcbtn" data-toggle aria-pressed="false">Spread</button></div>',
    css: `
.dk-mc { position: absolute; inset: 0; }
.dk-mcbtn { position: absolute; right: 14px; bottom: 14px; z-index: 40; padding: 7px 13px; border-radius: 99px; font-size: 12px; font-weight: 600; background: var(--glass); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--hair); }
.dk-mw { position: absolute; left: 0; top: 0; width: var(--w); height: var(--h); transform-origin: 50% 50%; z-index: var(--z, 1);
  transform: translate(var(--x), var(--y)) rotate(var(--r, 0deg)) scale(calc(var(--s, 1) * var(--hs, 1)));
  transition: transform calc(var(--m-dur) * 1.1) var(--sp); transition-delay: calc(var(--i) * var(--m-stagger) * .5); cursor: pointer; display: flex; flex-direction: column; overflow: hidden; text-align: left; }
.dk-mw:hover { --hs: 1.05; }
.dk-mw:focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; }
.dk-mc[data-spread] .dk-mw:hover { transition-delay: 0s; }
.dk-mwbar { display: flex; align-items: center; gap: 8px; height: 22px; padding: 0 8px; box-shadow: 0 .5px 0 var(--hair); font-size: 9px; font-weight: 600; flex: none; }
.dk-mwbar .dk-lights i { width: 7px; height: 7px; }
.dk-mwbody { flex: 1; padding: 9px; display: grid; align-content: start; gap: 6px; }
.dk-mwtint { height: 28%; border-radius: 6px; background: linear-gradient(135deg, var(--c1), var(--c2)); }
.dk-mw .dk-line { height: 5px; }
.dk-mwcap { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; font-size: 10px; opacity: 0; transition: opacity .3s ease; }
.dk-mc[data-spread] .dk-mwcap { opacity: .75; }
`,
    js: `
var mc = root.querySelector('[data-mc]'), btn = root.querySelector('[data-toggle]');
var APPS = [['Notes', '#ffd66b', '#f59e0b'], ['Canvas', '#b9a4ff', '#7c3aed'], ['Music', '#ff9ac8', '#db2777'], ['Mail', '#7cc4ff', '#2563eb'], ['Files', '#7ef0a8', '#15a34a']];
var SCATTER = [[.2, .3, -7], [.5, .24, 4], [.32, .58, -2], [.66, .52, 7], [.58, .34, -3]];
var wins = APPS.map(function (a, i) {
  var el = document.createElement('button'); el.type = 'button'; el.className = 'dk-mw dk-win'; el.style.setProperty('--i', i); el.style.setProperty('--c1', a[1]); el.style.setProperty('--c2', a[2]);
  el.innerHTML = '<div class="dk-mwbar"><div class="dk-lights"><i></i><i></i><i></i></div>' + a[0] + '</div><div class="dk-mwbody"><i class="dk-mwtint"></i><i class="dk-line" style="width:80%"></i><i class="dk-line"></i><i class="dk-line" style="width:64%"></i></div><span class="dk-mwcap">' + a[0] + '</span>';
  el.setAttribute('aria-label', a[0] + ' window'); mc.insertBefore(el, btn); return el
});
var spread = false, front = 4, auto = true, timer = 0, W = 0, H = 0, ww = 0, wh = 0;
function place() {
  W = mc.clientWidth; H = mc.clientHeight; ww = Math.min(220, W * .36); wh = ww * .66;
  var cols = W < 380 ? 2 : 3, rows = Math.ceil(wins.length / cols), cw = W / cols, ch = (H - 36) / rows, sc = Math.min(1, (cw - 18) / ww, (ch - 22) / wh);
  wins.forEach(function (el, i) {
    el.style.setProperty('--w', ww + 'px'); el.style.setProperty('--h', wh + 'px');
    var x, y, r = 0, s = 1, z = (i === front ? 20 : i + 1);
    if (!spread) { x = W * SCATTER[i][0] - ww / 2; y = H * SCATTER[i][1] - wh / 2; r = SCATTER[i][2] }
    else { var row = Math.floor(i / cols), inRow = Math.min(cols, wins.length - row * cols), col = i - row * cols, cx = cw * (col + .5 + (cols - inRow) / 2), cy = 24 + ch * (row + .5); x = cx - ww / 2; y = cy - wh / 2; s = sc; z = i + 1 }
    el.style.setProperty('--x', x.toFixed(1) + 'px'); el.style.setProperty('--y', y.toFixed(1) + 'px'); el.style.setProperty('--r', r + 'deg'); el.style.setProperty('--s', s.toFixed(3)); el.style.setProperty('--z', z);
  });
  if (spread) mc.setAttribute('data-spread', ''); else mc.removeAttribute('data-spread');
  btn.textContent = spread ? 'Close' : 'Spread'; btn.setAttribute('aria-pressed', spread);
}
function set(v) { spread = v; place() }
function stop() { auto = false; clearInterval(timer) }
btn.addEventListener('click', function () { stop(); set(!spread) });
wins.forEach(function (el, i) { el.addEventListener('click', function () { stop(); if (spread) { front = i; set(false) } else { front = i; place() } }) });
place();
timer = setInterval(function () { if (auto) set(!spread) }, 3000);
var ro = new ResizeObserver(place); ro.observe(mc);
return function () { clearInterval(timer); ro.disconnect(); wins.forEach(function (el) { el.remove() }) };
`,
    spec: 'A Mission Control-style overview. Five frosted glass windows (each with traffic lights, a coloured header block and skeleton lines) lie scattered and overlapping at slight rotations on a desktop. A Spread button (and a timer, before any interaction) fans them out to a tidy grid: each window springs to its cell, straightens, and scales down to fit, with a short stagger between windows, and captions fade in underneath. Hovering a window in the grid scales it slightly. Clicking a window in the grid brings it to the front and the grid collapses back to the pile with that window on top. Drive position, rotation and scale through CSS variables and a spring transition.',
  },
  {
    n: 5,
    id: 'notification-stack',
    title: 'Notification stack',
    blurb: 'Banners slide in, tuck into a stack and unfold on hover.',
    html: '<div class="dk-nc" data-nc></div><button type="button" class="dk-ncbtn" data-push>Notify</button>',
    css: `
.dk-nc { position: absolute; right: 14px; top: 14px; width: min(270px, 74%); height: 66px; }
.dk-nb { position: absolute; left: 0; right: 0; top: 0; height: 62px; display: flex; gap: 10px; align-items: center; padding: 0 12px; border-radius: 16px; background: var(--glass); backdrop-filter: blur(24px) saturate(1.7); -webkit-backdrop-filter: blur(24px) saturate(1.7); box-shadow: 0 0 0 .5px var(--hair), 0 14px 34px -14px rgb(0 0 0 / .55);
  transform-origin: 50% 0; z-index: calc(20 - var(--n)); transform: translateY(calc(var(--n) * 9px)) scale(calc(1 - var(--n) * .05)); opacity: calc(1 - var(--n) * .22);
  transition: transform calc(var(--m-dur) * .85) var(--sp), opacity calc(var(--m-dur) * .6) ease; }
.dk-nc[data-open] .dk-nb { transform: translateY(calc(var(--n) * 70px)); opacity: 1; }
.dk-nb.is-in { animation: dk-nin calc(var(--m-dur) * .9) var(--sp) backwards; }
.dk-nb.is-out { opacity: 0 !important; transform: translateX(120%) !important; transition: transform calc(var(--m-dur) * .5) ease-in, opacity calc(var(--m-dur) * .5) ease-in; }
@keyframes dk-nin { from { opacity: 0; transform: translateX(110%); filter: blur(var(--m-blur)); } }
.dk-nb .dk-ic { width: 34px; height: 34px; flex: none; }
.dk-nb b { display: block; font-size: 12.5px; font-weight: 600; letter-spacing: -.005em; }
.dk-nb span { display: block; margin-top: 2px; font-size: 12px; opacity: .65; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
.dk-nb time { margin-left: auto; align-self: flex-start; padding-top: 12px; font-size: 10.5px; opacity: .5; }
.dk-nb [data-x] { position: absolute; left: -7px; top: -7px; width: 20px; height: 20px; border-radius: 99px; display: grid; place-items: center; font-size: 12px; line-height: 1; background: var(--glass); backdrop-filter: blur(12px); box-shadow: 0 0 0 .5px var(--hair); opacity: 0; transform: scale(.6); transition: opacity .2s ease, transform calc(var(--m-dur) * .4) var(--sp); }
.dk-nb:hover [data-x], .dk-nb [data-x]:focus-visible { opacity: 1; transform: none; }
.dk-ncbtn { position: absolute; left: 14px; bottom: 14px; padding: 7px 13px; border-radius: 99px; font-size: 12px; font-weight: 600; background: var(--acc); color: var(--acc-ink); }
`,
    js: `
var nc = root.querySelector('[data-nc]'), push = root.querySelector('[data-push]');
var MSGS = [['Messages', 'Ada: sent you a photo from the studio', 'now', 'linear-gradient(160deg,#7ef0a8,#15a34a)'], ['Calendar', 'Design review starts in 10 minutes', '2m', 'linear-gradient(160deg,#ffc27a,#ea580c)'], ['Music', 'New mix: Quiet Machines is ready', '5m', 'linear-gradient(160deg,#ff86bd,#db2777)'], ['Files', 'Moodboard.fig finished syncing', '9m', 'linear-gradient(160deg,#6cc4ff,#2563eb)'], ['Mail', 'Re: launch notes, two new comments', '12m', 'linear-gradient(160deg,#cdbcff,#7c3aed)']];
var items = [], count = 0, auto = true, timer = 0, H = 62, GAP = 8;
function layout() {
  items.forEach(function (it, i) { it.el.style.setProperty('--n', items.length - 1 - i) });
  var open = nc.hasAttribute('data-open'), n = items.length;
  nc.style.height = (open ? Math.max(1, n) * (H + GAP) : H + Math.min(n - 1, 3) * 9 + 4) + 'px';
}
function drop(it) { it.el.classList.add('is-out'); items = items.filter(function (x) { return x !== it }); layout(); setTimeout(function () { it.el.remove() }, 700) }
function add() {
  var m = MSGS[count++ % MSGS.length], el = document.createElement('div');
  el.className = 'dk-nb is-in'; el.setAttribute('role', 'status');
  el.innerHTML = '<button type="button" data-x aria-label="Dismiss">×</button><i class="dk-ic" style="background:' + m[3] + '"></i><div><b>' + m[0] + '</b><span>' + m[1] + '</span></div><time>' + m[2] + '</time>';
  var it = { el: el }; el.querySelector('[data-x]').addEventListener('click', function (e) { e.stopPropagation(); stop(); drop(it) });
  nc.appendChild(el); items.push(it);
  if (items.length > 5) drop(items[0]);
  layout();
}
function stop() { auto = false; clearInterval(timer) }
nc.addEventListener('pointerenter', function () { stop(); nc.setAttribute('data-open', ''); layout() });
nc.addEventListener('pointerleave', function () { nc.removeAttribute('data-open'); layout() });
nc.addEventListener('focusin', function () { nc.setAttribute('data-open', ''); layout() });
nc.addEventListener('focusout', function () { nc.removeAttribute('data-open'); layout() });
push.addEventListener('click', function () { stop(); add() });
add(); setTimeout(add, 500); setTimeout(add, 1000);
timer = setInterval(function () { if (auto) add() }, 2400);
return function () { clearInterval(timer); items.forEach(function (it) { it.el.remove() }); items = [] };
`,
    spec: 'A notification centre stack. Frosted glass banners (an app icon, a bold title, one line of text, a time) slide in from the right edge with a spring and a touch of blur. Older banners tuck behind the newest as a stack: each step back is offset down by 9px, scaled down 5% and slightly faded. Hovering the stack unfolds it with a spring into a full vertical list; moving away tucks it back. Hovering a banner shows a small dismiss button on its top-left corner, and dismissing slides it out to the right and closes the gap. Keep at most five banners. A Notify button adds one, and before any interaction new ones arrive on a timer.',
  },
  {
    n: 6,
    id: 'aura-orb',
    title: 'Aura orb',
    blurb: 'A living assistant orb that listens, thinks and speaks.',
    html: '<div class="dk-astage"><div class="dk-aura" data-orb data-state="idle"><i class="dk-ring"></i><i class="dk-ring" style="--d:.5"></i><div class="dk-disc"><i class="dk-bl b1"></i><i class="dk-bl b2"></i><i class="dk-bl b3"></i><i class="dk-sheen"></i></div></div><p class="dk-alabel" data-label aria-live="polite">Ready</p><div class="dk-aseg" role="group" aria-label="Orb state"><button type="button" data-s="idle" aria-pressed="true">Idle</button><button type="button" data-s="listen" aria-pressed="false">Listen</button><button type="button" data-s="think" aria-pressed="false">Think</button><button type="button" data-s="speak" aria-pressed="false">Speak</button></div></div>',
    css: `
.dk-astage { position: absolute; inset: 0; display: grid; place-items: center; align-content: center; gap: 12px; }
.dk-aura { --lv: .1; position: relative; width: 116px; height: 116px; }
.dk-disc { position: absolute; inset: 0; border-radius: 99px; overflow: hidden; background: #070a10; box-shadow: 0 0 0 .5px rgb(255 255 255 / .25), 0 0 calc(40px + var(--lv) * 60px) color-mix(in oklab, var(--primary) 60%, transparent), 0 24px 40px -18px rgb(0 0 0 / .6); transform: scale(calc(1 + var(--lv) * .16)); transition: transform .12s linear; }
.dk-bl { position: absolute; display: block; width: 74%; height: 74%; border-radius: 99px; filter: blur(15px) saturate(1.5); mix-blend-mode: screen; animation: dk-orbit calc(var(--m-dur) * 9) linear infinite; }
.dk-bl.b1 { left: -8%; top: -6%; background: radial-gradient(circle, var(--primary), transparent 68%); }
.dk-bl.b2 { right: -10%; bottom: -8%; background: radial-gradient(circle, color-mix(in oklab, var(--primary) 40%, #7c5cff), transparent 68%); animation-duration: calc(var(--m-dur) * 12); animation-direction: reverse; }
.dk-bl.b3 { left: 20%; bottom: -14%; background: radial-gradient(circle, color-mix(in oklab, var(--primary) 30%, #22d3ee), transparent 68%); animation-duration: calc(var(--m-dur) * 7); }
@keyframes dk-orbit { from { transform: rotate(0) translateX(calc(10px + var(--lv) * 16px)) rotate(0); } to { transform: rotate(360deg) translateX(calc(10px + var(--lv) * 16px)) rotate(-360deg); } }
.dk-aura[data-state='think'] .dk-bl { animation-duration: calc(var(--m-dur) * 2.4); }
.dk-aura[data-state='think'] .dk-disc { animation: dk-think calc(var(--m-dur) * 1.6) ease-in-out infinite; }
@keyframes dk-think { 50% { transform: scale(.93) rotate(8deg); } }
.dk-sheen { position: absolute; inset: 0; border-radius: 99px; background: radial-gradient(70% 60% at 30% 18%, rgb(255 255 255 / .38), transparent 60%); mix-blend-mode: soft-light; }
.dk-ring { position: absolute; inset: 0; border-radius: 99px; box-shadow: 0 0 0 1.5px color-mix(in oklab, var(--primary) 70%, transparent); opacity: 0; }
.dk-aura[data-state='listen'] .dk-ring, .dk-aura[data-state='speak'] .dk-ring { animation: dk-ring calc(var(--m-dur) * 2.2) cubic-bezier(.2, .6, .3, 1) infinite; animation-delay: calc(var(--d, 0) * var(--m-dur) * 2.2); }
@keyframes dk-ring { from { transform: scale(1); opacity: .7; } to { transform: scale(1.9); opacity: 0; } }
.dk-alabel { margin: 12px 0 0; font-size: 12px; opacity: .75; min-height: 16px; transition: opacity .2s ease; }
.dk-aseg { display: flex; gap: 2px; padding: 3px; border-radius: 99px; background: var(--glass); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--hair); }
.dk-aseg button { padding: 5px 12px; border-radius: 99px; font-size: 11.5px; font-weight: 600; opacity: .65; transition: background-color .25s ease, opacity .25s ease; }
.dk-aseg button[aria-pressed='true'] { background: var(--acc); color: var(--acc-ink); opacity: 1; }
`,
    js: `
var orb = root.querySelector('[data-orb]'), label = root.querySelector('[data-label]'), btns = [].slice.call(root.querySelectorAll('[data-s]'));
var LABELS = { idle: 'Ready', listen: 'Listening…', think: 'Thinking…', speak: 'Here is what I found' };
var state = 'idle', lv = .1, target = .1, raf = 0, last = 0, noiseAt = 0, auto = true, timer = 0, order = ['idle', 'listen', 'think', 'speak'], k = 0;
function set(s) {
  state = s; orb.setAttribute('data-state', s); label.textContent = LABELS[s];
  btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === s) })
}
function frame(t) {
  var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
  if (state === 'listen') { if (t > noiseAt) { target = .25 + Math.random() * .75; noiseAt = t + 70 + Math.random() * 90 } }
  else if (state === 'speak') target = .35 + .4 * (Math.sin(t / 130) * .5 + .5) * (Math.sin(t / 420) * .4 + .6);
  else if (state === 'think') target = .3;
  else target = .08 + .05 * Math.sin(t / 700);
  lv += (target - lv) * (1 - Math.exp(-dt * (state === 'listen' ? 14 : 8)));
  orb.style.setProperty('--lv', lv.toFixed(3));
  raf = requestAnimationFrame(frame);
}
function stop() { auto = false; clearInterval(timer) }
btns.forEach(function (b) { b.addEventListener('click', function () { stop(); set(b.getAttribute('data-s')) }) });
timer = setInterval(function () { if (auto) set(order[++k % order.length]) }, 2600);
set('idle'); raf = requestAnimationFrame(frame);
return function () { clearInterval(timer); cancelAnimationFrame(raf) };
`,
    spec: 'An assistant orb in the spirit of a system voice assistant: a dark glass disc with three blurred, screen-blended colour blobs (the theme primary and two mixes of it) orbiting inside it, plus a soft top-left sheen and a glow that reaches further as the orb gets louder. Four states selectable by a segmented control, with a label under the orb. Idle: slow orbit and a gentle breathing pulse. Listening: a smoothed random level (changing every 70-160ms) swells the disc, widens the orbit and the glow, and thin rings expand outward and fade. Thinking: the blobs spin fast and the disc wobbles. Speaking: a rhythmic level made from two layered sine waves and the rings return. Drive the level through one CSS variable. Before any interaction it cycles through the states on a timer.',
  },
  {
    n: 7,
    id: 'traffic-lights',
    title: 'Traffic lights',
    blurb: 'Hover reveals glyphs; the green light grows the window, the yellow one shrinks it.',
    html: '<div class="dk-tstage"><div class="dk-twin dk-win" data-win><div class="dk-tbar"><div class="dk-tl" data-tl><button type="button" data-a="close" aria-label="Close" style="--i:0"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2.6 2.6l4.8 4.8M7.4 2.6L2.6 7.4"/></svg></button><button type="button" data-a="small" aria-label="Shrink" style="--i:1"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2.4 5h5.2"/></svg></button><button type="button" data-a="full" aria-label="Fill screen" style="--i:2"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 3h2.6L3 5.6zM7 7H4.4L7 4.4z"/></svg></button></div><span>Sketchbook</span></div><div class="dk-tbody"><i class="dk-line" style="width:46%"></i><i class="dk-line" style="width:82%"></i><i class="dk-line" style="width:68%"></i><div class="dk-tcard"></div></div></div><button type="button" class="dk-treopen" data-reopen>Reopen window</button></div>',
    css: `
.dk-tstage { position: absolute; inset: 0; }
.dk-twin { position: absolute; left: 50%; top: 50%; width: 62%; height: 58%; display: flex; flex-direction: column; overflow: hidden; transform: translate(-50%, -50%); transition: width calc(var(--m-dur) * 1.2) var(--sp), height calc(var(--m-dur) * 1.2) var(--sp), border-radius .4s ease, opacity .3s ease, transform calc(var(--m-dur) * .9) var(--sp), filter .3s ease; }
.dk-twin[data-full] { width: 95%; height: 92%; border-radius: 8px; }
.dk-twin[data-small] { width: 36%; height: 32%; }
.dk-twin[data-gone] { opacity: 0; transform: translate(-50%, -46%) scale(.86); filter: blur(var(--m-blur)); pointer-events: none; }
.dk-tbar { display: flex; align-items: center; gap: 12px; padding: 10px 12px; box-shadow: inset 0 -.5px 0 var(--hair); font-size: 12px; font-weight: 600; }
.dk-tbar span { opacity: .7; }
.dk-tl { display: flex; gap: 7px; }
.dk-tl button { width: 13px; height: 13px; padding: 0; border-radius: 99px; background: #ff5f57; box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .2); display: grid; place-items: center; transition: transform calc(var(--m-dur) * .5) var(--sp), filter .2s; }
.dk-tl button[data-a='small'] { background: #febc2e; } .dk-tl button[data-a='full'] { background: #28c840; }
.dk-tl button:active { filter: brightness(.8); transform: scale(.9); }
.dk-tl svg { width: 9px; height: 9px; fill: rgb(0 0 0 / .62); stroke: rgb(0 0 0 / .62); stroke-width: 1.3; stroke-linecap: round; opacity: 0; transform: scale(.3) rotate(-40deg); transition: opacity .15s ease calc(var(--i) * 45ms), transform calc(var(--m-dur) * .55) var(--sp) calc(var(--i) * 45ms); }
.dk-tl svg path[d^='M3 3'] { stroke: none; }
.dk-tl:hover svg, .dk-tl[data-peek] svg, .dk-tl:focus-within svg { opacity: 1; transform: none; }
.dk-twin[data-full] .dk-tl button[data-a='full'] svg { transform: rotate(180deg); }
.dk-tbody { flex: 1; display: grid; align-content: start; gap: 10px; padding: 18px; min-height: 0; overflow: hidden; }
.dk-tcard { height: clamp(40px, 38%, 150px); border-radius: 10px; background: linear-gradient(120deg, color-mix(in oklab, var(--primary) 70%, #fff), color-mix(in oklab, var(--primary) 30%, #5b6cff)); opacity: .85; }
.dk-treopen { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) scale(.9); padding: 8px 16px; border-radius: 99px; font-size: 12.5px; font-weight: 600; background: var(--acc); color: var(--acc-ink); opacity: 0; pointer-events: none; transition: opacity .3s ease, transform calc(var(--m-dur) * .8) var(--sp); }
.dk-twin[data-gone] ~ .dk-treopen { opacity: 1; pointer-events: auto; transform: translate(-50%, -50%); }
`,
    js: `
var win = root.querySelector('[data-win]'), tl = root.querySelector('[data-tl]'), reopen = root.querySelector('[data-reopen]');
var auto = true, timers = [];
function flag(k, on) { if (on) win.setAttribute('data-' + k, ''); else win.removeAttribute('data-' + k) }
function act(a) {
  if (a === 'close') { flag('small', false); flag('full', false); flag('gone', true) }
  else if (a === 'small') { var on = !win.hasAttribute('data-small'); flag('full', false); flag('small', on) }
  else { var f = !win.hasAttribute('data-full'); flag('small', false); flag('full', f) }
}
function stop() { auto = false; timers.forEach(clearTimeout); tl.removeAttribute('data-peek') }
tl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { stop(); act(b.getAttribute('data-a')) } });
reopen.addEventListener('click', function () { stop(); flag('gone', false) });
win.addEventListener('pointerenter', stop);
var script = [['peek', 700], ['full', 900], ['full', 1600], ['unpeek', 500], ['small', 1300], ['small', 1300], ['close', 1100], ['open', 1500]];
var i = 0;
function step() {
  if (!auto) return;
  var s = script[i++ % script.length];
  timers.push(setTimeout(function () {
    if (!auto) return;
    if (s[0] === 'peek') tl.setAttribute('data-peek', '');
    else if (s[0] === 'unpeek') tl.removeAttribute('data-peek');
    else if (s[0] === 'open') flag('gone', false);
    else act(s[0]);
    step();
  }, s[1]));
}
step();
return function () { auto = false; timers.forEach(clearTimeout) };
`,
    spec: 'A desktop window with traffic-light buttons (red, yellow, green) in its title bar. Hovering the group reveals a small dark glyph in each button (cross, minus, expand arrows) which pops in on a spring with a 45ms stagger. The green button grows the window to nearly fill the stage and the glyph turns half a turn; pressed again it springs back. The yellow button shrinks the window to a third; the red button fades it out with a small downward drift, scale and blur, and a "Reopen window" pill appears in its place. Size changes animate width and height with a spring, with the corner radius tightening when full. Before any interaction a script reveals the glyphs, grows, shrinks, closes and reopens the window on a loop.',
  },
  {
    n: 8,
    id: 'launchpad-jiggle',
    title: 'Launchpad jiggle',
    blurb: 'Edit mode: icons tremble out of phase, delete badges pop, the grid closes the gap.',
    html: '<div class="dk-lpstage"><div class="dk-lpgrid" data-grid>' + LP.map((it, i) => '<div class="dk-lpitem" style="--j:' + ((i * 37) % 100) + '"><i class="dk-lpi" style="background:' + it[1] + '"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + it[2] + '"/></svg></i><span>' + it[0] + '</span><b class="dk-lpx" role="button" aria-label="Remove ' + it[0] + '">×</b></div>').join('') + '</div><div class="dk-lpbar"><button type="button" data-edit>Edit</button><button type="button" data-reset hidden>Restore</button></div></div>',
    css: `
.dk-lpstage { position: absolute; inset: 0; display: grid; place-items: center; align-content: center; gap: 12px; background: color-mix(in oklab, var(--background) 46%, transparent); backdrop-filter: blur(22px) saturate(1.5); -webkit-backdrop-filter: blur(22px) saturate(1.5); }
.dk-lpgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px 22px; width: min(78%, 400px); }
.dk-lpitem { position: relative; display: grid; justify-items: center; gap: 5px; font-size: 10.5px; }
.dk-lpitem span { opacity: .85; }
.dk-lpi { display: grid; place-items: center; width: clamp(34px, 9vw, 50px); aspect-ratio: 1; border-radius: 22.4%; box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .35), 0 6px 12px -5px rgb(0 0 0 / .55); transition: transform calc(var(--m-dur) * .6) var(--sp); }
.dk-lpi svg { width: 52%; height: 52%; }
.dk-lpitem:hover .dk-lpi { transform: scale(1.06); }
.dk-lpx { position: absolute; left: calc(50% - clamp(17px, 4.5vw, 25px) - 5px); top: -5px; width: 17px; height: 17px; display: grid; place-items: center; border-radius: 99px; background: var(--glass); backdrop-filter: blur(10px); box-shadow: 0 0 0 .5px var(--hair), 0 2px 5px rgb(0 0 0 / .3); font-size: 13px; line-height: 1; cursor: pointer; transform: scale(0); transition: transform calc(var(--m-dur) * .6) var(--sp); }
.dk-lpgrid[data-edit] .dk-lpx { transform: scale(1); }
@keyframes dk-jig-a { 0%, 100% { transform: rotate(-2.2deg) translate(-.4px, .3px); } 50% { transform: rotate(2.2deg) translate(.4px, -.3px); } }
@keyframes dk-jig-b { 0%, 100% { transform: rotate(2deg) translate(.3px, .4px); } 50% { transform: rotate(-2deg) translate(-.3px, -.4px); } }
.dk-lpgrid[data-edit] .dk-lpitem .dk-lpi { animation: dk-jig-a .26s ease-in-out infinite; animation-delay: calc(var(--j) * -3ms); }
.dk-lpgrid[data-edit] .dk-lpitem:nth-child(2n) .dk-lpi { animation-name: dk-jig-b; animation-duration: .31s; }
.dk-lpgrid[data-edit] .dk-lpitem:nth-child(3n) .dk-lpi { animation-duration: .23s; }
.dk-lpbar { display: flex; gap: 8px; }
.dk-lpbar button { padding: 6px 15px; border-radius: 99px; font-size: 12px; font-weight: 600; background: var(--glass); backdrop-filter: blur(14px); box-shadow: 0 0 0 .5px var(--hair); transition: background-color .25s ease, color .25s ease; }
.dk-lpbar button[aria-pressed='true'] { background: var(--acc); color: var(--acc-ink); }
.dk-lpbar [hidden] { display: none; }
`,
    js: `
var grid = root.querySelector('[data-grid]'), edit = root.querySelector('[data-edit]'), reset = root.querySelector('[data-reset]');
var original = grid.innerHTML, on = false, auto = true, timer = 0;
function set(v) { on = v; if (v) grid.setAttribute('data-edit', ''); else grid.removeAttribute('data-edit'); edit.textContent = v ? 'Done' : 'Edit'; edit.setAttribute('aria-pressed', v) }
function remove(item) {
  var items = [].slice.call(grid.children), first = items.map(function (el) { return el.getBoundingClientRect() });
  item.style.transition = 'transform .28s cubic-bezier(.5,0,.8,.4), opacity .2s ease'; item.style.transform = 'scale(.3)'; item.style.opacity = '0'; item.style.pointerEvents = 'none';
  setTimeout(function () {
    var idx = items.indexOf(item); if (item.parentNode) item.parentNode.removeChild(item);
    var rest = items.filter(function (el) { return el !== item });
    rest.forEach(function (el) {
      var o = first[items.indexOf(el)], n = el.getBoundingClientRect(), dx = o.left - n.left, dy = o.top - n.top;
      if (dx || dy) el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.1)' });
    });
    reset.hidden = false;
  }, 240);
}
function stop() { auto = false; clearInterval(timer) }
edit.addEventListener('click', function () { stop(); set(!on) });
reset.addEventListener('click', function () { stop(); grid.innerHTML = original; reset.hidden = true });
grid.addEventListener('click', function (e) { var x = e.target.closest('.dk-lpx'); if (x && on) { stop(); remove(x.parentNode) } });
timer = setInterval(function () { if (auto) set(!on) }, 2800);
set(false);
return function () { clearInterval(timer) };
`,
    spec: 'A launcher screen: a frosted dark overlay holding a 4-column grid of twelve squircle app icons with labels, and an Edit pill beneath. Pressing Edit puts the grid in edit mode: every icon trembles (a rotation of about 2 degrees back and forth) with its own phase and slightly different period (0.23s, 0.26s, 0.31s) so they never move in sync, and a small round delete badge pops onto the top-left corner of each icon on a spring. The pill turns into a filled Done. Clicking a badge shrinks and fades that icon, and the remaining icons glide into the gap using a FLIP technique (measure before, remove, measure after, animate from the old offset with a springy easing). A Restore pill brings everything back. Before any interaction the grid toggles in and out of edit mode on a timer.',
  },
  {
    n: 9,
    id: 'stage-swap',
    title: 'Stage swap',
    blurb: 'One window in focus, the rest waiting in the wings, swapping on a spring.',
    html: '<div class="dk-sstage" data-stage>' + ['Notes', 'Canvas', 'Music', 'Mail'].map((t, i) => '<button type="button" class="dk-sw dk-win" data-p="' + i + '" aria-label="Bring ' + t + ' to front" style="--h:' + (i * 62 + 10) + '"><span class="dk-sbar"><span class="dk-lights"><i></i><i></i><i></i></span><b>' + t + '</b></span><span class="dk-sbody"><i class="dk-line" style="width:40%"></i><i class="dk-line" style="width:84%"></i><i class="dk-line" style="width:64%"></i><i class="dk-sblock"></i></span></button>').join('') + '</div>',
    css: `
.dk-sstage { position: absolute; inset: 0; perspective: 1100px; }
.dk-sw { position: absolute; left: 24%; top: 11%; width: 70%; height: 78%; display: flex; flex-direction: column; padding: 0; text-align: left; overflow: hidden; transform-origin: 0 0; cursor: default; transition: transform calc(var(--m-dur) * 1.25) var(--sp), opacity .3s ease, filter .3s ease; will-change: transform; }
.dk-sw[data-p='0'] { transform: none; z-index: 5; }
.dk-sw:not([data-p='0']) { cursor: pointer; opacity: .9; }
.dk-sw[data-p='1'] { transform: translate3d(-27%, -3%, 0) scale(.3) rotateY(22deg); z-index: 4; }
.dk-sw[data-p='2'] { transform: translate3d(-27%, 33%, -40px) scale(.3) rotateY(22deg); z-index: 3; }
.dk-sw[data-p='3'] { transform: translate3d(-27%, 69%, -80px) scale(.3) rotateY(22deg); z-index: 2; }
.dk-sw:not([data-p='0']):hover { filter: brightness(1.12); }
.dk-sbar { display: flex; align-items: center; gap: 14px; padding: 12px 14px; box-shadow: inset 0 -.5px 0 var(--hair); font-size: 13px; width: 100%; }
.dk-sbar b { font-weight: 600; opacity: .75; margin-right: 38px; flex: 1; text-align: center; }
.dk-sbody { display: grid; align-content: start; gap: 12px; padding: 20px; flex: 1; width: 100%; }
.dk-sblock { height: 86px; border-radius: 10px; background: linear-gradient(120deg, hsl(var(--h) 80% 70%), hsl(calc(var(--h) + 50) 70% 55%)); opacity: .85; }
.dk-sw .dk-sbody .dk-line { height: 10px; }
`,
    js: `
var stage = root.querySelector('[data-stage]'), wins = [].slice.call(stage.querySelectorAll('.dk-sw')), auto = true, timer = 0, k = 0;
function bring(w) {
  var cur = Number(w.getAttribute('data-p')); if (cur === 0) return;
  wins.forEach(function (o) { if (o.getAttribute('data-p') === '0') o.setAttribute('data-p', cur) });
  w.setAttribute('data-p', 0);
}
wins.forEach(function (w) { w.addEventListener('click', function () { auto = false; clearInterval(timer); bring(w) }) });
timer = setInterval(function () {
  if (!auto) return;
  var next = wins.filter(function (w) { return w.getAttribute('data-p') === String(1 + (k++ % 3)) })[0];
  if (next) bring(next);
}, 2200);
return function () { clearInterval(timer) };
`,
    spec: 'A window-juggling layout in the spirit of a stage manager. Four frosted windows share one stage. One is the active window, large and square on; the other three wait in a column at the left edge, shrunk to 30%, rotated 22 degrees around the vertical axis (perspective 1100px) and pushed back slightly in depth, so they read as a receding stack. Clicking a waiting window swaps it with the active one: both move at once along a spring (transform only, no layout), the new one growing into focus while the old one shrinks into the vacated slot. Positions are data attributes (0 to 3) styled in CSS, so a swap is a two-attribute change. Waiting windows brighten slightly on hover. Before any interaction it swaps in the waiting windows one at a time.',
  },
  {
    n: 10,
    id: 'time-stack',
    title: 'Time stack',
    blurb: 'Scrub through the past: layers recede into depth along a timeline.',
    html: '<div class="dk-kstage" data-kstage><div class="dk-kdeck" data-deck>' + ['Today', 'Yesterday', 'Mon 17', 'Sun 16', 'Fri 14', 'Last week'].map((t, i) => '<div class="dk-klayer dk-win" data-i="' + i + '" style="--h:' + (i * 48 + 20) + '"><div class="dk-kbar"><span class="dk-lights"><i></i><i></i><i></i></span><b>' + t + '</b></div><div class="dk-kbody"><i class="dk-line" style="width:' + (38 + i * 7) + '%"></i><i class="dk-line" style="width:82%"></i><i class="dk-line" style="width:' + (70 - i * 5) + '%"></i><i class="dk-kblock"></i></div></div>').join('') + '</div><div class="dk-krail" data-rail role="slider" tabindex="0" aria-label="Timeline" aria-valuemin="0" aria-valuemax="5" aria-valuenow="0">' + [0, 1, 2, 3, 4, 5].map((i) => '<i data-t="' + i + '"></i>').join('') + '</div></div>',
    css: `
.dk-kstage { position: absolute; inset: 0; perspective: 900px; perspective-origin: 50% 30%; }
.dk-kdeck { position: absolute; left: 7%; top: 18%; width: 74%; height: 62%; transform-style: preserve-3d; }
.dk-klayer { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden; transform: translate3d(0, calc(var(--o, 0) * -30px), calc(var(--o, 0) * -130px)); opacity: var(--a, 1); will-change: transform, opacity; }
.dk-kbar { display: flex; align-items: center; gap: 14px; padding: 10px 14px; box-shadow: inset 0 -.5px 0 var(--hair); font-size: 12.5px; }
.dk-kbar b { font-weight: 600; opacity: .75; }
.dk-kbody { display: grid; align-content: start; gap: 11px; padding: 18px; }
.dk-kblock { height: 70px; border-radius: 10px; background: linear-gradient(120deg, hsl(var(--h) 80% 70%), hsl(calc(var(--h) + 50) 70% 55%)); opacity: .8; }
.dk-krail { position: absolute; right: 7%; top: 14%; bottom: 14%; width: 34px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end; touch-action: none; cursor: ns-resize; outline-offset: 6px; }
.dk-krail i { display: block; height: 2px; width: calc(10px + var(--w, 0) * 20px); border-radius: 2px; background: var(--ink); opacity: calc(.28 + var(--w, 0) * .72); }
.dk-krail::before { content: ''; position: absolute; right: 4px; top: 0; bottom: 0; width: 1px; background: var(--hair); }
`,
    js: `
var deck = root.querySelector('[data-deck]'), rail = root.querySelector('[data-rail]'), layers = [].slice.call(deck.querySelectorAll('.dk-klayer')), ticks = [].slice.call(rail.querySelectorAll('i')), N = layers.length;
var cur = 0, tar = 0, raf = 0, last = 0, auto = true, timer = 0, drag = false;
function paint() {
  layers.forEach(function (l, i) {
    var o = i - cur, a = o < 0 ? Math.max(0, 1 + o * 2.2) : Math.max(0, 1 - o * .26);
    l.style.setProperty('--o', o.toFixed(3)); l.style.setProperty('--a', a.toFixed(3)); l.style.zIndex = String(100 - Math.round(Math.abs(o) * 10) - (o < 0 ? 0 : 0)); l.style.pointerEvents = 'none';
  });
  ticks.forEach(function (t, i) { t.style.setProperty('--w', Math.max(0, 1 - Math.abs(i - cur)).toFixed(3)) });
  rail.setAttribute('aria-valuenow', String(Math.round(cur)));
}
function frame(t) {
  var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
  var d = tar - cur; if (Math.abs(d) > .002) { cur += d * (1 - Math.exp(-dt * 7)); paint(); raf = requestAnimationFrame(frame) } else { cur = tar; paint(); raf = 0 }
}
function go(v) { tar = Math.max(0, Math.min(N - 1, v)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
function fromY(y) { var r = rail.getBoundingClientRect(); return ((y - r.top) / r.height) * (N - 1) }
function stop() { auto = false; clearInterval(timer) }
rail.addEventListener('pointerdown', function (e) { stop(); drag = true; rail.setPointerCapture(e.pointerId); go(fromY(e.clientY)) });
rail.addEventListener('pointermove', function (e) { if (drag) go(fromY(e.clientY)) });
rail.addEventListener('pointerup', function () { drag = false; go(Math.round(tar)) });
rail.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { stop(); go(Math.round(tar) + 1); e.preventDefault() } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { stop(); go(Math.round(tar) - 1); e.preventDefault() } });
var dir = 1, pos = 0;
timer = setInterval(function () { if (!auto) return; pos += dir; if (pos >= N - 1 || pos <= 0) dir = -dir; go(pos) }, 1500);
paint();
return function () { clearInterval(timer); cancelAnimationFrame(raf) };
`,
    spec: 'A time-travel browser for the past states of a document. Six frosted window layers are stacked in 3D (perspective 900px): the current one in front, each older one sitting 130px deeper and 30px higher, fading as it recedes so the stack reads like a corridor. A vertical rail of ticks on the right is the timeline; the tick nearest the current position grows longer and brighter. Dragging the rail (or arrow keys) moves a smoothed floating-point position; each layer derives its offset from that value, so layers glide continuously: the front one flies toward the viewer and fades out as you go back in time, the next one rises into place. Everything is driven by two CSS variables per layer (offset and opacity). Each layer is labelled with a day. Before any interaction it travels back and forth through the history on a timer.',
  },
  {
    n: 11,
    id: 'rubber-band',
    title: 'Rubber band',
    blurb: 'Drag or fling a list: it resists at the edges, stretches, then snaps back.',
    html: '<div class="dk-rbstage"><div class="dk-rbwin dk-win"><div class="dk-rbhead"><span class="dk-lights"><i></i><i></i><i></i></span><b>Inbox</b></div><div class="dk-rbview" data-view><div class="dk-rblist" data-list>' + ROWS.map((r) => '<div class="dk-rbrow"><i style="background:' + r[2] + '"></i><div><p>' + r[0] + '</p><span>' + r[1] + '</span></div><em>' + r[3] + '</em></div>').join('') + '</div><i class="dk-rbbar" data-bar></i></div></div></div>',
    css: `
.dk-rbstage { position: absolute; inset: 0; display: grid; place-items: center; }
.dk-rbwin { width: min(80%, 360px); height: 84%; display: flex; flex-direction: column; overflow: hidden; }
.dk-rbhead { position: relative; z-index: 2; display: flex; align-items: center; gap: 14px; padding: 10px 14px; box-shadow: inset 0 -.5px 0 var(--hair); font-size: 12.5px; font-weight: 600; }
.dk-rbhead b { opacity: .75; }
.dk-rbview { position: relative; flex: 1; min-height: 0; overflow: hidden; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none; }
.dk-rbview:active { cursor: grabbing; }
.dk-rblist { will-change: transform; }
.dk-rbrow { display: grid; grid-template-columns: 30px 1fr auto; gap: 11px; align-items: center; padding: 9px 14px; box-shadow: inset 0 -.5px 0 var(--hair); }
.dk-rbrow i { width: 30px; height: 30px; border-radius: 99px; box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .3); }
.dk-rbrow p { margin: 0; font-size: 12.5px; font-weight: 600; }
.dk-rbrow span { display: block; font-size: 11.5px; opacity: .6; }
.dk-rbrow em { font-size: 10.5px; opacity: .45; font-style: normal; }
.dk-rbbar { position: absolute; right: 3px; top: 0; width: 3px; border-radius: 3px; background: var(--ink); opacity: 0; transition: opacity .35s ease; pointer-events: none; }
`,
    js: `
var view = root.querySelector('[data-view]'), list = root.querySelector('[data-list]'), bar = root.querySelector('[data-bar]');
var H = 0, C = 0, max = 0, pos = 0, vel = 0, raf = 0, last = 0, drag = false, sy = 0, sp = 0, lp = 0, lt = 0, auto = true, timer = 0, dir = 1;
function size() { H = view.clientHeight; C = list.scrollHeight; max = Math.max(0, C - H) }
function lim(o) { return H * .3 * (1 - Math.exp(-o / (H * .55))) }
function inv(y) { return -H * .55 * Math.log(Math.max(.0001, 1 - y / (H * .3))) }
function paint() {
  var over = pos < 0 ? -pos : pos > max ? pos - max : 0;
  list.style.transformOrigin = pos < 0 ? '50% 0' : '50% ' + C + 'px';
  list.style.transform = 'translate3d(0,' + (-pos).toFixed(2) + 'px,0) scaleY(' + (1 + over / (H * 2.2)).toFixed(4) + ')';
  var bh = Math.max(18, H * H / C - over * .6), bt = Math.min(Math.max(pos, 0), max) / (max || 1) * (H - bh);
  bar.style.height = bh.toFixed(1) + 'px'; bar.style.transform = 'translateY(' + bt.toFixed(1) + 'px)';
  bar.style.opacity = drag || Math.abs(vel) > 4 || over > 0 ? .5 : 0;
}
function tick(t) {
  var dt = Math.min(.033, (t - last) / 1000 || .016); last = t;
  if (!drag) {
    var out = pos < 0 ? pos : pos > max ? pos - max : 0;
    if (out !== 0) { var k = 190, c = 2 * Math.sqrt(k) * .8; vel += (-k * out - c * vel) * dt } else vel *= Math.exp(-dt * 2.6);
    pos += vel * dt;
    var o2 = pos < 0 ? pos : pos > max ? pos - max : 0;
    if (o2 === 0 && Math.abs(vel) < 3) { vel = 0; paint(); raf = 0; return }
    if (o2 !== 0 && Math.abs(o2) < .3 && Math.abs(vel) < 8) { pos = pos < 0 ? 0 : max; vel = 0; paint(); raf = 0; return }
  }
  paint(); raf = requestAnimationFrame(tick);
}
function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
function stop() { auto = false; clearInterval(timer) }
view.addEventListener('pointerdown', function (e) {
  stop(); drag = true; view.setPointerCapture(e.pointerId); sy = e.clientY; lt = performance.now(); lp = pos; vel = 0;
  sp = pos < 0 ? -inv(-pos) : pos > max ? max + inv(pos - max) : pos; run();
});
view.addEventListener('pointermove', function (e) {
  if (!drag) return;
  var raw = sp - (e.clientY - sy), p = raw < 0 ? -lim(-raw) : raw > max ? max + lim(raw - max) : raw, now = performance.now(), dts = (now - lt) / 1000;
  if (dts > 0) vel = vel * .6 + ((p - lp) / dts) * .4; lp = p; lt = now; pos = p;
});
function release() { if (!drag) return; drag = false; if (performance.now() - lt > 90) vel = 0; vel = Math.max(-4000, Math.min(4000, vel)); run() }
view.addEventListener('pointerup', release); view.addEventListener('pointercancel', release);
view.addEventListener('wheel', function (e) {
  if ((e.deltaY > 0 && pos < max - 1) || (e.deltaY < 0 && pos > 1)) { e.preventDefault(); stop(); pos = Math.min(max, Math.max(0, pos + e.deltaY)); vel = 0; paint() }
  else { vel = Math.max(-500, Math.min(500, vel + e.deltaY * 2.5)); run() }
}, { passive: false });
var ro = new ResizeObserver(function () { size(); paint() }); ro.observe(view);
size(); paint();
timer = setInterval(function () { if (auto) { vel = dir * 2600; dir = -dir; run() } }, 3000);
return function () { clearInterval(timer); cancelAnimationFrame(raf); ro.disconnect() };
`,
    spec: 'An elastic scroll list in a frosted window: a mail inbox of twelve rows (avatar disc, name, preview line, time). The list is moved by a custom scroller, not native scrolling. Dragging follows the pointer one to one inside the bounds; past the top or bottom the content keeps following but with strong, saturating resistance (the offset approaches 30% of the viewport height asymptotically) and the rows stretch vertically a little around the edge they are pinned to. Releasing carries the release velocity as momentum with exponential friction; if momentum or the drag leaves the bounds, a damped spring (stiffness 190, damping ratio 0.8) pulls the content back to the edge, overshooting once. A thin scroll indicator shrinks while overscrolled. The mouse wheel scrolls inside the bounds and gives a small bounce at the edges without trapping page scroll. Before any interaction a script flings the list down and up on a timer.',
  },
  {
    n: 12,
    id: 'peek-press',
    title: 'Press to peek',
    blurb: 'Hold a tile and a preview lifts out of it while the world blurs behind.',
    html: '<div class="dk-pkstage" data-pk tabindex="-1"><div class="dk-pkgrid">' + PEEK.map((p, i) => '<button type="button" class="dk-pktile" data-i="' + i + '" style="--h:' + p[1] + '"><span>' + p[0] + '</span></button>').join('') + '</div><div class="dk-pkov" data-ov><div class="dk-pkcard dk-win" data-card><i class="dk-pkart"></i><b data-title></b></div><div class="dk-pkacts"><button type="button">Open</button><button type="button">Share</button><button type="button">Pin</button></div></div></div>',
    css: `
.dk-pkstage { position: absolute; inset: 0; outline: 0; }
.dk-pkgrid { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 9% 10%; align-content: center; }
.dk-pktile { position: relative; aspect-ratio: 4 / 3; display: flex; align-items: flex-end; padding: 8px 9px; border-radius: 14px; font-size: 11px; font-weight: 700; color: #fff; text-shadow: 0 1px 6px rgb(0 0 0 / .35); background: linear-gradient(135deg, hsl(var(--h) 80% 66%), hsl(calc(var(--h) + 45) 70% 46%)); box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .35), 0 10px 20px -12px rgb(0 0 0 / .6); touch-action: manipulation; user-select: none; -webkit-user-select: none; transition: transform calc(var(--m-dur) * .55) var(--sp), filter .3s ease; }
.dk-pktile[data-press] { transform: scale(.93); filter: brightness(.88); transition-duration: .4s, .4s; transition-timing-function: ease-out; }
.dk-pkov { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; background: color-mix(in oklab, var(--background) 38%, transparent); opacity: 0; pointer-events: none; backdrop-filter: blur(0); -webkit-backdrop-filter: blur(0); transition: opacity .3s ease, backdrop-filter .45s ease, -webkit-backdrop-filter .45s ease; }
.dk-pkstage[data-open] .dk-pkov { opacity: 1; pointer-events: auto; backdrop-filter: blur(16px) saturate(1.4); -webkit-backdrop-filter: blur(16px) saturate(1.4); }
.dk-pkcard { position: relative; width: clamp(170px, 52vw, 250px); aspect-ratio: 4 / 3; display: flex; align-items: flex-end; overflow: hidden; border-radius: 18px; transform: scale(.9); transition: transform calc(var(--m-dur) * .5) var(--sp); box-shadow: 0 0 0 .5px var(--hair), 0 40px 70px -24px rgb(0 0 0 / .7); }
.dk-pkart { position: absolute; inset: 0; background: var(--art); }
.dk-pkcard b { position: relative; width: 100%; padding: 26px 14px 12px; font-size: 14px; color: #fff; background: linear-gradient(transparent, rgb(0 0 0 / .45)); }
.dk-pkstage[data-open] .dk-pkcard { transform: none; }
.dk-pkacts { display: flex; gap: 6px; opacity: 0; transform: translateY(-10px) scale(.94); transition: opacity .25s ease, transform calc(var(--m-dur) * .7) var(--sp); }
.dk-pkstage[data-open] .dk-pkacts { opacity: 1; transform: none; transition-delay: .12s; }
.dk-pkacts button { padding: 7px 14px; border-radius: 99px; font-size: 12px; font-weight: 600; background: var(--glass); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 0 0 .5px var(--hair); transition: background-color .2s ease, color .2s ease; }
.dk-pkacts button:hover { background: var(--acc); color: var(--acc-ink); }
`,
    js: `
var stage = root.querySelector('[data-pk]'), ov = root.querySelector('[data-ov]'), card = root.querySelector('[data-card]'), title = root.querySelector('[data-title]');
var tiles = [].slice.call(root.querySelectorAll('.dk-pktile')), timer = 0, auto = true, steps = [], cur = null;
function dur() { return parseFloat(getComputedStyle(root).getPropertyValue('--m-dur')) || 900 }
function open(t) {
  clearTimeout(timer); t.removeAttribute('data-press'); cur = t;
  card.style.setProperty('--art', getComputedStyle(t).backgroundImage); title.textContent = t.textContent;
  stage.setAttribute('data-open', '');
  var a = t.getBoundingClientRect(), b = card.getBoundingClientRect();
  var dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
  card.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (a.width / b.width).toFixed(3) + ')' }, { transform: 'none' }], { duration: Math.max(450, dur() * .8), easing: 'cubic-bezier(.2,.9,.25,1.12)' });
}
function close() { stage.removeAttribute('data-open'); cur = null }
function press(t) { t.setAttribute('data-press', ''); timer = setTimeout(function () { open(t) }, 380) }
function cancel(t) { clearTimeout(timer); t.removeAttribute('data-press') }
function stop() { if (!auto) return; auto = false; steps.forEach(clearTimeout); tiles.forEach(function (t) { t.removeAttribute('data-press') }); close() }
tiles.forEach(function (t) {
  t.addEventListener('pointerdown', function () { stop(); press(t) });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { t.addEventListener(ev, function () { if (!cur) cancel(t) }) });
  t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stop(); open(t) } });
  t.addEventListener('contextmenu', function (e) { e.preventDefault() });
});
ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.dk-pkacts button')) close() });
stage.addEventListener('keydown', function (e) { if (e.key === 'Escape') close() });
var order = [1, 4, 2], k = 0;
function loop() {
  if (!auto) return;
  var t = tiles[order[k++ % order.length]];
  steps.push(setTimeout(function () { if (!auto) return; t.setAttribute('data-press', '');
    steps.push(setTimeout(function () { if (!auto) return; open(t);
      steps.push(setTimeout(function () { if (!auto) return; close();
        steps.push(setTimeout(loop, 1100)) }, 2200)) }, 520)) }, 900));
}
loop();
return function () { auto = false; steps.forEach(clearTimeout); clearTimeout(timer) };
`,
    spec: 'A press-and-hold preview, like a force-click peek. A grid of six gradient tiles with captions. Pressing a tile for 380ms first compresses it (scale 0.93, slightly darker, slow ease-out so it feels like pressure building), then opens a preview: the page behind blurs and dims (backdrop blur 16px) and a larger card grows out of the exact position and size of the pressed tile, using a FLIP animation with a slightly overshooting curve, while a row of three action pills (Open, Share, Pin) drops in below it a beat later. Releasing early cancels. Clicking the blurred backdrop, pressing Escape or choosing an action closes it. Enter or Space opens it immediately for keyboard users, and the long-press context menu is suppressed. Before any interaction it presses and opens different tiles on a loop.',
  },
  {
    n: 13,
    id: 'cover-flow',
    title: 'Cover flow',
    blurb: 'Glossy covers turn on a 3D axis as you drag, click or scrub.',
    html: '<div class="dk-cfstage" data-cf tabindex="0" aria-label="Cover flow, use arrow keys"><div class="dk-cfrow" data-row>' + COVERS.map((c, i) => '<button type="button" class="dk-cftile" data-i="' + i + '" aria-label="' + c[0] + '" style="--h:' + c[1] + '"></button>').join('') + '</div><p class="dk-cflabel" data-label aria-live="polite"></p><input class="dk-cfrange" data-range type="range" min="0" max="' + (COVERS.length - 1) + '" step="0.01" value="3" aria-label="Scrub covers"></div>',
    css: `
.dk-cfstage { position: absolute; inset: 0; overflow: hidden; perspective: 900px; perspective-origin: 50% 36%; cursor: grab; touch-action: pan-y; outline: 0; background: linear-gradient(transparent 55%, rgb(0 0 0 / .28)); }
.dk-cfstage:active { cursor: grabbing; }
.dk-cfrow { position: absolute; left: 50%; top: 40%; width: 0; height: 0; transform-style: preserve-3d; }
.dk-cftile { position: absolute; width: var(--w, 120px); height: var(--w, 120px); left: calc(var(--w, 120px) / -2); top: calc(var(--w, 120px) / -2); padding: 0; border-radius: 8px; background: radial-gradient(60% 60% at 30% 24%, rgb(255 255 255 / .5), transparent 60%), linear-gradient(145deg, hsl(var(--h) 75% 62%), hsl(calc(var(--h) + 60) 65% 36%)); box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .4), 0 18px 30px -14px rgb(0 0 0 / .7); -webkit-box-reflect: below 2px linear-gradient(transparent 58%, rgb(255 255 255 / .22)); will-change: transform; }
.dk-cflabel { position: absolute; left: 0; right: 0; bottom: 34px; margin: 0; text-align: center; font-size: 13px; font-weight: 600; text-shadow: 0 1px 8px rgb(0 0 0 / .4); }
.dk-cfrange { position: absolute; left: 18%; right: 18%; bottom: 12px; width: 64%; accent-color: var(--acc); cursor: pointer; }
`,
    js: `
var stage = root.querySelector('[data-cf]'), tiles = [].slice.call(root.querySelectorAll('.dk-cftile')), label = root.querySelector('[data-label]'), range = root.querySelector('[data-range]');
var names = tiles.map(function (t) { return t.getAttribute('aria-label') }), N = tiles.length;
var cur = 3, tar = 3, raf = 0, last = 0, auto = true, timer = 0, down = false, sx = 0, sc = 0, dir = 1, shown = -1, moved = 0;
function paint() {
  var w = Math.min(170, stage.clientWidth * .26); stage.style.setProperty('--w', w + 'px');
  tiles.forEach(function (t, i) {
    var o = i - cur, ao = Math.abs(o), s = o < 0 ? -1 : 1, e = Math.min(1, ao);
    var x = o * w * .3 + s * e * w * .62, z = -e * w * .8 - Math.max(0, ao - 1) * w * .05, r = -s * e * 58;
    t.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + r.toFixed(1) + 'deg)'; t.style.zIndex = String(50 - Math.round(ao * 10));
  });
  var n = Math.round(cur); if (n !== shown) { shown = n; label.textContent = names[n] }
  range.value = cur;
}
function frame(t) {
  var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
  var d = tar - cur; if (Math.abs(d) > .002) { cur += d * (1 - Math.exp(-dt * 9)); paint(); raf = requestAnimationFrame(frame) } else { cur = tar; paint(); raf = 0 }
}
function go(v) { tar = Math.max(0, Math.min(N - 1, v)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
function stop() { auto = false; clearInterval(timer) }
stage.addEventListener('pointerdown', function (e) { if (e.target === range) { stop(); return } stop(); down = true; moved = 0; sx = e.clientX; sc = tar; stage.setPointerCapture(e.pointerId) });
stage.addEventListener('pointermove', function (e) { if (!down) return; moved = Math.max(moved, Math.abs(e.clientX - sx)); var w = Math.min(170, stage.clientWidth * .26); tar = Math.max(0, Math.min(N - 1, sc - (e.clientX - sx) / (w * .5))); go(tar) });
stage.addEventListener('pointerup', function (e) { if (!down) return; down = false; if (moved < 5) { var el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest('.dk-cftile'); if (t) { go(Number(t.getAttribute('data-i'))); return } } go(Math.round(tar)) });
range.addEventListener('input', function () { stop(); go(Number(range.value)) });
range.addEventListener('change', function () { go(Math.round(Number(range.value))) });
stage.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { stop(); go(Math.round(tar) + 1); e.preventDefault() } if (e.key === 'ArrowLeft') { stop(); go(Math.round(tar) - 1); e.preventDefault() } });
paint();
timer = setInterval(function () { if (!auto) return; var n = Math.round(tar) + dir; if (n >= N - 1 || n <= 0) dir = -dir; go(n) }, 1500);
return function () { clearInterval(timer); cancelAnimationFrame(raf) };
`,
    spec: 'A cover-flow browser for seven square album covers (hue-shifted gradients with a soft highlight and a faint reflection under each). The selected cover faces the viewer in the middle; the others stand to each side, turned 58 degrees around the vertical axis (perspective 900px, origin slightly above centre) and pushed back in depth, packed closer together than the gap next to the centre one. Position is a smoothed floating-point value so covers rotate continuously as it changes: x = offset * 0.3w + sign * min(1, |offset|) * 0.62w, rotation = -sign * min(1, |offset|) * 58deg, depth = -min(1, |offset|) * 0.8w. Drag horizontally, click a side cover, use the arrow keys or scrub the slider; on release it settles to the nearest cover. The title of the selected cover fades under the row. Before any interaction it sweeps left and right on a timer.',
  },
  {
    n: 14,
    id: 'menubar-popover',
    title: 'Menu bar popovers',
    blurb: 'A status popover that glides and resizes between items instead of closing.',
    html: '<div class="dk-mbstage" data-mb><div class="dk-mbbar"><b>Sitecraft</b><span>File</span><span>View</span><div class="dk-mbright"><button type="button" data-m="wifi" aria-label="Wi-Fi" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9.2 16.4a4 4 0 0 1 5.6 0M12 19.5h.01"/></svg></button><button type="button" data-m="batt" aria-label="Battery" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h15a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM21 11v2M5 11v2M8 11v2"/></svg></button><button type="button" data-m="ctl" aria-label="Control centre" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/></svg></button><time>9:41</time></div></div><div class="dk-mbpop dk-win" data-pop><div class="dk-mbpane" data-p="wifi" style="--pw:210px"><p class="dk-mbh">Wi-Fi <i class="dk-mbsw" data-sw aria-hidden="true"></i></p><button type="button" class="dk-mbrow" data-net="1">Studio 5G<em>✓</em></button><button type="button" class="dk-mbrow" data-net>Cafe Guest<em></em></button><button type="button" class="dk-mbrow" data-net>Office<em></em></button></div><div class="dk-mbpane" data-p="batt" style="--pw:190px"><p class="dk-mbh">Battery</p><p class="dk-mbbig">82%</p><i class="dk-mbmeter"><i style="width:82%"></i></i><p class="dk-mbmut">6:12 remaining</p></div><div class="dk-mbpane" data-p="ctl" style="--pw:236px"><div class="dk-mbtiles"><button type="button" aria-pressed="true">Wi-Fi</button><button type="button" aria-pressed="true">Bluetooth</button><button type="button" aria-pressed="false">Focus</button><button type="button" aria-pressed="false">Night</button></div><p class="dk-mbmut">Brightness</p><div class="dk-mbsl" data-sl style="--v:.7"><i></i></div><p class="dk-mbmut">Volume</p><div class="dk-mbsl" data-sl style="--v:.4"><i></i></div></div></div></div>',
    css: `
.dk-mbstage { position: absolute; inset: 0; }
.dk-mbbar { position: absolute; left: 0; right: 0; top: 0; height: 28px; display: flex; align-items: center; gap: 14px; padding: 0 12px; font-size: 12px; background: color-mix(in oklab, var(--card) 55%, transparent); backdrop-filter: blur(20px) saturate(1.6); -webkit-backdrop-filter: blur(20px) saturate(1.6); box-shadow: inset 0 -.5px 0 var(--hair); }
.dk-mbbar span { opacity: .7; }
.dk-mbright { margin-left: auto; display: flex; align-items: center; gap: 2px; }
.dk-mbright time { margin-left: 6px; font-weight: 600; opacity: .85; }
.dk-mbright button { display: grid; place-items: center; width: 28px; height: 22px; border-radius: 6px; transition: background-color .2s ease; }
.dk-mbright button svg { width: 15px; height: 15px; }
.dk-mbright button[aria-expanded='true'], .dk-mbright button:hover { background: color-mix(in oklab, var(--foreground) 16%, transparent); }
.dk-mbpop { position: absolute; top: 34px; left: 0; width: 200px; height: 120px; overflow: hidden; border-radius: 14px; opacity: 0; pointer-events: none; transform: translateY(-8px) scale(.9); filter: blur(var(--m-blur)); transform-origin: var(--ax, 50%) 0; transition: left calc(var(--m-dur) * .9) var(--sp), width calc(var(--m-dur) * .9) var(--sp), height calc(var(--m-dur) * .9) var(--sp), opacity .22s ease, transform calc(var(--m-dur) * .8) var(--sp), filter .25s ease; }
.dk-mbstage[data-open] .dk-mbpop { opacity: 1; pointer-events: auto; transform: none; filter: none; }
.dk-mbpane { position: absolute; left: 0; top: 0; width: var(--pw); padding: 12px; opacity: 0; pointer-events: none; transition: opacity .2s ease; }
.dk-mbpane[data-on] { opacity: 1; pointer-events: auto; transition-delay: .08s; }
.dk-mbh { display: flex; align-items: center; justify-content: space-between; margin: 0 0 8px; font-size: 12.5px; font-weight: 700; }
.dk-mbsw { position: relative; width: 28px; height: 16px; border-radius: 99px; background: var(--acc); } .dk-mbsw::after { content: ''; position: absolute; top: 2px; right: 2px; width: 12px; height: 12px; border-radius: 99px; background: #fff; }
.dk-mbrow { display: flex; justify-content: space-between; width: 100%; padding: 7px 8px; border-radius: 8px; font-size: 12px; text-align: left; transition: background-color .15s ease, color .15s ease; }
.dk-mbrow:hover { background: var(--acc); color: var(--acc-ink); }
.dk-mbbig { margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -.02em; }
.dk-mbmeter { display: block; height: 8px; margin: 6px 0; border-radius: 99px; background: color-mix(in oklab, var(--foreground) 16%, transparent); overflow: hidden; }
.dk-mbmeter i { display: block; height: 100%; border-radius: 99px; background: var(--acc); }
.dk-mbmut { margin: 8px 0 5px; font-size: 11px; opacity: .6; }
.dk-mbtiles { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.dk-mbtiles button { padding: 11px 10px; border-radius: 10px; font-size: 12px; font-weight: 600; text-align: left; background: color-mix(in oklab, var(--foreground) 12%, transparent); transition: background-color .25s ease, color .25s ease, transform calc(var(--m-dur) * .5) var(--sp); }
.dk-mbtiles button[aria-pressed='true'] { background: var(--acc); color: var(--acc-ink); }
.dk-mbtiles button:active { transform: scale(.94); }
.dk-mbsl { position: relative; height: 20px; border-radius: 99px; overflow: hidden; cursor: ew-resize; touch-action: none; background: color-mix(in oklab, var(--foreground) 14%, transparent); }
.dk-mbsl i { position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--v) * 100%); background: color-mix(in oklab, var(--foreground) 82%, transparent); border-radius: 99px; }
`,
    js: `
var stage = root.querySelector('[data-mb]'), pop = root.querySelector('[data-pop]'), btns = [].slice.call(root.querySelectorAll('[data-m]')), panes = [].slice.call(root.querySelectorAll('[data-p]'));
var cur = '', auto = true, timer = 0, k = 0;
function show(id) {
  var b = btns.filter(function (x) { return x.getAttribute('data-m') === id })[0], pane = panes.filter(function (x) { return x.getAttribute('data-p') === id })[0];
  var sr = stage.getBoundingClientRect(), br = b.getBoundingClientRect(), cx = br.left + br.width / 2 - sr.left, w = pane.offsetWidth, h = pane.offsetHeight;
  var left = Math.max(8, Math.min(sr.width - w - 8, cx - w / 2));
  var fresh = !stage.hasAttribute('data-open');
  if (fresh) pop.style.transition = 'none';
  pop.style.left = left + 'px'; pop.style.width = w + 'px'; pop.style.height = h + 'px'; pop.style.setProperty('--ax', (cx - left) + 'px');
  if (fresh) { void pop.offsetWidth; pop.style.transition = '' }
  panes.forEach(function (p) { if (p === pane) p.setAttribute('data-on', ''); else p.removeAttribute('data-on') });
  btns.forEach(function (x) { x.setAttribute('aria-expanded', x === b) });
  stage.setAttribute('data-open', ''); cur = id;
}
function close() { stage.removeAttribute('data-open'); btns.forEach(function (x) { x.setAttribute('aria-expanded', 'false') }); cur = '' }
function stop() { auto = false; clearInterval(timer) }
btns.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); stop(); var id = b.getAttribute('data-m'); if (cur === id) close(); else show(id) }) });
stage.addEventListener('pointerdown', function (e) { if (!pop.contains(e.target) && !e.target.closest('[data-m]')) { stop(); close() } });
stage.addEventListener('keydown', function (e) { if (e.key === 'Escape') close() });
panes.forEach(function (p) {
  [].slice.call(p.querySelectorAll('.dk-mbtiles button')).forEach(function (t) { t.addEventListener('click', function () { stop(); t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true') }) });
  [].slice.call(p.querySelectorAll('[data-net]')).forEach(function (r) { r.addEventListener('click', function () { stop(); [].slice.call(p.querySelectorAll('[data-net] em')).forEach(function (e) { e.textContent = '' }); r.querySelector('em').textContent = '✓' }) });
  [].slice.call(p.querySelectorAll('[data-sl]')).forEach(function (s) {
    function set(e) { var r = s.getBoundingClientRect(); s.style.setProperty('--v', Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)).toFixed(3)) }
    s.addEventListener('pointerdown', function (e) { stop(); s.setPointerCapture(e.pointerId); set(e); s.onpointermove = set });
    s.addEventListener('pointerup', function () { s.onpointermove = null });
  });
});
var seq = ['wifi', 'batt', 'ctl', ''];
timer = setInterval(function () { if (!auto) return; var id = seq[k++ % seq.length]; if (id) show(id); else close() }, 1900);
return function () { clearInterval(timer) };
`,
    spec: 'A menu bar with status items and popovers that behave like one living object. A frosted 28px bar sits across the top of the desktop with an app name, two menu labels, three status icons (Wi-Fi, battery, controls) and a clock. Clicking an icon opens a popover under it, growing from the icon (transform-origin at the icon, scale 0.9 and 8px up, blur clearing). Clicking another icon does not close and reopen it: the same popover glides sideways and resizes on a spring (left, width and height are measured from the target pane) while the old content fades out and the new fades in. Panes: a Wi-Fi list with a switch and hover rows in the accent colour; a battery pane with a big percentage, a meter and time remaining; a control pane with four toggle tiles that fill with the accent colour and two draggable sliders. Clicking the same icon, the bar background or the stage closes it, Escape closes it. Before any interaction it tours the panes on a timer.',
  },
  {
    n: 15,
    id: 'app-switcher',
    title: 'App switcher',
    blurb: 'A pill slides across app icons; letting go launches the one it rests on.',
    html: '<div class="dk-asstage" data-as><p class="dk-asfront" data-front aria-live="polite"></p><button type="button" class="dk-aschip" data-chip aria-label="Switch app"><kbd>⌘</kbd><kbd>Tab</kbd></button><div class="dk-aspanel dk-win" data-panel role="listbox" aria-label="Apps"><i class="dk-aspill" data-pill></i>' + ICONS.slice(0, 6).map((it, i) => '<button type="button" class="dk-asitem" role="option" data-i="' + i + '" aria-label="' + it[0] + '"><i class="dk-asic" style="background:' + it[1] + '"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + it[2] + '"/></svg></i></button>').join('') + '<p class="dk-asname" data-name></p></div></div>',
    css: `
.dk-asstage { position: absolute; inset: 0; display: grid; place-items: center; }
.dk-asstage::before { content: ''; position: absolute; inset: 0; background: rgb(0 0 0 / .32); opacity: 0; transition: opacity .35s ease; }
.dk-asstage[data-open]::before { opacity: 1; }
.dk-asfront { position: absolute; left: 14px; top: 14px; margin: 0; padding: 5px 11px; border-radius: 99px; font-size: 11.5px; font-weight: 600; background: var(--glass); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 0 0 .5px var(--hair); }
.dk-aschip { position: absolute; right: 14px; bottom: 14px; display: flex; gap: 4px; padding: 6px 8px; border-radius: 10px; background: color-mix(in oklab, var(--card) 82%, transparent); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--hair); transition: transform calc(var(--m-dur) * .5) var(--sp); }
.dk-aschip:active { transform: scale(.93); }
.dk-aschip kbd { padding: 2px 6px; border-radius: 5px; font: 600 11px ui-sans-serif, system-ui; background: color-mix(in oklab, var(--foreground) 14%, transparent); }
.dk-aspanel { position: relative; z-index: 1; display: flex; gap: 6px; padding: 12px 12px 30px; border-radius: 22px; opacity: 0; pointer-events: none; transform: translateY(10px) scale(.9); filter: blur(var(--m-blur)); transition: opacity .22s ease, transform calc(var(--m-dur) * .8) var(--sp), filter .25s ease; }
.dk-asstage[data-open] .dk-aspanel { opacity: 1; pointer-events: auto; transform: none; filter: none; }
.dk-aspill { position: absolute; left: 0; top: 12px; width: 60px; height: 60px; border-radius: 17px; background: color-mix(in oklab, var(--foreground) 22%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--foreground) 28%, transparent); transform: translateX(var(--x, 0px)); transition: transform calc(var(--m-dur) * .7) var(--sp); }
.dk-asitem { position: relative; display: grid; place-items: center; width: 60px; height: 60px; padding: 0; }
.dk-asic { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 22.4%; box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .35), 0 4px 10px -4px rgb(0 0 0 / .5); transition: transform calc(var(--m-dur) * .6) var(--sp); }
.dk-asic svg { width: 52%; height: 52%; }
.dk-asitem[aria-selected='true'] .dk-asic { transform: scale(1.14); }
.dk-asitem.is-pop .dk-asic { animation: dk-aspop calc(var(--m-dur) * .6) var(--sp); }
@keyframes dk-aspop { 40% { transform: scale(1.4); } 100% { transform: scale(1); } }
.dk-asname { position: absolute; left: 0; right: 0; bottom: 8px; margin: 0; text-align: center; font-size: 11.5px; font-weight: 600; }
`,
    js: `
var stage = root.querySelector('[data-as]'), chip = root.querySelector('[data-chip]'), panel = root.querySelector('[data-panel]'), pill = root.querySelector('[data-pill]'), nameEl = root.querySelector('[data-name]'), front = root.querySelector('[data-front]');
var items = [].slice.call(root.querySelectorAll('.dk-asitem')), sel = 1, active = 4, idle = 0, auto = true, steps = [], opened = false;
var names = items.map(function (i) { return i.getAttribute('aria-label') });
front.textContent = 'Front: ' + names[active];
function select(i) {
  sel = (i + items.length) % items.length;
  items.forEach(function (it, j) { it.setAttribute('aria-selected', j === sel) });
  pill.style.setProperty('--x', items[sel].offsetLeft + 'px'); nameEl.textContent = names[sel];
}
function open() { if (opened) return; opened = true; stage.setAttribute('data-open', ''); pill.style.transition = 'none'; select(active); void pill.offsetWidth; pill.style.transition = ''; select(active + 1) }
function commit() {
  if (!opened) return; clearTimeout(idle); var it = items[sel]; it.classList.remove('is-pop'); void it.offsetWidth; it.classList.add('is-pop'); active = sel; front.textContent = 'Front: ' + names[active];
  setTimeout(function () { stage.removeAttribute('data-open'); opened = false }, 380);
}
function bump() { clearTimeout(idle); idle = setTimeout(commit, 1700) }
function stop() { if (!auto) return; auto = false; steps.forEach(clearTimeout) }
chip.addEventListener('click', function () { stop(); if (!opened) open(); else select(sel + 1); bump() });
items.forEach(function (it, i) {
  it.addEventListener('pointerenter', function () { if (opened) { stop(); select(i); bump() } });
  it.addEventListener('click', function () { stop(); select(i); commit() });
});
stage.addEventListener('keydown', function (e) { if (!opened) return; if (e.key === 'ArrowRight') { select(sel + 1); bump(); e.preventDefault() } if (e.key === 'ArrowLeft') { select(sel - 1); bump(); e.preventDefault() } if (e.key === 'Enter') { commit(); e.preventDefault() } if (e.key === 'Escape') { stage.removeAttribute('data-open'); opened = false } });
function loop() {
  if (!auto) return;
  steps.push(setTimeout(function () { if (!auto) return; open();
    steps.push(setTimeout(function () { if (!auto) return; select(sel + 1);
      steps.push(setTimeout(function () { if (!auto) return; select(sel + 1);
        steps.push(setTimeout(function () { if (!auto) return; commit(); steps.push(setTimeout(loop, 1800)) }, 700)) }, 600)) }, 600)) }, 1200));
}
loop();
return function () { auto = false; steps.forEach(clearTimeout); clearTimeout(idle) };
`,
    spec: 'A command-tab style app switcher. A small key hint chip sits in the corner; pressing it (or an arrow key) opens a frosted panel of six squircle app icons over a dimmed desktop, the panel springing up from slightly below with a blur that clears. A single rounded highlight pill sits behind the icons and slides to the selected one on a spring, the selected icon grows to 1.14 and its name shows under the row. Pressing the chip again, the arrow keys or hovering moves the selection. Clicking an icon, pressing Enter, or leaving it for 1.7 seconds commits: the chosen icon pops (scale 1.4 back to 1), the panel closes and a "Front: App" label in the corner updates. Opening starts the pill on the current app and immediately steps to the next, the way the real shortcut does. Before any interaction it opens, steps twice and commits on a loop.',
  },
]