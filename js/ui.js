// UI panels: dogs, families, stories, development, house.
import { DOGS, dogPortrait, dogSVG } from './art/dog.js';
import { personPortrait } from './art/people.js';
import { icon } from './art/icons.js';
import { PAINTS } from './art/scene.js';
import { DOG_INFO, FUTURE_DOGS, FAMILIES, UPGRADES, LOCKED_UPGRADES, PAINT_NAMES, CHAPTERS, NOTEBOOK, DIALOGS, trustLevel } from './data.js';
import { haptic, sound, share, wipeSave } from './platform.js';

const $ = (s) => document.querySelector(s);
let cur = null;

const trustBar = (t) => `<div class="tbar"><i style="width:${t}%"></i></div>`;
const dogBg = (key) => { const c = DOGS[key].collar; return `background:linear-gradient(160deg, ${c}33, ${c}88)`; };

export function closeSheet() {
  const el = $('#sheet'); el.classList.remove('show'); $('#scrim').classList.remove('show'); cur = null;
  document.body.classList.remove('sheet-open');
}

export function openSheet(game, kind, arg) {
  const el = $('#sheet'); cur = { kind, arg };
  const render = () => { el.innerHTML = `<div class="grab"></div><div class="sheet-body">${VIEWS[kind](game, arg)}</div>`; };
  render();
  el.className = 'show sheet-' + kind; $('#scrim').classList.add('show'); document.body.classList.add('sheet-open');
  el.scrollTop = 0; sound.ui('open');
  $('#scrim').onclick = () => { closeSheet(); game.tab = 'shelter'; game.nav(); };
  el.onclick = (e) => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    haptic.tap();
    const [act, v] = b.dataset.do.split(':');
    ACTIONS[act](game, v, { render, b, arg });
  };
}

const ACTIONS = {
  dog: (g, key) => openSheet(g, 'dog', key),
  back: (g, to) => openSheet(g, to),
  care: (g, key) => g.openCare(key),
  close: (g) => { closeSheet(); g.tab = 'shelter'; g.nav(); },
  fam: (g, key) => openSheet(g, 'family', key),
  ask: (g, i, { render, arg }) => { const f = g.state.families[arg], q = FAMILIES[arg].questions[+i]; if (!f.asked.includes(+i)) { f.asked.push(+i); if (q.key) f.flags[q.key] = true; f.last = +i; sound.ui('soft'); g.save(); } else f.last = +i; render(); setTimeout(() => { const a = document.querySelector('.answer.fresh'); a && a.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); },
  meet: (g, _, { render, arg }) => { const f = g.state.families[arg], F = FAMILIES[arg]; f.met = true; if (F.meet.reveal) { const b = g.state.dogs.bublik; if (!b.habits.includes(F.meet.reveal)) g.discover('bublik', F.meet.reveal); } g.save(); render(); setTimeout(() => { const a = document.querySelector('.meet-story'); a && a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); },
  follow: (g, _, { render, arg }) => { const f = g.state.families[arg], F = FAMILIES[arg]; f.followed = true; f.flags[F.meet.follow.key] = true; g.save(); render(); },
  adopt: async (g, key) => {
    const F = FAMILIES[key], f = g.state.families[key];
    if (F.score(f.flags) < 50 && !f.warned) { f.warned = true; closeSheet(); await g.narrate(DIALOGS.farewellAdvice); openSheet(g, 'family', key); return; }
    g.adopt(key);
  },
  seg: (g, v, { render }) => { g.state.seen.seg = v; render(); },
  buy: (g, key, { render, b }) => { const up = UPGRADES.find((u) => u.key === key); if (!g.buy(up)) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); haptic.warn(); return; } render(); closeSheet(); g.tab = 'shelter'; g.nav(); g.toast({ icon: up.icon, title: up.title, text: 'Готово. Приют стал чуть больше похож на дом.', reward: { rep: up.rep }, ms: 4000 }); },
  paint: (g, p, { render }) => { g.paint(p); render(); },
  sleep: (g) => g.sleep(),
  waitEve: (g) => { closeSheet(); g.nextPhase(); },
  share: (g) => share('Я восстанавливаю старый приют для собак. Заходи в гости: «Приют». Every paw deserves a home.'),
  sharePhoto: (g, key) => share(`${DOGS[key].name} нашёл дом. Это мой первый подопечный из игры «Приют».`),
  reset: (g, _, { b }) => { if (b.dataset.sure) { wipeSave(); location.href = location.pathname; } else { b.dataset.sure = 1; b.textContent = 'Точно начать заново? Нажмите ещё раз'; } },
  letter: (g) => { closeSheet(); g.openLetterAgain(); },
};

