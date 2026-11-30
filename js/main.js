// Shelter: game state, story flow and the glue between all screens.
import { Stage } from './stage.js';
import { World, Weather, makeGrain, SPOTS } from './world.js';
import { WEEDS, iso } from './art/scene.js';
import { DOGS } from './art/dog.js';
import { icon } from './art/icons.js';
import { personPortrait, PEOPLE } from './art/people.js';
import { initPlatform, loadSave, save, haptic, sound, setChrome, startParam } from './platform.js';
import { INTRO, FIRST_MEET, QUESTS, DIALOGS, EVENTS, PHASES, PHASE_NAMES, SEASON_NAMES, DOG_INFO, trustLevel } from './data.js';
import { openCare } from './care.js';
import { openSheet, closeSheet, dogPop } from './ui.js';
import { photoScene, farewellScene, letterScene } from './scenes.js';
import { chapterMixin } from './chapters.js';
import { CASES, byG } from './story.js';

const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const debug = new URLSearchParams(location.search);

const fresh = () => ({
  v: 1, step: 'intro', day: 1, phase: 'night', weather: 'rain', season: 'autumn',
  coins: 40, supplies: 6, rep: 0, build: {}, paint: 'terracotta', weeds: [],
  dogs: {}, quest: null, pages: [0], events: [], album: [], families: {}, photo: null, mail: null, sound: true, seen: {}, tab: 'shelter',
  chapter: 1, fam: {}, unlock: {}, mailQueue: [], finds: 0,
});
const newDog = (trust = 0) => ({ trust, habits: [], patience: 5, fed: 0, used: {}, day0: 1 });

