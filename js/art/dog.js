// Hand-authored dog rig: one skeleton, individual silhouettes, coats and mannerisms.
// Everything is drawn with curves in a local 130×100 box (dog faces right, ground at y=92).

export const DOGS = {
  bublik: {
    name: 'Бублик', coat: '#D9A066', coat2: '#B8814C', belly: '#F3DFC1', ear: 'flop', earColor: '#A86F42',
    muzzle: '#F6E6CC', tail: 'curl', collar: '#C9826B', socks: '#F3DFC1', patch: null, size: 1, legs: 1, len: 1,
    brow: '#B8814C', blaze: true,
  },
  starik: {
    name: 'Старик', coat: '#8C8478', coat2: '#6F685E', belly: '#C9C2B5', ear: 'long', earColor: '#5E574F',
    muzzle: '#EDE8DE', tail: 'long', collar: '#727E65', socks: null, size: 1.12, legs: 0.95, len: 1.12,
    brow: '#EDE8DE', grey: true, blaze: false,
  },
  ten: {
    name: 'Тень', coat: '#3F3F47', coat2: '#2B2B32', belly: '#F2EEE8', ear: 'half', earColor: '#2B2B32',
    muzzle: '#F2EEE8', tail: 'plume', collar: '#9DBBC9', socks: '#F2EEE8', size: 0.96, legs: 1.08, len: 1.02,
    brow: '#3F3F47', blaze: true, patch: '#F2EEE8',
  },
  raketa: {
    name: 'Ракета', coat: '#F6F0E6', coat2: '#DCD3C4', belly: '#FFFFFF', ear: 'half', earColor: '#B5713F',
    muzzle: '#FFFFFF', tail: 'stub', collar: '#E7BB7E', socks: null, size: 0.78, legs: 0.82, len: 0.92,
    brow: '#B5713F', mask: '#B5713F', patch: '#B5713F', blaze: true,
  },
  klever: {
    name: 'Клевер', coat: '#E9C9A0', coat2: '#CFAB7F', belly: '#FBF1E0', ear: 'flop', earColor: '#C99B6A',
    muzzle: '#FBF1E0', tail: 'plume', collar: '#7FA07A', socks: null, size: 1.02, legs: 1, len: 1,
    brow: '#CFAB7F', threeLegs: true, blaze: false,
  },
  chip: {
    name: 'Чип', coat: '#6B4A36', coat2: '#523726', belly: '#D9B48C', ear: 'point', earColor: '#523726',
    muzzle: '#D9B48C', tail: 'curl', collar: '#CDA5AC', socks: '#D9B48C', size: 0.8, legs: 0.85, len: 0.9,
    brow: '#D9B48C', blaze: false,
  },
  dale: {
    name: 'Дейл', coat: '#E4D5BC', coat2: '#C9B797', belly: '#FBF6EC', ear: 'long', earColor: '#B89B74',
    muzzle: '#FBF6EC', tail: 'long', collar: '#CDA5AC', socks: null, size: 1.1, legs: 1.05, len: 1.1,
    brow: '#C9B797', blaze: false,
  },
  fox: {
    name: 'Фокс', coat: '#C96F3B', coat2: '#A65528', belly: '#F8E9D4', ear: 'point', earColor: '#8A4520',
    muzzle: '#F8E9D4', tail: 'plume', tailTip: '#F8E9D4', collar: '#727E65', socks: '#5A3A2A', size: 0.95, legs: 1, len: 1,
    brow: '#A65528', blaze: true, snout: 1.15,
  },
  plusha: {
    name: 'Плюша', coat: '#F2E3CB', coat2: '#DDC9A8', belly: '#FFF9EE', ear: 'flop', earColor: '#D2B48C',
    muzzle: '#FFF9EE', tail: 'stub', collar: '#CDA5AC', socks: null, size: 0.62, legs: 0.7, len: 0.8,
    brow: '#DDC9A8', puppy: true, blaze: false,
  },
};

const INK = '#3A322C';
let uid = 0;

function ear(d, kind) {
  const c = d.earColor;
  if (kind === 'point') return `<path d="M85 25 C84 17 86 8 89 5 C92 4 96 12 99 23 Z" fill="${c}"/><path d="M88 22 C88 16 89 12 90 10 C92 13 94 18 95 22 Z" fill="#E8B9A8" opacity=".55"/>`;
  if (kind === 'half') return `<path d="M85 25 C84 17 86 10 90 9 C96 9 100 12 101 16 C98 17 95 19 93 23 Z" fill="${c}"/>`;
  if (kind === 'long') return `<path d="M88 21 C80 21 74 31 75 46 C76 55 84 56 87 49 C90 41 93 28 88 21 Z" fill="${c}"/>`;
  return `<path d="M88 22 C81 22 77 30 79 41 C80 47 87 47 89 42 C91 35 93 27 88 22 Z" fill="${c}"/>`;
}