const head = (title, sub, back) => `<div class="sh-head">${back ? `<button class="round-btn" data-do="back:${back}">${icon('back')}</button>` : ''}<div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="round-btn ghost" data-do="close">${icon('close')}</button></div>`;

const VIEWS = {
  dogs(g) {
    const st = g.state;
    const here = Object.keys(st.dogs).filter((k) => !st.dogs[k].adopted);
    const gone = Object.keys(st.dogs).filter((k) => st.dogs[k].adopted);
    return `${head('Подопечные', here.length ? `В приюте сейчас: ${here.length}` : 'В приюте пока тихо')}
      <div class="dog-list">${here.map((k) => { const d = st.dogs[k], lv = trustLevel(d.trust); return `<button class="dog-card" data-do="dog:${k}">
        <div class="dog-card-port" style="${dogBg(k)}">${dogPortrait(k, d.patience <= 0 ? 'sleepy' : lv.mood)}</div>
        <div class="dog-card-info"><h3>${DOGS[k].name}</h3><span>${DOG_INFO[k].age} · ${lv.name}</span>${trustBar(d.trust)}<div class="mini">${icon('eye')} Привычек открыто: ${d.habits.length} из ${Object.keys(DOG_INFO[k].habits).length || '?'}</div></div>${icon('next')}</button>`; }).join('')}</div>
      ${gone.length ? `<h4 class="sec">Нашли дом</h4><div class="gone-row">${gone.map((k) => `<div class="gone"><div style="${dogBg(k)}">${dogPortrait(k, 'happy')}</div><b>${DOGS[k].name}</b><span>${FAMILIES[st.dogs[k].family].title}</span></div>`).join('')}</div>` : ''}
      <h4 class="sec">Кто-то ещё ждёт</h4>
      <div class="future">${FUTURE_DOGS.map((f) => `<div class="future-item"><div class="sil">${dogPortrait(f.key)}</div><p>${f.line}</p></div>`).join('')}</div>`;
  },

  dog(g, key) {
    const st = g.state, d = st.dogs[key], info = DOG_INFO[key], lv = trustLevel(d.trust);
    const habits = Object.entries(info.habits);
    return `<div class="dc-hero" style="${dogBg(key)}">
        <button class="round-btn" data-do="back:dogs">${icon('back')}</button>
        <div class="dc-port">${dogPortrait(key, d.patience <= 0 ? 'sleepy' : lv.mood === 'shy' ? 'shy' : d.trust >= 50 ? 'happy' : 'calm')}</div>
        <div class="dc-title"><h1>${DOGS[key].name}</h1><p>${info.age} · ${info.breed}</p></div>
      </div>
      <div class="dc-body">
        <div class="chips">${info.traits.map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="dc-trust"><div><b>Доверие</b><i>${lv.name}</i></div>${trustBar(d.trust)}<div class="dc-moods"><span>${icon('heart')} Настроение: ${d.patience <= 0 ? 'отдыхает' : d.trust >= 50 ? 'радостное' : 'настороженное'}</span><span>${icon('paw')} Внимание: ${d.patience} из 5</span></div></div>
        <p class="dc-story">${info.story}</p>
        <div class="dc-health">${icon('drop')}<p><b>Здоровье.</b> ${info.health}</p></div>
        <h4 class="sec">Привычки и особенности</h4>
        <div class="habits">${habits.length ? habits.map(([k, h]) => (d.habits.includes(k) ? `<div class="habit"><i>${icon(h.icon)}</i><div><b>${h.title}</b><p>${h.text}</p></div></div>` : `<div class="habit unknown"><i>${icon('question')}</i><div><b>Ещё не открыто</b><p>Наблюдайте и пробуйте разное.</p></div></div>`)).join('') : '<p class="empty">Её привычки вы узнаете в следующей главе.</p>'}</div>
        <button class="cta" data-do="care:${key}">${icon('hand')}<span>Побыть с ${key === 'raketa' ? 'Ракетой' : key === 'starik' ? 'Стариком' : 'Бубликом'}</span></button>
      </div>`;
  },

  families(g) {
    const st = g.state;
    if (!st.families.marina) {
      const done = st.album.length;
      return `${head('Семьи', done ? 'Новые заявки появятся в следующей главе' : 'Здесь появятся те, кто ищет друга')}
        <div class="empty-art">${emptyArt()}<h3>${done ? 'Бублик дома' : 'Пока рано'}</h3><p>${done ? 'Старик и Ракета ждут своих людей. Их истории продолжатся в главе «Те, кого не замечают».' : 'Сначала узнайте своего подопечного. Чем лучше вы его понимаете, тем точнее выберете семью. Когда придёт время, о нём узнают в городе.'}</p></div>`;
    }
    return `${head('Семьи для Бублика', 'Три заявки. Не спешите')}
      <div class="note-card">${icon('book')}<p>«Никогда не отдавай собаку тому, кто торопится. Задай три вопроса. Потом ещё один».<i>Из записной книжки</i></p></div>
      <div class="fam-list">${Object.keys(FAMILIES).map((k) => { const F = FAMILIES[k], f = st.families[k]; return `<button class="fam-card" data-do="fam:${k}"><div class="fam-port">${personPortrait(k)}</div><div><h3>${F.title}</h3><span>${F.sub}</span><p>${F.home}</p><div class="mini">${icon('question')} Вопросов задано: ${f.asked.length} из 3${f.met ? ' · встреча прошла' : ''}</div></div>${icon('next')}</button>`; }).join('')}</div>`;
  },

  family(g, key) {
    const st = g.state, F = FAMILIES[key], f = st.families[key], b = st.dogs.bublik;
    const facts = [...F.facts, ...F.questions.filter((_, i) => f.asked.includes(i)).map((q) => q.fact), ...(f.followed ? [F.meet.follow.fact] : [])];
    const mark = { good: 'check', bad: 'cross', warn: 'question' };
    const fixed = f.flags.drumsFixed;
    const factHtml = facts.map((x) => { const known = !x.habit || b.habits.includes(x.habit); const v = x.t === 'Дома барабанная установка' && fixed ? 'warn' : x.v; return `<li class="fact ${v}"><i>${icon(mark[v])}</i><span>${x.t}${x.habit && known ? `<em>${DOG_INFO.bublik.habits[x.habit].title}</em>` : x.habit ? '<em class="dim">Связано с привычкой, которую вы ещё не открыли</em>' : ''}</span></li>`; }).join('');
    const sure = Math.min(5, 1 + f.asked.length + (f.met ? 1 : 0));
    return `<div class="fp-hero"><button class="round-btn" data-do="back:families">${icon('back')}</button><div class="fp-port">${personPortrait(key)}</div><div><h1>${F.title}</h1><p>${F.sub}</p><span>${icon('shelter')} ${F.home}</span></div></div>
      <div class="dc-body">
        <p class="dc-story">${F.about}</p>
        <h4 class="sec">Что вы узнали</h4><ul class="facts">${factHtml}</ul>
        <h4 class="sec">Спросить</h4>
        <div class="questions">${F.questions.map((q, i) => `<button class="q ${f.asked.includes(i) ? 'asked' : ''}" data-do="ask:${i}">${icon('question')}<span>${q.q}</span></button>${f.asked.includes(i) && f.last === i ? `<div class="answer fresh">${q.a}</div>` : ''}`).join('')}</div>
        ${f.met ? `<div class="meet-story"><h4 class="sec">Пробная встреча</h4><p>${F.meet.text}</p><p>${F.meet.text2}</p>${f.followed ? `<div class="answer">${F.meet.follow.a}</div>` : `<button class="q" data-do="follow">${icon('question')}<span>${F.meet.follow.q}</span></button>`}</div>` : `<button class="cta soft" data-do="meet">${icon('walk')}<span>Устроить пробную встречу</span></button>`}
        <div class="sure"><span>Насколько вы уверены</span><div>${Array.from({ length: 5 }, (_, i) => `<i class="${i < sure ? 'on' : ''}">${icon('paw')}</i>`).join('')}</div></div>
        <button class="cta ${f.met ? '' : 'disabled'}" data-do="${f.met ? 'adopt:' + key : ''}">${icon('families')}<span>${f.met ? (key === 'marina' ? 'Доверить им Бублика' : 'Доверить Бублика') : 'Сначала устройте встречу'}</span></button>
      </div>`;
  },

  stories(g) {
    const st = g.state, seg = st.seen.seg || 'album';
    const chap = st.album.length ? (st.step === 'free' ? 3 : 2) : ['intro', 'meet', 'feed', 'bed', 'sleep', 'weeds', 'trust'].includes(st.step) ? 1 : 2;
    let body = '';
    if (seg === 'album') {
      body = st.album.length ? st.album.map((a) => {
        const F = FAMILIES[a.family], L = F.letter(st.families[a.family] ? st.families[a.family].flags : {});
        return `<div class="album-page"><div class="polaroid tilt-l"><div class="pol-img" style="${dogBg(a.dog)}">${dogPortrait(a.dog, 'happy')}</div><span>${DOGS[a.dog].name}. Снимок Лизы</span></div>
          <div class="album-text"><h3>${DOGS[a.dog].name}</h3><ul class="timeline"><li><b>День 1</b>Пришёл к воротам под дождём</li><li><b>День ${a.day}</b>Уехал домой: ${F.title}</li>${a.letter ? `<li><b>Письмо</b>«${L.text.split('\n\n')[1].slice(0, 70)}…»</li>` : '<li class="dim"><b>Письмо</b>Ещё в пути</li>'}</ul>
          <div class="album-habits">${a.habits.map((h) => `<i title="${DOG_INFO[a.dog].habits[h].title}">${icon(DOG_INFO[a.dog].habits[h].icon)}</i>`).join('')}</div>
          <div class="row">${a.letter ? `<button class="chip" data-do="letter">${icon('mail')}<span>Перечитать письмо</span></button>` : ''}<button class="chip" data-do="sharePhoto:${a.dog}">${icon('share')}<span>Отправить другу</span></button></div></div></div>`;
      }).join('') : `<div class="empty-art">${albumArt()}<h3>Альбом пока пуст</h3><p>Здесь будут храниться истории тех, кто нашёл дом: фотографии, письма и открытки. Первая страница ждёт Бублика.</p></div>`;
    } else if (seg === 'chapters') {
      body = `<div class="chapters">${CHAPTERS.map((c) => `<div class="chapter ${c.n < chap ? 'done' : c.n === chap ? 'now' : 'locked'}"><i>${c.n < chap ? icon('check') : c.n === chap ? c.n : icon('lock')}</i><div><b>Глава ${c.n}. ${c.title}</b><p>${c.n <= chap ? c.text : c.n <= 3 ? c.text : 'История ещё не дописана.'}</p>${c.n === 3 && chap === 3 ? '<em>Скоро</em>' : ''}</div></div>`).join('')}</div>`;
    } else {
      body = `<div class="notebook">${NOTEBOOK.map((p, i) => (st.pages.includes(p.unlock) ? `<div class="nb-page ${i % 2 ? 'tilt-r' : 'tilt-l'}"><h3>${p.title}</h3><p>${p.text.replace(/\n\n/g, '</p><p>')}</p></div>` : `<div class="nb-page locked"><h3>${icon('lock')}</h3><p>Страница слиплась от сырости. Может быть, позже.</p></div>`)).join('')}</div>`;
    }
    return `${head('Истории', 'Память приюта')}
      <div class="seg">${[['album', 'Альбом'], ['chapters', 'Главы'], ['notebook', 'Записная книжка']].map(([k, l]) => `<button class="${seg === k ? 'on' : ''}" data-do="seg:${k}">${l}</button>`).join('')}</div>${body}`;
  },

  develop(g) {
    const st = g.state;
    const level = st.rep >= 40 ? ['Дом надежды', 60] : st.rep >= 20 ? ['Приют с добрым именем', 40] : st.rep >= 8 ? ['Место, о котором говорят', 20] : ['Заброшенный двор', 8];
    return `${head('Развитие приюта', level[0])}
      <div class="rep-card"><div>${icon('rep')}<b>${st.rep}</b><span>репутация</span></div><div class="tbar rep"><i style="width:${Math.min(100, (st.rep / level[1]) * 100)}%"></i></div><p>До следующей ступени: ${Math.max(0, level[1] - st.rep)}. Репутация растёт от заботы, а не от скорости.</p></div>
      ${!st.build.clean ? `<div class="note-card">${icon('leaf')}<p>Сначала расчистите двор от бурьяна. Потом можно будет строить.</p></div>` : ''}
      <h4 class="sec">Обустройство</h4>
      <div class="ups">${UPGRADES.map((u) => { const done = st.build[u.key], can = st.build.clean && st.coins >= u.cost; return `<div class="up ${done ? 'done' : ''}"><i>${icon(u.icon)}</i><div><b>${u.title}</b><p>${u.text}</p></div>${done ? `<span class="up-done">${icon('check')}</span>` : `<button class="price ${can ? '' : 'cant'}" data-do="${st.build.clean ? 'buy:' + u.key : ''}">${icon('coin')}${u.cost}</button>`}</div>`; }).join('')}</div>
      <h4 class="sec">Цвет крыши</h4>
      <div class="paints">${Object.keys(PAINTS).map((p) => `<button class="${st.paint === p ? 'on' : ''}" data-do="paint:${p}"><i style="background:${PAINTS[p].roof}"><b style="background:${PAINTS[p].trim}"></b></i><span>${PAINT_NAMES[p]}</span></button>`).join('')}</div>
      <h4 class="sec">Впереди</h4>
      <div class="ups">${LOCKED_UPGRADES.map((u) => `<div class="up locked"><i>${icon('lock')}</i><div><b>${u.title}</b><p>${u.text}</p></div><span class="up-need">${u.need}</span></div>`).join('')}</div>
      <h4 class="sec">Друзья</h4>
      <div class="friends-card">${icon('friends')}<div><b>Позовите друга в гости</b><p>Скоро друзья смогут навещать приют, помогать с уходом и передавать подарки.</p></div><button class="chip" data-do="share">${icon('share')}<span>Позвать</span></button></div>
      <button class="link" data-do="reset">Начать историю заново</button>`;
  },

  house(g) {
    const st = g.state, night = st.phase === 'night' || st.weather === 'rain';
    const page = NOTEBOOK.filter((p) => st.pages.includes(p.unlock)).slice(-1)[0];
    return `${head('Дом', night ? 'В окнах горит свет' : 'Чайник ещё тёплый')}
      <div class="nb-page tilt-l"><h3>${page.title}</h3><p>${page.text.replace(/\n\n/g, '</p><p>')}</p></div>
      <div class="house-acts">
        <button class="cta" data-do="sleep">${icon('bed')}<span>Лечь спать до утра</span></button>
        ${st.phase !== 'night' && st.weather !== 'rain' ? `<button class="cta soft" data-do="waitEve">${icon('sunset')}<span>Выпить чаю и подождать</span></button>` : ''}
      </div>
      <p class="hint-line">Новый день приносит пожертвования, новости и свежие силы подопечным. Пока вас нет, с собаками ничего плохого не случится.</p>`;
  },
};

