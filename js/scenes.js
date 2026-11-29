// Special scenes: the adoption photo, the farewell at the gate, the letter from the new home.
import { dogSVG, dogPortrait, DOGS } from './art/dog.js';
import { personPortrait } from './art/people.js';
import { icon } from './art/icons.js';
import { ALL_FAMILIES, FAREWELLS, CASES, byG } from './story.js';
import { haptic, sound } from './platform.js';

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const host = () => document.getElementById('scene');
export const open = (html, cls) => { const h = host(); h.innerHTML = html; h.className = 'show ' + cls; return h; };
export const close = async () => { const h = host(); h.classList.remove('show'); await wait(450); h.innerHTML = ''; h.className = ''; h.onclick = null; };

export const meadow = (id, top, bottom, sun, hills = ['#A98FA5', '#8E7892', '#B79C92', '#C8A791']) => `<svg class="bg" viewBox="0 0 400 760" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".62" stop-color="${bottom}"/></linearGradient>
  <radialGradient id="${id}g"><stop offset="0" stop-color="#FFF6DC"/><stop offset=".22" stop-color="#FFEFC4" stop-opacity=".9"/><stop offset=".28" stop-color="#FFE3B0" stop-opacity=".4"/><stop offset="1" stop-color="#FFE3B0" stop-opacity="0"/></radialGradient></defs>
  <rect width="400" height="760" fill="url(#${id}s)"/>
  <circle cx="${sun[0]}" cy="${sun[1]}" r="150" fill="url(#${id}g)"/>
  <path d="M0 400 C60 350 120 340 180 372 C240 330 320 326 400 366 V760 H0 Z" fill="${hills[0]}" opacity=".7"/>
  <g fill="${hills[1]}">${[40, 62, 84, 110, 296, 320, 344].map((x, i) => `<path d="M${x} 396 v-${12 + (i % 3) * 5} l7 -7 l7 7 v${12 + (i % 3) * 5} Z"/>`).join('')}<path d="M0 420 C70 386 140 392 200 410 C270 384 340 386 400 404 V760 H0 Z"/></g>
  <path d="M0 470 C80 440 150 450 220 462 C290 444 350 446 400 456 V760 H0 Z" fill="${hills[2]}"/>
  <path d="M0 540 C100 510 220 530 400 500 V760 H0 Z" fill="${hills[3]}"/>
</svg>`;