function head(d, id) {
  const sn = d.snout || 1;
  const sx = (v) => 100 + (v - 100) * sn;
  const puppy = d.puppy ? 1.12 : 1;
  return `
  <g class="dg-head" style="transform-origin:86px 46px">
   <g transform="translate(96 32) scale(${puppy}) translate(-96 -32)">
    <path d="M80 50 C78 42 80 34 86 30 L98 44 C94 50 88 54 82 54 Z" fill="url(#coat${id})"/>
    <path d="M82 31 C82 21 90 16 98 17 C105 18 109 23 110 28 C${sx(114)} 29 ${sx(120)} 31 ${sx(120)} 36 C${sx(120)} 42 ${sx(114)} 45 ${sx(106)} 45 C100 46 94 47 90 45 C85 43 82 38 82 31 Z" fill="url(#coat${id})"/>
    ${d.mask ? `<path d="M84 26 C86 19 93 16 99 18 C103 20 104 26 101 31 C96 35 88 34 84 30 Z" fill="${d.mask}"/>` : ''}
    <path d="M100 36 C104 32 ${sx(112)} 31 ${sx(119)} 33 C${sx(121)} 38 ${sx(118)} 44 ${sx(108)} 45 C103 45.5 97 46 95 43 C95 40 97 38 100 36 Z" fill="${d.muzzle}"/>
    ${d.blaze ? `<path d="M103 30 C104 25 103 21 100 18 C104 19 107 22 108 27 C107 29 105 30 103 30 Z" fill="${d.muzzle}" opacity=".9"/>` : ''}
    ${d.grey ? `<path d="M92 22 C96 19 102 19 105 22 C103 25 96 26 92 22 Z" fill="#EDE8DE" opacity=".55"/>` : ''}
    <ellipse cx="96" cy="38" rx="4" ry="2.6" fill="#E59A8F" opacity=".32"/>
    <path class="dg-mouth" d="M${sx(117)} 40 C${sx(112)} 43.5 ${sx(107)} 43.5 ${sx(103)} 41" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>
    <path class="dg-tongue" d="M${sx(108)} 43 C${sx(108)} 48 ${sx(113)} 49 ${sx(113.5)} 43 Z" fill="#E88D8D"/>
    <path d="M${sx(115)} 32.5 C${sx(117)} 31 ${sx(121.5)} 31.5 ${sx(121.5)} 34.5 C${sx(121.5)} 37 ${sx(118)} 38 ${sx(116.5)} 36.5 C${sx(115)} 35.5 ${sx(114.5)} 33.5 ${sx(115)} 32.5 Z" fill="${INK}"/>
    <ellipse cx="${sx(118)}" cy="33.2" rx="1.2" ry=".7" fill="#fff" opacity=".5"/>
    <g class="dg-eye" style="transform-origin:99px 29px">
      <ellipse cx="99" cy="29" rx="2.5" ry="2.9" fill="${INK}"/>
      <circle cx="99.9" cy="27.9" r=".95" fill="#fff"/>
    </g>
    <path class="dg-lid" d="M96 29.5 C97.5 31 100.5 31 102 29.5" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <path class="dg-brow" d="M96.5 23.6 C98 22.4 100.5 22.4 102 23.4" fill="none" stroke="${d.brow}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>
    <g class="dg-ear" style="transform-origin:88px 22px">${ear(d, d.ear)}</g>
   </g>
  </g>`;
}

function tail(d, x, y, id) {
  let p, w = 6.5;
  if (d.tail === 'long') p = `M0 0 C-10 2 -16 8 -18 18`;
  else if (d.tail === 'stub') { p = `M0 0 C-4 -3 -6 -7 -6 -11`; w = 5.5; }
  else if (d.tail === 'plume') { p = `M0 0 C-12 -2 -18 -12 -13 -24`; w = 9; }
  else p = `M0 0 C-12 -2 -16 -13 -9 -21 C-6 -24 -2 -22 -3 -18`;
  const tip = d.tailTip && d.tail === 'plume' ? `<path d="M-15.5 -17 C-15 -20 -14 -22 -13 -24" fill="none" stroke="${d.tailTip}" stroke-width="${w}" stroke-linecap="round"/>` : '';
  return `<g transform="translate(${x} ${y})"><g class="dg-tail"><path d="${p}" fill="none" stroke="${d.coat}" stroke-width="${w}" stroke-linecap="round"/>${tip}</g></g>`;
}

