// Assembles the shelter scene into a single SVG and controls the time of day.
import { buildScene, buildBackdrop, sceneDefs, TIMES, iso, U } from './art/scene.js';

const NS = 'http://www.w3.org/2000/svg';
const KEYS = ['sky0', 'sky1', 'sky2', 'hill0', 'hill1', 'hill2', 'gnd0', 'gnd1', 'mist', 'cloud', 'tint'];
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`; };
const lerp = (a, b, t) => a + (b - a) * t;

export class Stage {
  constructor(host) {
    this.host = host;
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('class', 'stage-svg');
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    host.appendChild(this.svg);
    this.cur = null; this.timeName = 'day';
    this.onResize = () => this.layout();
    window.addEventListener('resize', this.onResize);
  }

  layout() {
    const r = this.host.getBoundingClientRect();
    const w = r.width || 390, h = r.height || 760;
    this.H = Math.max(560, Math.min(980, 400 * h / w));
    this.oy = Math.round(this.H * 0.43 - 30);
    this.svg.setAttribute('viewBox', `0 0 400 ${this.H}`);
    if (this.state) this.render(this.state, true);
  }

  render(state, keepActors) {
    this.state = state;
    if (!this.H) { this.H = 760; this.oy = 290; this.layout(); return; }
    const actors = keepActors && this.actors ? [...this.sortLayer.querySelectorAll('[data-actor]')] : [];
    const sc = buildScene(state);
    this.svg.innerHTML = `${sceneDefs(state)}
      <g id="backdrop">${buildBackdrop(this.H, this.oy)}</g>
      <g id="world" transform="translate(196 ${this.oy}) scale(1.07)">
        <g id="wBack">${sc.backStatic}</g>
        <g id="wSort">${sc.sortHtml}</g>
        <g id="wFront">${sc.front}</g>
        <g id="wTint" class="tint">${sc.backStatic}${sc.sortHtml}${sc.front}</g>
        <g id="wLights">${sc.lights}</g>
        <g id="wFx"></g>
      </g>`;
    this.world = this.svg.querySelector('#world');
    this.sortLayer = this.svg.querySelector('#wSort');
    this.fx = this.svg.querySelector('#wFx');
    this.actors = true;
    actors.forEach((a) => this.sortLayer.appendChild(a));
    this.resort(true);
    this.setTime(this.timeName, true);
  }

  // re-sort by depth
  resort(force) {
    const kids = [...this.sortLayer.children];
    const sorted = kids.slice().sort((a, b) => parseFloat(a.dataset.sort) - parseFloat(b.dataset.sort));
    let changed = force;
    for (let i = 0; i < kids.length && !changed; i++) if (kids[i] !== sorted[i]) changed = true;
    if (changed) sorted.forEach((k) => this.sortLayer.appendChild(k));
  }

  // world point -> screen coordinates (CSS pixels relative to host)
  toScreen(x, y, z = 0) {
    const [a, b] = iso(x, y, z);
    const pt = this.svg.createSVGPoint(); pt.x = 196 + a * 1.07; pt.y = this.oy + b * 1.07;
    const m = this.svg.getScreenCTM(); const r = this.host.getBoundingClientRect();
    const p = pt.matrixTransform(m);
    return [p.x - r.left, p.y - r.top];
  }

  setTime(name, instant) {
    this.timeName = name;
    const target = TIMES[name];
    if (instant || !this.cur) { this.cur = target; this.apply(target, target, 1); return; }
    const from = this.snapshot || this.cur; const t0 = performance.now(); const dur = 4200;
    cancelAnimationFrame(this.raf);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur), e = t * t * (3 - 2 * t);
      this.apply(from, target, e);
      if (t < 1) this.raf = requestAnimationFrame(step); else { this.cur = target; this.snapshot = null; }
    };
    this.raf = requestAnimationFrame(step);
  }

  apply(a, b, t) {
    const s = this.svg.style;
    for (const k of KEYS) s.setProperty('--' + k, t >= 1 ? b[k] : mix(a[k], b[k], t));
    const tintOp = lerp(a.tintOp, b.tintOp, t), light = lerp(a.light, b.light, t);
    s.setProperty('--tintOp', tintOp.toFixed(3));
    s.setProperty('--light', light.toFixed(3));
    s.setProperty('--stars', lerp(a.stars, b.stars, t).toFixed(3));
    const sun = this.svg.querySelector('#sunDisc'), moon = this.svg.querySelector('#moonDisc');
    const hz = this.oy + 20;
    const sx = lerp(a.sun[0], b.sun[0], t) * 400, sy = lerp(a.sun[1], b.sun[1], t) * hz, so = lerp(a.sun[2], b.sun[2], t);
    if (sun) { sun.setAttribute('cx', sx); sun.setAttribute('cy', sy); sun.setAttribute('opacity', so); }
    if (moon) { moon.setAttribute('transform', `translate(${0.76 * 400} ${0.2 * hz + (1 - light) * 30})`); moon.setAttribute('opacity', Math.max(0, lerp(a.stars, b.stars, t) * 1.0)); }
    this.snapshot = t < 1 ? Object.fromEntries([...KEYS.map((k) => [k, rgbToHex(mix(a[k], b[k], t))]), ['tintOp', tintOp], ['light', light], ['stars', lerp(a.stars, b.stars, t)], ['sun', [sx / 400, sy / hz, so]]]) : null;
    document.documentElement.dataset.ui = b.ui;
  }
}

function rgbToHex(rgb) {
  const m = rgb.match(/\d+/g).map(Number);
  return '#' + ((1 << 24) | (m[0] << 16) | (m[1] << 8) | m[2]).toString(16).slice(1);
}

export { iso, U };
