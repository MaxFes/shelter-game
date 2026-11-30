// Care scene: pet, feed, brush, bathe, play. Trust grows from paying attention to the dog's character.
import { dogSVG, DOGS } from './art/dog.js';
import { icon } from './art/icons.js';
import { DOG_INFO, trustLevel } from './data.js';
import { haptic, sound } from './platform.js';
import { CARE_LINES, byG } from './story.js';

const TOOLS = [
  { key: 'hand', label: 'Гладить' }, { key: 'bowl', label: 'Кормить' }, { key: 'brush', label: 'Чесать' }, { key: 'play', label: 'Играть' }, { key: 'bath', label: 'Купать' },
];
const FOODS = [{ key: 'food_dry', label: 'Корм' }, { key: 'food_pumpkin', label: 'Каша' }, { key: 'food_bone', label: 'Косточка' }];
const TOYS = [{ key: 'ball', label: 'Мяч' }, { key: 'squeak', label: 'Пищалка' }, { key: 'sock', label: 'Носок' }];

const LINES = {
  bublik: {
    intro: ['Бублик сидит на коврике и делает вид, что оказался тут случайно.', 'Бублик смотрит на вас. Хвост отбивает осторожный ритм.', 'Бублик ждал. Но так, чтобы вы не догадались.'],
    head_love: 'Бублик подставляет правое ухо и закрывает глаза. Кажется, нашлось то самое место.',
    back_ok: 'Бублик терпеливо принимает поглаживания. Приятно, но ухо было бы лучше.',
    chest_ok: 'Бублик привалился к вашей руке всем весом. Весит он немало.',
    chest_early: 'Бублик отступает на шаг. Пока рано. Он ещё не решил, кто вы.',
    paws_no: 'Бублик аккуратно убирает лапу и смотрит с укором. Лапы — это личное.',
    paws_yes: 'Бублик медлит... и сам кладёт лапу вам на ладонь. Впервые.',
    food_dry: 'Бублик ест вежливо, как гость, который не хочет обидеть хозяйку.',
    food_pumpkin: 'Каша с тыквой исчезает за восемь секунд. Миска вылизана. Бублик проверяет её ещё раз, на всякий случай.',
    food_bone: 'Бублик уносит косточку в угол и долго решает, с какой стороны начать.',
    ball: 'Бублик бросается за мячом, промахивается, возвращается с веткой. Доволен собой.',
    squeak: 'Пищалка пискнула. Бублик уже под крыльцом. Простите, Бублик.',
    sock: 'Бублик берёт носок так бережно, будто это птенец. Уносит. Возвращается за вторым.',
    brush: 'Бублик жмурится и подставляет бок. Шерсть летит, как одуванчик.',
    bath: 'Бублик стоит в пене с лицом человека, который всё понимает, но не одобряет.',
    tired: 'Бублик зевает и укладывается. На сегодня внимания достаточно, ему надо всё обдумать.',
    nosupplies: 'Припасы закончились. Завтра что-нибудь принесут: городок маленький, но внимательный.',
  },
  starik: {
    intro: ['Старик поднимает голову и смотрит так, будто проверяет вашу домашнюю работу.', 'Старик стучит хвостом по полу. Один раз. Это много.'],
    head_ok: 'Старик позволяет. С достоинством.',
    back_love: 'Старик вздыхает всем телом и вытягивается. Гладить медленно — это вы угадали.',
    chest_ok: 'Старик смотрит мимо вас на ворота. Но не отодвигается.',
    paws_ok: 'Старик даёт лапу сам, как человек, привыкший здороваться за руку.',
    food_dry: 'Старик жуёт неторопливо и основательно.',
    food_pumpkin: 'Старик ест кашу без восторга, но до конца. Так его воспитали.',
    food_bone: 'Косточка! Старик на секунду становится щенком. Потом вспоминает о репутации.',
    ball: 'Старик провожает мяч взглядом. Мяч возвращается сам, никуда не денется.',
    squeak: 'Старик смотрит на пищалку, потом на вас. Вам становится неловко.',
    sock: 'Старик нюхает носок и отворачивается. Это к рыжему.',
    brush: 'На третьем движении щётки Старик засыпает. Вы продолжаете чесать шёпотом.',
    bath: 'Старик выходит из корыта и встаёт у двери. В сырость у него ноют суставы. Не сегодня.',
    tired: 'Старик закрывает глаза. Разговор окончен, но он рад, что вы зашли.',
    nosupplies: 'Припасы закончились. Старик понимает. Он видел времена и похуже.',
  },
};
Object.assign(LINES, CARE_LINES);