function defs(d, id) {
  return `<defs>
    <linearGradient id="coat${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(d.coat, 0.1)}"/><stop offset="1" stop-color="${d.coat}"/></linearGradient>
  </defs>`;
}

export function lighten(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function leg(x, y0, y1, col, w, sock, cls, bend = 0) {
  const paw = `<ellipse cx="${x + 1.6}" cy="${y1 + 0.6}" rx="5.6" ry="3.3" fill="${sock || col}"/>`;
  const s = sock ? `<path d="M${x} ${y1 - 7} L${x} ${y1}" stroke="${sock}" stroke-width="${w}" stroke-linecap="round"/>` : '';
  return `<g class="${cls}" style="transform-origin:${x}px ${y0}px"><path d="M${x} ${y0} Q${x + bend} ${(y0 + y1) / 2} ${x} ${y1}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>${s}${paw}</g>`;
}

function collar(d, x, y, rot) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-7.5 0 C-3 3.5 4 3.5 8 0" fill="none" stroke="${d.collar}" stroke-width="3.6" stroke-linecap="round"/><circle cx="1" cy="4.6" r="2.1" fill="#E7BB7E"/><circle cx=".5" cy="4.1" r=".7" fill="#fff" opacity=".7"/></g>`;
}

// pose: stand | sit | sleep
export function dogSVG(key, pose = 'stand') {
  const d = DOGS[key];
  const id = 'd' + (uid++);
  const L = d.legs, dx = (d.len - 1) * 30;
  const hip = 92 - 26 * L; // top of the legs
  const far = d.coat2, near = d.coat;
  let body = '';
  if (pose === 'sleep') {
    body = `
    <ellipse cx="56" cy="92" rx="48" ry="5" fill="#2E2A26" opacity=".16"/>
    <g class="dg-breath" style="transform-origin:54px 92px">
      <path d="M12 80 C10 62 30 53 52 53 C76 53 96 60 97 77 C98 87 88 91 72 91 L30 91 C19 91 13 88 12 80 Z" fill="url(#coat${id})"/>
      ${d.patch ? `<path d="M40 54 C52 51 66 53 72 58 C66 66 48 66 40 54 Z" fill="${d.patch}" opacity=".95"/>` : ''}
      <path d="M26 91 C24 84 30 78 44 78 C58 78 70 82 74 91 Z" fill="${d.belly}" opacity=".55"/>
      <ellipse cx="30" cy="77" rx="14" ry="11.5" fill="${lighten(d.coat, 0.04)}"/>
      <path d="M17 85 C22 93 40 94.5 54 90.5" fill="none" stroke="${d.coat}" stroke-width="6.5" stroke-linecap="round"/>
      ${d.tailTip ? `<path d="M48 91.8 C50 91.5 52 91 54 90.5" fill="none" stroke="${d.tailTip}" stroke-width="6.5" stroke-linecap="round"/>` : ''}
    </g>
    <path d="M82 89 L104 89.5" stroke="${d.socks || d.coat}" stroke-width="6.5" stroke-linecap="round"/>
    <g transform="translate(6 39) rotate(13 86 46)">${head(d, id)}</g>`;
  } else if (pose === 'sit') {
    body = `
    <ellipse cx="50" cy="92" rx="40" ry="5" fill="#2E2A26" opacity=".16"/>
    ${tail({ ...d, tail: d.tail === 'curl' ? 'long' : d.tail }, 24, 84, id).replace('<g class="dg-tail">', '<g class="dg-tail" transform="rotate(-62)">')}
    <path d="M62 62 L63 90" stroke="${far}" stroke-width="8" stroke-linecap="round"/>
    <g class="dg-breath" style="transform-origin:46px 90px">
      <path d="M30 90 C19 90 16 76 22 65 C28 53 42 41 57 37 C68 34 76 40 76 51 C76 62 72 74 64 82 C58 89 42 90 30 90 Z" fill="url(#coat${id})"/>
      ${d.patch ? `<path d="M30 60 C38 50 50 46 56 48 C56 58 44 68 30 60 Z" fill="${d.patch}" opacity=".95"/>` : ''}
      <path d="M62 44 C70 44 75 50 73 60 C71 70 66 78 60 83 C58 72 58 56 62 44 Z" fill="${d.belly}" opacity=".7"/>
    </g>
    <ellipse cx="36" cy="79" rx="14" ry="11" fill="${lighten(d.coat, 0.04)}"/>
    <path d="M36 89.5 L52 89.5" stroke="${d.socks || near}" stroke-width="7" stroke-linecap="round"/>
    ${d.threeLegs ? '' : leg(70, 58, 89, near, 8.5, d.socks, 'dg-leg-f')}
    ${collar(d, 70, 46, 28)}
    <g transform="translate(-16 -9)">${head(d, id)}</g>`;
  } else {
    const fx = 82 + dx; // the front shifts for long dogs
    body = `
    <ellipse cx="${58 + dx / 2}" cy="92.5" rx="${40 + dx / 2}" ry="4.6" fill="#2E2A26" opacity=".16"/>
    ${tail(d, 26, 52, id)}
    ${leg(39, hip + 4, 90, far, 8, null, 'dg-leg dg-leg-b')}
    ${leg(fx - 5, hip + 2, 90, far, 8, null, 'dg-leg dg-leg-a')}
    <g class="dg-breath" style="transform-origin:56px 70px">
      <path d="M23 52 C23 42 38 40 52 42 C${64 + dx / 2} 43.5 ${74 + dx} 40 ${84 + dx} 40 C${95 + dx} 40 ${97 + dx} 52 ${93 + dx} 62 C${90 + dx} 70 ${76 + dx} 72.5 ${62 + dx / 2} 70.5 C50 69 40 72.5 32 72.5 C23 72.5 21 62 23 52 Z" fill="url(#coat${id})"/>
      ${d.patch ? `<path d="M40 41.5 C50 40.5 62 42 68 44 C66 54 46 56 40 41.5 Z" fill="${d.patch}" opacity=".95"/>` : ''}
      <path d="M34 72 C44 66 ${70 + dx} 66 ${90 + dx} 60 C${90 + dx} 68 ${78 + dx} 72.5 ${62 + dx / 2} 70.5 C50 69 42 72 34 72 Z" fill="${d.belly}" opacity=".6"/>
    </g>
    <ellipse cx="32" cy="${hip + 2}" rx="10.5" ry="12.5" fill="${lighten(d.coat, 0.04)}"/>
    ${leg(31, hip + 6, 90, near, 8.5, d.socks, 'dg-leg dg-leg-a', -3)}
    ${d.threeLegs ? `<ellipse cx="${fx + 4}" cy="${hip + 4}" rx="6" ry="5" fill="${near}"/>` : leg(fx + 4, hip + 2, 90, near, 8.5, d.socks, 'dg-leg dg-leg-b')}
    ${collar(d, fx + 5, 47, 30)}
    <g transform="translate(${dx} 0)">${head(d, id)}</g>`;
  }
  return `<g class="dog-rig pose-${pose}" data-dog="${key}">${defs(d, id)}${body}</g>`;
}