// ───────── photo ─────────
export function photoScene(game, key = 'bublik') {
  return new Promise((resolve) => {
    const name = (CASES[key].name || DOGS[key].name);
    const pair = key === 'chip' ? `<g transform="translate(-34 -8)">${dogSVG('dale', 'stand')}</g>` : '';
    const h = open(`<div class="photo">
      ${meadow('ph', '#C9D8D8', '#F3DDB8', [300, 230])}
      <div class="ph-bokeh"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="ph-dog" id="phDog"><svg viewBox="-10 -6 150 112" class="ph-side">${pair}<g id="phRig" class="sniff">${dogSVG(key, 'stand')}</g></svg><div class="ph-front">${dogPortrait(key, 'happy')}</div></div>
      <svg class="ph-grass" viewBox="0 0 400 120" preserveAspectRatio="none">${Array.from({ length: 34 }, (_, i) => `<path d="M${i * 12 + 4} 120 q${(i % 5) - 2} -${40 + (i % 4) * 16} ${(i % 7) - 3} -${70 + (i % 3) * 14}" stroke="${i % 2 ? '#8E9469' : '#A9A877'}" stroke-width="${3 + (i % 3)}" fill="none" stroke-linecap="round"/>`).join('')}</svg>
      <div class="ph-frame"><i></i><i></i><i></i><i></i><span class="ph-rec"></span></div>
      <div class="ph-top"><h2>Портрет для объявления</h2><p>Нажмите затвор, когда ${name} ${byG(key, 'посмотрит', 'посмотрит', 'посмотрят')} в объектив</p></div>
      <div class="ph-bottom"><div class="ph-shots" id="phShots"></div><button class="shutter" id="phBtn" aria-label="Снять"><i></i></button><div class="ph-msg" id="phMsg"></div></div>
      <div class="ph-flash" id="phFlash"></div>
    </div>`, 'scene-photo');
    const dog = h.querySelector('#phDog'), rig = h.querySelector('#phRig'), msg = h.querySelector('#phMsg');
    let state = 'away', shots = 3, best = 0, alive = true;
    const drawShots = () => { h.querySelector('#phShots').innerHTML = Array.from({ length: 3 }, (_, i) => `<i class="${i < shots ? 'on' : ''}"></i>`).join(''); };
    drawShots();
    const cycle = async () => {
      while (alive) {
        state = 'away'; dog.dataset.s = 'away'; rig.setAttribute('class', ['sniff', 'calm', 'sniff'][(Math.random() * 3) | 0]);
        await wait(1300 + Math.random() * 1500); if (!alive) break;
        state = 'turn'; dog.dataset.s = 'turn'; rig.setAttribute('class', 'tilt happy');
        await wait(420); if (!alive) break;
        state = 'look'; dog.dataset.s = 'look';
        await wait(820);
      }
    };
    cycle();
    h.querySelector('#phBtn').onclick = async () => {
      if (!alive || shots <= 0) return;
      shots--; drawShots(); haptic.tap(); sound.ui('tap'); sound.swish();
      const f = h.querySelector('#phFlash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
      const q = state === 'look' ? 3 : state === 'turn' ? 2 : 1; best = Math.max(best, q);
      msg.textContent = q === 3 ? 'Вот он, тот самый взгляд!' : q === 2 ? 'Почти. Ухо в кадре, взгляд уже мимо.' : 'В кадре выразительный затылок.';
      if (q === 3 || shots === 0) {
        alive = false; await wait(700);
        const text = best === 3 ? 'Смотрит прямо в душу. С таким портретом долго ждать не придётся.' : best === 2 ? 'Немного смазано, зато живо. Лиза говорит, что так даже честнее.' : 'Затылок, хвост и ощущение движения. Лиза дорисует стрелочку «это собака».';
        h.querySelector('.photo').insertAdjacentHTML('beforeend', `<div class="ph-result"><div class="polaroid dev"><div class="pol-img" style="background:linear-gradient(160deg,#F3DDB8,#C9826B88)">${best >= 2 ? dogPortrait(key, best === 3 ? 'happy' : 'calm') : `<svg viewBox="-10 -6 150 112"><g transform="translate(130 0) scale(-1 1)">${dogSVG(key, 'stand')}</g></svg>`}</div><span>${name}. ${byG(key, 'Ищет', 'Ищет', 'Ищут')} дом</span></div><p>${text}</p><button class="cta" id="phDone">${icon('check')}<span>Отдать Лизе</span></button></div>`);
        haptic.good(); sound.ui('good');
        h.querySelector('#phDone').onclick = async () => { await close(); resolve(best); };
      }
    };
  });
}

// ───────── farewell ─────────
export function farewellScene(game, famKey, key = 'bublik') {
  return new Promise((resolve) => {
    const F = ALL_FAMILIES[famKey], LINES = FAREWELLS[key], st = game.state;
    const name = (CASES[key].name || DOGS[key].name);
    const two = / и |,/.test(F.title);
    const starik = st.dogs.starik && !st.dogs.starik.adopted && !st.dogs.starik.gone;
    const h = open(`<div class="farewell">
      ${meadow('fw', '#8E86A8', '#F3C58D', [200, 330])}
      <svg class="fw-road" viewBox="0 0 400 760" preserveAspectRatio="xMidYMid slice"><path d="M130 760 C150 640 250 600 236 520 C226 470 196 450 204 420 L214 420 C212 448 262 468 276 520 C296 600 250 650 290 760 Z" fill="#EAD3B4" opacity=".9"/>
        <g transform="translate(206 404)" fill="#5E4E66"><ellipse cx="0" cy="18" rx="${two ? 20 : 12}" ry="3" opacity=".3"/><path d="M-5 18 C-6 6 -5 -2 0 -2 C5 -2 6 6 5 18 Z"/><circle cx="0" cy="-7" r="4.500"/>${two ? '<path d="M7 18 C6 8 7 2 11 2 C15 2 16 8 15 18 Z"/><circle cx="11" cy="-2" r="3.800"/>' : ''}</g></svg>
      <div class="fw-leaves">${Array.from({ length: 9 }, (_, i) => `<i style="left:${8 + i * 11}%;animation-delay:-${i * 1.3}s;animation-duration:${7 + (i % 4)}s"></i>`).join('')}</div>
      <div class="fw-dog" id="fwDog" data-b="0"><svg viewBox="-10 -6 150 112">${key === 'chip' ? `<g transform="translate(-36 -8)" class="calm">${dogSVG('dale', 'stand')}</g>` : ''}<g id="fwRig" class="sniff">${dogSVG(key, 'stand')}</g><path id="fwSock" d="M119 40 h5 v8 q4 1 4.500 3.500 q-.5 2.500 -4 2.200 h-5.500 Z" fill="#C9826B" opacity="0"/></svg></div>
      ${starik ? `<div class="fw-starik"><svg viewBox="-10 -6 150 112"><g class="calm">${dogSVG('starik', 'sit')}</g></svg></div>` : ''}
      <svg class="fw-gate" viewBox="0 0 400 760" preserveAspectRatio="xMidYMid slice"><g fill="#4A3D4E"><path d="M-10 760 V330 C-10 322 34 322 34 330 V760 Z"/><path d="M366 760 V330 C366 322 410 322 410 330 V760 Z"/><circle cx="12" cy="318" r="14"/><circle cx="388" cy="318" r="14"/><path d="M10 338 C120 250 280 250 390 338 L390 352 C280 268 120 268 10 352 Z"/></g>
        <g transform="translate(200 300)"><path d="M-40 -22 v10 M40 -22 v10" stroke="#4A3D4E" stroke-width="2"/><rect x="-52" y="-12" width="104" height="34" rx="8" fill="#F6ECDB"/><text y="12" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="19" fill="#8A6A52" letter-spacing="3">ПРИЮТ</text></g></svg>
      <div class="fw-cap" id="fwCap"></div>
    </div>`, 'scene-farewell');
    const dog = h.querySelector('#fwDog'), rig = h.querySelector('#fwRig'), cap = h.querySelector('#fwCap');
    let i = -1, lock = false;
    sound.setMood('sunset');
    const beat = async () => {
      if (lock) return; i++;
      if (i >= LINES.length) {
        lock = true; cap.classList.remove('in');
        dog.dataset.b = 'gone'; rig.setAttribute('class', 'walking happy');
        await wait(3600);
        h.querySelector('.farewell').insertAdjacentHTML('beforeend', `<div class="fw-end"><div class="fw-port">${personPortrait(famKey, { round: true })}</div><span>Глава ${st.chapter || 2}</span><h1>${key === 'bublik' ? 'Первое прощание' : `${name} ${byG(key, 'едет', 'едет', 'едут')} домой`}</h1><p>${F.title}. ${F.home}.</p><p class="fw-small">День ${st.day}. Доверие: ${st.dogs[key].trust} из 100. Привычек открыто: ${st.dogs[key].habits.length}.</p><button class="cta" id="fwDone">${icon('shelter')}<span>Вернуться в приют</span></button></div>`);
        haptic.good(); sound.ui('good');
        h.querySelector('#fwDone').onclick = async () => { await close(); resolve(); };
        return;
      }
      cap.classList.remove('in'); void cap.offsetWidth; cap.innerHTML = `<p>${LINES[i]}</p><span class="cap-next">${icon('next')}</span>`; cap.classList.add('in');
      dog.dataset.b = i; haptic.tick(); sound.ui('soft');
      if (i === 0) rig.setAttribute('class', 'sniff');
      if (i === 1) rig.setAttribute('class', 'calm');
      if (i === 2) { rig.setAttribute('class', 'happy'); if (key === 'bublik') h.querySelector('#fwSock').setAttribute('opacity', 1); }
      if (i === 3) { rig.setAttribute('class', 'walking calm'); lock = true; await wait(1900); rig.setAttribute('class', 'tilt calm'); lock = false; }
      if (i === 4) { rig.setAttribute('class', 'happy'); sound.woof(true); }
    };
    h.onclick = (e) => { if (e.target.closest('#fwDone')) return; beat(); };
    setTimeout(beat, 900);
  });
}

// ───────── letter ─────────
function homePhoto(kind, key = 'bublik') {
  const base = { plaid: ['#E9D5D8', '#CDA5AC'], sofa: ['#DCE8EC', '#9DBBC9'], window: ['#E8E2D0', '#A3B29A'] }[kind] || ['#E9D5D8', '#CDA5AC'];
  const prop = kind === 'plaid'
    ? `<path d="M10 150 C10 112 60 104 110 108 C160 104 200 116 196 150 Z" fill="#C9826B"/><g stroke="#F4EBDD" stroke-width="2.500" opacity=".55"><path d="M30 150 C36 126 46 114 60 108 M70 150 C74 126 82 112 96 108 M112 150 C114 130 120 114 132 108 M150 150 C150 132 154 118 164 112"/><path d="M14 132 C70 118 140 118 194 134"/></g><g transform="translate(150 96)"><path d="M0 0 h9 v14 q8 2 9 7 q-1 5 -8 4.500 h-10 Z" fill="#E7BB7E"/><path d="M0 4 h9" stroke="#fff" stroke-width="2" opacity=".8"/></g><rect x="14" y="14" width="46" height="60" rx="4" fill="#FBF6EC" opacity=".8"/><path d="M22 28 h30 M22 38 h30 M22 48 h20" stroke="#B9A88E" stroke-width="2.500" stroke-linecap="round"/>`
    : kind === 'sofa'
      ? `<path d="M0 150 V92 C0 78 16 74 24 84 H176 C184 74 200 78 200 92 V150 Z" fill="#7FA0B1"/><rect x="18" y="52" width="164" height="52" rx="16" fill="#9DBBC9"/><rect x="18" y="98" width="164" height="22" rx="10" fill="#B9D0D8"/><g transform="translate(26 30) rotate(-18)"><rect width="52" height="5" rx="2.500" fill="#D8C3A6"/><circle cx="54" cy="2.500" r="4" fill="#D8C3A6"/></g><g transform="translate(40 40) rotate(12)"><rect width="52" height="5" rx="2.500" fill="#E3D2B6"/><circle cx="54" cy="2.500" r="4" fill="#E3D2B6"/></g>`
      : `<rect x="110" y="10" width="76" height="92" rx="8" fill="#FBF6EC"/><rect x="116" y="16" width="64" height="80" rx="4" fill="#BFD6DF"/><path d="M148 16 v80 M116 56 h64" stroke="#FBF6EC" stroke-width="4"/><path d="M0 118 H200 V150 H0 Z" fill="#C9A583"/><g transform="translate(22 86)"><path d="M0 32 l4 -30 h24 l4 30 Z" fill="#fff"/><path d="M4 2 h24 l-2 -8 h-20 Z" fill="#C9826B"/><path d="M6 14 h20" stroke="#9DBBC9" stroke-width="3"/></g>`;
  return `<svg viewBox="0 0 200 150"><defs><linearGradient id="hp${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${base[0]}"/><stop offset="1" stop-color="${base[1]}"/></linearGradient></defs><rect width="200" height="150" fill="url(#hp${kind})"/>${prop}<g transform="translate(${kind === 'window' ? 56 : 44} ${kind === 'window' ? 46 : kind === 'sofa' ? 30 : 48}) scale(.92)">${key === 'chip' ? `<g transform="translate(-30 -6)">${dogSVG('dale', kind === 'window' ? 'sit' : 'sleep')}</g>` : ''}<g class="${kind === 'window' ? 'calm' : ''}">${dogSVG(key, kind === 'window' ? 'sit' : 'sleep')}</g></g></svg>`;
}

export function letterScene(game, entry) {
  return new Promise((resolve) => {
    const F = ALL_FAMILIES[entry.family];
    const L = F.letter(entry.flags || (game.state.families[entry.family] || { flags: {} }).flags || {});
    const name = (CASES[entry.dog].name || DOGS[entry.dog].name);
    const h = open(`<div class="letter-wrap">
      <div class="envelope" id="env"><div class="env-flap"></div><div class="env-body"><span>${icon('paw')}</span><p>Садовая, 7<br>Приют</p></div><div class="env-stamp">${icon('heart')}</div></div>
      <div class="letter" id="letter">
        <div class="polaroid tilt-r"><div class="pol-img">${homePhoto(L.photo, entry.dog)}</div><span>${name} дома</span></div>
        <div class="letter-text">${L.text.split('\n\n').map((p) => `<p>${p}</p>`).join('')}<p class="sign">${L.sign}</p></div>
        <button class="cta" id="ltDone">${icon('stories')}<span>${entry.letter ? 'Закрыть' : 'Положить в альбом'}</span></button>
      </div>
      <p class="env-hint" id="envHint">Нажмите, чтобы открыть</p>
    </div>`, 'scene-letter');
    const env = h.querySelector('#env');
    env.onclick = async () => { env.classList.add('open'); h.querySelector('#envHint').remove(); haptic.good(); sound.ui('open'); await wait(650); h.querySelector('#letter').classList.add('show'); sound.ui('good'); };
    h.querySelector('#ltDone').onclick = async () => { await close(); resolve(); };
  });
}