function roomSVG(time) {
  const sky = { morning: ['#BFD6DF', '#F8E7CF'], day: ['#A9CBDA', '#F2EBD7'], sunset: ['#8E86A8', '#F3C58D'], night: ['#232846', '#5B5F86'], rain: ['#4E566F', '#9A9A9C'] }[time] || ['#A9CBDA', '#F2EBD7'];
  const dark = time === 'night' || time === 'rain';
  return `<svg class="room" viewBox="0 0 400 760" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="rmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? '#B9A894' : '#EFE3D0'}"/><stop offset="1" stop-color="${dark ? '#A8937E' : '#E6D5BE'}"/></linearGradient>
    <linearGradient id="rmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? '#8E6F58' : '#C9A583'}"/><stop offset="1" stop-color="${dark ? '#6F5646' : '#B08C6C'}"/></linearGradient>
    <linearGradient id="rmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
    <radialGradient id="rmLamp"><stop offset="0" stop-color="#FFD98A" stop-opacity="${dark ? 0.75 : 0.3}"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
    <radialGradient id="rmRug"><stop offset="0" stop-color="#D99A82"/><stop offset=".6" stop-color="#C9826B"/><stop offset="1" stop-color="#B26E58"/></radialGradient>
  </defs>
  <rect width="400" height="470" fill="url(#rmWall)"/>
  <g opacity=".5">${Array.from({ length: 9 }, (_, i) => `<path d="M${22 + i * 45} 0 V470" stroke="#fff" stroke-opacity=".16" stroke-width="14"/>`).join('')}</g>
  <rect y="380" width="400" height="90" fill="#000" opacity=".05"/><rect y="376" width="400" height="6" fill="#FBF6EC" opacity=".7"/>
  <g transform="translate(40 120)">
    <rect x="-8" y="-8" width="146" height="186" rx="14" fill="#FBF6EC"/><rect width="130" height="170" rx="8" fill="url(#rmSky)"/>
    <path d="M0 126 C30 106 60 118 84 106 C104 98 120 108 130 102 V170 H0 Z" fill="#000" opacity=".16"/>
    <path d="M0 144 C36 128 80 142 130 126 V170 H0 Z" fill="#000" opacity=".14"/>
    ${dark ? '<circle cx="98" cy="36" r="10" fill="#F6F1E4"/><circle cx="103" cy="33" r="9" fill="' + sky[0] + '"/>' : '<circle cx="94" cy="44" r="15" fill="#FFF3D0" opacity=".9"/>'}
    <path d="M65 0 V170 M0 78 H130" stroke="#FBF6EC" stroke-width="6"/>
    <path d="M-12 -14 h44 q-2 100 -40 150 Z" fill="#CDA5AC" opacity=".85"/><path d="M142 -14 h-44 q2 100 40 150 Z" fill="#CDA5AC" opacity=".85"/>
    <rect x="-18" y="-20" width="166" height="9" rx="4.500" fill="#B98D6B"/>
    <rect x="-12" y="176" width="154" height="10" rx="4" fill="#FBF6EC"/>
    <g transform="translate(16 176)"><path d="M-9 0 h18 l-3 -14 h-12 Z" fill="#C9826B"/><path d="M0 -14 C-10 -22 -12 -34 -6 -42 C0 -34 2 -24 0 -14 Z M0 -14 C8 -24 16 -28 22 -26 C18 -18 10 -14 0 -14 Z M0 -14 C-2 -26 4 -38 12 -42 C12 -32 8 -20 0 -14 Z" fill="#7E9A76"/></g>
  </g>
  <g transform="translate(250 150)">
    <rect width="120" height="8" rx="3" fill="#B98D6B"/><rect x="8" y="-34" width="12" height="34" rx="2" fill="#C9826B"/><rect x="21" y="-40" width="10" height="40" rx="2" fill="#727E65"/><rect x="32" y="-30" width="14" height="30" rx="2" fill="#E7BB7E"/><rect x="47" y="-37" width="9" height="37" rx="2" fill="#9DBBC9"/>
    <g transform="translate(86 0)"><rect x="-13" y="-30" width="26" height="30" rx="3" fill="#FBF6EC"/><rect x="-9" y="-26" width="18" height="18" rx="2" fill="#D8C3A6"/><path d="M-6 -12 q6 -10 12 0 Z" fill="#C9826B"/></g>
    <rect y="74" width="120" height="8" rx="3" fill="#B98D6B"/><path d="M14 74 v-22 a8 8 0 0 1 16 0 v22 Z" fill="#A3B29A"/><path d="M52 74 h34 l-4 -18 h-26 Z" fill="#D8C3A6"/>
  </g>
  <g transform="translate(346 300)"><path d="M0 0 V-90" stroke="#5F5A4E" stroke-width="3"/><path d="M-22 -90 h44 l-10 -34 h-24 Z" fill="#FBF0D6"/><circle cx="0" cy="-96" r="90" fill="url(#rmLamp)"/><path d="M-14 0 h28 l-4 80 h-20 Z" fill="#8A6A52"/></g>
  <path d="M0 470 H400 V760 H0 Z" fill="url(#rmFloor)"/>
  <g stroke="#000" stroke-opacity=".08" stroke-width="1.5">${Array.from({ length: 9 }, (_, i) => `<path d="M${200 + (i - 4) * 40} 470 L${200 + (i - 4) * 130} 760"/>`).join('')}<path d="M0 520 H400 M0 590 H400 M0 680 H400"/></g>
  <rect y="462" width="400" height="12" fill="#FBF6EC"/><rect y="474" width="400" height="5" fill="#000" opacity=".08"/>
  <ellipse cx="200" cy="610" rx="176" ry="54" fill="url(#rmRug)"/><ellipse cx="200" cy="610" rx="150" ry="44" fill="none" stroke="#F4EBDD" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".8"/><ellipse cx="200" cy="610" rx="112" ry="31" fill="none" stroke="#E7BB7E" stroke-width="2" opacity=".7"/>
  ${dark ? '<rect width="400" height="760" fill="#2B3158" opacity=".28"/><ellipse cx="320" cy="560" rx="200" ry="150" fill="url(#rmLamp)"/>' : '<path d="M40 470 L170 470 L250 760 L-40 760 Z" fill="#FFF6DE" opacity=".16"/>'}
  </svg>`;
}

