// Isometric shelter diorama. The whole scene is built from hand-authored layers:
// sky and hills, the yard island, the house, plants, fence, light. Time-of-day colours are set via CSS variables.

export const U = 16;
export const iso = (x, y, z = 0) => [(x - y) * U, (x + y) * U / 2 - z * U];
const P = (x, y, z = 0) => { const [a, b] = iso(x, y, z); return a.toFixed(1) + ' ' + b.toFixed(1); };
const poly = (pts, fill, extra = '') => `<path d="M${pts.map((p) => P(...p)).join(' L')} Z" fill="${fill}" ${extra}/>`;
const faceY = (x0, y, z0, inner, extra = '') => { const [a, b] = iso(x0, y, z0); return `<g transform="matrix(1 .5 0 1 ${a} ${b})" ${extra}>${inner}</g>`; };
const faceX = (x, y0, z0, inner, extra = '') => { const [a, b] = iso(x, y0, z0); return `<g transform="matrix(1 -.5 0 1 ${a} ${b})" ${extra}>${inner}</g>`; };
const ground = (x, y, inner, extra = '') => { const [a, b] = iso(x, y, 0); return `<g transform="matrix(1 .5 -1 .5 ${a} ${b})" ${extra}>${inner}</g>`; };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const SEASONS = {
  spring: { leaf: ['#7E9A76', '#A3BF95', '#C5D9B0'], accent: '#F1C6CF', grass: ['#C4D3B0', '#A9BD98'], bush: ['#86A07C', '#A9C29B'] },
  summer: { leaf: ['#6E8463', '#93AA85', '#B7C9A4'], accent: '#DDE8C0', grass: ['#BCCBA9', '#A0B391'], bush: ['#768E6B', '#9CB38E'] },
  autumn: { leaf: ['#B8744F', '#D99A62', '#EEC383'], accent: '#F4D9A0', grass: ['#C9CBA4', '#AEB48C'], bush: ['#8E9469', '#B5B27F'] },
  winter: { leaf: ['#93A3A6', '#C3D0D2', '#EEF3F3'], accent: '#FFFFFF', grass: ['#E6ECEA', '#CFDAD9'], bush: ['#A9B8B6', '#DCE6E4'] },
};

export const PAINTS = {
  terracotta: { roof: '#C9826B', roofD: '#A9654F', wallL: '#F6ECDD', wallR: '#E2D2BC', trim: '#8E9C83' },
  sage: { roof: '#7F9477', roofD: '#63775C', wallL: '#F7EFE2', wallR: '#E4D7C3', trim: '#C9826B' },
  sky: { roof: '#7FA0B1', roofD: '#627F90', wallL: '#F8F1E6', wallR: '#E6DAC8', trim: '#CDA5AC' },
  rose: { roof: '#B98790', roofD: '#976871', wallL: '#F9F0E6', wallR: '#E8DACB', trim: '#727E65' },
};

function box(x0, y0, z0, x1, y1, z1, top, left, right) {
  return poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], left)
    + poly([[x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1]], right)
    + poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], top);
}

// Tree crown: soft volumes of overlapping blobs with a ragged leafy edge.
function foliage(cx, cy, r, cols, seed, accent, n = 9) {
  const R = rng(seed);
  let back = '', mid = '', top = '', dots = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + R() * 0.5, d = r * (0.35 + R() * 0.3);
    const x = cx + Math.cos(a) * d * 1.12, y = cy + Math.sin(a) * d * 0.8, rr = r * (0.42 + R() * 0.18);
    back += `<circle cx="${x.toFixed(1)}" cy="${(y + r * 0.1).toFixed(1)}" r="${rr.toFixed(1)}"/>`;
    if (Math.sin(a) < 0.5) mid += `<circle cx="${(x - r * 0.07).toFixed(1)}" cy="${(y - r * 0.1).toFixed(1)}" r="${(rr * 0.82).toFixed(1)}"/>`;
    if (Math.sin(a) < -0.1 && Math.cos(a) < 0.5) top += `<circle cx="${(x - r * 0.14).toFixed(1)}" cy="${(y - r * 0.2).toFixed(1)}" r="${(rr * 0.5).toFixed(1)}"/>`;
  }
  for (let i = 0; i < n * 2; i++) {
    const a = R() * Math.PI * 2, d = r * (0.2 + R() * 0.85);
    dots += `<ellipse cx="${(cx + Math.cos(a) * d * 1.1).toFixed(1)}" cy="${(cy + Math.sin(a) * d * 0.8).toFixed(1)}" rx="${(1 + R() * 1.4).toFixed(1)}" ry="${(0.8 + R()).toFixed(1)}" transform="rotate(${(R() * 90).toFixed(0)} ${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d * 0.8).toFixed(1)})"/>`;
  }
  return `<g fill="${cols[0]}">${back}<circle cx="${cx}" cy="${cy}" r="${r * 0.7}"/></g><g fill="${cols[1]}">${mid}<circle cx="${cx - r * 0.1}" cy="${cy - r * 0.12}" r="${r * 0.55}"/></g><g fill="${cols[2]}" opacity=".85">${top}</g><g fill="${accent}" opacity=".7">${dots}</g>`;
}

function tree(x, y, S, seed, scale = 1, snow) {
  const [a, b] = iso(x, y);
  const h = 44 * scale, r = 30 * scale;
  return `<g transform="translate(${a} ${b})">
    <ellipse cx="6" cy="2" rx="${26 * scale}" ry="${9 * scale}" fill="#2E2A26" opacity=".14"/>
    <g class="sway" style="transform-origin:0 0">
      <path d="M-4 0 C-3 -${h * 0.4} -5 -${h * 0.7} -3 -${h} L4 -${h} C3 -${h * 0.6} 5 -${h * 0.3} 6 0 C3 2 -1 2 -4 0 Z" fill="#8A6A52"/>
      <path d="M1 -${h * 0.5} C8 -${h * 0.62} 12 -${h * 0.78} 14 -${h * 0.95} L10 -${h * 0.95} C8 -${h * 0.8} 5 -${h * 0.7} 0 -${h * 0.62} Z" fill="#7A5C47"/>
      <path d="M2 0 C3 -${h * 0.4} 2 -${h * 0.7} 2 -${h} L4 -${h} C3 -${h * 0.6} 5 -${h * 0.3} 6 0 Z" fill="#000" opacity=".14"/>
      <g class="sway2" style="transform-origin:0 -${h}px">${foliage(1, -h - r * 0.55, r, S.leaf, seed, S.accent, 11)}
      ${snow ? `<g fill="#fff" opacity=".9">${foliage(-2, -h - r * 0.95, r * 0.5, ['#fff', '#fff', '#fff'], seed + 3, '#fff', 5)}</g>` : ''}</g>
    </g></g>`;
}

function bush(x, y, S, seed, r = 9) {
  const [a, b] = iso(x, y);
  return `<g transform="translate(${a} ${b})"><ellipse cx="2" cy="1" rx="${r * 1.1}" ry="${r * 0.4}" fill="#2E2A26" opacity=".13"/><g class="sway3" style="transform-origin:0 0">${foliage(0, -r * 0.62, r, [S.bush[0], S.bush[1], S.leaf[2]], seed, S.accent, 7)}</g></g>`;
}

function flower(x, y, col, R, tall = 1) {
  const [a, b] = iso(x, y);
  const h = (5 + R() * 4) * tall, lean = (R() - 0.5) * 3;
  return `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)})" class="sway3" style="transform-origin:0 0;animation-delay:-${(R() * 4).toFixed(1)}s"><path d="M0 0 Q${lean} -${h / 2} ${lean} -${h}" fill="none" stroke="#7E946F" stroke-width="1"/><path d="M0 -2 q-3 -1 -3.5 -3.5 q3 0 3.5 3.5" fill="#8FA67F"/><circle cx="${lean}" cy="-${h}" r="2.3" fill="${col}"/><circle cx="${lean}" cy="-${h}" r=".9" fill="#F7E3A8"/></g>`;
}

