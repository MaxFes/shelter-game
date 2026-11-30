// Living world: autonomous dogs and weather.
import { dogSVG, DOGS } from './art/dog.js';
import { iso } from './art/scene.js';
import { icon } from './art/icons.js';

const NS = 'http://www.w3.org/2000/svg';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

const SPEED = { bublik: 0.95, starik: 0.55, raketa: 1.7, ten: 1.15, klever: 0.8, chip: 1.25, dale: 1.25, fox: 1.3, plusha: 1.05 };
const LAZY = { starik: 0.45, raketa: 0.03, klever: 0.22, plusha: 0.24, fox: 0.08 };
export const SPOTS = {
  bublik: { sleep: [3.75, 5.15], sit: [4.6, 6.0] },
  starik: { sleep: [7.7, 4.75], sit: [7.2, 5.1] },
  raketa: { sleep: [3.4, 7.2], sit: [6.2, 8.6] },
  ten: { sleep: [9.1, 3.2], sit: [8.8, 4.6] },
  klever: { sleep: [3.3, 6.6], sit: [5.0, 6.9] },
  chip: { sleep: [3.4, 8.7], sit: [6.6, 7.2] },
  dale: { sleep: [3.9, 9.0], sit: [7.2, 7.5] },
  fox: { sleep: [9.0, 6.6], sit: [8.4, 6.9] },
  plusha: { sleep: [4.6, 5.6], sit: [5.6, 6.6] },
};