// Large front-facing portrait, 200×200
export function dogPortrait(key, mood = 'calm') {
  const d = DOGS[key];
  const id = 'p' + (uid++);
  const earL = {
    flop: `M64 64 C46 60 34 82 38 108 C40 121 53 123 58 111 C63 97 68 80 64 64 Z`,
    long: `M64 62 C44 58 30 86 35 122 C37 136 52 137 57 123 C62 104 68 82 64 62 Z`,
    point: `M62 76 C56 60 56 40 62 30 C70 30 82 42 90 54 Z`,
    half: `M62 76 C56 62 56 46 62 38 C72 36 78 40 76 48 C82 50 86 52 90 54 Z`,
  }[d.ear];
  const up = d.ear === 'point' || d.ear === 'half';
  const earIn = d.ear === 'point' ? `<path d="M64 66 C61 54 62 44 65 38 C71 42 78 49 82 55 Z" fill="#E8B9A8" opacity=".5"/>` : '';
  const ears = `<g class="dp-ear dp-ear-l" style="transform-origin:66px ${up ? 70 : 66}px"><path d="${earL}" fill="${d.earColor}"/>${earIn}</g>
     <g transform="translate(200 0) scale(-1 1)"><g class="dp-ear dp-ear-r" style="transform-origin:66px ${up ? 70 : 66}px"><path d="${earL}" fill="${d.earColor}"/>${earIn}</g></g>`;
  const p = d.puppy ? 1.06 : 1;
  return `<svg class="dog-portrait mood-${mood}" viewBox="0 0 200 200" data-dog="${key}">
  <defs>
    <linearGradient id="hc${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(d.coat, 0.12)}"/><stop offset="1" stop-color="${d.coat}"/></linearGradient>
    <linearGradient id="bc${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d.coat}"/><stop offset="1" stop-color="${d.coat2}"/></linearGradient>
  </defs>
  <g class="dp-all" style="transform-origin:100px 190px">
    <g class="dp-body" style="transform-origin:100px 200px">
      <path d="M44 204 C44 164 68 138 100 138 C132 138 156 164 156 204 Z" fill="url(#bc${id})"/>
      <path d="M78 204 C76 172 86 150 100 150 C114 150 124 172 122 204 Z" fill="${d.belly}" opacity=".85"/>
    </g>
    <g class="dp-head" style="transform-origin:100px 140px">
      ${up ? '' : ears}
      <g transform="translate(100 95) scale(${p}) translate(-100 -95)">
      ${up ? ears : ''}
      <path d="M56 92 C56 60 76 44 100 44 C124 44 144 60 144 92 C144 113 134 129 119 137 C110 142 90 142 81 137 C66 129 56 113 56 92 Z" fill="url(#hc${id})"/>
      ${d.mask ? `<path d="M56 92 C56 60 76 44 96 44 C96 60 96 76 88 92 C82 104 70 110 60 108 C57 103 56 98 56 92 Z" fill="${d.mask}"/><path d="M144 92 C144 62 126 46 106 44 C104 62 106 78 112 90 C120 104 132 108 140 106 C143 101 144 97 144 92 Z" fill="${d.mask}"/>` : ''}
      ${d.blaze ? `<path d="M92 50 C96 44 104 44 108 50 C106 66 108 80 112 92 L88 92 C92 80 94 66 92 50 Z" fill="${d.muzzle}" opacity=".92"/>` : ''}
      <path d="M76 108 C76 94 88 88 100 88 C112 88 124 94 124 108 C124 126 112 137 100 137 C88 137 76 126 76 108 Z" fill="${d.muzzle}"/>
      ${d.grey ? `<path d="M70 78 C80 68 120 68 130 78 C122 84 78 84 70 78 Z" fill="#EDE8DE" opacity=".45"/>` : ''}
      <ellipse cx="68" cy="106" rx="8" ry="5" fill="#E59A8F" opacity=".28"/><ellipse cx="132" cy="106" rx="8" ry="5" fill="#E59A8F" opacity=".28"/>
      <path class="dp-tongue" d="M93 119 C93 132 107 132 107 119 Z" fill="#E88D8D"/>
      <path d="M100 109 L100 116 M100 116 C96 122 90 122 86 117 M100 116 C104 122 110 122 114 117" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
      <path d="M91 100 C91 95 109 95 109 100 C109 106 104 110 100 110 C96 110 91 106 91 100 Z" fill="${INK}"/>
      <ellipse cx="97" cy="99.5" rx="3" ry="1.4" fill="#fff" opacity=".45"/>
      <g class="dp-eyes">
        <g class="dp-eye" style="transform-origin:80px 84px"><ellipse cx="80" cy="84" rx="5.2" ry="6" fill="${INK}"/><circle cx="82" cy="81.6" r="1.9" fill="#fff"/><circle cx="78.4" cy="86.4" r=".9" fill="#fff" opacity=".6"/></g>
        <g class="dp-eye" style="transform-origin:120px 84px"><ellipse cx="120" cy="84" rx="5.2" ry="6" fill="${INK}"/><circle cx="122" cy="81.6" r="1.9" fill="#fff"/><circle cx="118.4" cy="86.4" r=".9" fill="#fff" opacity=".6"/></g>
      </g>
      <g class="dp-lids"><path d="M74 85 C77 88 83 88 86 85 M114 85 C117 88 123 88 126 85" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/></g>
      <path class="dp-brow dp-brow-l" style="transform-origin:80px 72px" d="M74 73 C77 70.5 83 70.5 86 72.5" fill="none" stroke="${d.brow}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <path class="dp-brow dp-brow-r" style="transform-origin:120px 72px" d="M114 72.5 C117 70.5 123 70.5 126 73" fill="none" stroke="${d.brow}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      </g>
    </g>
    <path d="M70 146 C84 156 116 156 130 146 L128 154 C116 164 84 164 72 154 Z" fill="${d.collar}"/>
    <circle cx="100" cy="166" r="6" fill="#E7BB7E"/><circle cx="98.4" cy="164.4" r="2" fill="#fff" opacity=".6"/>
  </g></svg>`;
}