export function openCare(game, key) {
  const st = game.state, ds = st.dogs[key], info = DOG_INFO[key], L = LINES[key] || LINES.bublik;
  const host = document.getElementById('scene');
  let tool = 'hand', sub = null, acc = {}, brushAcc = 0, bubbles = [], bathPhase = null, busy = false;
  const time = st.weather === 'rain' ? 'rain' : st.phase;
  host.innerHTML = `<div class="care">
    ${roomSVG(time)}
    <div class="care-top">
      <button class="round-btn" data-x="close" aria-label="Назад">${icon('back')}</button>
      <div class="care-name"><h2>${DOGS[key].name}</h2><span id="careLevel"></span></div>
      <div class="trust-ring" id="careRing"></div>
    </div>
    <div class="care-patience" id="carePat"></div>
    <div class="care-dog" id="careDog"><svg viewBox="-20 -10 170 115" id="careSvg">${key === 'chip' ? `<g transform="translate(-30 -9)" class="calm" opacity=".96">${dogSVG('dale', 'sit')}</g>` : ''}<g id="careScale" transform="translate(56 92) scale(${Math.max(0.72, Math.min(1.12, DOGS[key].size))}) translate(-56 -92)"><g id="careRig" class="calm"></g></g><g id="careFx"></g></svg><div class="care-bowl" id="careBowl"></div></div>
    <div class="care-line" id="careLine"></div>
    <div class="care-sub" id="careSub"></div>
    <div class="care-tray">${TOOLS.map((t) => `<button class="tool ${t.key === 'hand' ? 'on' : ''}" data-tool="${t.key}"><span class="tool-ic">${icon(t.key === 'play' ? 'ball' : t.key)}</span><span>${t.label}</span></button>`).join('')}</div>
    <div class="care-meter" id="careMeter"><i></i></div>
  </div>`;
  host.classList.add('show');
  const $ = (s) => host.querySelector(s);
  const rig = $('#careRig'), fx = $('#careFx'), svg = $('#careSvg'), line = $('#careLine');
  let pose = 'sit';
  const drawRig = (p) => { pose = p; rig.innerHTML = dogSVG(key, p); };
  drawRig('sit');
  const setMood = (m, ms) => { rig.setAttribute('class', m); clearTimeout(setMood.t); if (ms) setMood.t = setTimeout(() => { rig.setAttribute('class', baseMood()); if (pose !== 'sit' && ds.patience > 0) drawRig('sit'); }, ms); };
  const baseMood = () => (ds.trust >= 50 ? 'calm' : 'calm');
  // what a tired dog still allows: a meal now, attention later
  const tired = () => { const canEat = (ds.fed || 0) < 2 && st.supplies > 0; return `${L.tired} <i class="say-hint">${st.step === 'bed' ? 'Теперь ему нужно место для сна. Вернитесь во двор и нажмите на будку.' : st.step === 'sleep' ? 'Пора и вам. Вернитесь во двор и нажмите на дом.' : canEat ? 'Покормить можно и сейчас: «Кормить».' : st.phase === 'night' ? 'Внимание вернётся утром. Лечь спать можно в доме.' : 'Внимание вернётся в следующую часть дня. Время можно скоротать за чаем в доме.'}</i>`; };
  const say = (t) => { line.classList.remove('in'); void line.offsetWidth; line.innerHTML = `<p>${t}</p>`; line.classList.add('in'); };
  const hud = () => {
    const lv = trustLevel(ds.trust);
    $('#careLevel').textContent = lv.name;
    $('#careRing').innerHTML = `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="#C9826B" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(ds.trust / 100) * 113} 113" transform="rotate(-90 22 22)"/></svg><span>${icon('heart')}</span>`;
    $('#carePat').innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < ds.patience ? 'on' : ''}">${icon('paw')}</i>`).join('');
  };
  hud();
  // a dog that was asleep in the yard wakes up first, so both scenes agree
  const yardActor = game.world.get(key);
  const woke = ds.patience > 0 && yardActor && yardActor.pose === 'sleep';
  say(ds.patience > 0 ? (woke ? `${game.dname(key)} ${byG(key, 'просыпается и потягивается', 'просыпается и потягивается', 'просыпаются и потягиваются')}. ` : '') + L.intro[(Math.random() * L.intro.length) | 0] : tired());
  if (woke) { drawRig('sleep'); setTimeout(() => { if (pose === 'sleep' && ds.patience > 0) drawRig('sit'); }, 900); }
  const hmap = info.hmap || {};
  if (hmap.dusk && (time === 'sunset' || time === 'night') && !ds.habits.includes(hmap.dusk)) { ds.habits.push(hmap.dusk); game.addTrust(key, 4); setTimeout(() => game.discover(key, hmap.dusk), 1200); }
  if (ds.patience <= 0) { drawRig('sleep'); }

  const particle = (x, y, kind) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.innerHTML = kind === 'heart' ? `<path class="fx-heart" d="M0 3 C-5 -1 -4 -5 -1.500 -5 C-.5 -5 0 -4 0 -3.500 C0 -4 .5 -5 1.500 -5 C4 -5 5 -1 0 3 Z" fill="#C9826B"/>`
      : kind === 'fur' ? `<path class="fx-fur" d="M-2 0 q2 -3 4 0 q-2 2 -4 0" fill="${DOGS[key].coat}"/>`
        : kind === 'drop' ? `<circle class="fx-drop" r="1.300" fill="#9DBBC9"/>` : `<circle class="fx-heart" r="1.500" fill="#fff"/>`;
    fx.appendChild(g); setTimeout(() => g.remove(), 1200);
  };
  const toRig = (e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  const zoneAt = (x, y) => { if (x < 10 || x > 112 || y < 2 || y > 96) return null; if (y > 80) return 'paws'; if (x >= 58 && y < 44) return 'head'; if (x >= 58) return 'chest'; return 'back'; };

  const result = (id, pref, opts = {}) => {
    // patience and diminishing returns
    ds.used = ds.used || {};
    const n = ds.used[id] || 0; ds.used[id] = n + 1;
    const base = { love: 5, like: 3, ok: 2, meh: 1, no: 0, fear: 0 }[pref] || 0;
    let gain = Math.round(base / (1 + n * 0.8));
    if (!id.startsWith('food_')) ds.patience = Math.max(0, ds.patience - (pref === 'fear' ? 2 : 1));
    if (opts.habit && !ds.habits.includes(opts.habit)) { ds.habits.push(opts.habit); gain += 3; setTimeout(() => game.discover(key, opts.habit), 900); }
    if (opts.bonus) gain += opts.bonus;
    if (pref === 'no') gain = 0;
    game.addTrust(key, gain);
    if (gain > 0) { for (let i = 0; i < Math.min(5, 1 + gain / 2); i++) setTimeout(() => particle(60 + Math.random() * 40, 20 + Math.random() * 20, 'heart'), i * 120); haptic.good(); sound.ui('good'); if (pref === 'love') sound.woof(true); }
    else if (pref === 'fear') { haptic.warn(); sound.ui('bad'); } else { haptic.soft(); sound.ui('soft'); }
    hud(); game.save();
    if (ds.patience <= 0) setTimeout(() => { say(tired()); drawRig('sleep'); rig.setAttribute('class', 'sleepy'); }, 3200);
    game.checkProgress();
  };
  const canAct = () => { if (busy) return false; if (ds.patience <= 0) { say(tired()); haptic.soft(); return false; } return true; };

  const pet = (zone) => {
    const pref = info.zones[zone];
    if (zone === 'paws' && pref === 'no') {
      if (ds.trust >= 70 && !ds.pawGiven) { ds.pawGiven = true; say(L.paws_yes); setMood('bliss', 3000); result('paws_yes', 'love', { bonus: 6 }); game.toast({ icon: 'paw', title: `Впервые ${byG(key, 'дал', 'дала', 'дали')} лапу`, text: 'Самое личное теперь доверено вам.' }); return; }
      if (ds.pawGiven) { say('Лапа ложится в ладонь уже привычно. Тёплая.'); setMood('happy', 2200); result('paws', 'ok'); return; }
      say(L.paws_no); setMood('tilt', 1800); result('paws', 'no', { habit: hmap.pet_paws }); return;
    }
    if (pref === 'no') { say(L[`${zone}_no`] || 'Кажется, так не надо.'); setMood('scared', 2200); result('pet_' + zone, 'no', { habit: hmap['pet_' + zone] }); return; }
    if (zone === 'chest' && ds.trust < 20 && key === 'bublik') { say(L.chest_early); setMood('scared', 1800); result('chest_early', 'no'); return; }
    say(L[`${zone}_${pref}`] || L[`${zone}_ok`] || 'Кажется, это приятно.');
    setMood(pref === 'love' ? 'bliss' : 'happy', 2600);
    result('pet_' + zone, pref, { habit: pref === 'love' ? hmap['pet_' + zone] : null });
  };

  const feed = (food) => {
    // a meal never depends on the attention budget: a sleepy dog still eats
    if (busy) return;
    if (st.supplies <= 0) { say(L.nosupplies); return; }
    if (ds.fed >= 2) { say('Миска ещё полная. Аппетит на сегодня закончился.'); return; }
    busy = true; st.supplies--; ds.fed = (ds.fed || 0) + 1; game.hud();
    const pref = info.food[food];
    $('#careBowl').innerHTML = `<div class="bowl-art">${icon(food)}</div>`; $('#careBowl').classList.add('show');
    drawRig('stand'); setMood('sniff'); sound.swish();
    setTimeout(() => {
      $('#careBowl').classList.remove('show'); drawRig('sit');
      say(L[food]); setMood(pref === 'love' ? 'bliss' : 'happy', 2600);
      busy = false; result('food_' + food, pref === 'love' ? 'love' : 'like', { habit: pref === 'love' ? hmap['food_' + food] : null });
      game.onFed(key);
    }, 2400);
  };

  const play = (toy) => {
    if (!canAct()) return;
    const pref = info.toys[toy];
    say(L[toy]);
    if (pref === 'fear') { sound.bell && sound.bell(1800, 0.06); setMood('scared', 3200); drawRig('stand'); setTimeout(() => drawRig('sit'), 3200); result('toy_' + toy, 'fear', { habit: hmap['toy_' + toy] }); return; }
    if (pref === 'love') { setMood('bliss hop', 3000); result('toy_' + toy, 'love', { habit: hmap['toy_' + toy] }); return; }
    if (pref === 'meh') { setMood('tilt', 2000); result('toy_' + toy, 'meh'); return; }
    drawRig('stand'); setMood('happy hop', 2400); setTimeout(() => drawRig('sit'), 2400); result('toy_' + toy, 'ok');
  };

  const setTool = (t) => {
    if (!host.querySelector('.care')) return;
    tool = t; sub = null; acc = {}; haptic.tick(); sound.ui('tap');
    host.querySelectorAll('.tool').forEach((b) => b.classList.toggle('on', b.dataset.tool === t));
    const subEl = $('#careSub'); $('#careMeter').classList.remove('show');
    if (t === 'bowl') subEl.innerHTML = FOODS.map((f) => `<button class="chip" data-food="${f.key}">${icon(f.key)}<span>${f.label}</span></button>`).join('') + `<span class="chip-note">${icon('supplies')}${st.supplies}</span>`;
    else if (t === 'play') subEl.innerHTML = TOYS.map((f) => `<button class="chip" data-toy="${f.key}">${icon(f.key)}<span>${f.label}</span></button>`).join('');
    else subEl.innerHTML = `<span class="chip-hint">${{ hand: 'Водите пальцем: голова, спина, грудь, лапы', brush: 'Водите щёткой по шерсти', bath: 'Намыльте, потом смойте пену' }[t]}</span>`;
    subEl.classList.add('show');
    if (t === 'brush') { brushAcc = 0; meter(0); }
    if (t === 'bath') { bathPhase = 'soap'; bubbles.forEach((b) => b.el.remove()); bubbles = []; meter(0); }
    $('#careDog').dataset.tool = t;
  };
  const meter = (v) => { const m = $('#careMeter'); m.classList.add('show'); m.firstElementChild.style.width = Math.min(100, v * 100) + '%'; };

  let down = false, lx = 0, ly = 0, lastFx = 0;
  const onMove = (e) => {
    if (!down || busy) return;
    const [x, y] = toRig(e); const d = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
    const zone = zoneAt(x, y); if (!zone) return;
    const now = performance.now();
    if (tool === 'hand') {
      if (ds.patience <= 0) return;
      acc[zone] = (acc[zone] || 0) + d;
      if (now - lastFx > 140) { lastFx = now; particle(x, y - 4, 'spark'); haptic.tick(); }
      rig.classList.add('happy');
      if (acc[zone] > 170) { acc = {}; down = false; pet(zone); }
    } else if (tool === 'brush') {
      if (ds.patience <= 0 || zone === 'paws') return;
      brushAcc += d; meter(brushAcc / 900);
      if (now - lastFx > 90) { lastFx = now; particle(x, y, 'fur'); sound.swish(); haptic.tick(); }
      if (brushAcc > 900) { brushAcc = 0; down = false; meter(1); const pref = info.brush; say(L.brush); setMood(pref === 'love' ? 'bliss' : 'happy', 3000); if (pref === 'love') { drawRig('sleep'); setTimeout(() => ds.patience > 0 && drawRig('sit'), 3000); } result('brush', pref, { habit: pref === 'love' ? hmap.brush : null }); setTimeout(() => meter(0), 1200); }
    } else if (tool === 'bath') {
      if (ds.patience <= 0) return;
      if (info.bath === 'no') { down = false; say(L.bath); setMood('tilt', 2000); result('bath', 'no'); return; }
      if (bathPhase === 'soap') {
        if (now - lastFx > 60) {
          lastFx = now; const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          const r = 3 + Math.random() * 4; el.setAttribute('cx', x + (Math.random() - 0.5) * 8); el.setAttribute('cy', y + (Math.random() - 0.5) * 8); el.setAttribute('r', r); el.setAttribute('class', 'foam');
          fx.appendChild(el); bubbles.push({ el, x, y }); sound.swish(); haptic.tick(); meter(bubbles.length / 34);
          if (bubbles.length >= 34) { bathPhase = 'rinse'; $('#careSub').innerHTML = `<span class="chip-hint">Теперь смойте пену</span>`; haptic.good(); }
        }
      } else if (bathPhase === 'rinse') {
        bubbles = bubbles.filter((b) => { if (Math.hypot(b.x - x, b.y - y) < 14) { b.el.classList.add('gone'); setTimeout(() => b.el.remove(), 300); particle(b.x, b.y, 'drop'); return false; } return true; });
        meter(bubbles.length / 34);
        if (now - lastFx > 100) { lastFx = now; sound.swish(); }
        if (!bubbles.length) { bathPhase = null; down = false; say(L.bath); drawRig('stand'); setMood('shake', 1400); for (let i = 0; i < 14; i++) setTimeout(() => particle(30 + Math.random() * 70, 30 + Math.random() * 40, 'drop'), i * 60); setTimeout(() => drawRig('sit'), 1500); result('bath', info.bath, { habit: info.bath === 'love' ? hmap.bath : null }); ds.clean = true; setTimeout(() => setTool('hand'), 2600); }
      }
    }
  };
  const dogEl = $('#careDog');
  dogEl.addEventListener('pointerdown', (e) => { down = true; lx = e.clientX; ly = e.clientY; dogEl.setPointerCapture(e.pointerId); if (tool === 'hand' && ds.patience <= 0) say(tired()); sound.ensure(); });
  dogEl.addEventListener('pointermove', onMove);
  const up = () => { down = false; rig.classList.remove('happy'); };
  dogEl.addEventListener('pointerup', up); dogEl.addEventListener('pointercancel', up);

  host.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x === 'close') { host.classList.remove('show'); setTimeout(() => { host.innerHTML = ''; }, 400); host.onclick = null; game.afterCare(key); return; }
    if (b.dataset.tool) setTool(b.dataset.tool);
    if (b.dataset.food) feed(b.dataset.food);
    if (b.dataset.toy) play(b.dataset.toy);
  };
  setTool('hand');
}