export const game = {
  state: fresh(), stage: null, world: null, weather: null, busy: false, phaseT: 0,

  async start() {
    initPlatform();
    const saved = debug.has('new') ? null : await loadSave();
    if (saved && saved.v === 1) this.state = { ...fresh(), ...saved };
    if (debug.get('step')) this.debugJump(debug.get('step'));
    this.migrate();
    const st = this.state;
    sound.on = st.sound !== false;
    $('#grain').style.backgroundImage = `url(${makeGrain()})`;
    this.stage = new Stage($('#stage'));
    this.stage.timeName = this.timeKey();
    this.stage.render(this.sceneState());
    this.world = new World(this.stage, {
      onDogTap: (a) => this.dogTap(a), isNight: () => this.state.phase === 'night', isRain: () => this.state.weather === 'rain',
      onMeet: (a, b) => this.onMeet(a, b),
      isTired: (k) => { const d = this.state.dogs[k]; return !!d && !d.hidden && !d.adopted && !d.gone && d.patience <= 0; },
    });
    this.weather = new Weather($('#weather'));
    this.weather.onThunder = () => this.thunder();
    this.syncActors(); this.syncAtmosphere(true);
    this.nav(); this.hud(); this.quest();
    this.initZoom(); this.markWeeds();
    this.stage.svg.addEventListener('click', (e) => this.worldTap(e));
    document.addEventListener('pointerdown', () => sound.ensure(), { once: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) save(this.state); });
    setInterval(() => this.tick(), 1000);
    await wait(900);
    $('#splash').classList.add('gone'); setTimeout(() => $('#splash').remove(), 900);
    if (st.step === 'intro') this.intro(); else { await wait(500); this.world.greet(); this.resume(); }
    this.welcomeBack();
  },

  // ── helpers ──
  save() { save(this.state); },
  timeKey() { return this.state.weather === 'rain' ? 'rain' : this.state.phase; },
  sceneState() { const s = this.state; return { season: s.season, paint: s.paint, build: s.build, weeds: s.weeds, dark: s.step === 'intro' || s.step === 'meet' }; },
  rerender() { this.stage.render(this.sceneState(), true); this.world.reattach(); this.mailFlag(); this.markWeeds(); },
  // The last weeds can hide behind a dog or the fence: point at them with markers that are always on top.
  markWeeds() {
    const st = this.state, fx = this.stage.fx; if (!fx) return;
    fx.querySelectorAll('.weed-mark').forEach((m) => m.remove());
    if (st.step !== 'weeds' || st.build.clean) return;
    const left = WEEDS.map((_, i) => i).filter((i) => !(st.weeds || []).includes(i));
    if (left.length > 4) return;
    for (const i of left) {
      const [x, y] = iso(WEEDS[i][0], WEEDS[i][1]);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'weed-mark'); g.setAttribute('data-weedmark', i); g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = '<circle r="15" cy="-6" fill="transparent"/><g class="weed-mark-in"><ellipse cx="0" cy="0" rx="9" ry="4.500" fill="none" stroke="#FFF6DC" stroke-width="1.600"/><path d="M0 -21 l-4.500 -6 h9 Z" fill="#FFF6DC"/><circle cx="0" cy="-30" r="2.200" fill="#FFF6DC"/></g>';
      fx.appendChild(g);
    }
  },
  initZoom() {
    const host = this.stage.host, svg = this.stage.svg, pts = new Map(), MAX = 1.35, cl = (v, a, b) => Math.max(a, Math.min(b, v));
    let z = 1, tx = 0, ty = 0, d0 = 0, z0 = 1, travel = 0; this.dragged = false;
    const apply = () => { const r = host.getBoundingClientRect(), mx = r.width * (z - 1) / 2, my = r.height * (z - 1) / 2; tx = cl(tx, -mx, mx); ty = cl(ty, -my, my); svg.style.transform = z > 1.004 ? `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${z.toFixed(3)})` : ''; };
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    host.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { travel = 0; this.dragged = false; } if (pts.size === 2) { d0 = dist(); z0 = z; this.dragged = true; } });
    host.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size >= 2) { z = cl(z0 * dist() / (d0 || 1), 1, MAX); tx += dx / 2; ty += dy / 2; apply(); }
      else if (z > 1.004) { travel += Math.abs(dx) + Math.abs(dy); if (travel > 8) this.dragged = true; tx += dx; ty += dy; apply(); }
    });
    const up = (e) => { pts.delete(e.pointerId); if (z < 1.04) { z = 1; tx = ty = 0; apply(); } };
    host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); host.addEventListener('pointerleave', up);
    host.addEventListener('wheel', (e) => { e.preventDefault(); z = cl(z - e.deltaY * 0.002, 1, MAX); apply(); }, { passive: false });
    // a pinch or a pan must not count as a tap on the yard
    host.addEventListener('click', (e) => { if (this.dragged) { e.stopPropagation(); e.preventDefault(); this.dragged = false; } }, true);
  },
  syncActors() {
    const st = this.state;
    for (const key of Object.keys(st.dogs)) {
      const d = st.dogs[key];
      if (d.adopted || d.gone) { this.world.remove(key); continue; }
      if (!this.world.get(key)) {
        const sp = SPOTS[key] || SPOTS.bublik;
        if (d.hidden) { const a = this.world.add(key, 9.35, 3.1, { locked: true, mood: 'scared' }); this.world.face(a, -1); this.world.setPose(a, 'sit'); } else this.world.add(key, sp.sit[0], sp.sit[1]);
        if (key === 'chip') this.world.add('dale', sp.sit[0] + 0.7, sp.sit[1] + 0.4);
        if (!d.hidden && d.patience <= 0) { this.world.rest(this.world.get(key), true); if (key === 'chip') this.world.rest(this.world.get('dale'), true); }
      }
    }
  },
  syncAtmosphere(instant) {
    const st = this.state, key = this.timeKey();
    this.stage.setTime(key, instant);
    this.weather.set(st.weather === 'rain' ? 'rain' : st.season === 'winter' && st.day % 2 === 0 ? 'snow' : 'clear', st.phase, st.season);
    sound.setMood(key);
    this.stage.svg.classList.toggle('windy', st.weather === 'rain');
    setChrome({ morning: '#BFD6DF', day: '#A9CBDA', sunset: '#8E86A8', night: '#232846', rain: '#4E566F' }[key]);
    this.mailFlag();
  },
  mailFlag() { const m = this.stage.svg.querySelector('#mailbox'); if (m) m.classList.toggle('has-mail', !!this.state.mail); },

  // ── HUD ──
  hud() {
    const st = this.state, key = this.timeKey();
    const ic = { morning: 'morning', day: 'sun', sunset: 'sunset', night: 'moon', rain: 'rain' }[key];
    $('#hud').innerHTML = `
      <button class="pill pill-day" data-act="house">${icon(ic)}<span><b>День ${st.day}</b><i>${PHASE_NAMES[st.phase]} · ${SEASON_NAMES[st.season]}</i></span></button>
      <div class="pill pill-res"><span title="Монеты">${icon('coin')}<b id="resCoins">${st.coins}</b></span><span title="Припасы">${icon('supplies')}<b>${st.supplies}</b></span><span title="Репутация">${icon('rep')}<b>${st.rep}</b></span></div>
      <button class="round-btn glass" data-act="sound" aria-label="Звук">${icon(st.sound === false ? 'sound_off' : 'sound_on')}</button>`;
  },
  quest() {
    const st = this.state, el = $('#quest'), b = st.dogs.bublik;
    let q = st.step === 'free' ? this.chapterQuest() : QUESTS[st.quest];
    if (st.step === 'trust' && b) {
      const ok = b.trust >= 60 && b.habits.length >= 4;
      if (ok && !st.dogs.starik) q = { text: 'Бублик вам доверяет', hint: 'Нажмите на дом и ложитесь спать. Утро принесёт новости' };
      else if (!ok) q = { text: 'Завоюйте доверие Бублика', hint: `Доверие ${Math.min(b.trust, 60)} из 60, привычки ${Math.min(b.habits.length, 4)} из 4. Ухаживайте и пробуйте разное` };
    }
    if (st.step === 'weeds') { const left = WEEDS.length - (st.weeds || []).length; q = { text: 'Расчистите двор от бурьяна', hint: left <= 4 ? `Осталось: ${left}. Они отмечены стрелками` : left < WEEDS.length ? `Осталось: ${left}` : 'Нажимайте на сорняки' }; }
    if (st.step === 'letterWait') q = { text: 'Ждём вестей от Бублика', hint: 'Письмо придёт утром. Нажмите на дом, чтобы лечь спать' };
    if (!q) { el.classList.remove('show'); return; }
    el.innerHTML = `<span class="quest-dot"></span><div><b>${q.text}</b><i>${q.hint}</i></div>`;
    el.classList.add('show'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  },
  setQuest(q) { this.state.quest = q; this.quest(); this.save(); },
  nav() {
    const tabs = [['shelter', 'Приют'], ['dogs', 'Собаки'], ['families', 'Семьи'], ['stories', 'Истории'], ['develop', 'Развитие']];
    const badge = { families: this.matching().length > 0, stories: this.state.seen.newStory, dogs: this.residents().some((k) => this.state.dogs[k].stage === 'ready'), develop: false };
    $('#nav').innerHTML = tabs.map(([k, l]) => `<button class="nav-btn ${k === (this.tab || 'shelter') ? 'on' : ''}" data-tab="${k}">${icon(k)}<span>${l}</span>${badge[k] ? '<em></em>' : ''}</button>`).join('');
  },
  setTab(k) {
    haptic.tick(); sound.ui('tap');
    this.tab = k; this.nav(); dogPop(null); this.clearToasts();
    if (k === 'shelter') closeSheet(); else { if (k === 'stories') this.state.seen.newStory = false; openSheet(this, k); }
  },

  toast(o) {
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = `<div class="toast-ic">${o.who ? personPortrait(o.who, { round: true }) : `<span>${icon(o.icon || 'paw')}</span>`}</div><div><b>${o.title}</b>${o.text ? `<p>${o.text}</p>` : ''}${o.reward ? `<div class="toast-rw">${this.rewardHtml(o.reward)}</div>` : ''}</div>`;
    const box = $('#toasts'); while (box.children.length > 1) box.firstElementChild.remove();
    box.appendChild(el); sound.ui('open'); haptic.soft();
    const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 400); };
    el.onclick = kill; setTimeout(kill, o.ms || 6500);
  },
  clearToasts() { document.querySelectorAll('.toast').forEach((t) => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }); },
  rewardHtml(r) { return Object.entries(r).map(([k, v]) => `<span>${icon(k === 'coins' ? 'coin' : k)}+${v}</span>`).join(''); },
  give(r) { for (const k in r) this.state[k] = (this.state[k] || 0) + r[k]; this.hud(); this.save(); },

  // ── narration ──
  narrate(lines) {
    return new Promise((resolve) => {
      const el = $('#story'); let i = 0; this.busy = true; document.body.classList.add('in-story'); dogPop(null);
      const show = () => {
        const l = lines[i];
        if (!l) { el.classList.remove('show'); document.body.classList.remove('in-story'); this.busy = false; el.onclick = null; setTimeout(() => { el.innerHTML = ''; resolve(); }, 350); return; }
        if (l.run) l.run();
        const who = l.who && l.who !== 'narr' && l.who !== 'me' ? PEOPLE[l.who] : null;
        el.innerHTML = `<div class="cap ${who ? 'cap-talk' : ''} ${l.who === 'me' ? 'cap-me' : ''} ${l.note ? 'cap-note' : ''}">
          ${who ? `<div class="cap-port">${personPortrait(l.who, { round: true })}</div><div class="cap-name">${who.name}</div>` : ''}${l.who === 'me' ? '<div class="cap-name">Вы</div>' : ''}
          <p>${l.text}</p><span class="cap-next">${icon('next')}</span></div>`;
        el.classList.add('show'); sound.ui('soft');
      };
      el.onclick = () => { haptic.tick(); i++; show(); };
      show();
    });
  },
  choose(title, text, choices) {
    return new Promise((resolve) => {
      const el = $('#story'); this.busy = true; document.body.classList.add('in-story');
      el.innerHTML = `<div class="cap cap-choice"><h3>${title}</h3><p>${text}</p><div class="choices">${choices.map((c, i) => `<button data-i="${i}"><span>${c.label}</span>${icon('next')}</button>`).join('')}</div></div>`;
      el.classList.add('show');
      el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; haptic.tap(); sound.ui('tap'); el.onclick = null; el.classList.remove('show'); document.body.classList.remove('in-story'); this.busy = false; resolve(choices[+b.dataset.i]); };
    });
  },

  // ── story: chapter 1 ──
  async intro() {
    const st = this.state;
    await wait(700);
    await this.narrate(INTRO.slice(0, 4));
    // Bublik appears at the gate
    st.dogs.bublik = newDog(0);
    const a = this.world.add('bublik', 11.6, 5.2, { locked: true, mood: 'scared' });
    this.world.face(a, -1); this.world.setPose(a, 'sit');
    await this.narrate([INTRO[4]]);
    st.step = 'meet';
    const c = await this.choose(FIRST_MEET.title, FIRST_MEET.text, FIRST_MEET.choices);
    a.mood = 'calm'; this.world.goTo(a, 6.4, 6.3, (b) => { this.world.setPose(b, 'sit'); this.world.react(b, 'shake', 1100); this.world.bubble(b, 'drop'); });
    a.locked = false; this.world.update(0); a.locked = true; // start moving
    const walk = setInterval(() => { a.locked = false; this.world.update(0.05); a.locked = true; if (a.mode !== 'walk') clearInterval(walk); }, 50);
    await this.narrate([{ text: c.after }, { text: FIRST_MEET.end }]);
    clearInterval(walk); a.locked = true; a.x = 6.4; a.y = 6.3; a.walking = false; a.mode = 'idle'; this.world.setPose(a, 'sit'); this.world.place(a); this.world.setClass(a);
    this.addTrust('bublik', c.trust, true);
    st.step = 'feed'; this.rerender();
    this.setQuest('feed');
    this.toast({ icon: 'dogs', title: 'У вас первый подопечный', text: 'Бублик замёрз и голоден. Нажмите на него.' });
  },

  resume() {
    const st = this.state;
    if (st.step === 'meet') { st.step = 'intro'; st.dogs = {}; this.world.remove('bublik'); this.intro(); return; }
    if (['feed', 'bed', 'sleep'].includes(st.step)) { const a = this.world.get('bublik'); if (a) a.locked = st.step === 'feed'; }
    this.quest();
    if (st.step === 'free' && !st.seen.ch3) this.chapterMorning();
  },
  welcomeBack() {
    const st = this.state, today = new Date().toISOString().slice(0, 10);
    const sp = startParam();
    if (sp && sp.startsWith('gift') && sp !== 'gift' + st.code && !st.seen['sp_' + sp] && st.step !== 'intro') { st.seen['sp_' + sp] = 1; const r = { supplies: 3, coins: 15 }; this.give(r); setTimeout(() => this.toast({ icon: 'gift', title: 'Подарок от друга', text: 'Кто-то из друзей передал приюту гостинец. Собаки уже обнюхали пакет.', reward: r, ms: 8000 }), 2500); }
    if (st.lastReal && st.lastReal !== today && st.step !== 'intro') { const r = { supplies: 2, coins: 8 }; this.give(r); setTimeout(() => this.toast({ icon: 'heart', title: 'С возвращением', text: 'Пока вас не было, всё было хорошо. Вас ждали.', reward: r, ms: 7000 }), 1200); }
    st.lastReal = today; this.save();
  },

  onFed(key) {
    const st = this.state;
    if (key === 'bublik' && st.step === 'feed') { st.step = 'bed'; this.setQuest('bed'); }
  },
  async afterCare(key) {
    const st = this.state, a = this.world.get(key);
    if (a) { a.locked = false; a.timer = 1.5; }
    // a dog that fell asleep indoors is found asleep at its spot, not running around
    if (a && this.world.isTired(a)) { this.world.rest(a, true); const dl = key === 'chip' && this.world.get('dale'); if (dl) this.world.rest(dl, true); }
    this.hud();
    if (st.step === 'bed' && !st.seen.bedHint) { st.seen.bedHint = true; await wait(500); this.toast({ icon: 'bed', title: 'Бублик сыт', text: 'Теперь ему нужно место для сна. Нажмите на будку.' }); }
    this.checkProgress(true); this.quest();
  },

  async makeBed() {
    const st = this.state, a = this.world.get('bublik');
    await this.narrate([
      { text: 'В будке нашлось старое одеяло в клетку. Вы вытряхнули его, постелили и отошли.' },
      { run: () => { a.locked = false; this.world.goTo(a, 3.4, 6.6, (b) => { this.world.react(b, 'sniff', 1800); b.locked = true; }); }, text: 'Бублик подошёл. Вежливо заглянул внутрь. Понюхал одеяло.' },
      { run: () => { a.locked = false; this.world.goTo(a, 3.75, 5.15, (b) => { this.world.face(b, 1); this.world.setPose(b, 'sleep'); b.locked = true; }); }, text: 'Потом посмотрел на будку, на вас, на дверь. И лёг на коврик у порога.' },
      { text: 'Ладно. Одеяло переезжает к двери.' },
    ]);
    this.discover('bublik', 'near'); this.addTrust('bublik', 5);
    st.step = 'sleep'; this.setQuest('sleep');
  },

  async sleep() {
    const st = this.state;
    closeSheet(); dogPop(null);
    const veil = document.createElement('div'); veil.className = 'veil'; veil.innerHTML = `<div><i>${icon('moon')}</i><h2>Ночь проходит</h2><p>${st.day === 1 ? 'Дождь стучит по крыше. У порога кто-то вздыхает во сне.' : 'В приюте тихо. Горит одно окно.'}</p></div>`;
    $('#app').appendChild(veil); await wait(50); veil.classList.add('show');
    await wait(2400);
    this.newDay();
    await wait(600); veil.classList.remove('show'); setTimeout(() => veil.remove(), 900);
    await wait(900);
    this.morning();
  },

  newDay() {
    const st = this.state;
    st.day++; st.phase = 'morning'; this.phaseT = 0;
    st.weather = st.chapter >= 3 && st.season !== 'winter' && Math.random() < 0.14 ? 'rain' : 'clear';
    for (const k in st.dogs) { st.dogs[k].patience = 5; st.dogs[k].fed = 0; st.dogs[k].used = {}; }
    this.world.actors.forEach((a) => { a.locked = false; a.timer = Math.random() * 2; });
    this.syncAtmosphere(true); this.hud(); this.save();
  },

  async morning() {
    const st = this.state;
    const gift = { coins: 10 + Math.min(20, st.rep), supplies: 3 };
    if (st.step === 'sleep') {
      st.step = 'weeds'; this.rerender();
      await this.narrate([{ text: 'Утро. Дождь кончился. Бублик сидит у двери с видом существа, которое тут жило всегда.' }, ...DIALOGS.mikhalych1]);
      this.setQuest('weeds'); this.unlockPage(1);
      return;
    }
    this.give(gift);
    this.toast({ icon: 'gift', title: 'Утренние пожертвования', text: 'На калитке висел пакет. Городок маленький, но внимательный.', reward: gift });
    if (st.step === 'trust' && st.day >= 3 && !st.dogs.starik) { await wait(1200); await this.starikArrives(); return; }
    if (st.step === 'letterWait') { st.mail = 'bublik'; st.step = 'letter'; this.mailFlag(); this.setQuest('letter'); return; }
    this.checkProgress(true);
    await this.chapterMorning();
  },

  async starikArrives() {
    const st = this.state;
    st.dogs.starik = newDog(30);
    const a = this.world.add('starik', 10.6, 5.2, { locked: true });
    this.world.face(a, -1);
    const lines = DIALOGS.starikArrives.map((l, i) => (i === 4 ? { ...l, run: () => { a.locked = false; this.world.goTo(a, 7.7, 4.75, (b) => { this.world.face(b, -1); this.world.setPose(b, 'sleep'); b.timer = 14; }); const bub = this.world.get('bublik'); if (bub) this.world.goTo(bub, 6.9, 5.4, (b) => { this.world.setPose(b, 'sleep'); b.timer = 12; }); } } : l));
    await this.narrate(lines);
    this.discover('starik', 'bench'); this.unlockPage(3);
    this.toast({ icon: 'dogs', title: 'Старик вернулся домой', text: 'Его история впереди. А пока ему нужны покой и мягкая косточка.' });
    this.save();
  },

  // ── yard ──
  async pullWeed(i, el) {
    const st = this.state;
    if (st.weeds.includes(i)) return;
    st.weeds.push(i); haptic.tap(); sound.swish();
    el.classList.add('weed-out'); setTimeout(() => el.remove(), 380);
    const twin = this.stage.svg.querySelectorAll(`[data-weed="${i}"]`); twin.forEach((t) => t !== el && t.remove());
    if (st.step !== 'weeds') { this.save(); return; }
    const left = 12 - st.weeds.length;
    this.markWeeds();
    if (left > 0) { $('#quest i').textContent = left <= 4 ? `Осталось: ${left}. Они отмечены стрелками` : `Осталось: ${left}`; this.save(); return; }
    st.build.clean = true; st.step = 'trust'; this.give({ rep: 3 });
    await wait(450); this.rerender();
    const a = this.world.get('bublik');
    await this.narrate([{ text: 'Под бурьяном обнаружились дорожка, клумба и вполне приличный двор. Он просто ждал.' }, ...DIALOGS.sockFound.map((l, k) => (k === 1 ? { ...l, run: () => a && this.world.goTo(a, 8.2, 8.4, (b) => { this.world.face(b, -1); this.world.setPose(b, 'sit'); this.world.react(b, 'tilt', 4000); }) } : l))]);
    this.discover('bublik', 'socks'); this.addTrust('bublik', 4);
    this.setQuest('trust');
    this.toast({ icon: 'develop', title: 'Двор расчищен', text: 'Во вкладке «Развитие» теперь можно обустраивать приют.', reward: { rep: 3 } });
  },

  worldTap(e) {
    if (this.busy) return;
    const st = this.state;
    const mk = e.target.closest('[data-weedmark]');
    if (mk) { const el = this.stage.sortLayer.querySelector(`[data-weed="${mk.dataset.weedmark}"]`); if (el) this.pullWeed(+mk.dataset.weedmark, el); else mk.remove(); return; }
    const w = e.target.closest('[data-weed]');
    if (w && !w.closest('.tint')) { if (['weeds', 'trust', 'photo', 'family'].includes(st.step) || st.build.clean === undefined && st.step !== 'feed' && st.step !== 'bed' && st.step !== 'sleep') this.pullWeed(+w.dataset.weed, w); else this.toast({ icon: 'leaf', title: 'Бурьян подождёт', text: this.earlyHint(), ms: 4200 }); return; }
    const h = e.target.closest('[data-hot]');
    dogPop(null);
    if (!h) { const p = this.housePoint(e); if (p) this.hot('house'); return; }
    this.hot(h.dataset.hot);
  },
  housePoint(e) {
    // tap inside the house area
    const [x0, y0] = this.stage.toScreen(1.2, 4.2, 0), [x1] = this.stage.toScreen(6.2, 0.8, 0), [, yTop] = this.stage.toScreen(3.7, 2.5, 5.2);
    const r = this.stage.host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return x > x0 && x < x1 && y > yTop && y < y0 + 30;
  },
  // what to do next during the first evening, when the yard is still locked
  earlyHint() { return { feed: 'Сначала накормите Бублика. Нажмите на него и выберите «Кормить».', bed: 'Сначала устройте Бублику место для сна. Нажмите на будку.', sleep: 'Двор подождёт до утра. Нажмите на дом, чтобы лечь спать.' }[this.state.step] || 'Сначала позаботьтесь о госте.'; },
  hot(k) {
    const st = this.state; haptic.tap();
    if (k === 'house') {
      this.clearToasts();
      if (st.step === 'feed' || st.step === 'bed') return this.toast({ icon: 'bed', title: 'Спать пока рано', text: 'Гость ещё не устроен.', ms: 2600 });
      return openSheet(this, 'house');
    }
    if (k === 'kennel1' || k === 'kennel2') {
      if (st.step === 'bed') return this.makeBed();
      if (k === 'kennel2' && !st.build.kennel2) return this.toast({ icon: 'hammer', title: 'Вторая будка', text: 'Крыша прохудилась. Её можно восстановить во вкладке «Развитие».', ms: 3800 });
      return this.toast({ icon: 'shelter', title: 'Будка', text: st.dogs.bublik && !st.dogs.bublik.adopted ? 'Чисто, сухо и пусто. Бублик предпочитает коврик.' : this.residents().length > 1 ? 'Одеяло примято. Кто-то здесь всё-таки ночует.' : 'Чисто и сухо. Ждёт следующего гостя.', ms: 3200 });
    }
    if (k === 'mailbox') {
      if (st.mail) return this.openLetter();
      return this.toast({ icon: 'mail', title: 'Почтовый ящик', text: 'Пусто. Но флажок смазан, а это уже заявка на переписку.', ms: 3200 });
    }
    if (k === 'gate') {
      if (st.step === 'photo') return this.lizaPhoto();
      return this.toast({ icon: 'shelter', title: 'Ворота', text: st.build.fence ? 'Калитка закрывается. Нина Сергеевна была бы довольна.' : 'Калитка висит на одной петле. «Начни с неё».', ms: 3200 });
    }
    if (k === 'bowl') return this.toast({ icon: 'bowl', title: 'Миски', text: `Вода свежая. Припасов: ${st.supplies}.`, ms: 2600 });
    if (k === 'bench') return this.toast({ icon: 'leaf', title: 'Скамейка', text: 'Отсюда хорошо видно двор. Самое полезное занятие в приюте — смотреть.', ms: 3200 });
    if (k === 'garden') return this.toast({ icon: 'develop', title: 'Клумба', text: 'Бабочки оценили. Собаки тоже, но по-своему.', ms: 3000 });
    if (k === 'training') return this.toast({ icon: 'check', title: 'Площадка', text: 'Барьер, кольцо, конусы. Дрессировка открывается в карточке собаки.', ms: 3400 });
    if (k === 'warm') return this.toast({ icon: 'shelter', title: 'Тёплый вольер', text: 'Печка гудит. Внутри пахнет сеном и сухой шерстью.', ms: 3200 });
    if (k === 'vet') return this.toast({ who: 'anna', title: 'Кабинет Анны', text: 'Приём по утрам. Собаки заходят сами, что о многом говорит.', ms: 3400 });
  },

  dogTap(a) {
    if (this.busy) return;
    const st = this.state;
    haptic.tap();
    if (a.key === 'dale') a = this.world.get('chip') || a;
    if (a.visitor || !st.dogs[a.key] || st.dogs[a.key].adopted || st.dogs[a.key].gone) { this.world.bubble(a, 'heart'); if (a.pose !== 'sleep') this.world.react(a, 'hop', 650); sound.woof(true); return this.toast({ icon: 'heart', title: `${DOGS[a.key].name} в гостях`, text: 'Сытый, спокойный, с новым ошейником. Домашний.', ms: 3200 }); }
    if (st.dogs[a.key].hidden) return this.approachTen();
    sound.woof(true);
    if (a.pose !== 'sleep') { this.world.react(a, 'hop', 650); }
    this.world.bubble(a, a.pose === 'sleep' ? 'moon' : st.dogs[a.key].trust >= 50 ? 'heart' : 'note');
    if (st.step === 'feed' && a.key === 'bublik') { this.clearToasts(); return openCare(this, 'bublik'); }
    dogPop(this, a);
  },
  openCare(key) { if (this.state.dogs[key].hidden) { closeSheet(); this.tab = 'shelter'; this.nav(); return this.approachTen(); } dogPop(null); this.clearToasts(); closeSheet(); this.tab = 'shelter'; this.nav(); const a = this.world.get(key); if (a) a.locked = true; openCare(this, key); },
  onMeet(a, b) {
    const st = this.state;
    if (st.dogs.starik && !st.seen.friends && Math.random() < 0.5 && (a.key === 'bublik' || b.key === 'bublik') && !st.dogs.bublik.adopted) {
      st.seen.friends = true; const ev = EVENTS.find((e) => e.id === 'friends'); this.world.bubble(a, 'heart'); this.world.bubble(b, 'heart');
      this.toast({ icon: 'heart', title: ev.title, text: ev.text, reward: ev.reward }); this.give(ev.reward); st.events.push('friends');
    }
  },
  thunder() {
    const st = this.state;
    if (!['trust', 'photo', 'family', 'free'].includes(st.step)) return;
    for (const a of this.world.actors) {
      const d = st.dogs[a.key], info = DOG_INFO[a.key]; if (!d || a.locked || a.visitor || d.hidden || !info) continue;
      const fear = info.toys && info.toys.squeak === 'fear';
      if (fear) { this.world.react(a, 'scared', 2500); this.world.bubble(a, 'bang'); } else if (a.key === 'plusha') this.world.bubble(a, 'note');
      const h = (info.hmap || {}).thunder; if (h && !d.habits.includes(h)) this.discover(a.key, h);
    }
  },

  // ── trust and habits ──
  addTrust(key, n, silent) {
    const d = this.state.dogs[key]; if (!d || !n) return;
    const before = trustLevel(d.trust);
    d.trust = Math.max(0, Math.min(100, d.trust + n));
    const after = trustLevel(d.trust);
    if (after.at > before.at && !silent) setTimeout(() => this.toast({ icon: 'heart', title: `${this.dname(key)}: «${after.name}»`, text: { 25: 'Руки больше не под наблюдением. Это первый шаг.', 50: 'Теперь вас встречают у двери. Каждый раз, как в первый.', 75: 'Сон на спине, лапами вверх. Так спят только дома.' }[after.at] }), 1600);
    this.save();
  },
  discover(key, habit) {
    const d = this.state.dogs[key]; if (!d) return;
    if (!d.habits.includes(habit)) d.habits.push(habit);
    const h = DOG_INFO[key].habits[habit]; if (!h) return;
    this.toast({ icon: h.icon, title: `Привычка: ${h.title}`, text: h.text });
    this.save();
  },
  unlockPage(i) { const st = this.state; if (!st.pages.includes(i)) { st.pages.push(i); st.seen.newStory = true; this.nav(); this.save(); } },

  checkProgress(quiet) {
    const st = this.state, b = st.dogs.bublik;
    if (st.step === 'free') return this.checkArcs(quiet);
    if (st.step === 'trust' && b && b.trust >= 60 && b.habits.length >= 4 && st.dogs.starik) {
      st.step = 'photo'; st.chapter = 2; this.setQuest('photo'); this.unlockPage(2);
      if (!document.querySelector('#scene.show')) this.toast({ who: 'liza', title: 'У ворот кто-то с фотоаппаратом', text: 'Кажется, о Бублике узнали в городе. Нажмите на ворота.' });
      else st.seen.lizaPending = true;
    } else if (quiet && st.seen.lizaPending && st.step === 'photo') { st.seen.lizaPending = false; this.toast({ who: 'liza', title: 'У ворот кто-то с фотоаппаратом', text: 'Кажется, о Бублике узнали в городе. Нажмите на ворота.' }); }
  },

  // ── chapter 2 ──
  async lizaPhoto() {
    const st = this.state;
    await this.narrate(DIALOGS.lizaPhoto);
    const q = await photoScene(this);
    st.photo = q; this.give({ rep: 2 + q });
    await this.narrate(DIALOGS.lizaAfterPhoto);
    st.step = 'family'; st.families = { marina: { asked: [], flags: {} }, oleg: { asked: [], flags: {} }, vera: { asked: [], flags: {} } };
    this.setQuest('family'); this.nav();
    this.toast({ icon: 'families', title: 'Три семьи откликнулись', text: 'Откройте вкладку «Семьи». Расспросите каждого: вы знаете Бублика лучше всех.' });
  },
  async adopt(famKey, dog = 'bublik') {
    const st = this.state;
    if (dog !== 'bublik') return this.adoptDog(famKey, dog);
    closeSheet(); this.tab = 'shelter'; this.nav();
    await farewellScene(this, famKey);
    st.dogs.bublik.adopted = true; st.dogs.bublik.family = famKey; st.dogs.bublik.adoptDay = st.day;
    this.world.remove('bublik');
    st.album.push({ dog: 'bublik', family: famKey, day: st.day, day0: 1, photo: st.photo, habits: [...st.dogs.bublik.habits], trust: st.dogs.bublik.trust, letter: false, flags: { ...(st.families[famKey] || {}).flags } });
    st.step = 'letterWait'; st.phase = 'sunset'; this.syncAtmosphere(true);
    this.give({ rep: 10, coins: 30 }); st.seen.newStory = true; this.nav();
    this.setQuest('sleep'); this.hud();
    await wait(600);
    this.toast({ icon: 'stories', title: 'Глава 2 пройдена: «Первое прощание»', text: 'У Бублика появилась страница в альбоме. Коврик у двери пуст. Старик лежит рядом с ним.', reward: { rep: 10, coins: 30 }, ms: 9000 });
    const s = this.world.get('starik'); if (s) this.world.goTo(s, 4.6, 5.3, (b) => { this.world.face(b, -1); this.world.setPose(b, 'sleep'); b.timer = 30; });
  },
  async openLetter() {
    const st = this.state, key = st.mail === true ? 'bublik' : st.mail;
    const entry = st.album.find((a) => a.dog === key);
    if (!entry) { st.mail = null; this.mailFlag(); return; }
    await letterScene(this, entry);
    entry.letter = true; st.mail = null; this.mailFlag(); st.seen.newStory = true; this.nav();
    this.give({ rep: 5, coins: 20 });
    if (st.step === 'letter') {
      st.step = 'free'; st.chapter = 3;
      await wait(800);
      st.dogs.raketa = newDog(20); st.dogs.raketa.day0 = st.day;
      const a = this.world.add('raketa', 10.8, 5.2, { locked: true }); this.world.face(a, -1);
      await this.narrate([
        { text: 'Вы перечитываете письмо во второй раз, когда у ворот раздаётся звонкое «гав».' },
        { run: () => { a.locked = false; this.world.goTo(a, 6.5, 7.2, (b) => { this.world.react(b, 'hop', 700); }, true); }, text: 'Маленькая белая собака с рыжим ухом влетает во двор. В зубах у неё чужая тапочка. Старик открывает один глаз и закрывает обратно.' },
        { text: 'Похоже, вторая будка пустовать не будет.' },
      ]);
      await this.startCh3();
    }
    this.pumpMail(); this.quest(); this.save();
  },

  async openLetterAgain(dog = 'bublik') { const e = this.state.album.find((a) => a.dog === dog); if (e && !e.special) await letterScene(this, e); },

  // ── time ──
  tick() {
    const st = this.state;
    if (this.busy || document.hidden || document.querySelector('#scene.show') || ['intro', 'meet', 'feed', 'bed', 'sleep'].includes(st.step)) return;
    this.phaseT++;
    if (this.phaseT >= (debug.has('fast') ? 8 : 85) && st.phase !== 'night') this.nextPhase();
    if (this.phaseT % 40 === 20 && Math.random() < 0.55) this.randomEvent();
  },
  nextPhase(to) {
    const st = this.state; const i = PHASES.indexOf(st.phase);
    st.phase = to || PHASES[Math.min(3, i + 1)]; this.phaseT = 0;
    for (const k in st.dogs) { st.dogs[k].patience = Math.min(5, st.dogs[k].patience + 3); st.dogs[k].used = {}; }
    if (st.weather === 'rain' && st.step === 'free' && st.phase !== 'morning') st.weather = 'clear';
    this.syncAtmosphere(); this.hud(); this.save(); this.quest();
    if (st.phase === 'sunset' || st.phase === 'night') setTimeout(() => this.eveningBeat(), 900);
    if (st.phase === 'night') this.toast({ icon: 'moon', title: 'Наступила ночь', text: 'В окнах зажёгся свет. Собаки укладываются. Нажмите на дом, чтобы лечь спать.', ms: 5000 });
  },
  randomEvent() {
    const st = this.state;
    const pool = this.eventPool();
    if (!pool.length || st.step === 'weeds') return;
    const withHabit = pool.filter((e) => e.habit && !st.dogs[e.habit[0]].habits.includes(e.habit[1]));
    const ev = withHabit.length && Math.random() < 0.7 ? withHabit[(Math.random() * withHabit.length) | 0] : pool[(Math.random() * pool.length) | 0];
    st.events.push(ev.id); this.give(ev.reward);
    if (ev.page !== undefined) this.unlockPage(ev.page);
    this.toast({ who: ev.who, icon: 'paw', title: ev.title, text: ev.text, reward: ev.reward, ms: 8000 });
    if (ev.habit) setTimeout(() => { this.discover(ev.habit[0], ev.habit[1]); this.checkArcs(true); }, 3200);
  },

  buy(up) {
    const st = this.state;
    if (st.coins < up.cost || st.build[up.key]) return false;
    st.coins -= up.cost; st.build[up.key] = true; st.rep += up.rep;
    haptic.good(); sound.ui('good'); this.rerender(); this.hud(); this.quest(); this.save();
    return true;
  },
  paint(p) { this.state.paint = p; haptic.tap(); sound.ui('tap'); this.rerender(); this.save(); },

  debugJump(step) {
    const st = this.state = fresh();
    st.step = step; st.weather = 'clear'; st.phase = debug.get('phase') || 'day'; st.day = 3; st.build = { clean: true }; st.weeds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    st.dogs.bublik = { ...newDog(62), habits: ['near', 'socks', 'ear', 'loud'] }; st.dogs.starik = newDog(30); st.pages = [0, 1, 2, 3];
    if (step === 'trust') { st.dogs.bublik.trust = 40; st.dogs.bublik.habits = ['near', 'socks']; st.quest = 'trust'; }
    if (step === 'full') { st.step = 'trust'; st.build = { clean: 1, fence: 1, lantern: 1, bench: 1, garden: 1, kennel2: 1 }; st.quest = 'trust'; st.coins = 120; }
    if (step === 'photo') st.quest = 'photo';
    if (step === 'family') { st.quest = 'family'; st.photo = 3; st.families = { marina: { asked: [], flags: {} }, oleg: { asked: [], flags: {} }, vera: { asked: [], flags: {} } }; }
    if (step === 'letter') { st.dogs.bublik.adopted = true; st.dogs.bublik.family = debug.get('fam') || 'vera'; st.album = [{ dog: 'bublik', family: st.dogs.bublik.family, day: 4, photo: 3, habits: ['near', 'socks', 'ear', 'loud'], trust: 70, letter: false }]; st.mail = 'bublik'; st.quest = 'letter'; st.day = 5; st.phase = 'morning'; }
    if (/^ch\d/.test(step)) this.debugChapter(+step.slice(2));
    if (step === 'weeds') { st.build = {}; st.weeds = []; st.day = 2; delete st.dogs.starik; st.dogs.bublik = { ...newDog(20), habits: ['near'] }; st.quest = 'weeds'; st.phase = 'morning'; }
  },
  debugChapter(n) {
    const st = this.state, D = (t, h, o = {}) => ({ ...newDog(t), habits: h, day0: 5, ...o });
    st.step = 'free'; st.chapter = n; st.day = 6 + n * 3; st.quest = null; st.coins = 200; st.supplies = 12; st.rep = 20 + n * 6;
    st.build = { clean: 1, fence: 1, lantern: 1, bench: 1, garden: 1, kennel2: 1 }; st.pages = [0, 1, 2, 3];
    st.dogs = { bublik: { ...D(80, ['near', 'socks', 'ear', 'loud']), adopted: true, family: 'vera' }, starik: D(60, ['bench', 'back']) };
    st.album = [{ dog: 'bublik', family: 'vera', day: 4, day0: 1, photo: 3, habits: ['near', 'socks', 'ear', 'loud'], trust: 80, letter: true, flags: {} }];
    st.seen = { ch3: 1, ch3day: 5 }; st.unlock = { walk: 1, fetch: 1 }; st.season = { 3: 'autumn', 4: 'winter', 5: 'spring', 6: 'summer', 7: 'autumn', 8: 'autumn' }[n];
    const gone = (k, fam) => { st.dogs[k] = { ...D(80, Object.keys(DOG_INFO[k].habits).slice(0, 4)), adopted: true, family: fam }; st.album.push({ dog: k, family: fam, day: 8, day0: 5, photo: 3, habits: st.dogs[k].habits, trust: 80, letter: true, flags: {} }); };
    const rdy = debug.has('ready');
    if (n === 3) { st.dogs.raketa = D(rdy ? 66 : 30, rdy ? ['thief', 'ball', 'belly', 'run'] : ['thief']); st.dogs.ten = D(rdy ? 64 : 10, rdy ? ['quiet', 'hands', 'chin', 'follow'] : [], rdy ? {} : { hidden: true, shy: debug.has('shy') ? 3 : 0 }); st.seen.vetOpen = 1; }
    if (n >= 4) { gone('raketa', 'kira'); gone('ten', 'ilya'); st.seen.ch3end = 1; st.build.vet = 1; }
    if (n === 4 && !debug.has('start')) { st.dogs.klever = D(rdy ? 66 : 30, rdy ? ['swim', 'fast', 'pity', 'stairs'] : []); st.dogs.chip = D(rdy ? 66 : 30, rdy ? ['pair', 'squeak', 'alone', 'boss'] : ['pair']); st.build.training = 1; }
    if (n === 4 && debug.has('start')) st.chapter = 3;
    if (n >= 5) { gone('klever', 'oksana'); gone('chip', 'mironov'); st.seen.ch4end = 1; st.build.training = st.build.warm = 1; st.unlock.search = 1; }
    if (n === 5) { st.dogs.fox = D(rdy ? 66 : 30, rdy ? ['gifts', 'dig', 'neck', 'bone'] : ['gifts']); st.finds = debug.has('finds') ? 4 : 1; st.pages.push(5); if (rdy) { st.finds = 4; st.seen.stranger = 1; } }
    if (n >= 6) { gone('fox', 'grigory'); st.seen.ch5end = 1; st.seen.stranger = 1; st.finds = 4; st.pages.push(4, 5, 6, 7, 8); }
    if (n === 6) { st.dogs.plusha = D(rdy ? 66 : 30, rdy ? ['chew', 'arms', 'porridge', 'copy'] : []); if (rdy) st.build.flags = 1; }
    if (n >= 7) { gone('plusha', 'sofi2'); st.seen.ch6end = 1; st.build.flags = 1; }
    if (n === 8) { st.seen.nina = 1; st.ending = 'self'; }
  },
};
Object.assign(game, chapterMixin);
// Story flows must not overlap: a second tap while one is running is ignored.
for (const n of ['lizaPhoto', 'portrait', 'adopt', 'makeBed', 'openLetter', 'openLetterAgain', 'activity', 'approachTen', 'sleep']) {
  const f = game[n];
  game[n] = async function (...a) { if (this.inFlow) return undefined; this.inFlow = true; try { return await f.apply(this, a); } finally { this.inFlow = false; } };
}

// UI click delegation
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab]'); if (t) return game.setTab(t.dataset.tab);
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'house') game.hot('house');
  if (a.dataset.act === 'sound') { game.state.sound = game.state.sound === false; sound.toggle(game.state.sound); game.hud(); game.save(); }
});
window.game = game; window.__DI = DOG_INFO;
game.start();