function emptyArt() {
  return `<svg viewBox="0 0 240 150"><defs><linearGradient id="ea1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8E7CF"/><stop offset="1" stop-color="#CDA5AC"/></linearGradient></defs><rect width="240" height="150" rx="26" fill="url(#ea1)"/><circle cx="178" cy="46" r="22" fill="#FFF6DC" opacity=".9"/><path d="M0 110 C50 86 90 104 130 92 C170 80 200 96 240 84 V150 H0 Z" fill="#A3B29A"/><path d="M0 126 C60 108 120 126 240 106 V150 H0 Z" fill="#727E65" opacity=".7"/><g transform="translate(78 62)"><path d="M0 40 V16 L26 0 L52 16 V40 Z" fill="#FBF6EC"/><path d="M-6 18 L26 -3 L58 18" fill="none" stroke="#C9826B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="19" y="20" width="14" height="20" rx="7" fill="#C9826B"/><rect x="36" y="18" width="9" height="9" rx="2" fill="#FFD98A"/></g><g transform="translate(150 92) scale(.42)">${dogSVG('bublik', 'sit')}</g></svg>`;
}
function albumArt() {
  return `<svg viewBox="0 0 240 150"><rect width="240" height="150" rx="26" fill="#E9DCC8"/><g transform="rotate(-6 90 80)"><rect x="46" y="28" width="92" height="104" rx="6" fill="#FBF6EC"/><rect x="54" y="36" width="76" height="68" rx="3" fill="#D8C3A6"/><path d="M70 116 h44" stroke="#B9A88E" stroke-width="3" stroke-linecap="round"/></g><g transform="rotate(7 160 80)"><rect x="118" y="34" width="92" height="104" rx="6" fill="#FBF6EC"/><rect x="126" y="42" width="76" height="68" rx="3" fill="#CDA5AC" opacity=".6"/><g transform="translate(164 76)" color="#fff" opacity=".9"><g transform="translate(-14 -14) scale(1.2)">${icon('paw').replace('<svg', '<g').replace('</svg>', '</g>').replace(/viewBox="[^"]*"/, '')}</g></g></g></svg>`;
}