export class World {
  constructor(stage, opts) {
    this.stage = stage; this.opts = opts; this.actors = []; this.last = performance.now(); this.sortT = 0; this.paused = false;
    const loop = (now) => {
      const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
      if (!this.paused && !document.hidden) this.update(dt);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  walkable(x, y) {
    const B = (this.stage.state && this.stage.state.build) || {};
    const inA = x >= 2.9 && x <= 9.4 && y >= 5.3 && y <= 9.4;
    const inB = x >= 6.9 && x <= 9.4 && y >= 2.7 && y <= 5.3;
    if (!inA && !inB) return false;
    if (B.bench && x > 6.6 && x < 8.9 && y > 3.2 && y < 4.5) return false;
    if (B.garden && x > 7.0 && x < 9.5 && y > 7.6) return false;
    if (Math.hypot(x - 8.9, y - 5.9) < 0.5) return false;
    return true;
  }
  randomPoint() { for (let i = 0; i < 30; i++) { const x = rnd(2.9, 9.4), y = rnd(2.7, 9.4); if (this.walkable(x, y)) return [x, y]; } return [5, 7]; }

  add(key, x, y, o = {}) {
    if (this.get(key)) return this.get(key);
    const a = { key, x, y, pose: 'stand', mode: 'idle', timer: rnd(1, 3), face: 1, mood: 'calm', target: null, locked: false, speed: SPEED[key] || 1, ...o };
    a.el = document.createElementNS(NS, 'g'); a.el.setAttribute('data-actor', key);
    a.inner = document.createElementNS(NS, 'g'); a.el.appendChild(a.inner);
    a.hit = document.createElementNS(NS, 'ellipse'); a.hit.setAttribute('rx', 15); a.hit.setAttribute('ry', 14); a.hit.setAttribute('cy', -9); a.hit.setAttribute('fill', 'transparent');
    a.el.appendChild(a.hit);
    a.el.addEventListener('click', (e) => { e.stopPropagation(); this.opts.onDogTap && this.opts.onDogTap(a); });
    this.stage.sortLayer.appendChild(a.el);
    this.actors.push(a);
    this.draw(a); this.place(a);
    return a;
  }
  get(key) { return this.actors.find((a) => a.key === key); }
  remove(key) { const a = this.get(key); if (!a) return; a.el.remove(); this.actors = this.actors.filter((b) => b !== a); }
  reattach() { this.actors.forEach((a) => { if (!a.el.isConnected) this.stage.sortLayer.appendChild(a.el); }); this.stage.resort(true); }

  draw(a) {
    const s = 0.31 * Math.max(0.74, Math.min(1.08, DOGS[a.key].size || 1));
    a.inner.innerHTML = `<g class="actor-body ${a.mood} ${a.walking ? 'walking' : ''} ${a.extra || ''} ${DOGS[a.key].threeLegs ? 'limp' : ''}" transform="scale(${a.face * s} ${s}) translate(-56 -92)">${dogSVG(a.key, a.pose)}</g>${a.pose === 'sleep' ? `<g class="zzz" transform="translate(${a.face * 10} -14)"><text font-size="7">z</text><text font-size="5" x="4" y="-4">z</text></g>` : ''}`;
    a.body = a.inner.firstElementChild;
  }
  setPose(a, pose) { if (a.pose !== pose) { a.pose = pose; this.draw(a); } }
  setClass(a) { if (a.body) a.body.setAttribute('class', `actor-body ${a.mood} ${a.walking ? 'walking' : ''} ${a.extra || ''}`); }
  place(a) {
    const [sx, sy] = iso(a.x, a.y);
    a.el.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
    a.el.dataset.sort = (a.x + a.y).toFixed(2);
  }
  face(a, f) { if (a.face !== f) { a.face = f; this.draw(a); } }

  // one-shot reaction: a temporary class
  react(a, cls, ms = 1200) { a.extra = cls; this.setClass(a); clearTimeout(a.extraT); a.extraT = setTimeout(() => { a.extra = ''; this.setClass(a); }, ms); }

  bubble(a, name, ms = 1800) {
    const g = document.createElementNS(NS, 'g');
    const [sx, sy] = iso(a.x, a.y);
    g.setAttribute('transform', `translate(${sx} ${sy - 34})`); g.setAttribute('class', 'actor-bubble');
    g.innerHTML = `<g class="bubble-pop"><path d="M-9 -9 a9 9 0 1 1 18 0 a9 9 0 0 1 -5.500 8.300 L0 3 L-3.500 -.7 A9 9 0 0 1 -9 -9 Z" fill="#FBF6EC"/><g transform="translate(-6.500 -15.500) scale(.54)" color="#C9826B">${icon(name).replace('<svg', '<g').replace('</svg>', '</g>').replace(/viewBox="[^"]*"/, '')}</g></g>`;
    this.stage.fx.appendChild(g); setTimeout(() => g.remove(), ms);
  }

  goTo(a, x, y, then, run) {
    a.mode = 'walk'; a.target = [x, y]; a.then = then || null; a.run = !!run; a.walking = true;
    if (a.pose !== 'stand') { a.pose = 'stand'; }
    const [sx] = iso(x - a.x, y - a.y);
    a.face = sx >= 0 ? 1 : -1;
    this.draw(a);
  }

  update(dt) {
    const night = this.opts.isNight && this.opts.isNight();
    for (const a of this.actors) {
      if (a.locked) continue;
      if (a.mode === 'walk') {
        const dx = a.target[0] - a.x, dy = a.target[1] - a.y, d = Math.hypot(dx, dy), sp = a.speed * (a.run ? 2 : 1) * dt;
        if (d <= sp) { a.x = a.target[0]; a.y = a.target[1]; a.walking = false; a.mode = 'idle'; a.timer = rnd(1.5, 4); this.setClass(a); const t = a.then; a.then = null; if (t) t(a); }
        else { a.x += (dx / d) * sp; a.y += (dy / d) * sp; }
        this.place(a);
        continue;
      }
      a.timer -= dt;
      if (a.timer > 0) continue;
      this.decide(a, night);
    }
    this.sortT -= dt;
    if (this.sortT <= 0) { this.sortT = 0.25; this.stage.resort(); }
  }

  decide(a, night) {
    const spot = SPOTS[a.key] || SPOTS.bublik;
    // Dale never strays far from Chip
    const chip = a.key === 'dale' && this.get('chip');
    if (chip && !chip.locked && chip.pose !== 'sleep' && Math.hypot(a.x - chip.x, a.y - chip.y) > 1.3) {
      const tx = chip.x + (chip.face > 0 ? -0.75 : 0.75), ty = chip.y + 0.35;
      if (this.walkable(tx, ty)) return this.goTo(a, tx, ty, (b) => { b.timer = rnd(1, 2.5); }, true);
    }
    // a dog that has run out of attention stays asleep at its spot until it rests
    if (this.isTired(a)) { this.rest(a); return; }
    const rain = this.opts.isRain && this.opts.isRain();
    if (night || rain) {
      // at night and in the rain dogs go to their favourite spot
      const [sx, sy] = spot.sleep;
      if (Math.hypot(a.x - sx, a.y - sy) > 0.3) return this.goTo(a, sx, sy, (b) => { this.face(b, 1); this.setPose(b, rain && !night ? 'sit' : 'sleep'); b.timer = rnd(8, 16); });
      this.setPose(a, rain && !night ? 'sit' : 'sleep'); a.timer = rnd(8, 16); return;
    }
    if (a.pose === 'sleep') { // wake up: stretch and yawn
      this.setPose(a, 'stand'); this.react(a, 'stretch', 1800); a.timer = 2.2; return;
    }
    const r = Math.random();
    const lazy = LAZY[a.key] ?? 0.14;
    const others = this.actors.filter((b) => b !== a && !b.locked); const other = others.length ? pick(others) : null;
    if (r < lazy) {
      const [sx, sy] = spot.sleep;
      return this.goTo(a, sx, sy, (b) => { this.face(b, a.key === 'starik' ? -1 : 1); this.setPose(b, 'sleep'); b.timer = rnd(10, 22); });
    }
    if (r < lazy + 0.2) { this.setPose(a, 'sit'); this.react(a, pick(['tilt', 'yawn', '']), 2000); a.timer = rnd(3, 7); return; }
    if (r < lazy + 0.36 && other) { // walk up to a friend
      const ox = other.x + (Math.random() < 0.5 ? 0.9 : -0.9), oy = other.y + rnd(-0.3, 0.5);
      if (this.walkable(ox, oy)) return this.goTo(a, ox, oy, (b) => {
        const [sx] = iso(other.x - b.x, other.y - b.y); this.face(b, sx >= 0 ? 1 : -1);
        b.mood = 'happy'; this.setClass(b); this.react(b, 'sniff', 1600); b.timer = rnd(2.5, 4);
        setTimeout(() => { b.mood = 'calm'; this.setClass(b); }, 3000);
        this.opts.onMeet && this.opts.onMeet(b, other);
      });
    }
    if (r < lazy + 0.5 && a.key !== 'starik') { // ball
      const ball = this.stage.svg.querySelector('#toyBall');
      if (ball) return this.goTo(a, 5.2, 8.25, (b) => { this.face(b, 1); this.react(b, 'hop', 700); b.mood = 'happy'; this.setClass(b); ball.classList.remove('nudge'); void ball.getBBox(); ball.classList.add('nudge'); b.timer = 1.6; setTimeout(() => { b.mood = 'calm'; this.setClass(b); }, 2400); }, a.key === 'raketa');
    }
    if (r < lazy + 0.58) { this.setPose(a, 'stand'); this.react(a, 'sniff', 2400); a.timer = rnd(2.5, 4); return; }
    const [x, y] = this.randomPoint();
    this.goTo(a, x, y);
  }

  isTired(a) { return !!(this.opts.isTired && this.opts.isTired(a.key === 'dale' ? 'chip' : a.key)); }

  // walk to the sleep spot and sleep there; `now` skips the walk (the dog fell asleep indoors)
  rest(a, now) {
    const [sx, sy] = (SPOTS[a.key] || SPOTS.bublik).sleep;
    const lie = (b) => { this.face(b, b.key === 'starik' ? -1 : 1); this.setPose(b, 'sleep'); b.timer = rnd(4, 8); };
    if (now) { a.mode = 'idle'; a.walking = false; a.then = null; a.x = sx; a.y = sy; this.place(a); this.setClass(a); return lie(a); }
    if (Math.hypot(a.x - sx, a.y - sy) > 0.3) return this.goTo(a, sx, sy, lie);
    if (a.pose !== 'sleep') lie(a); else a.timer = rnd(4, 8);
  }

  // the dog runs up to greet the player
  greet() {
    this.actors.forEach((a, i) => {
      if (a.locked || a.pose === 'sleep') return;
      this.goTo(a, 6.2 + i * 1.3, 8.6 - i * 0.5, (b) => { this.face(b, 1); b.mood = 'happy'; this.setClass(b); this.react(b, 'hop', 700); this.bubble(b, 'heart'); b.timer = 3; setTimeout(() => { b.mood = 'calm'; this.setClass(b); }, 3500); }, true);
    });
  }
}

// ───────── weather and particles on canvas ─────────
export class Weather {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.kind = 'clear'; this.time = 'day'; this.season = 'autumn'; this.p = []; this.t = 0;
    this.resize(); window.addEventListener('resize', () => this.resize());
    let last = performance.now();
    const loop = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!document.hidden) this.frame(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  resize() { const r = this.c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.c.width = r.width * d; this.c.height = r.height * d; this.g.setTransform(d, 0, 0, d, 0, 0); }
  set(kind, time, season) { this.kind = kind; this.time = time; this.season = season; this.p = []; this.flash = 0; }
  spawn(type) {
    const { w, h } = this;
    if (type === 'rain') return { type, x: rnd(-40, w + 40), y: rnd(-h, 0), v: rnd(620, 820), l: rnd(9, 18) };
    if (type === 'snow') return { type, x: rnd(0, w), y: rnd(-h, 0), v: rnd(22, 55), r: rnd(1, 2.6), ph: rnd(0, 6) };
    if (type === 'leaf') return { type, x: rnd(-20, w), y: rnd(-60, h * 0.5), v: rnd(16, 34), r: rnd(2.4, 4.2), ph: rnd(0, 6), col: pick(['#D99A62', '#C9826B', '#EEC383']) };
    if (type === 'petal') return { type: 'leaf', x: rnd(-20, w), y: rnd(-60, h * 0.5), v: rnd(12, 26), r: rnd(1.8, 3), ph: rnd(0, 6), col: pick(['#F1C6CF', '#FBE8EC']) };
    if (type === 'fly') return { type, x: rnd(w * 0.1, w * 0.9), y: rnd(h * 0.3, h * 0.7), ph: rnd(0, 6), sp: rnd(0.3, 0.8) };
    if (type === 'mote') return { type, x: rnd(0, w), y: rnd(h * 0.15, h * 0.75), ph: rnd(0, 6), sp: rnd(0.2, 0.6), r: rnd(0.8, 1.8) };
    if (type === 'butterfly') return { type, x: rnd(w * 0.2, w * 0.8), y: rnd(h * 0.38, h * 0.6), ph: rnd(0, 6), tx: rnd(w * 0.2, w * 0.8), ty: rnd(h * 0.38, h * 0.6), col: pick(['#F4EBDD', '#E7BB7E', '#CDA5AC']) };
    if (type === 'bird') return { type, x: -20, y: rnd(h * 0.08, h * 0.25), v: rnd(26, 40), ph: rnd(0, 6) };
    return null;
  }
  count(type) { return this.p.filter((q) => q.type === type).length; }
  frame(dt) {
    const g = this.g, { w, h } = this; this.t += dt;
    g.clearRect(0, 0, w, h);
    const want = {};
    if (this.kind === 'rain') want.rain = 90;
    else if (this.kind === 'snow') want.snow = 70;
    else {
      if (this.time === 'night') want.fly = 12; else { want.mote = 16; if (this.time !== 'sunset') { want.butterfly = 2; want.bird = 1; } }
      if (this.season === 'autumn') want.leaf = 7; if (this.season === 'spring') want.petal = 8;
    }
    for (const k in want) { const have = k === 'petal' ? this.count('leaf') : this.count(k); if (have < want[k] && Math.random() < (k === 'bird' ? 0.002 : 0.5)) { const q = this.spawn(k); if (q) this.p.push(q); } }
    if (this.kind === 'rain') { g.strokeStyle = 'rgba(214,226,240,.5)'; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); }
    for (const q of this.p) {
      if (q.type === 'rain') { q.y += q.v * dt; q.x -= q.v * 0.18 * dt; g.moveTo(q.x, q.y); g.lineTo(q.x + q.l * 0.18, q.y - q.l); if (q.y > h * rnd(0.55, 1)) { q.dead = true; } }
    }
    if (this.kind === 'rain') g.stroke();
    for (const q of this.p) {
      if (q.type === 'snow') { q.y += q.v * dt; q.x += Math.sin(this.t + q.ph) * 14 * dt; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.3); g.fill(); if (q.y > h) q.dead = true; }
      else if (q.type === 'leaf') { q.y += q.v * dt; q.x += (18 + Math.sin(this.t * 1.3 + q.ph) * 26) * dt; g.save(); g.translate(q.x, q.y); g.rotate(Math.sin(this.t * 2 + q.ph) * 1.2); g.fillStyle = q.col; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(0, 0, q.r, q.r * 0.5, 0, 0, 6.3); g.fill(); g.restore(); if (q.y > h * 0.86 || q.x > w + 20) q.dead = true; }
      else if (q.type === 'fly') { q.x += Math.cos(this.t * q.sp + q.ph) * 12 * dt; q.y += Math.sin(this.t * q.sp * 1.3 + q.ph) * 9 * dt; const a = 0.35 + 0.65 * Math.abs(Math.sin(this.t * 1.4 + q.ph)); const gr = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 7); gr.addColorStop(0, `rgba(255,236,160,${a})`); gr.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, 7, 0, 6.3); g.fill(); }
      else if (q.type === 'mote') { q.x += Math.cos(this.t * q.sp + q.ph) * 6 * dt + 3 * dt; q.y += Math.sin(this.t * q.sp + q.ph) * 5 * dt; g.fillStyle = `rgba(255,250,235,${0.25 + 0.3 * Math.abs(Math.sin(this.t * 0.7 + q.ph))})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.3); g.fill(); if (q.x > w + 5) q.x = -5; }
      else if (q.type === 'butterfly') {
        const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy);
        if (d < 6) { q.tx = rnd(w * 0.15, w * 0.85); q.ty = rnd(h * 0.36, h * 0.62); } else { q.x += (dx / d) * 22 * dt + Math.sin(this.t * 5 + q.ph) * 14 * dt; q.y += (dy / d) * 22 * dt + Math.cos(this.t * 6 + q.ph) * 16 * dt; }
        const f = Math.abs(Math.sin(this.t * 14 + q.ph)); g.fillStyle = q.col; g.globalAlpha = 0.95;
        g.beginPath(); g.ellipse(q.x - 2.2 * f, q.y, 2.6 * f + 0.4, 3, -0.4, 0, 6.3); g.ellipse(q.x + 2.2 * f, q.y, 2.6 * f + 0.4, 3, 0.4, 0, 6.3); g.fill(); g.globalAlpha = 1;
      } else if (q.type === 'bird') {
        q.x += q.v * dt; q.y += Math.sin(this.t + q.ph) * 3 * dt; const f = Math.sin(this.t * 7 + q.ph) * 3;
        g.strokeStyle = 'rgba(74,66,56,.5)'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x - 5, q.y - f); g.quadraticCurveTo(q.x - 2, q.y - 1, q.x, q.y); g.quadraticCurveTo(q.x + 2, q.y - 1, q.x + 5, q.y - f); g.stroke();
        if (q.x > w + 20) q.dead = true;
      }
    }
    this.p = this.p.filter((q) => !q.dead);
    // distant lightning in the rain
    if (this.kind === 'rain') {
      if (this.flash > 0) { g.fillStyle = `rgba(230,236,255,${this.flash * 0.22})`; g.fillRect(0, 0, w, h); this.flash -= dt * 2.4; }
      else if (Math.random() < 0.0012) { this.flash = 1; this.onThunder && this.onThunder(); }
    }
  }
}

export function makeGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'), d = g.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 30 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 46 + Math.random() * 40; }
  g.putImageData(d, 0, 0); return c.toDataURL();
}
