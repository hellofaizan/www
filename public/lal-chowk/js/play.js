// @ts-nocheck
// The playable box: start and pause, keyboard, mouse, phone joystick and buttons, full screen.
import { Ground, Walker } from './walker.js';

const HTML = `
  <canvas></canvas>
  <div class="k-hud">
    <div class="k-stick"><i></i></div>
    <button class="k-btn k-run" type="button" aria-pressed="false">Run</button>
    <button class="k-btn k-jump" type="button">Jump</button>
  </div>
  <p class="k-hint"></p>
  <button class="k-icon k-close" type="button" aria-label="Stop playing"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <button class="k-icon k-full" type="button" aria-label="Full screen"><svg viewBox="0 0 24 24"><path class="in" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="out" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg></button>
  <div class="k-cover"><button class="k-start" type="button">Walk around</button><span class="k-note" role="status"></span></div>`;

export function mount(box, { data = 'data', poster } = {}) {
  box.classList.add('k-play');
  box.tabIndex = -1;
  box.innerHTML = HTML;
  const $ = (s) => box.querySelector(s);
  const canvas = $('canvas'), stick = $('.k-stick'), knob = $('.k-stick i'), note = $('.k-note'), start = $('.k-start'), hint = $('.k-hint');
  if (poster) $('.k-cover').style.backgroundImage = `url("${poster}")`;
  const touch = matchMedia('(pointer: coarse)').matches;
  box.classList.toggle('touch', touch);

  let view = null, walker = null, playing = false, visible = true, last = 0, raf = 0;
  const keys = new Set(), pad = { x: 0, y: 0, run: false }, pointers = new Map();
  let runOn = false, jumpHeld = false;

  // ---------------------------------------------------------------- start, pause, loop
  async function load() {
    start.disabled = true;
    note.textContent = 'Loading the map';
    const res = await fetch(`${data}/lalchowk.json`);
    if (!res.ok) throw new Error(`the map did not load (${res.status})`);
    const map = await res.json();
    note.textContent = 'Building the street';
    await new Promise((r) => setTimeout(r, 30));         // let the words appear first
    const { buildScene } = await import('./scene.js');
    const ground = new Ground(map);
    walker = new Walker(ground, map.spawn, map.tower || { x: 0, z: 0 });
    view = await buildScene(map, `${data}/ground.jpg`, canvas, touch);
    view.resize(box.clientWidth, box.clientHeight);
  }
  let hintTimer = 0, edgeTold = false, gone = false;
  function say(words, ms) {
    hint.textContent = words;
    hint.classList.add('show');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => hint.classList.remove('show'), ms);
  }
  async function play() {
    try { if (!view) await load(); } catch (e) {
      console.error(e);
      start.disabled = false;
      view = null;
      note.textContent = `This could not start here: ${e.message}`;
      return;
    }
    if (gone) { view.renderer.dispose(); return; }
    start.disabled = false; start.textContent = 'Carry on'; note.textContent = '';
    playing = true;
    box.classList.add('on');
    box.focus({ preventScroll: true });
    say(touch ? 'Left thumb walks, right thumb looks around' : 'Arrow keys walk and turn, drag to look, Space jumps, Shift runs', 6000);
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    playing = false;
    release();
    box.classList.remove('on');
    if (isFull()) setFull(false);
  }
  function release() {
    keys.clear(); pointers.clear();
    Object.assign(pad, { x: 0, y: 0, run: false });
    jumpHeld = false; stick.classList.remove('held', 'fast'); stick.style.cssText = ''; knob.style.transform = '';
  }
  const has = (...c) => c.some((k) => keys.has(k));
  function frame(now) {
    if (!playing) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(Math.max(0, now - last) / 1000, 0.1);
    last = now;
    if (!visible || document.hidden) return;
    walker.step({
      forward: (has('ArrowUp', 'KeyW') ? 1 : 0) - (has('ArrowDown', 'KeyS') ? 1 : 0) - pad.y,
      side: (has('KeyD') ? 1 : 0) - (has('KeyA') ? 1 : 0) + pad.x,
      turn: (has('ArrowRight') ? 1 : 0) - (has('ArrowLeft') ? 1 : 0),
      run: has('ShiftLeft', 'ShiftRight') || pad.run || runOn,
      jump: has('Space') || jumpHeld,
    }, dt);
    if (walker.atEdge !== edgeTold) { edgeTold = walker.atEdge; if (edgeTold) say('This small map ends here', 3000); }
    view.draw(walker, dt);
  }

  // ---------------------------------------------------------------- keyboard (only while the box has focus)
  const OURS = /^(Arrow(Up|Down|Left|Right)|Key[WASD]|Space|Shift(Left|Right))$/;
  box.addEventListener('keydown', (e) => {
    if (!playing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { if (!isFull()) stop(); else if (!nativeFull()) setFull(false); return; }
    if (e.target.tagName === 'BUTTON' && e.code === 'Space') return;    // a focused button still works
    if (OURS.test(e.code)) { keys.add(e.code); e.preventDefault(); }
  });
  box.addEventListener('keyup', (e) => keys.delete(e.code));
  box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) keys.clear(); });
  const off = new AbortController();                       // takes the page-wide listeners away again
  addEventListener('blur', release, { signal: off.signal });

  // ---------------------------------------------------------------- mouse and thumbs
  const REACH = 52;                                                     // how far the knob travels, px
  canvas.addEventListener('pointerdown', (e) => {
    if (!playing) return;
    e.preventDefault();
    box.focus({ preventScroll: true });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const left = e.pointerType !== 'mouse' && x < r.width * 0.45 && ![...pointers.values()].some((p) => p.stick);
    pointers.set(e.pointerId, { stick: left, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
    if (left) {                                                         // the stick comes to the thumb
      const half = stick.offsetWidth / 2;
      const px = Math.max(half + 6, x), py = Math.min(r.height - half - 6, Math.max(half + 6, y));
      stick.style.cssText = `left:${px - half}px;top:${py - half}px;bottom:auto`;
      const p = pointers.get(e.pointerId);
      p.x0 = px + r.left; p.y0 = py + r.top;
      stick.classList.add('held');
      push(p, e);
    }
  });
  function push(p, e) {
    let dx = e.clientX - p.x0, dy = e.clientY - p.y0;
    const d = Math.hypot(dx, dy), k = d > REACH ? REACH / d : 1;
    dx *= k; dy *= k;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const m = Math.min(1, d / REACH), dead = m < 0.12;
    pad.x = dead ? 0 : dx / REACH; pad.y = dead ? 0 : dy / REACH;
    pad.run = d > REACH * 1.45 && dy < 0;                               // push well past the ring to sprint
    stick.classList.toggle('fast', pad.run);
  }
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (p.stick) { push(p, e); return; }
    const k = e.pointerType === 'mouse' ? 0.004 : 0.0065;
    walker.look((e.clientX - p.x) * k, (e.clientY - p.y) * k);
    p.x = e.clientX; p.y = e.clientY;
  });
  const up = (e) => {
    const p = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (p?.stick) {
      Object.assign(pad, { x: 0, y: 0, run: false });
      stick.classList.remove('held', 'fast'); stick.style.cssText = ''; knob.style.transform = '';
    }
  };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, up);
  box.addEventListener('contextmenu', (e) => { if (playing) e.preventDefault(); });

  const jump = $('.k-jump'), run = $('.k-run');
  jump.addEventListener('pointerdown', (e) => { e.preventDefault(); jumpHeld = true; });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) jump.addEventListener(t, () => { jumpHeld = false; });
  run.addEventListener('click', () => { runOn = !runOn; run.setAttribute('aria-pressed', runOn); });
  start.addEventListener('click', play);
  $('.k-close').addEventListener('click', stop);

  // ---------------------------------------------------------------- full screen (fills the page where the browser has none, like iPhone)
  const nativeFull = () => (document.fullscreenElement || document.webkitFullscreenElement) === box;
  const isFull = () => nativeFull() || box.classList.contains('fill');
  const fill = (on) => { box.classList.toggle('fill', on); document.documentElement.classList.toggle('k-lock', on); mark(); };
  function mark() {
    box.classList.toggle('full', isFull());
    $('.k-full').setAttribute('aria-label', isFull() ? 'Leave full screen' : 'Full screen');
  }
  async function setFull(on) {
    if (!on) {
      if (nativeFull()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      fill(false);
      return;
    }
    const ask = box.requestFullscreen || box.webkitRequestFullscreen;
    try {
      if (!ask) throw new Error('no full screen here');
      await ask.call(box);
      if (touch) await screen.orientation?.lock?.('landscape').catch(() => {});
    } catch { if (!nativeFull()) fill(true); }
  }
  $('.k-full').addEventListener('click', () => { setFull(!isFull()); box.focus({ preventScroll: true }); });
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { release(); mark(); }, { signal: off.signal });

  const sizer = new ResizeObserver(() => {
    if (view && box.clientWidth && box.clientHeight) { view.resize(box.clientWidth, box.clientHeight); if (playing) view.draw(walker, 0); }
  });
  sizer.observe(box);
  const watcher = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  watcher.observe(box);
  return {
    destroy() {
      stop();
      cancelAnimationFrame(raf); clearTimeout(hintTimer);
      off.abort(); sizer.disconnect(); watcher.disconnect();
      view?.renderer.dispose();
      gone = true; box.innerHTML = ''; box.className = 'k-play';
    },
  };
}