function weed(x, y, R, id) {
  const [a, b] = iso(x, y);
  let blades = '';
  const n = 7;
  for (let i = 0; i < n; i++) {
    const lean = (i - n / 2) * 2.4 + (R() - 0.5) * 3, h = 9 + R() * 9;
    blades += `<path d="M${(i - n / 2) * 1.4} 0 Q${lean * 0.4} -${h * 0.6} ${lean} -${h}" fill="none" stroke="${i % 2 ? '#8A9A6E' : '#A4AE80'}" stroke-width="${1.6 + R()}" stroke-linecap="round"/>`;
  }
  blades += `<circle cx="${(R() - 0.5) * 8}" cy="-${10 + R() * 5}" r="1.8" fill="#E9DFC4"/><circle cx="${(R() - 0.5) * 8}" cy="-${7 + R() * 5}" r="1.4" fill="#D9C39A"/>`;
  return `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)})" data-weed="${id}"><g class="sway3" style="transform-origin:0 0;animation-delay:-${(R() * 3).toFixed(1)}s">${blades}</g></g>`;
}

function fence(x0, y0, x1, y1, o) {
  const R = rng(o.seed);
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.42);
  let pk = '', rails = '';
  const inGap = (t) => o.gap && t > o.gap[0] && t < o.gap[1];
  const seg = [];
  let start = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    const miss = o.broken && R() < 0.22;
    if (inGap(t)) { if (start !== null) { seg.push([start, (i - 1) / n]); start = null; } continue; }
    if (start === null) start = t;
    if (miss) continue;
    const tilt = o.broken && R() < 0.3 ? (R() - 0.5) * 4 : 0, h = o.broken ? 0.8 + R() * 0.2 : 0.95;
    const [a, b] = iso(x, y, 0);
    const post = i % 6 === 0;
    pk += `<path d="M${a.toFixed(1)} ${b.toFixed(1)} l${tilt.toFixed(1)} -${(h * U + (post ? 2 : 0)).toFixed(1)}" stroke="${post ? o.c2 : o.c}" stroke-width="${post ? 3.2 : 2.4}"/>`;
  }
  if (start !== null) seg.push([start, 1]);
  for (const [s, e] of seg) for (const z of [0.3, 0.7]) rails += `<path d="M${P(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, z)} L${P(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z)}"/>`;
  return `<g stroke-linecap="round" fill="none"><g stroke="${o.c2}" stroke-width="1.7">${rails}</g>${pk}</g>`;
}

function gableHouse(o) {
  // House: the long wall faces down-left (+y), the gable faces down-right (+x).
  const { x0, y0, x1, y1, h, rh, ov, c } = o;
  const ym = (y0 + y1) / 2, ez = h - ov * ((rh - h) / ((y1 - y0) / 2));
  const W = (x1 - x0) * U, G = (y1 - y0) * U, H = h * U, RH = rh * U;
  let s = '';
  s += faceY(x0, y1, 0, `<rect x="0" y="${-H}" width="${W}" height="${H}" fill="${c.wallL}"/>${o.sideY || ''}`);
  s += faceX(x1, y1, 0, `<path d="M0 0 L${G} 0 L${G} ${-H} L${G / 2} ${-RH} L0 ${-H} Z" fill="${c.wallR}"/>${o.sideX || ''}`);
  s += o.behindRoof || '';
  // roof slope
  const A = [x0 - ov, y1 + ov, ez], B = [x1 + ov, y1 + ov, ez], C = [x1 + ov, ym, rh + 0.05], D = [x0 - ov, ym, rh + 0.05];
  s += poly([A, B, C, D], c.roof);
  const rows = o.rows || 6;
  let lines = '';
  const R = rng(o.seed || 5);
  for (let i = 1; i < rows; i++) {
    const t = i / rows, y = A[1] + (ym - A[1]) * t, z = ez + (rh + 0.05 - ez) * t;
    lines += `<path d="M${P(A[0], y, z)} L${P(B[0], y, z)}" stroke="${c.roofD}" stroke-width=".9" opacity=".55"/>`;
    const yp = A[1] + (ym - A[1]) * (t - 1 / rows), zp = ez + (rh + 0.05 - ez) * (t - 1 / rows);
    for (let k = 0; k < (x1 - x0) * 2.2; k++) {
      const x = A[0] + 0.2 + ((k + (i % 2) * 0.5) / ((x1 - x0) * 2.2)) * (B[0] - A[0] - 0.2) + (R() - 0.5) * 0.06;
      lines += `<path d="M${P(x, y, z)} L${P(x, yp, zp)}" stroke="${c.roofD}" stroke-width=".7" opacity=".3"/>`;
    }
  }
  s += lines;
  s += poly([A, B, [B[0], B[1], ez - 0.16], [A[0], A[1], ez - 0.16]], c.roofD);
  s += poly([[D[0], D[1], D[2]], C, [C[0], C[1], C[2] + 0.12], [D[0], D[1], D[2] + 0.12]], c.roofD);
  // roof gable end
  s += `<path d="M${P(...B)} L${P(...C)} L${P(x1 + ov, y0 - ov, ez)} L${P(x1 + ov, y0 - ov, ez - 0.3)} L${P(x1 + ov, ym, rh - 0.3)} L${P(B[0], B[1], ez - 0.3)} Z" fill="${c.barge || '#FBF4E8'}"/>`;
  if (o.snow) s += `<g opacity=".94">${poly([[A[0], A[1] - 0.25, ez + 0.3], [B[0], B[1] - 0.25, ez + 0.3], [C[0], C[1], C[2] + 0.1], [D[0], D[1], D[2] + 0.1]], '#FBFDFD')}</g>`;
  return s;
}

function windowArt(x, y, w, h, c, lit, boarded) {
  // local coordinates of the wall plane
  const frame = '#FBF6EC';
  if (lit) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#winLit)"/><path d="M${x + w / 2} ${y} v${h} M${x} ${y + h * 0.45} h${w}" stroke="#C98F4E" stroke-width="1.2" opacity=".7"/><path d="M${x} ${y} h${w * 0.36} q-1 ${h * 0.5} -${w * 0.36} ${h * 0.62} Z M${x + w} ${y} h-${w * 0.36} q1 ${h * 0.5} ${w * 0.36} ${h * 0.62} Z" fill="#FFF3D6" opacity=".55"/>`;
  return `<rect x="${x - 1.6}" y="${y - 1.6}" width="${w + 3.2}" height="${h + 3.2}" rx="2.4" fill="${frame}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#winDay)"/>
    <path d="M${x} ${y} h${w * 0.36} q-1 ${h * 0.5} -${w * 0.36} ${h * 0.62} Z M${x + w} ${y} h-${w * 0.36} q1 ${h * 0.5} ${w * 0.36} ${h * 0.62} Z" fill="#FBF6EC" opacity=".75"/>
    <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h * 0.45} h${w}" stroke="${frame}" stroke-width="1.3"/>
    <rect x="${x - 6.2}" y="${y - 1}" width="4.2" height="${h + 2}" rx="1" fill="${c.trim}"/><rect x="${x + w + 2}" y="${y - 1}" width="4.2" height="${h + 2}" rx="1" fill="${c.trim}"/>
    <path d="M${x - 5} ${y + 3} h2 M${x - 5} ${y + 6} h2 M${x + w + 3.2} ${y + 3} h2 M${x + w + 3.2} ${y + 6} h2" stroke="#000" stroke-opacity=".18" stroke-width=".7"/>
    ${boarded ? `<path d="M${x - 3} ${y + 4} L${x + w + 3} ${y + 9} M${x - 3} ${y + h - 4} L${x + w + 3} ${y + h - 10}" stroke="#A98C6A" stroke-width="3.4" stroke-linecap="round"/>` : `<rect x="${x - 2.5}" y="${y + h + 1.6}" width="${w + 5}" height="3.6" rx="1.4" fill="#B98D6B"/>`}`;
}

