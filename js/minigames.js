// Mini-games: walk, fetch, training and treat search. Each resolves with a score 0..3, or null if cancelled.
import { dogSVG, DOGS } from './art/dog.js';
import { icon } from './art/icons.js';
import { DOG_INFO } from './data.js';
import { haptic, sound } from './platform.js';
import { open, close, wait, meadow } from './scenes.js';

const SKY = { morning: ['#BFD6DF', '#F8E7CF'], day: ['#A9CBDA', '#F2EBD7'], sunset: ['#8E86A8', '#F3C58D'], night: ['#2B3158', '#6A6C92'], rain: ['#5A627B', '#A8A8AA'] };
const HILLS = { morning: ['#B9CDB9', '#9DB8A2', '#BDCBA4', '#CBD6AE'], day: ['#A9C4B4', '#8FB09A', '#B5C79F', '#C4D3A8'], sunset: ['#A98FA5', '#8E7892', '#B79C92', '#C8A791'], night: ['#4C5180', '#3D416C', '#4E557A', '#5B6285'], rain: ['#7F889A', '#6C7588', '#858E92', '#939B98'] };
const bg = (game, id) => { const t = game.timeKey(); return meadow(id, SKY[t][0], SKY[t][1], [300, 210], HILLS[t]); };
const paws = (n) => `<div class="mg-paws">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">${icon('paw')}</i>`).join('')}</div>`;
const rigBox = (key, pose, id, cls = 'calm') => `<svg viewBox="-10 -6 150 112">${key === 'chip' ? `<g transform="translate(-34 -8)" class="calm">${dogSVG('dale', pose === 'sleep' ? 'sit' : pose)}</g>` : ''}<g transform="translate(56 92) scale(${Math.max(0.7, Math.min(1.12, DOGS[key].size))}) translate(-56 -92)"><g id="${id}" class="${cls}">${dogSVG(key, pose)}</g></g></svg>`;

function shell(game, cls, title, sub, inner) {
  const h = open(`<div class="mg ${cls}">${bg(game, 'mg')}${inner}
    <div class="ph-top mg-top"><h2>${title}</h2><p>${sub}</p></div>
    <button class="round-btn mg-close" data-x="close" aria-label="Назад">${icon('back')}</button></div>`, 'scene-mg');
  return h;
}
function finish(h, resolve, score, title, text) {
  h.querySelector('.mg').insertAdjacentHTML('beforeend', `<div class="ph-result mg-result"><h2>${title}</h2>${paws(score)}<p>${text}</p><button class="cta" id="mgDone">${icon('shelter')}<span>Вернуться в приют</span></button></div>`);
  haptic.good(); sound.ui('good');
  h.querySelector('#mgDone').onclick = async () => { await close(); resolve(score); };
}
const onClose = (h, resolve, stop) => { h.querySelector('.mg-close').onclick = async () => { stop(); await close(); resolve(null); }; };

// ───────── walk ─────────
const ENCOUNTERS = [
  { id: 'puddle', text: 'Впереди лужа. Большая, как озеро.', opts: [['Обойти по траве', 'avoid'], ['Пусть шлёпает', 'splash']] },
  { id: 'fork', text: 'Тропинка раздваивается.', opts: [['К реке, бегом', 'run'], ['Вдоль забора, не спеша', 'sniff']] },
  { id: 'dog', text: 'Навстречу идёт человек с собакой.', opts: [['Подойти поздороваться', 'greet'], ['Постоять в стороне', 'wait'], ['Свернуть', 'avoid']] },
  { id: 'bush', text: 'Куст, в котором явно кто-то был.', opts: [['Дать обнюхать как следует', 'sniff'], ['Позвать дальше', 'run']] },
  { id: 'bike', text: 'Сзади звенит велосипед.', opts: [['Сойти на обочину и переждать', 'wait'], ['Идти как шли', 'run']] },
  { id: 'bench', text: 'Скамейка с видом на реку.', opts: [['Посидеть вдвоём', 'wait'], ['Некогда сидеть', 'run']] },
  { id: 'kids', text: 'На поляне дети играют в мяч.', opts: [['Подойти ближе', 'greet'], ['Обойти стороной', 'avoid']] },
];
const REACT = {
  run: ['{n} несётся вперёд, уши по ветру. Вы еле успеваете.', '{n} трусит следом без охоты и всё оглядывается.'],
  sniff: ['{n} читает следы, как утреннюю газету. Вы не торопите.', 'Секунда на запахи, и {n} тянет дальше: скучно.'],
  wait: ['Вы стоите рядом. {n} прижимается к ноге и успокаивается.', '{n} переминается на месте: ну пойдём уже.'],
  greet: ['Хвост ходит ходуном. Знакомство состоялось.', '{n} прячется за вашу ногу. Слишком близко и слишком быстро.'],
  avoid: ['{n} идёт рядом с благодарностью. Обошли, и хорошо.', '{n} оглядывается с сожалением: там же было интересно.'],
  splash: ['Брызги до ушей. {n} в восторге, вы в крапинку.', 'Мокрая лапа поднята с укором. Зачем это было.'],
};
const PROPS = {
  puddle: '<ellipse cx="60" cy="96" rx="52" ry="11" fill="#9DBBC9"/><ellipse cx="50" cy="94" rx="30" ry="5" fill="#C4D8E0"/>',
  fork: '<path d="M60 100 V46" stroke="#A98C6A" stroke-width="6" stroke-linecap="round"/><path d="M26 40 h54 l10 9 l-10 9 h-54 Z" fill="#F6ECDB"/><path d="M94 66 h-52 l-10 9 l10 9 h52 Z" fill="#E3C7A0"/>',
  dog: `<g transform="translate(118 0) scale(-.78 .78) translate(0 26)">${dogSVG('dale', 'stand')}</g>`,
  bush: '<circle cx="40" cy="78" r="26" fill="#7E9A76"/><circle cx="72" cy="70" r="30" fill="#93AA85"/><circle cx="58" cy="84" r="20" fill="#A9C29B"/><circle cx="80" cy="60" r="3" fill="#F4EBDD"/><circle cx="46" cy="66" r="3" fill="#F1C6CF"/>',
  bike: '<circle cx="30" cy="80" r="18" fill="none" stroke="#5F5A4E" stroke-width="4"/><circle cx="90" cy="80" r="18" fill="none" stroke="#5F5A4E" stroke-width="4"/><path d="M30 80 L52 50 H80 L90 80 M52 50 L62 80 H30 M80 50 l-6 -12 h12" fill="none" stroke="#C9826B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  bench: '<path d="M16 100 v-26 M104 100 v-26" stroke="#8E684A" stroke-width="6" stroke-linecap="round"/><rect x="8" y="66" width="104" height="10" rx="4" fill="#E3C7A0"/><rect x="8" y="42" width="104" height="9" rx="4" fill="#D2B48A"/><path d="M16 70 v-28 M104 70 v-28" stroke="#B39168" stroke-width="5"/>',
  kids: '<circle cx="36" cy="52" r="10" fill="#F0C9A8"/><path d="M24 100 C24 74 30 64 36 64 C42 64 48 74 48 100 Z" fill="#CDA5AC"/><circle cx="84" cy="58" r="9" fill="#EDC4A2"/><path d="M73 100 C73 78 79 68 84 68 C89 68 95 78 95 100 Z" fill="#9DBBC9"/><circle cx="60" cy="38" r="8" fill="#C9826B"/>',
};

export function walkGame(game, key) {
  return new Promise((resolve) => {
    const info = DOG_INFO[key], n = DOGS[key].name;
    const h = shell(game, 'mg-walk', 'Прогулка', 'Выбирайте дорогу так, как нужно именно этой собаке', `
      <div class="wk-far"></div><div class="wk-path"></div><div class="wk-tufts"></div>
      <div class="wk-prop" id="wkProp"></div>
      <div class="wk-dog" id="wkDog">${rigBox(key, 'stand', 'wkRig', 'walking calm')}</div>
      <div class="mg-steps" id="wkSteps"></div>
      <div class="mg-card" id="wkCard"></div>`);
    const root = h.querySelector('.mg'), card = h.querySelector('#wkCard'), prop = h.querySelector('#wkProp'), rig = () => h.querySelector('#wkRig');
    let alive = true, good = 0;
    onClose(h, resolve, () => { alive = false; });
    const list = [...ENCOUNTERS].sort(() => Math.random() - 0.5).slice(0, 4);
    const steps = (i) => { h.querySelector('#wkSteps').innerHTML = list.map((_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join(''); };
    (async () => {
      for (let i = 0; i < list.length && alive; i++) {
        steps(i); root.classList.remove('stopped'); rig().setAttribute('class', 'walking calm'); card.classList.remove('show'); prop.classList.remove('show');
        await wait(1900); if (!alive) return;
        const e = list[i];
        prop.innerHTML = `<svg viewBox="0 0 120 110">${PROPS[e.id]}</svg>`; prop.classList.add('show');
        await wait(700); if (!alive) return;
        root.classList.add('stopped'); rig().setAttribute('class', 'tilt calm'); sound.ui('soft');
        const tag = await new Promise((res) => {
          card.innerHTML = `<p>${e.text}</p><div class="choices">${e.opts.map(([l, t]) => `<button data-t="${t}"><span>${l}</span>${icon('next')}</button>`).join('')}</div>`;
          card.classList.add('show');
          card.onclick = (ev) => { const b = ev.target.closest('button'); if (b) { haptic.tap(); res(b.dataset.t); } };
        });
        if (!alive) return;
        const ok = (info.walk || []).includes(tag); if (ok) good++;
        card.onclick = null; card.innerHTML = `<p>${REACT[tag][ok ? 0 : 1].replace('{n}', n)}</p>`;
        rig().setAttribute('class', ok ? (tag === 'run' || tag === 'splash' ? 'walking happy' : 'happy') : 'sniff');
        if (ok) { haptic.good(); sound.woof(true); if (tag === 'run' || tag === 'splash') root.classList.remove('stopped'); } else haptic.soft();
        await wait(2600);
      }
      if (!alive) return;
      steps(list.length); root.classList.add('stopped'); card.classList.remove('show');
      const score = good >= 3 ? 3 : good;
      finish(h, resolve, score, 'Вернулись домой', score === 3 ? `Это была прогулка мечты. ${n} засыпает прямо у порога, с травинкой на носу.` : score === 2 ? 'Хорошо погуляли. В следующий раз вы будете понимать друг друга ещё лучше.' : 'Прогулка вышла так себе: вы всё время хотели разного. Зато теперь понятнее, чего именно.');
    })();
  });
}

// ───────── fetch ─────────
export function fetchGame(game, key) {
  return new Promise((resolve) => {
    const info = DOG_INFO[key], n = DOGS[key].name;
    const h = shell(game, 'mg-fetch', 'Апорт', 'Остановите шкалу так, чтобы мяч упал в круг', `
      <div class="ft-field"><div class="ft-target" id="ftTarget"></div><div class="ft-ball" id="ftBall"></div>
        <div class="ft-dog" id="ftDog">${rigBox(key, 'sit', 'ftRig')}</div></div>
      <div class="mg-steps" id="ftSteps"></div>
      <div class="mg-card show" id="ftCard"><p>${n} не сводит глаз с мяча.</p></div>
      <div class="ft-ctrl"><div class="ft-meter"><b id="ftZone"></b><i id="ftNeedle"></i></div><button class="cta" id="ftBtn">${icon('ball')}<span>Бросить</span></button></div>`);
    const $ = (s) => h.querySelector(s);
    let alive = true, hits = 0, round = 0, t = 0, power = 0, flying = false, target = 0.5;
    onClose(h, resolve, () => { alive = false; });
    const setRig = (pose, cls) => { const e = $('#ftDog'); if (e) e.innerHTML = rigBox(key, pose, 'ftRig', cls); };
    const newRound = () => {
      target = Math.max(0.22, Math.min(0.88, (info.fetch || 0.5) + (Math.random() - 0.5) * 0.3));
      $('#ftTarget').style.left = 14 + target * 76 + '%'; $('#ftZone').style.left = target * 100 + '%';
      $('#ftSteps').innerHTML = [0, 1, 2].map((k) => `<i class="${k < round ? 'on' : ''}"></i>`).join('');
      $('#ftBall').style.cssText = ''; $('#ftDog').style.left = '';
    };
    newRound();
    const speed = 1.5 / (info.pace || 1);
    let last = performance.now();
    const loop = (now) => {
      if (!alive) return; const dt = (now - last) / 1000; last = now;
      if (!$('#ftNeedle')) return;
      if (!flying) { t += dt * speed; power = 0.5 - 0.5 * Math.cos(t * Math.PI); $('#ftNeedle').style.left = power * 100 + '%'; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    $('#ftBtn').onclick = async () => {
      if (flying || !alive) return; flying = true; haptic.tap(); sound.swish();
      const p = power, diff = Math.abs(p - target), ball = $('#ftBall'), dog = $('#ftDog');
      const x = 14 + p * 76;
      ball.style.setProperty('--x', x + '%'); ball.classList.remove('fly'); void ball.offsetWidth; ball.classList.add('fly');
      setRig('stand', 'walking happy'); dog.style.left = x - 8 + '%';
      await wait(1050); if (!alive) return;
      const res = diff < 0.08 ? 2 : diff < 0.18 ? 1 : 0;
      if (res === 2) { hits++; setRig('stand', 'happy hop'); sound.woof(true); haptic.good(); } else setRig('stand', res ? 'sniff' : 'tilt');
      $('#ftCard').innerHTML = `<p>${res === 2 ? 'Точно в круг! Мяч пойман на лету.' : res === 1 ? 'Почти. Мяч нашёлся в траве, но не сразу.' : p > target ? `Перелёт. ${n} смотрит вслед мячу и не верит, что вы так умеете.` : `Недолёт. ${n} смотрит на вас с вопросом: и это всё?`}</p>`;
      await wait(900); if (!alive) return;
      ball.classList.remove('fly'); ball.style.opacity = 0; setRig('stand', 'walking happy'); dog.style.left = '';
      await wait(1000); if (!alive) return;
      setRig('sit', 'happy'); round++;
      if (round >= 3) { $('#ftSteps').innerHTML = [0, 1, 2].map(() => '<i class="on"></i>').join(''); return finish(h, resolve, hits, 'Наигрались', hits === 3 ? `Три из трёх. ${n} несёт мяч обратно в приют как трофей.` : hits ? 'Хорошая игра. Главное, что мяч каждый раз возвращался к вам.' : 'Мяч летал куда угодно, только не туда. Но бегать за ним всё равно было весело.'); }
      newRound(); flying = false;
    };
  });
}

// ───────── training ─────────
const COMMANDS = [
  { k: 'sit', label: 'Сидеть', pose: 'sit', cls: 'calm' }, { k: 'down', label: 'Лежать', pose: 'sleep', cls: 'calm' },
  { k: 'voice', label: 'Голос', pose: 'stand', cls: 'hop happy' }, { k: 'come', label: 'Рядом', pose: 'stand', cls: 'walking happy' },
];
const MISS = ['{n} смотрит на бабочку. Бабочка интереснее.', 'Рано. {n} ещё не слушает.', 'Поздно. Внимание уже ушло в траву.', '{n} наклоняет голову: повторите, пожалуйста.'];
export function trainGame(game, key) {
  return new Promise((resolve) => {
    const info = DOG_INFO[key], n = DOGS[key].name;
    const h = shell(game, 'mg-train', 'Дрессировка', 'Дайте команду, когда кольцо внимания совпадёт с кругом', `
      <div class="tr-stage"><div class="tr-ring"><b></b><i id="trRing"></i></div><div class="tr-dog" id="trDog">${rigBox(key, 'stand', 'trRig')}</div></div>
      <div class="mg-steps" id="trSteps"></div>
      <div class="mg-card show" id="trCard"><p>${n} ждёт, что будет дальше.</p></div>
      <div class="tr-ctrl"><div class="tr-cmd" id="trCmd"></div><button class="cta" id="trBtn">${icon('check')}<span>Команда!</span></button></div>`);
    const $ = (s) => h.querySelector(s);
    let alive = true, ok = 0, round = 0, scale = 2, busy = false, t = 0;
    onClose(h, resolve, () => { alive = false; });
    const order = [...COMMANDS].sort(() => Math.random() - 0.5);
    const period = 1.7 * (info.pace || 1);
    const show = () => { $('#trCmd').innerHTML = `<span>Команда</span><b>${order[round].label}</b>`; $('#trSteps').innerHTML = order.map((_, k) => `<i class="${k < round ? 'on' : ''}"></i>`).join(''); };
    show();
    let last = performance.now();
    const loop = (now) => {
      if (!alive) return; const dt = (now - last) / 1000; last = now;
      if (!$('#trRing')) return;
      if (!busy) { t = (t + dt / period) % 1; scale = 2 - 1.5 * t; $('#trRing').style.transform = `scale(${scale})`; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    $('#trBtn').onclick = async () => {
      if (busy || !alive) return; busy = true; haptic.tap();
      const c = order[round], hit = Math.abs(scale - 1) < 0.17;
      if (hit) {
        ok++; $('#trDog').innerHTML = rigBox(key, c.pose, 'trRig', c.cls); sound.woof(true); haptic.good(); $('.tr-ring').classList.add('hit');
        $('#trCard').innerHTML = `<p>«${c.label}!» Выполнено. Вы говорите «молодец», и это главное лакомство.</p>`;
      } else {
        $('#trDog').innerHTML = rigBox(key, 'stand', 'trRig', 'tilt'); haptic.soft(); sound.ui('soft');
        $('#trCard').innerHTML = `<p>${MISS[(Math.random() * MISS.length) | 0].replace('{n}', n)}</p>`;
      }
      await wait(1900); if (!alive) return;
      $('.tr-ring').classList.remove('hit'); $('#trDog').innerHTML = rigBox(key, 'stand', 'trRig'); round++;
      if (round >= order.length) { $('#trSteps').innerHTML = order.map(() => '<i class="on"></i>').join(''); const score = ok === 4 ? 3 : ok === 3 ? 2 : ok ? 1 : 0; return finish(h, resolve, score, 'Занятие окончено', score === 3 ? `Четыре команды из четырёх. Николай сказал бы: «Это не дрессировка, это разговор».` : score ? 'Что-то получилось, что-то нет. Важно, что вам обоим было интересно.' : 'Сегодня внимание гуляло само по себе. Бывает. Попробуйте в другой раз.'); }
      t = 0; show(); busy = false;
    };
  });
}

// ───────── treat search ─────────
const SPOT_ART = [
  '<ellipse cx="50" cy="70" rx="36" ry="16" fill="#C9826B"/><ellipse cx="42" cy="62" rx="24" ry="12" fill="#D99A62"/><ellipse cx="60" cy="58" rx="18" ry="9" fill="#EEC383"/>',
  '<path d="M26 44 h48 l-6 40 h-36 Z" fill="#C9826B"/><rect x="22" y="38" width="56" height="10" rx="4" fill="#D99A82"/><circle cx="40" cy="28" r="10" fill="#93AA85"/><circle cx="58" cy="24" r="12" fill="#7E9A76"/><circle cx="50" cy="16" r="4" fill="#F1C6CF"/>',
  '<circle cx="36" cy="60" r="22" fill="#7E9A76"/><circle cx="62" cy="54" r="26" fill="#93AA85"/><circle cx="50" cy="68" r="18" fill="#A9C29B"/>',
  '<rect x="14" y="52" width="72" height="26" rx="13" fill="#A27857"/><ellipse cx="20" cy="65" rx="8" ry="13" fill="#D2B48A"/><ellipse cx="20" cy="65" rx="4" ry="7" fill="#B39168"/>',
  '<path d="M28 40 h44 l-5 44 h-34 Z" fill="#9DBBC9"/><path d="M28 40 q22 -34 44 0" fill="none" stroke="#7B9DAE" stroke-width="4"/><ellipse cx="50" cy="40" rx="22" ry="5" fill="#C4D8E0"/>',
  '<ellipse cx="50" cy="72" rx="34" ry="12" fill="#B9AC95"/><ellipse cx="40" cy="64" rx="18" ry="12" fill="#D9CDB8"/><ellipse cx="62" cy="60" rx="14" ry="10" fill="#C9BCA4"/>',
];
export function searchGame(game, key, opts = {}) {
  return new Promise((resolve) => {
    const n = DOGS[key].name;
    const h = shell(game, 'mg-search', 'Поиск', 'Три лакомства спрятаны в саду. Нос подскажет, близко ли', `
      <div class="sr-grid" id="srGrid">${Array.from({ length: 9 }, (_, i) => `<button class="sr-spot" data-i="${i}"><svg viewBox="0 0 100 100">${SPOT_ART[(i * 5 + 2) % 6]}</svg><em></em></button>`).join('')}
        <div class="sr-dog" id="srDog">${rigBox(key, 'stand', 'srRig', 'sniff')}</div></div>
      <div class="mg-steps" id="srSteps"></div>
      <div class="mg-card show" id="srCard"><p>${n} принюхивается. Нажмите туда, где стоит поискать.</p></div>`);
    const $ = (s) => h.querySelector(s);
    let alive = true, busy = false, found = 0, tries = 6;
    onClose(h, resolve, () => { alive = false; });
    const hidden = new Set(); while (hidden.size < 3) hidden.add((Math.random() * 9) | 0);
    const tick = () => { $('#srSteps').innerHTML = Array.from({ length: 6 }, (_, k) => `<i class="${k < 6 - tries ? 'on' : ''}"></i>`).join(''); };
    tick();
    const dist = (a) => Math.min(...[...hidden].map((b) => Math.abs((a % 3) - (b % 3)) + Math.abs(((a / 3) | 0) - ((b / 3) | 0))));
    const srRig = (c) => { const r = $('#srRig'); if (r) r.setAttribute('class', c); };
    $('#srGrid').onclick = async (e) => {
      if (h.querySelector('.mg-result')) return;
      const b = e.target.closest('.sr-spot'); if (!b || busy || !alive || b.classList.contains('done')) return;
      busy = true; haptic.tap(); const i = +b.dataset.i, dog = $('#srDog');
      dog.style.left = 16.7 + (i % 3) * 33.3 + '%'; dog.style.top = 20 + ((i / 3) | 0) * 33.3 + '%';
      srRig('walking calm');
      await wait(650); if (!alive) return; srRig('sniff'); sound.swish();
      await wait(800); if (!alive) return;
      tries--; b.classList.add('done');
      if (hidden.has(i)) {
        hidden.delete(i); found++; b.classList.add('found'); b.querySelector('em').innerHTML = icon('food_bone');
        srRig('happy hop'); sound.woof(true); haptic.good();
        $('#srCard').innerHTML = `<p>${found === 3 ? 'Последнее! Нос не подвёл.' : 'Нашлось! Хвост работает как пропеллер.'}</p>`;
      } else {
        const d = dist(i), lvl = d <= 1 ? 3 : d === 2 ? 2 : 1;
        b.querySelector('em').innerHTML = `<span class="heat h${lvl}">${'•'.repeat(lvl)}</span>`;
        srRig(lvl === 3 ? 'happy' : lvl === 2 ? 'tilt' : 'calm'); haptic.soft();
        $('#srCard').innerHTML = `<p>${lvl === 3 ? 'Горячо! Хвост так и ходит. Где-то совсем рядом.' : lvl === 2 ? `Тепло. ${n} поводит носом в сторону.` : 'Холодно. Здесь пахнет только землёй.'}</p>`;
      }
      tick();
      if (found === 3 || tries <= 0) { await wait(1300); if (!alive) return; return finish(h, resolve, found, opts.find && found >= 2 ? 'Находка' : 'Поиск окончен', opts.find && found >= 2 ? `Под последним кустом что-то звякнуло. Это не лакомство. ${n} отступает и смотрит на вас: вот, я же говорил.` : found === 3 ? 'Все три найдены. В саду больше не осталось тайн, по крайней мере съедобных.' : found ? 'Что-то нашли, что-то осталось до следующего раза. Сад большой.' : 'Сегодня сад своих тайн не выдал. Зато нос отлично размялся.'); }
      busy = false;
    };
  });
}