// dog pop-up card above the yard
export function dogPop(game, a) {
  const el = $('#pop');
  if (!game || !a) { el.classList.remove('show'); return; }
  const d = game.state.dogs[a.key], lv = trustLevel(d.trust);
  const state = a.pose === 'sleep' ? 'спит' : a.walking ? 'гуляет' : a.pose === 'sit' ? 'наблюдает' : 'рядом';
  el.innerHTML = `<div class="pop-card"><div class="pop-port" style="${dogBg(a.key)}">${dogPortrait(a.key, a.pose === 'sleep' ? 'sleepy' : lv.mood)}</div>
    <div class="pop-info"><h3>${DOGS[a.key].name}</h3><span>${lv.name} · ${state}</span>${trustBar(d.trust)}</div>
    <div class="pop-acts"><button class="mini-btn accent" data-p="care">${icon('hand')}<span>Уход</span></button><button class="mini-btn" data-p="card">${icon('eye')}<span>Карточка</span></button></div></div>`;
  el.classList.add('show');
  el.onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; haptic.tap(); el.classList.remove('show'); if (b.dataset.p === 'care') game.openCare(a.key); else { game.tab = 'dogs'; game.nav(); openSheet(game, 'dog', a.key); } };
  clearTimeout(dogPop.t); dogPop.t = setTimeout(() => el.classList.remove('show'), 7000);
}