function flowerBox(x, y, w, R, S) {
  let f = '';
  const cols = ['#CDA5AC', '#E7BB7E', '#F4EBDD', '#C9826B'];
  for (let i = 0; i < 5; i++) f += `<circle cx="${x + 1 + (i / 4) * (w - 2)}" cy="${y - 1 - R() * 2}" r="${1.8 + R() * 0.6}" fill="${i % 2 ? S.bush[1] : cols[(i + (R() * 4 | 0)) % 4]}"/>`;
  return f;
}

// positions of the weeds in the yard (index is the weed id)
export const WEEDS = [[4.2, 6.2], [6.3, 7.6], [8.3, 8.6], [7.8, 5.6], [4.6, 8.8], [9.0, 3.6], [3.2, 8.0], [6.0, 5.4], [7.2, 9.2], [5.4, 7.0], [8.9, 6.9], [3.4, 5.6]];

export function buildScene(st) {
  const S = SEASONS[st.season || 'autumn'];
  const c = PAINTS[st.paint || 'terracotta'];
  const B = st.build || {};
  const snow = st.season === 'winter';
  const R = rng(11);
  const fc = B.fence ? '#FBF4E8' : '#D9CDB8', fc2 = B.fence ? '#E3D5BF' : '#B9AC95';

  // ---------- island ----------
  const e = 0.55, T = 2.5;
  const top = [[-e, -e], [10 + e, -e], [10 + e, 10 + e], [-e, 10 + e]];
  let slab = '';
  slab += `<ellipse cx="0" cy="${10 * U / 2 + T * U + 12}" rx="205" ry="52" fill="url(#islandShadow)" class="no-tint"/>`;
  slab += poly([[-e, 10 + e, 0], [10 + e, 10 + e, 0], [10 + e, 10 + e, -T], [-e, 10 + e, -T]], 'url(#earthL)', 'stroke="#B08E73" stroke-width="5" stroke-linejoin="round"');
  slab += poly([[10 + e, 10 + e, 0], [10 + e, -e, 0], [10 + e, -e, -T], [10 + e, 10 + e, -T]], 'url(#earthR)', 'stroke="#96765F" stroke-width="5" stroke-linejoin="round"');
  // soil layers and stones
  let strata = '';
  for (let i = 0; i < 9; i++) {
    const t = R() * 10, z = -0.8 - R() * 1.4, w = 3 + R() * 5;
    strata += faceY(-e + t, 10 + e, z, `<ellipse cx="0" cy="0" rx="${w}" ry="${w * 0.55}" fill="#E9D7BC" opacity=".5"/>`);
    strata += faceX(10 + e, 10 + e - t, z + 0.2, `<ellipse cx="0" cy="0" rx="${w * 0.9}" ry="${w * 0.5}" fill="#DCC5A8" opacity=".4"/>`);
  }
  strata += `<path d="M${P(-e, 10 + e, -1.5)} L${P(10 + e, 10 + e, -1.35)} L${P(10 + e, -e, -1.5)}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="7"/>`;
  slab += strata;
  slab += poly(top.map((p) => [...p, 0]), 'url(#grass)', `stroke="${S.grass[0]}" stroke-width="5" stroke-linejoin="round"`);
  // scalloped grass edge
  let lip = `M${P(-e, 10 + e, 0)}`;
  for (let i = 1; i <= 22; i++) { const t = i / 22; lip += ` Q${P(-e + (t - 0.5 / 22) * (10 + 2 * e), 10 + e, -0.42 - R() * 0.25)} ${P(-e + t * (10 + 2 * e), 10 + e, -0.12)}`; }
  for (let i = 1; i <= 22; i++) { const t = i / 22; lip += ` Q${P(10 + e, 10 + e - (t - 0.5 / 22) * (10 + 2 * e), -0.42 - R() * 0.25)} ${P(10 + e, 10 + e - t * (10 + 2 * e), -0.12)}`; }
  lip += ` L${P(10 + e, -e, 0)} L${P(10 + e, 10 + e, 0)} Z`;
  slab += `<path d="${lip}" fill="${S.grass[1]}" stroke="${S.grass[1]}" stroke-width="3" stroke-linejoin="round"/>`;
  slab += `<path d="M${P(-e, 10 + e, 0)} L${P(10 + e, 10 + e, 0)} L${P(10 + e, -e, 0)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-linejoin="round"/>`;

  // patches of light and shadow on the grass
  let turf = '';
  const spots = [[3, 7.5, 60, 26, '#fff', 0.16], [8, 7, 44, 20, '#fff', 0.12], [8.2, 3, 40, 22, '#55604A', 0.12], [5, 9, 50, 18, '#55604A', 0.07]];
  for (const [x, y, rx, ry, col, op] of spots) { const [a, b] = iso(x, y); turf += `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" fill="${col}" opacity="${op}"/>`; }
  for (let i = 0; i < 70; i++) {
    const x = R() * 10, y = R() * 10;
    if (x < 6.6 && y < 4.6) continue;
    const [a, b] = iso(x, y);
    turf += `<path d="M${a.toFixed(1)} ${b.toFixed(1)} l-1.2 -3 M${a.toFixed(1)} ${b.toFixed(1)} l1.4 -2.6" stroke="${i % 3 ? '#8FA37F' : '#DCE5C8'}" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`;
  }
  // path
  let path = '';
  if (B.clean) {
    const pts = [[3.75, 5.0], [3.9, 5.8], [4.5, 6.3], [5.3, 6.35], [6.1, 6.1], [6.9, 5.8], [7.7, 5.55], [8.5, 5.35], [9.3, 5.25], [10.05, 5.2]];
    pts.forEach(([x, y], i) => {
      path += ground(x, y, `<ellipse cx="0" cy="0" rx="${5.4 + (i % 3) * 0.6}" ry="${4.4 + (i % 2) * 0.5}" transform="rotate(${i * 37})" fill="#EADBC3"/><ellipse cx="-.6" cy="-.6" rx="${4 + (i % 3) * 0.5}" ry="${3.2}" transform="rotate(${i * 37})" fill="#F6ECDB"/>`, 'opacity=".95"');
    });
  } else {
    path += ground(6.5, 5.8, `<path d="M-44 -8 C-20 -14 20 -2 58 -10 C60 0 20 10 -10 8 C-30 6 -44 4 -44 -8 Z" fill="#BFB58F" opacity=".45"/>`);
  }
  // doormat
  const mat = ground(3.3, 4.75, `<rect x="0" y="0" width="${0.95 * U}" height="${0.55 * U}" rx="2" fill="#C9826B"/><rect x="1.6" y="1.6" width="${0.95 * U - 3.2}" height="${0.55 * U - 3.2}" rx="1" fill="none" stroke="#F4EBDD" stroke-width=".8" opacity=".8"/>`);

  // ---------- back fence and bushes ----------
  let back = '';
  back += fence(-0.2, -0.2, 10.2, -0.2, { c: fc, c2: fc2, seed: 3, broken: !B.fence });
  back += fence(-0.2, 10.2, -0.2, -0.2, { c: fc, c2: fc2, seed: 4, broken: !B.fence });
  back += bush(0.5, 1.2, S, 21, 9) + bush(0.45, 3.0, S, 22, 7) + bush(7.2, 0.4, S, 23, 8) + bush(9.5, 0.6, S, 24, 9.5);
  back += tree(0.7, 0.5, S, 31, 0.62, snow);

  // ---------- house ----------
  const hx0 = 1.2, hx1 = 6.2, hy0 = 0.8, hy1 = 4.2;
  const wallW = (hx1 - hx0) * U;
  let planks = '';
  for (let i = 1; i < 8; i++) planks += `<path d="M0 ${-i * 6} h${wallW}" stroke="#000" stroke-opacity=".05" stroke-width=".8"/>`;
  const doorX = 34, doorW = 15, doorH = 27;
  const R2 = rng(77);
  const sideY = `${planks}
    <rect x="0" y="-5" width="${wallW}" height="5" fill="#CDBBA2"/>
    <path d="M0 -48 h${wallW} v5 h-${wallW} Z" fill="#000" opacity=".08"/>
    ${windowArt(9, -37, 15, 19, c, false, !B.clean)}${B.clean ? flowerBox(7, -15.5, 19, R2, S) : ''}
    ${windowArt(57, -37, 15, 19, c, false, false)}${flowerBox(55, -15.5, 19, R2, S)}
    <path d="M${doorX - 2} 0 v-${doorH - 6} a${doorW / 2 + 2} ${doorW / 2 + 2} 0 0 1 ${doorW + 4} 0 v${doorH - 6} Z" fill="#FBF6EC"/>
    <path d="M${doorX} 0 v-${doorH - 7} a${doorW / 2} ${doorW / 2} 0 0 1 ${doorW} 0 v${doorH - 7} Z" fill="${c.trim}"/>
    <path d="M${doorX + 2.5} -3 v-${doorH - 12} a5 5 0 0 1 10 0 v${doorH - 12} Z" fill="#000" opacity=".1"/>
    <circle cx="${doorX + doorW / 2}" cy="-${doorH - 4}" r="2.6" fill="url(#winDay)"/>
    <circle cx="${doorX + doorW - 3}" cy="-11" r="1.2" fill="#E7BB7E"/>
    ${!B.clean ? `<g fill="${S.bush[0]}" opacity=".9"><circle cx="2" cy="-8" r="6"/><circle cx="6" cy="-18" r="5"/><circle cx="3" cy="-28" r="4.5"/><circle cx="9" cy="-36" r="3.5"/><circle cx="78" cy="-6" r="5"/></g><g fill="${S.bush[1]}"><circle cx="1" cy="-12" r="3"/><circle cx="6" cy="-24" r="2.6"/></g>` : ''}`;
  const gW = (hy1 - hy0) * U;
  let planksX = '';
  for (let i = 1; i < 8; i++) planksX += `<path d="M0 ${-i * 6} h${gW}" stroke="#000" stroke-opacity=".05" stroke-width=".8"/>`;
  const sideX = `${planksX}<rect x="0" y="-5" width="${gW}" height="5" fill="#BBA88E"/>
    ${windowArt(gW / 2 - 8, -37, 16, 19, c, false, false)}${flowerBox(gW / 2 - 10, -15.5, 20, R2, S)}
    <circle cx="${gW / 2}" cy="-60" r="7.2" fill="#FBF6EC"/><circle cx="${gW / 2}" cy="-60" r="5.4" fill="url(#winDay)"/><path d="M${gW / 2 - 5.4} -60 h10.8 M${gW / 2} -65.4 v10.8" stroke="#FBF6EC" stroke-width="1.1"/>
    <g fill="${S.bush[0]}"><circle cx="${gW - 2}" cy="-6" r="6"/><circle cx="${gW - 5}" cy="-16" r="5"/><circle cx="${gW - 2}" cy="-25" r="4.4"/><circle cx="${gW - 6}" cy="-33" r="3.4"/><circle cx="${gW - 12}" cy="-5" r="4"/></g>
    <g fill="${S.bush[1]}"><circle cx="${gW - 4}" cy="-10" r="3"/><circle cx="${gW - 3}" cy="-22" r="2.6"/><circle cx="${gW - 7}" cy="-30" r="2"/></g>
    <g fill="${S.accent}" opacity=".8"><circle cx="${gW - 6}" cy="-13" r="1.1"/><circle cx="${gW - 2}" cy="-28" r="1"/><circle cx="${gW - 9}" cy="-4" r="1"/></g>`;
  const chimney = box(2.1, 1.5, 3.6, 2.8, 2.2, 5.9, '#E9DCC8', '#D9C7AE', '#C4B096') + box(2.0, 1.4, 5.9, 2.9, 2.3, 6.1, '#C9826B', '#B77560', '#A9654F');
  const [chx, chy] = iso(2.45, 1.85, 6.1);
  const smoke = `<g transform="translate(${chx} ${chy})" class="smoke"><circle class="puff p1" r="4" fill="#fff"/><circle class="puff p2" r="5" fill="#fff"/><circle class="puff p3" r="3.4" fill="#fff"/></g>`;
  let house = poly([[hx0 - 0.3, hy1 + 1.1, 0], [hx1 + 0.3, hy1 + 1.1, 0], [hx1 + 0.9, hy1 - 0.2, 0], [hx1 + 0.9, hy0, 0], [hx0, hy0, 0]], '#2E2A26', 'opacity=".12"');
  house += gableHouse({ x0: hx0, y0: hy0, x1: hx1, y1: hy1, h: 3, rh: 5, ov: 0.42, c, sideY, sideX, behindRoof: chimney + smoke, snow, seed: 9 });
  // porch and awning
  house += box(3.2, 4.2, 0, 4.35, 4.75, 0.22, '#E9DCC8', '#D4C3AA', '#BFAC92');
  house += poly([[3.05, 4.2, 2.35], [4.5, 4.2, 2.35], [4.5, 5.0, 2.02], [3.05, 5.0, 2.02]], c.roof) + poly([[3.05, 5.0, 2.02], [4.5, 5.0, 2.02], [4.5, 5.0, 1.9], [3.05, 5.0, 1.9]], c.roofD) + poly([[4.5, 5.0, 2.02], [4.5, 4.2, 2.35], [4.5, 4.2, 2.23], [4.5, 5.0, 1.9]], c.roofD);
  const [lx, ly] = iso(4.75, 4.22, 1.75);
  house += `<path d="M${lx} ${ly - 4} v3" stroke="#6F685E" stroke-width="1"/><rect x="${lx - 2.2}" y="${ly - 1.5}" width="4.4" height="5.4" rx="1.6" fill="#FBF0D6" stroke="#6F685E" stroke-width=".9"/>`;
  let garlandLit = '';
  if (B.garland) {
    const cols = ['#E7BB7E', '#CDA5AC', '#9DBBC9', '#F4EBDD'];
    let wire = `M${P(hx0 - 0.3, hy1 + 0.44, 2.86)}`, bulbs = '';
    for (let i = 1; i <= 12; i++) {
      const x = hx0 - 0.3 + (i / 12) * (hx1 - hx0 + 0.6), xm = x - (hx1 - hx0 + 0.6) / 24;
      wire += ` Q${P(xm, hy1 + 0.44, 2.62)} ${P(x, hy1 + 0.44, 2.86)}`;
      const [bx2, by2] = iso(xm, hy1 + 0.44, 2.7);
      bulbs += `<circle cx="${bx2.toFixed(1)}" cy="${by2.toFixed(1)}" r="1.700" fill="${cols[i % 4]}"/>`;
      garlandLit += `<circle cx="${bx2.toFixed(1)}" cy="${by2.toFixed(1)}" r="7" fill="url(#glow)" opacity=".75"/><circle cx="${bx2.toFixed(1)}" cy="${by2.toFixed(1)}" r="1.900" fill="#FFE9B0"/>`;
    }
    house += `<path d="${wire}" fill="none" stroke="#6F685E" stroke-width=".7"/>${bulbs}`;
  }
  house += mat;
  // flower bed by the wall
  let bed = '';
  if (B.clean) {
    const Rf = rng(5);
    const cols = ['#CDA5AC', '#E7BB7E', '#F4EBDD', '#C9826B', '#D8C3A6'];
    for (let i = 0; i < 9; i++) bed += flower(1.4 + i * 0.2, 4.55 + Rf() * 0.3, cols[i % 5], Rf);
    for (let i = 0; i < 8; i++) bed += flower(4.7 + i * 0.2, 4.55 + Rf() * 0.3, cols[(i + 2) % 5], Rf);
  }
  house += bed;
  // clothesline with socks
  const [c0x, c0y] = iso(6.2, 4.2, 2.5), [c1x, c1y] = iso(8.9, 5.9, 2.2), [pbx, pby] = iso(8.9, 5.9, 0);
  const sock = (t, col, d) => { const x = c0x + (c1x - c0x) * t, y = c0y + (c1y - c0y) * t + Math.sin(t * Math.PI) * 5; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="swing" style="animation-delay:-${d}s"><path d="M-1.6 0 h3.4 v6 q3 .6 3.4 2.6 q-.4 1.8 -3 1.6 h-3.8 Z" fill="${col}"/><path d="M-1.6 1.6 h3.4" stroke="#fff" stroke-width=".9" opacity=".8"/></g></g>`; };
  const line = `<g data-sort="${8.9 + 5.9}"><path d="M${pbx} ${pby} L${c1x} ${c1y - 2}" stroke="#A98C6A" stroke-width="2.4" stroke-linecap="round"/><path d="M${c0x} ${c0y} Q${(c0x + c1x) / 2} ${(c0y + c1y) / 2 + 10} ${c1x} ${c1y}" fill="none" stroke="#8E8779" stroke-width=".8"/>${sock(0.3, '#C9826B', 0.4)}${sock(0.48, '#9DBBC9', 1.3)}${sock(0.66, '#E7BB7E', 0.8)}</g>`;

  // ---------- depth-sorted objects ----------
  const sortables = [];
  const add = (depth, html, attrs = '') => sortables.push(`<g data-sort="${depth}" ${attrs}>${html}</g>`);
  add(8.3 + 1.6, tree(8.3, 1.6, S, 41, 1.38, snow));
  // kennels
  const kennel = (y0, broken, n) => {
    const kc = { roof: broken ? '#A89C8A' : c.trim, roofD: broken ? '#8E8373' : shade(c.trim), wallL: broken ? '#DCCDB6' : '#F1E3CC', wallR: broken ? '#C7B69C' : '#DDCBB0', barge: broken ? '#D9CDB8' : '#FBF4E8', trim: c.trim };
    const g = 1.3 * U;
    return `<g ${broken ? 'opacity=".9"' : ''}>${poly([[0.7, y0 + 1.5, 0], [2.7, y0 + 1.5, 0], [2.9, y0, 0], [0.9, y0, 0]], '#2E2A26', 'opacity=".12"')}` + gableHouse({
      x0: 0.9, y0, x1: 2.4, y1: y0 + 1.3, h: 1.05, rh: 1.75, ov: 0.2, c: kc, rows: 3, seed: 2 + n, snow,
      sideX: `<path d="M${g / 2 - 5.5} 0 v-9 a5.5 5.5 0 0 1 11 0 v9 Z" fill="#4A3D33"/><path d="M${g / 2 - 5.5} 0 v-9 a5.5 5.5 0 0 1 11 0 v9 Z" fill="none" stroke="#FBF4E8" stroke-width="1.2" opacity=".8"/><path d="M${g / 2 - 4} -1.2 h8" stroke="${n ? '#9DBBC9' : '#C9826B'}" stroke-width="2.6" stroke-linecap="round"/>`,
      sideY: `<path d="M3 -5 h18 M3 -10 h18" stroke="#000" stroke-opacity=".07"/>${broken ? `<path d="M6 -14 l6 12 M16 -15 l-3 9" stroke="#8E8373" stroke-width="1"/>` : ''}`,
    }) + '</g>';
  };
  add(2.4 + 7.3, kennel(6.0, false, 0), 'data-hot="kennel1"');
  add(2.4 + 9.3, kennel(8.0, !B.kennel2, 1), 'data-hot="kennel2"');
  // bowls
  const [bx, by] = iso(3.25, 6.1);
  add(3.25 + 6.1 - 0.3, `<g transform="translate(${bx} ${by})"><ellipse cx="0" cy="1" rx="6" ry="2.6" fill="#2E2A26" opacity=".14"/><path d="M-5 -1.5 C-5 3 5 3 5 -1.5 Z" fill="#9DBBC9"/><ellipse cx="0" cy="-1.5" rx="5" ry="2" fill="#C4D8E0"/><ellipse cx="0" cy="-1.3" rx="3.6" ry="1.3" fill="#7FA6BA"/><g transform="translate(10 3)"><path d="M-5 -1.5 C-5 3 5 3 5 -1.5 Z" fill="#C9826B"/><ellipse cx="0" cy="-1.5" rx="5" ry="2" fill="#E3A994"/><ellipse cx="0" cy="-1.6" rx="3.6" ry="1.3" fill="#A9754F"/></g></g>`, 'data-hot="bowl"');
  if (B.bench) add(7.6 + 3.9, box(7.0, 3.6, 0, 7.12, 4.05, 0.5, '#B98D6B', '#A27857', '#8E684A') + box(8.4, 3.6, 0, 8.52, 4.05, 0.5, '#B98D6B', '#A27857', '#8E684A') + box(6.9, 3.55, 0.5, 8.62, 4.1, 0.6, '#E3C7A0', '#C9A97F', '#B39168') + box(6.9, 3.55, 0.6, 8.62, 3.65, 1.15, '#E3C7A0', '#D2B48A', '#B39168'), 'data-hot="bench"');
  if (B.lantern) {
    const [qx, qy] = iso(9.2, 7.4);
    add(9.2 + 7.4, `<g transform="translate(${qx} ${qy})"><ellipse cx="1" cy="0" rx="5" ry="2" fill="#2E2A26" opacity=".16"/><path d="M0 0 V-30" stroke="#5F5A4E" stroke-width="2" stroke-linecap="round"/><path d="M-4 -30 h8 l-1.4 -8 h-5.2 Z" fill="#FBF0D6" stroke="#5F5A4E" stroke-width="1.1" stroke-linejoin="round"/><path d="M-5 -38 h10 l-5 -4 Z" fill="#5F5A4E"/></g>`);
  }
  if (B.garden) {
    const Rg = rng(8);
    let g = ground(7.3, 7.9, `<rect x="0" y="0" width="${2.1 * U}" height="${1.6 * U}" rx="7" fill="#B08E73"/><rect x="1.5" y="1.5" width="${2.1 * U - 3}" height="${1.6 * U - 3}" rx="6" fill="#9C7B62"/>`);
    const cols = ['#CDA5AC', '#E7BB7E', '#F4EBDD', '#C9826B', '#9DBBC9'];
    const fl = [];
    for (let i = 0; i < 16; i++) fl.push([7.5 + Rg() * 1.7, 8.05 + Rg() * 1.3]);
    fl.sort((p, q) => p[0] + p[1] - q[0] - q[1]).forEach(([x, y], i) => { g += flower(x, y, cols[i % 5], Rg, 1.3); });
    add(8.3 + 8.7, g, 'data-hot="garden"');
  }
  // vet corner: a white cabinet with a cross by the house wall
  if (B.vet) {
    const [vx, vy] = iso(5.65, 4.5, 1.35);
    add(5.6 + 4.6, `${box(5.2, 4.3, 0, 6.1, 4.7, 1.25, '#FBF6EC', '#EFE5D4', '#DDD0BB')}${faceY(5.2, 4.7, 0, `<rect x="2" y="-17" width="10.4" height="14" rx="1.4" fill="#fff" opacity=".55"/><path d="M7.2 -14 v8 M3.2 -10 h8" stroke="#9DBBC9" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -20 h14.4" stroke="#000" stroke-opacity=".06"/>`)}<g transform="translate(${vx} ${vy})"><rect x="-6" y="-7" width="5" height="7" rx="1.2" fill="#9DBBC9"/><rect x="-6" y="-8.4" width="5" height="2" rx=".8" fill="#F4EBDD"/><rect x="1" y="-5" width="4.4" height="5" rx="1.2" fill="#CDA5AC"/><path d="M3.2 -5 v-3" stroke="#8A6A52" stroke-width="1"/></g>`, 'data-hot="vet"');
  }
  // warm room: a small insulated hut with a stove pipe
  if (B.warm) {
    const wc = { roof: '#B98D6B', roofD: '#9C7558', wallL: '#F4E7D2', wallR: '#DFCDB2', barge: '#FBF4E8', trim: c.trim };
    const [sx, sy] = iso(0.55, 5.0, 2.3);
    add(1.6 + 5.85, `${poly([[0.1, 6.05, 0], [1.9, 6.05, 0], [2.05, 4.8, 0], [0.3, 4.8, 0]], '#2E2A26', 'opacity=".12"')}${box(0.42, 4.9, 1.2, 0.68, 5.1, 2.3, '#8E8779', '#7C766A', '#6A655B')}<g transform="translate(${sx} ${sy})" class="smoke"><circle class="puff p1" r="2.6" fill="#fff"/><circle class="puff p2" r="3.2" fill="#fff"/></g>` + gableHouse({
      x0: 0.3, y0: 4.8, x1: 1.7, y1: 5.85, h: 1.1, rh: 1.8, ov: 0.18, c: wc, rows: 3, seed: 14, snow,
      sideX: `<path d="M3 0 v-11 a5.4 5.4 0 0 1 10.800 0 v11 Z" fill="#8A6A52"/><path d="M5 -2 v-8.500 a3.400 3.400 0 0 1 6.800 0 v8.500 Z" fill="#FFD98A" opacity=".85"/>`,
      sideY: `<rect x="5" y="-13" width="9" height="8" rx="1.6" fill="#FBF6EC"/><rect x="6.2" y="-11.800" width="6.600" height="5.600" rx="1" fill="url(#winDay)"/><path d="M1 -4 h20" stroke="#000" stroke-opacity=".07"/>`,
    }), 'data-hot="warm"');
  }
  // training ground along the front fence
  if (B.training) {
    const cone = (x, y) => { const [a, b] = iso(x, y); return `<g transform="translate(${a} ${b})"><ellipse cx="0" cy="0" rx="4" ry="1.6" fill="#2E2A26" opacity=".14"/><path d="M-3.400 0 L0 -9 L3.400 0 Z" fill="#C9826B"/><path d="M-1.900 -4 h3.800" stroke="#F4EBDD" stroke-width="1.400"/></g>`; };
    const [h0x, h0y] = iso(4.3, 9.15), [h1x, h1y] = iso(4.3, 9.95), [rx, ry] = iso(3.25, 9.6);
    add(4.3 + 9.6, `<g><ellipse cx="${(h0x + h1x) / 2}" cy="${(h0y + h1y) / 2 + 1}" rx="13" ry="3" fill="#2E2A26" opacity=".12"/><path d="M${h0x} ${h0y} v-11 M${h1x} ${h1y} v-11" stroke="#FBF4E8" stroke-width="2.600" stroke-linecap="round"/><path d="M${h0x} ${h0y - 7} L${h1x} ${h1y - 7}" stroke="#9DBBC9" stroke-width="2.400" stroke-linecap="round"/><path d="M${h0x} ${h0y - 3.5} L${h1x} ${h1y - 3.5}" stroke="#E7BB7E" stroke-width="2" stroke-linecap="round"/><circle cx="${h0x}" cy="${h0y - 12}" r="1.800" fill="#C9826B"/><circle cx="${h1x}" cy="${h1y - 12}" r="1.800" fill="#C9826B"/></g>
      <g transform="translate(${rx} ${ry})"><ellipse cx="0" cy="0" rx="7" ry="2.200" fill="#2E2A26" opacity=".14"/><path d="M0 0 v-5" stroke="#A98C6A" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="0" cy="-14" rx="6" ry="9" fill="none" stroke="#CDA5AC" stroke-width="2.600"/><path d="M-5.300 -18 a6 9 0 0 1 4 -4.700" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/></g>
      ${cone(5.3, 9.7)}${cone(6.0, 9.75)}${cone(6.7, 9.7)}`, 'data-hot="training"');
  }
  add(8.9 + 5.9, line.replace(/^<g data-sort="[^"]*">/, '<g>'));
  // ball
  const [mx, my] = iso(5.6, 8.2);
  add(5.6 + 8.2, `<g transform="translate(${mx} ${my})" id="toyBall"><ellipse cx="1" cy="0" rx="4.4" ry="1.6" fill="#2E2A26" opacity=".16"/><circle cx="0" cy="-3.6" r="3.8" fill="#C9826B"/><path d="M-3.6 -4.6 C-1 -2.6 1.6 -2.6 3.7 -4.4" fill="none" stroke="#F4EBDD" stroke-width="1"/><circle cx="-1.2" cy="-5" r="1" fill="#fff" opacity=".5"/></g>`);
  // weeds (clickable until the yard is cleared)
  if (!B.clean) {
    const Rw = rng(19);
    const ws = WEEDS;
    ws.forEach(([x, y], i) => { if (!(st.weeds || []).includes(i)) add(x + y, weed(x, y, Rw, i)); });
  }

  // ---------- foreground ----------
  let front = '';
  front += fence(-0.2, 10.2, 10.2, 10.2, { c: fc, c2: fc2, seed: 6, broken: !B.fence });
  front += fence(10.2, 10.2, 10.2, -0.2, { c: fc, c2: fc2, seed: 7, broken: !B.fence, gap: [0.39, 0.6] });
  // gate with a sign
  const gp = (y) => { const [a, b] = iso(10.2, y); return `<path d="M${a} ${b} v-${1.9 * U}" stroke="#B98D6B" stroke-width="4" stroke-linecap="round"/><circle cx="${a}" cy="${b - 1.9 * U - 2}" r="2.6" fill="#E3C7A0"/>`; };
  const [g0x, g0y] = iso(10.2, 6.1, 1.9), [g1x, g1y] = iso(10.2, 4.3, 1.9);
  front += `<g data-hot="gate">${gp(6.1)}${gp(4.3)}<path d="M${g0x} ${g0y} Q${(g0x + g1x) / 2 - 2} ${(g0y + g1y) / 2 - 15} ${g1x} ${g1y}" fill="none" stroke="#B98D6B" stroke-width="3" stroke-linecap="round"/>
    ${faceX(10.2, 5.95, 1.55, `<g class="swing" style="transform-origin:12px -8px"><path d="M4 -8 v4 M20 -8 v4" stroke="#8E8779" stroke-width=".7"/><rect x="0" y="-4" width="24" height="9" rx="2" fill="#F6ECDB" stroke="#B98D6B" stroke-width=".8"/><text x="12" y="2.8" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="5.6" fill="#8A6A52" letter-spacing=".4">ПРИЮТ</text></g>`)}
    ${faceX(10.2, 6.1, 0, `<g transform="skewY(18)"><path d="M1 -1 h13 M1 -11 h13" stroke="${fc2}" stroke-width="1.6"/><path d="M2 0 v-14 M5.5 0 v-15 M9 0 v-15 M12.5 0 v-14" stroke="${fc}" stroke-width="2.4" stroke-linecap="round"/></g>`)}</g>`;
  // mailbox
  const [px, py] = iso(11.2, 7.0, -0.2);
  front += `<g transform="translate(${px} ${py})" data-hot="mailbox" id="mailbox"><ellipse cx="1" cy="0" rx="6" ry="2.2" fill="#2E2A26" opacity=".18"/><path d="M0 0 V-17" stroke="#A98C6A" stroke-width="3" stroke-linecap="round"/><path d="M-8 -17 v-7 a5 5 0 0 1 5 -5 h8 a5 5 0 0 1 5 5 v7 Z" fill="#9DBBC9"/><path d="M-8 -17 v-7 a5 5 0 0 1 10 0 v7 Z" fill="#7FA0B1"/><path d="M-5.5 -22 h5" stroke="#F4EBDD" stroke-width="1.2" stroke-linecap="round"/><g class="mail-flag"><path d="M8 -20 v-10" stroke="#8A6A52" stroke-width="1.3"/><path d="M8 -30 h6 v4.5 h-6 Z" fill="#C9826B"/></g></g>`;
  // festival bunting along the right fence
  if (B.flags) {
    const [f0x, f0y] = iso(10.2, 6.1, 1.95), [f1x, f1y] = iso(10.2, 9.9, 1.75);
    const cols = ['#C9826B', '#F4EBDD', '#9DBBC9', '#E7BB7E', '#CDA5AC', '#A3B29A'];
    let fl = '';
    for (let i = 1; i < 10; i++) { const t = i / 10, x = f0x + (f1x - f0x) * t, y = f0y + (f1y - f0y) * t + Math.sin(t * Math.PI) * 7; fl += `<path class="swing" style="animation-delay:-${(i * 0.37).toFixed(2)}s;transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px" d="M${(x - 2.6).toFixed(1)} ${(y - 0.6).toFixed(1)} L${(x + 2.6).toFixed(1)} ${(y + 0.6).toFixed(1)} L${x.toFixed(1)} ${(y + 6.4).toFixed(1)} Z" fill="${cols[i % 6]}"/>`; }
    const [pfx, pfy] = iso(10.2, 9.9, 0);
    front += `<g><path d="M${pfx} ${pfy} v-${1.8 * U}" stroke="#B98D6B" stroke-width="3" stroke-linecap="round"/><path d="M${f0x} ${f0y} Q${(f0x + f1x) / 2} ${(f0y + f1y) / 2 + 11} ${f1x} ${f1y}" fill="none" stroke="#8E8779" stroke-width=".8"/>${fl}</g>`;
  }
  front += bush(9.6, 9.6, S, 51, 8) + bush(0.3, 9.7, S, 52, 7);
  if (B.clean) { const Rf = rng(61); for (let i = 0; i < 5; i++) front += flower(9.2 + Rf() * 0.8, 8.6 + Rf() * 0.9, ['#F4EBDD', '#CDA5AC', '#E7BB7E'][i % 3], Rf); }

  // ---------- light ----------
  const litY = `${windowArt(9, -37, 15, 19, c, true)}${windowArt(57, -37, 15, 19, c, true)}<circle cx="${doorX + doorW / 2}" cy="-${doorH - 4}" r="2.6" fill="#FFD98A"/>`;
  const litX = `${windowArt(gW / 2 - 8, -37, 16, 19, c, true)}<circle cx="${gW / 2}" cy="-60" r="5.4" fill="#FFD98A"/>`;
  const halo = (x, y, z, r, op = 1) => { const [a, b] = iso(x, y, z); return `<circle cx="${a}" cy="${b}" r="${r}" fill="url(#glow)" opacity="${op}"/>`; };
  let lights = `<g class="lit">${faceY(hx0, hy1, 0, st.dark ? `${windowArt(57, -37, 15, 19, c, true)}` : litY)}${faceX(hx1, hy1, 0, st.dark ? '' : litX)}
    ${halo(2.2, 4.2, 1.6, 26, st.dark ? 0 : 0.8)}${halo(5.2, 4.2, 1.6, 26, 0.8)}${st.dark ? '' : halo(6.2, 2.5, 1.6, 28, 0.8)}
    ${ground(3.6, 5.6, `<ellipse cx="0" cy="0" rx="44" ry="22" fill="url(#glow)" opacity=".5"/>`)}
    <rect x="${lx - 2.2}" y="${ly - 1.5}" width="4.4" height="5.4" rx="1.6" fill="#FFE2A0"/>${halo(4.75, 4.22, 1.6, 22, 0.9)}
    ${garlandLit}${B.warm ? `${halo(1.0, 5.85, 0.6, 16, 0.9)}${halo(1.7, 5.3, 0.5, 13, 0.8)}` : ''}
    ${B.lantern ? `${halo(9.2, 7.4, 2.1, 34, 1)}${ground(9.2, 7.4, `<ellipse cx="0" cy="0" rx="36" ry="36" fill="url(#glow)" opacity=".55"/>`)}<path d="M${P(9.2, 7.4, 1.88)} l-3.4 0 l1.2 -7.4 h4.4 l1.2 7.4 Z" fill="#FFE2A0"/>` : ''}
  </g>`;

  const backStatic = slab + turf + path + back + house;
  const sortHtml = sortables.join('');
  return { backStatic, sortHtml, front, lights };
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * 0.8);
  return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
}

export function sceneDefs(st) {
  const S = SEASONS[st.season || 'autumn'];
  return `<defs>
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky0)"/><stop offset=".55" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
    <linearGradient id="groundG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gnd0)"/><stop offset="1" style="stop-color:var(--gnd1)"/></linearGradient>
    <linearGradient id="grass" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="170"><stop offset="0" stop-color="${S.grass[0]}"/><stop offset="1" stop-color="${S.grass[1]}"/></linearGradient>
    <linearGradient id="earthL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9A98A"/><stop offset="1" stop-color="#A88468"/></linearGradient>
    <linearGradient id="earthR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#AE8C70"/><stop offset="1" stop-color="#8C6B55"/></linearGradient>
    <radialGradient id="islandShadow"><stop offset="0" stop-color="#2E2A26" stop-opacity=".34"/><stop offset=".6" stop-color="#2E2A26" stop-opacity=".12"/><stop offset="1" stop-color="#2E2A26" stop-opacity="0"/></radialGradient>
    <linearGradient id="winDay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9D0D8"/><stop offset="1" stop-color="#7E9BAA"/></linearGradient>
    <linearGradient id="winLit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B0"/><stop offset="1" stop-color="#FFC56B"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset=".45" stop-color="#FFC56B" stop-opacity=".28"/><stop offset="1" stop-color="#FFC56B" stop-opacity="0"/></radialGradient>
    <radialGradient id="sunG"><stop offset="0" stop-color="#FFF6DC" stop-opacity="1"/><stop offset=".25" stop-color="#FFF1CC" stop-opacity=".9"/><stop offset=".3" stop-color="#FFE9B8" stop-opacity=".4"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></radialGradient>
  </defs>`;
}

function fgPlant(x, y, s, dir) {
  let b = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * 13 * dir, h = 60 + (i % 3) * 22;
    b += `<g transform="rotate(${a})"><path class="sway3" style="transform-origin:0 0;animation-delay:-${i * 0.5}s;animation-duration:${4 + (i % 3)}s;fill:var(--${i % 2 ? 'hill0' : 'hill1'})" d="M-3 0 C-10 -${h * 0.5} -4 -${h * 0.85} 0 -${h} C5 -${h * 0.8} 9 -${h * 0.45} 3 0 Z"/></g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
}

// Sky, sun/moon, clouds, hills with the town. Coordinates in the 400×H viewBox system.
export function buildBackdrop(H, oy) {
  const hz = oy + 20;
  const R = rng(4);
  let stars = '';
  for (let i = 0; i < 60; i++) stars += `<circle cx="${(R() * 400).toFixed(0)}" cy="${(R() * hz * 0.95).toFixed(0)}" r="${(0.4 + R() * 0.9).toFixed(1)}" fill="#fff" opacity="${(0.4 + R() * 0.6).toFixed(2)}" class="${i % 5 === 0 ? 'twinkle' : ''}" style="animation-delay:-${(R() * 4).toFixed(1)}s"/>`;
  const cloud = (x, y, s, cls) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud ${cls}"><path d="M-40 8 C-48 8 -50 -4 -40 -6 C-40 -18 -22 -22 -14 -13 C-8 -26 16 -26 20 -11 C32 -16 44 -8 40 2 C48 4 46 10 38 10 Z" style="fill:var(--cloud)"/><path d="M-14 -13 C-8 -24 12 -24 18 -12 C8 -16 -6 -16 -14 -13 Z" fill="#fff" opacity=".35"/></g></g>`;
  const town = () => {
    let s = '';
    const xs = [34, 52, 66, 88, 102, 300, 318, 338, 356];
    xs.forEach((x, i) => {
      const w = 11 + (i % 3) * 3, h = 8 + (i % 4) * 3, y = hz - 32 - (i < 5 ? i * 1.5 : (9 - i) * 2);
      s += `<path d="M${x} ${y} v-${h} l${w / 2} -${5 + (i % 2) * 3} l${w / 2} ${5 + (i % 2) * 3} v${h} Z"/>`;
      s += `<rect class="town-win" x="${x + w / 2 - 1.2}" y="${y - h + 2}" width="2.4" height="3" rx=".5"/>`;
    });
    s += `<path d="M120 ${hz - 40} v-22 h-3 l5.5 -9 l5.5 9 h-3 v22 Z"/>`;
    for (const x of [22, 78, 114, 290, 330, 370]) s += `<path d="M${x} ${hz - 30} q-5 -16 0 -30 q5 14 0 30 Z"/>`;
    return s;
  };
  return `<rect width="400" height="${hz + 4}" fill="url(#skyG)"/>
    <g style="opacity:var(--stars)">${stars}</g>
    <g id="sunmoon"><circle id="sunDisc" cx="300" cy="120" r="70" fill="url(#sunG)"/><g id="moonDisc"><circle cx="0" cy="0" r="13" fill="#F6F1E4"/><circle cx="5" cy="-3" r="11" style="fill:var(--sky0)"/></g></g>
    ${cloud(70, hz * 0.3, 0.9, 'c1')}${cloud(310, hz * 0.2, 0.62, 'c2')}${cloud(200, hz * 0.52, 0.5, 'c3')}
    <path d="M0 ${hz - 34} C40 ${hz - 70} 90 ${hz - 76} 140 ${hz - 52} C190 ${hz - 84} 250 ${hz - 92} 300 ${hz - 60} C340 ${hz - 80} 380 ${hz - 70} 400 ${hz - 58} V${hz + 4} H0 Z" style="fill:var(--hill0)"/>
    <g style="fill:var(--hill1)">${town()}<path d="M0 ${hz - 20} C50 ${hz - 44} 110 ${hz - 40} 160 ${hz - 24} C220 ${hz - 44} 300 ${hz - 46} 400 ${hz - 26} V${hz + 4} H0 Z"/></g>
    <g class="town-lights" style="fill:#FFD98A;opacity:var(--light)"><use href="#none"/></g>
    <path d="M0 ${hz - 6} C70 ${hz - 22} 130 ${hz - 16} 200 ${hz - 8} C270 ${hz - 20} 340 ${hz - 18} 400 ${hz - 4} V${hz + 4} H0 Z" style="fill:var(--hill2)"/>
    <rect y="${hz}" width="400" height="${H - hz + 2}" fill="url(#groundG)"/>
    <ellipse cx="200" cy="${hz + 6}" rx="260" ry="26" style="fill:var(--mist)" opacity=".6"/>
    <path d="M318 ${hz + 150} C350 ${hz + 150} 372 ${hz + 120} 400 ${hz + 112} L400 ${hz + 136} C380 ${hz + 142} 362 ${hz + 170} 330 ${hz + 172} Z" style="fill:var(--mist)" opacity=".35"/>
    <g style="fill:var(--hill2)" opacity=".55">${[[30, 60, 9], [58, 44, 6], [372, 52, 8], [346, 74, 5], [18, 150, 7], [386, 200, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${hz + y + r * 0.9}" rx="${r * 1.3}" ry="${r * 0.35}" fill="#2E2A26" opacity=".2"/><path d="M${x} ${hz + y + r} v-${r}" stroke="#8A6A52" stroke-width="1.6"/><circle cx="${x}" cy="${hz + y - r * 0.6}" r="${r}"/><circle cx="${x - r * 0.5}" cy="${hz + y - r * 0.1}" r="${r * 0.7}"/><circle cx="${x + r * 0.55}" cy="${hz + y - r * 0.2}" r="${r * 0.65}"/>`).join('')}</g>
    <path d="M0 ${H - 150} C60 ${H - 190} 120 ${H - 150} 200 ${H - 132} C280 ${H - 150} 340 ${H - 196} 400 ${H - 160} V${H} H0 Z" style="fill:var(--hill2)" opacity=".5"/>
    <path d="M0 ${H - 96} C70 ${H - 130} 150 ${H - 96} 210 ${H - 84} C280 ${H - 100} 350 ${H - 136} 400 ${H - 104} V${H} H0 Z" style="fill:var(--hill1)" opacity=".55"/>
    <g class="fg-plants">${fgPlant(26, H - 78, 1.25, 1)}${fgPlant(378, H - 84, 1.1, -1)}${fgPlant(70, H - 60, 0.7, -1)}</g>`;
}

// Key time-of-day states
export const TIMES = {
  morning: { sky0: '#BFD6DF', sky1: '#E9E6D8', sky2: '#F8E7CF', hill0: '#C5D3CF', hill1: '#AFC2B7', hill2: '#C6D2B6', gnd0: '#D5DDC1', gnd1: '#EFE6D2', mist: '#FFF8E8', cloud: '#FFFDF7', tint: '#FFF4E0', tintOp: 0.12, light: 0, stars: 0, sun: [0.78, 0.5, 1], ui: 'light' },
  day: { sky0: '#A9CBDA', sky1: '#D3E4E2', sky2: '#F2EBD7', hill0: '#B6CBC4', hill1: '#9FB7A5', hill2: '#B5C6A2', gnd0: '#C9D5B4', gnd1: '#EDE5CF', mist: '#FFFFFF', cloud: '#FFFFFF', tint: '#FFFFFF', tintOp: 0, light: 0, stars: 0, sun: [0.7, 0.16, 1], ui: 'light' },
  sunset: { sky0: '#8E86A8', sky1: '#DBA1A0', sky2: '#F3C58D', hill0: '#A98FA5', hill1: '#8E7892', hill2: '#9A8B8C', gnd0: '#B79C92', gnd1: '#DDBB9C', mist: '#FFD9B0', cloud: '#F9D3C0', tint: '#F2A98C', tintOp: 0.42, light: 0.75, stars: 0.15, sun: [0.24, 0.62, 1], ui: 'light' },
  night: { sky0: '#232846', sky1: '#3A4268', sky2: '#5B5F86', hill0: '#343B5E', hill1: '#2A3050', hill2: '#313A56', gnd0: '#333C58', gnd1: '#454B6B', mist: '#6C73A0', cloud: '#4C5580', tint: '#4A5390', tintOp: 0.78, light: 1, stars: 1, sun: [0.76, 0.2, 0], ui: 'dark' },
  rain: { sky0: '#4E566F', sky1: '#6F768A', sky2: '#9A9A9C', hill0: '#5C6578', hill1: '#4B5468', hill2: '#59616C', gnd0: '#5A6470', gnd1: '#74797E', mist: '#A9AEB8', cloud: '#7C8498', tint: '#56608A', tintOp: 0.62, light: 0.95, stars: 0, sun: [0.7, 0.2, 0], ui: 'dark' },
};
