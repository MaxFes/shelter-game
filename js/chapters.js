// Chapter engine for chapters 3-7: arrivals, the generic "trust -> portrait -> family -> farewell -> letter" arc,
// activities (mini-games), story beats and the ending. Mixed into the game object in main.js.
import { DOGS } from './art/dog.js';
import { DOG_INFO, EVENTS } from './data.js';
import { CASES, STORY, DOG_FAMILIES, CHAPTER_SEASON, CHAPTER_DOGS, POSTCARDS, HINTS, byG } from './story.js';
import { photoScene, farewellScene } from './scenes.js';
import { walkGame, fetchGame, trainGame, searchGame } from './minigames.js';
import { closeSheet, openSheet } from './ui.js';
import { haptic, sound } from './platform.js';
import { icon } from './art/icons.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const newDog = (trust, day) => ({ trust, habits: [], patience: 5, fed: 0, used: {}, day0: day });
const HIDE = [9.35, 3.1];
export const ACTS = {
  walk: { label: 'Прогулка', icon: 'walk', run: walkGame },
  fetch: { label: 'Апорт', icon: 'ball', run: fetchGame },
  train: { label: 'Дрессировка', icon: 'check', run: trainGame },
  search: { label: 'Поиск', icon: 'eye', run: searchGame },
};

export const chapterMixin = {
  dname(key) { return CASES[key].name || DOGS[key].name; },
  // dogs currently living in the shelter (not adopted, not gone)
  residents() { const st = this.state; return Object.keys(st.dogs).filter((k) => !st.dogs[k].adopted && !st.dogs[k].gone); },
  matching() { const st = this.state; return this.residents().filter((k) => (k === 'bublik' ? st.step === 'family' : st.dogs[k].stage === 'match')); },
  famState(dog) { const st = this.state; if (dog === 'bublik') return st.families; st.fam = st.fam || {}; return st.fam[dog] || (st.fam[dog] = {}); },
  famList(dog) {
    const st = this.state, all = Object.keys(DOG_FAMILIES[dog] || {});
    return all.filter((k) => !(k === 'oleg2' && st.dogs.bublik && st.dogs.bublik.family === 'oleg') && !(k === 'andrey' && !st.seen.stranger));
  },
  actUnlocked(kind) { const st = this.state, u = st.unlock || {}; return kind === 'train' ? !!st.build.training : !!u[kind]; },

  migrate() {
    const st = this.state;
    if (!st.chapter) st.chapter = st.step === 'free' ? 3 : st.album.length || ['photo', 'family', 'letterWait', 'letter'].includes(st.step) ? 2 : 1;
    st.fam = st.fam || {}; st.unlock = st.unlock || {}; st.mailQueue = st.mailQueue || []; st.finds = st.finds || 0;
    if (!st.code) st.code = Math.random().toString(36).slice(2, 7);
    if (st.mail === true) st.mail = 'bublik';
  },

  addDog(key, trust, x, y, o = {}) {
    const st = this.state;
    st.dogs[key] = newDog(trust, st.day);
    const a = this.world.add(key, x, y, o);
    if (key === 'chip') this.world.add('dale', x + 0.7, y + 0.4, o);
    return a;
  },

  // ── chapter quest line ──
  chapterQuest() {
    const st = this.state, ch = st.chapter;
    if (st.mail) return { text: 'В почтовом ящике письмо', hint: 'Нажмите на почтовый ящик у ворот' };
    const m = this.matching();
    if (m.length) return { text: `Найдите семью: ${m.map((k) => this.dname(k)).join(', ')}`, hint: 'Вкладка «Семьи». Расспросите каждого' };
    const res = this.residents().filter((k) => k !== 'starik');
    const ready = res.find((k) => st.dogs[k].stage === 'ready');
    if (ready === 'plusha') return st.build.flags ? { text: 'Всё готово к фестивалю', hint: 'Откройте карточку Плюши' } : { text: 'Повесьте флажки к фестивалю', hint: 'Вкладка «Развитие»' };
    if (ready) return { text: `Лиза ждёт: портрет ${CASES[ready].gen}`, hint: 'Откройте карточку собаки' };
    if (ch === 7) return { text: 'Год спустя. Дождитесь вечера', hint: 'Нажмите на дом, чтобы выпить чаю' };
    if (ch >= 8) return { text: 'Приют живёт своей жизнью', hint: 'Письма, гости и новые дни' };
    if (st.dogs.ten && st.dogs.ten.hidden) return { text: 'Тень прячется у дальнего забора', hint: st.dogs.ten.shy >= 3 ? 'Она почти решилась. Ложитесь спать' : 'Подойдите к ней. Не торопитесь' };
    if (ch === 5 && st.dogs.fox && !st.dogs.fox.adopted && st.finds < 4) return { text: 'Сходите с Фоксом на поиск', hint: `Находок: ${st.finds} из 4. Карточка Фокса, «Поиск»` };
    if (ch === 5 && st.finds >= 4 && !st.seen.stranger) return { text: 'Кто-то ждёт вечера', hint: 'Нажмите на дом, чтобы выпить чаю' };
    if ((ch === 4) && res.length && !(st.build.training && st.build.warm)) return { text: 'Город помог. Обустройте приют', hint: 'Вкладка «Развитие»: площадка и тёплый вольер' };
    if (res.length) {
      // name the concrete next step for the first dog that is not ready yet
      const k = res.find((x) => !st.dogs[x].stage) || res[0], d = st.dogs[k], info = DOG_INFO[k], need = info.need || 4;
      let hint = 'Уход, занятия и наблюдение';
      if (d.trust < 60) hint = `${this.dname(k)}: доверие ${d.trust} из 60. Уход и занятия каждый день`;
      else if (d.habits.length < need) {
        const hm = info.hmap || {}, act = Object.keys(hm).find((a) => HINTS[a] && !/^(как|что)/.test(HINTS[a]) && !d.habits.includes(hm[a]) && (!ACTS[a] || this.actUnlocked(a)) && a !== 'thunder');
        hint = `${this.dname(k)}: привычки ${d.habits.length} из ${need}. ${act ? 'Попробуйте ' + HINTS[act] : 'Наблюдайте, пробуйте новое'}`;
      }
      return { text: `Завоюйте доверие: ${res.map((x) => this.dname(x)).join(', ')}`, hint };
    }
    return { text: 'Во дворе тихо', hint: 'Ложитесь спать. Утро принесёт новости' };
  },

  // ── readiness, portrait, families ──
  checkArcs(quiet) {
    const st = this.state; let changed = false;
    for (const k of this.residents()) {
      const d = st.dogs[k], info = DOG_INFO[k];
      if (k === 'bublik' || k === 'starik' || d.stage || d.hidden) continue;
      if (d.trust >= 60 && d.habits.length >= (info.need || 4) && !(k === 'fox' && !st.seen.stranger)) {
        d.stage = 'ready'; changed = true;
        st.seen.pendingReady = k;
      }
    }
    if ((changed || quiet) && st.seen.pendingReady && !document.querySelector('#scene.show') && !this.busy) {
      const k = st.seen.pendingReady; st.seen.pendingReady = null;
      if (k === 'plusha') this.toast({ who: 'liza', title: 'Плюше пора на люди', text: 'Лиза зовёт на праздник «Город друзей». Откройте карточку Плюши.', ms: 8000 });
      else this.toast({ who: 'liza', title: `${this.dname(k)}: пора делать портрет`, text: `Доверие есть, характер понятен. Откройте карточку ${CASES[k].gen}.`, ms: 8000 });
    }
    if (changed) { this.quest(); this.nav(); this.save(); }
  },

  async portrait(key) {
    const st = this.state, d = st.dogs[key];
    if (d.stage !== 'ready' || this.busy) return;
    closeSheet(); this.tab = 'shelter'; this.nav();
    if (key === 'plusha') {
      if (!st.seen.festInv) { st.seen.festInv = true; await this.narrate(STORY.festivalInvite); this.quest(); this.save(); }
      if (!st.build.flags) { this.toast({ icon: 'gift', title: 'Нужны флажки', text: 'Флажки на забор можно повесить во вкладке «Развитие».', ms: 5000 }); return; }
      await this.festival();
    } else {
      await this.narrate([{ who: 'liza', text: `${this.dname(key)}! Иди сюда. Нет, сюда. Ладно, стой там, я сама подойду.` }, { who: 'liza', text: 'Правило то же: ловите взгляд в объектив.' }]);
    }
    const q = await photoScene(this, key);
    d.photo = q; d.stage = 'match'; this.give({ rep: 2 + q });
    const fs = this.famState(key); for (const f of this.famList(key)) fs[f] = { asked: [], flags: {} };
    this.quest(); this.nav();
    this.toast({ icon: 'families', title: `Заявки: ${this.dname(key)}`, text: 'Откройте вкладку «Семьи». Вы знаете эту собаку лучше всех.' });
  },

  async festival() {
    const st = this.state;
    // everyone who found a home comes to visit for a day
    const gone = Object.keys(st.dogs).filter((k) => st.dogs[k].adopted);
    gone.forEach((k, i) => { const a = this.world.add(k, 9.4, 5.3, { visitor: true }); this.world.goTo(a, 4.2 + (i % 4) * 1.3, 6.2 + ((i / 4) | 0) * 1.5 + (i % 2) * 0.6, (b) => { b.mood = 'happy'; this.world.setClass(b); this.world.react(b, 'hop', 700); }, true); if (k === 'chip') this.world.add('dale', 9.6, 5.6, { visitor: true }); });
    st.seen.festival = true;
    await this.narrate(STORY.festival);
    this.give({ rep: 8, coins: 30 });
  },

  async adoptDog(famKey, key) {
    const st = this.state, d = st.dogs[key];
    closeSheet(); this.tab = 'shelter'; this.nav();
    await farewellScene(this, famKey, key);
    d.adopted = true; d.family = famKey; d.adoptDay = st.day;
    this.world.remove(key); if (key === 'chip') this.world.remove('dale');
    st.album.push({ dog: key, family: famKey, day: st.day, day0: d.day0, photo: d.photo, habits: [...d.habits], trust: d.trust, letter: false, flags: { ...(this.famState(key)[famKey] || {}).flags } });
    st.mailQueue.push({ dog: key, day: st.day });
    this.give({ rep: 10, coins: 30 }); st.seen.newStory = true; this.nav(); this.quest(); this.hud();
    await wait(600);
    this.toast({ icon: 'stories', title: `${this.dname(key)}: новая страница в альбоме`, text: 'Письмо придёт через день-другой. Почтовый ящик у ворот.', reward: { rep: 10, coins: 30 }, ms: 8000 });
    this.save();
  },

  // ── activities ──
  async activity(key, kind) {
    const st = this.state, d = st.dogs[key], A = ACTS[kind];
    if (this.busy || !A || !this.actUnlocked(kind)) return;
    if (d.hidden) return this.toast({ icon: 'eye', title: 'Пока рано', text: 'Сначала она должна сама выйти к вам.', ms: 3200 });
    if (d.patience <= 0) return this.toast({ icon: 'bed', title: `${this.dname(key)} ${byG(key, 'отдыхает', 'отдыхает', 'отдыхают')}`, text: 'Внимание вернётся к следующей части дня.', ms: 3200 });
    if ((d.used || {})['act_' + kind]) return this.toast({ icon: A.icon, title: 'На сегодня хватит', text: 'Это занятие уже было. Попробуйте позже или что-нибудь другое.', ms: 3200 });
    closeSheet(); this.tab = 'shelter'; this.nav(); this.clearToasts();
    const a = this.world.get(key); if (a) a.locked = true;
    const wantFind = key === 'fox' && kind === 'search' && st.finds < 4;
    const score = await A.run(this, key, { find: wantFind });
    if (a) { a.locked = false; a.timer = 1; }
    if (score === null) return;
    d.used = d.used || {}; d.used['act_' + kind] = 1; d.patience = Math.max(0, d.patience - 2);
    if (a && d.patience <= 0) a.timer = 0.3; // tired after the activity: heads straight to bed
    this.addTrust(key, [1, 3, 5, 7][score]);
    const habit = (DOG_INFO[key].hmap || {})[kind];
    // a habit shows on a good attempt, or on any completed attempt from the second try on
    d.tries = d.tries || {}; d.tries[kind] = (d.tries[kind] || 0) + 1;
    if ((score >= 2 || (score >= 1 && d.tries[kind] >= 2) || d.tries[kind] >= 3) && habit && !d.habits.includes(habit)) { await wait(500); this.discover(key, habit); this.addTrust(key, 2, true); }
    if (score === 3) this.give({ rep: 1 });
    if (wantFind && (score >= 1 || d.tries[kind] >= 2)) { await wait(900); await this.grantFind(); }
    this.hud(); this.checkArcs(true); this.quest(); this.save();
  },

  async grantFind() {
    const st = this.state, f = STORY.finds[st.finds]; if (!f) return;
    st.finds++; this.unlockPage(f.page);
    await this.narrate([{ text: `Находка: ${f.title.toLowerCase()}. ${f.text}` }]);
    if (st.finds >= 4) this.toast({ icon: 'mail', title: 'Письмо для Андрея', text: 'Кажется, вечером за ним придут.', ms: 7000 });
    this.quest(); this.save();
  },

  // ── Ten: the shy dog must come in by herself ──
  async approachTen() {
    const st = this.state, d = st.dogs.ten;
    if (this.busy) return;
    if (d.used.approach) return this.toast({ icon: 'eye', title: 'Не сейчас', text: 'Дайте ей время. Попробуйте в другую часть дня.', ms: 3400 });
    const c = await this.choose(STORY.tenChoice.title, STORY.tenChoice.text, STORY.tenOptions);
    d.used.approach = 1;
    if (c.id === 'bowl' && st.supplies > 0) { st.supplies--; this.hud(); }
    await this.narrate([{ text: c.after }]);
    if (c.ok) { d.shy = (d.shy || 0) + 1; this.addTrust('ten', 5, true); const a = this.world.get('ten'); if (a) this.world.bubble(a, d.shy >= 3 ? 'heart' : 'note'); }
    else this.discover('ten', 'hands');
    if (d.shy >= 3) this.toast({ icon: 'moon', title: 'Она почти решилась', text: 'Не торопите. Утро вечера мудренее.', ms: 6000 });
    this.quest(); this.save();
  },

  // ── morning beats ──
  pumpMail() {
    const st = this.state;
    if (st.mail || !st.mailQueue.length) return;
    const i = st.mailQueue.findIndex((m) => m.day < st.day); if (i < 0) return;
    st.mail = st.mailQueue.splice(i, 1)[0].dog; this.mailFlag(); this.quest();
    this.toast({ icon: 'mail', title: 'Письмо!', text: 'Флажок на почтовом ящике поднят.', ms: 5000 });
  },

  async chapterMorning() {
    const st = this.state, ch = st.chapter;
    if (st.step !== 'free') return;
    this.pumpMail();
    // visitors go home, seasons turn in free play
    this.world.actors.filter((a) => a.visitor).forEach((a) => this.world.remove(a.key));
    if (ch >= 8 && st.day % 6 === 0) { const order = ['autumn', 'winter', 'spring', 'summer']; st.season = order[(order.indexOf(st.season) + 1) % 4]; this.rerender(); this.syncAtmosphere(true); this.hud(); }
    const left = (CHAPTER_DOGS[ch] || []).filter((k) => !st.dogs[k] || !st.dogs[k].adopted);

    if (ch === 3) {
      if (!st.seen.ch3) return this.startCh3();
      if (!st.dogs.ten && st.day >= (st.seen.ch3day || 0) + 1) return this.tenAppears();
      if (st.dogs.ten && st.dogs.ten.hidden && st.dogs.ten.shy >= 3) return this.tenEnters();
      if (!st.seen.vetOpen && st.dogs.ten) { st.seen.vetOpen = true; await this.narrate(STORY.vetOpen); this.toast({ icon: 'develop', title: 'Новое в «Развитии»', text: 'Кабинет ветеринара.', ms: 5000 }); }
      if (!st.seen.unseen && st.dogs.raketa && (st.dogs.raketa.adopted || (st.dogs.ten && st.dogs.ten.adopted))) { st.seen.unseen = true; await this.narrate(STORY.starikUnseen); }
      if (!left.length && st.dogs.ten) { if (!st.seen.ch3end) { st.seen.ch3end = true; await this.narrate(STORY.ch3end); this.chapterDone(3, 'Те, кого не замечают'); return; } return this.startCh4(); }
    }
    if (ch === 4) {
      if (!left.length) { if (!st.seen.ch4end) { st.seen.ch4end = true; this.chapterDone(4, 'Большая буря'); return; } return this.startCh5(); }
    }
    if (ch === 5) {
      if (!left.length) { if (!st.seen.ch5end) { st.seen.ch5end = true; await this.narrate(STORY.ch5end.slice(0, 2)); this.chapterDone(5, 'Следы прошлого'); return; } return this.startCh6(); }
    }
    if (ch === 6) {
      if (!left.length) { if (!st.seen.ch6end) { st.seen.ch6end = true; this.chapterDone(6, 'Город друзей'); return; } return this.startCh7(); }
    }
    if (ch >= 8) this.freePlayMorning();
    // last-resort anti-stall: after three mornings of full trust with a habit still hidden, Anna points it out
    for (const k of this.residents()) {
      const d = st.dogs[k], info = DOG_INFO[k]; if (k === 'starik' || d.stage || d.hidden) continue;
      if (d.trust >= 60 && d.habits.length < (info.need || 4)) {
        d.wait = (d.wait || 0) + 1;
        if (d.wait >= 3) { d.wait = 0; const h = Object.keys(info.habits).find((x) => !d.habits.includes(x)); if (h) { setTimeout(() => { if (this.busy || document.querySelector('#scene.show')) return; this.toast({ who: 'anna', title: `Анна про ${CASES[k].acc}`, text: '«Я тут кое-что заметила на осмотре. Запишите себе».', ms: 7000 }); setTimeout(() => { this.discover(k, h); this.checkArcs(true); }, 2500); }, 2600); return; } }
      }
    }
    // anti-stall: a dog that already trusts the player but still hides a habit only an event can reveal
    const stuck = this.eventPool().find((e) => e.habit && st.dogs[e.habit[0]].trust >= 55 && !st.dogs[e.habit[0]].stage && !st.dogs[e.habit[0]].habits.includes(e.habit[1]) && st.dogs[e.habit[0]].habits.length < (DOG_INFO[e.habit[0]].need || 4));
    if (stuck) { setTimeout(() => { if (this.busy || document.querySelector('#scene.show')) return; st.events.push(stuck.id); this.give(stuck.reward); this.toast({ who: stuck.who, icon: 'paw', title: stuck.title, text: stuck.text, reward: stuck.reward, ms: 8000 }); setTimeout(() => { this.discover(stuck.habit[0], stuck.habit[1]); this.checkArcs(true); }, 3200); }, 3000); return; }
    if (st.build.vet) this.vetHint();
  },

  chapterDone(n, title) {
    this.give({ rep: 6, coins: 25 }); this.state.seen.newStory = true; this.nav(); this.quest();
    this.toast({ icon: 'stories', title: `Глава ${n} пройдена: «${title}»`, text: 'Ложитесь спать. Новая глава начнётся утром.', reward: { rep: 6, coins: 25 }, ms: 9000 });
  },
  setSeason(ch) { const st = this.state; st.season = CHAPTER_SEASON[ch] || st.season; this.rerender(); this.syncAtmosphere(true); this.hud(); },

  async startCh3() {
    const st = this.state;
    st.chapter = 3; st.seen.ch3 = true; st.seen.ch3day = st.day; st.unlock.walk = st.unlock.fetch = true;
    if (!st.dogs.raketa) { this.addDog('raketa', 20, 6.5, 7.2); }
    st.dogs.raketa.day0 = st.dogs.raketa.day0 || st.day;
    await this.narrate(STORY.ch3intro);
    this.discover('raketa', 'thief');
    this.toast({ icon: 'stories', title: 'Глава 3. «Те, кого не замечают»', text: 'Ракете нужно дело и свой человек. А за дальним забором кто-то наблюдает.', ms: 8000 });
    this.quest(); this.save();
  },
  async tenAppears() {
    const st = this.state;
    const a = this.addDog('ten', 0, HIDE[0], HIDE[1], { locked: true, mood: 'scared' });
    st.dogs.ten.hidden = true; st.dogs.ten.shy = 0;
    this.world.face(a, -1); this.world.setPose(a, 'sit');
    await this.narrate(STORY.tenSeen);
    this.unlockPage(8); this.quest(); this.save();
  },
  async tenEnters() {
    const st = this.state, d = st.dogs.ten, a = this.world.get('ten');
    d.hidden = false; d.trust = Math.max(d.trust, 18);
    if (a) { a.locked = false; a.mood = 'calm'; this.world.goTo(a, 5.4, 5.6, (b) => { this.world.face(b, -1); this.world.setPose(b, 'sleep'); b.timer = 14; }); }
    const s = this.world.get('starik');
    const lines = STORY.tenEnters.map((l, i) => (i === 2 && s ? { ...l, run: () => this.world.goTo(s, 6.3, 5.9, (b) => { this.world.face(b, -1); this.world.setPose(b, 'sleep'); b.timer = 14; }) } : l));
    await this.narrate(lines);
    this.discover('ten', 'quiet'); this.quest(); this.save();
  },

  async startCh4() {
    const st = this.state;
    st.chapter = 4; this.setSeason(4);
    const k = this.addDog('klever', 22, 9.3, 5.2, { locked: true }); this.world.face(k, -1);
    const lines = STORY.ch4storm.map((l, i) => {
      if (i === 3) return { ...l, run: () => { k.locked = false; this.world.goTo(k, 6.0, 6.6, (b) => { this.world.setPose(b, 'sit'); this.world.react(b, 'shake', 1100); }); } };
      if (i === 5) return { ...l, run: () => { const c = this.addDog('chip', 14, 9.3, 5.2); this.world.goTo(c, 7.4, 7.3, (b) => this.world.setPose(b, 'sit')); const dl = this.world.get('dale'); if (dl) this.world.goTo(dl, 8.0, 7.0, (b) => this.world.setPose(b, 'sit')); } };
      return l;
    });
    await this.narrate(lines);
    this.discover('chip', 'pair');
    await wait(700);
    await this.narrate(STORY.ch4town);
    this.give({ coins: 60, supplies: 6 });
    this.toast({ icon: 'stories', title: 'Глава 4. «Большая буря»', text: 'Двое новеньких. Точнее, трое. Город помог деньгами и припасами.', reward: { coins: 60, supplies: 6 }, ms: 8000 });
    this.quest(); this.save();
  },
  async startCh5() {
    const st = this.state;
    st.chapter = 5; this.setSeason(5);
    const f = this.addDog('fox', 18, 9.4, 5.2, { locked: true }); this.world.face(f, -1); this.world.setPose(f, 'sit');
    await this.narrate(STORY.ch4end);
    const lines = STORY.ch5fox.map((l, i) => (i === 1 ? { ...l, run: () => { f.locked = false; this.world.goTo(f, 4.4, 5.6, (b) => { this.world.face(b, 1); this.world.setPose(b, 'sleep'); b.timer = 10; }); } } : l));
    await this.narrate(lines);
    st.unlock.search = true; this.discover('fox', 'gifts');
    st.finds = 1; this.unlockPage(STORY.finds[0].page);
    this.toast({ icon: 'stories', title: 'Глава 5. «Следы прошлого»', text: 'Фокс знает, где зарыта история этого дома. Первая находка уже у вас: ключ.', ms: 8000 });
    this.quest(); this.save();
  },
  async strangerMeet() {
    const st = this.state;
    st.seen.stranger = true;
    await this.narrate(STORY.strangerMeet);
    st.build.fence = true; this.rerender();
    this.give({ rep: 5 }); this.unlockPage(4);
    this.toast({ icon: 'hammer', title: 'Калитка починена', text: 'Андрей держит слово. А у Фокса появилась ещё одна заявка.', reward: { rep: 5 }, ms: 8000 });
    this.checkArcs(true); this.quest(); this.save();
  },
  async startCh6() {
    const st = this.state;
    st.chapter = 6; this.setSeason(6);
    await this.narrate([STORY.ch5end[2]]);
    const p = this.addDog('plusha', 25, 8.6, 5.6, { locked: true }); this.world.setPose(p, 'sleep');
    const s = this.world.get('starik'); if (s) { s.x = 8.0; s.y = 5.1; this.world.place(s); this.world.setPose(s, 'sleep'); s.timer = 20; }
    const lines = STORY.ch6plusha.map((l, i) => (i === 2 ? { ...l, run: () => { p.locked = false; this.world.setPose(p, 'stand'); this.world.goTo(p, 8.3, 5.2, (b) => { this.world.react(b, 'hop', 700); }); } } : l));
    await this.narrate(lines);
    this.toast({ icon: 'stories', title: 'Глава 6. «Город друзей»', text: 'Щенку нужны каша, носок и терпение. Остальное она возьмёт у Старика.', ms: 8000 });
    this.quest(); this.save();
  },
  async startCh7() {
    const st = this.state;
    st.chapter = 7; this.setSeason(7);
    await this.narrate(STORY.ch6end);
    this.toast({ icon: 'stories', title: 'Глава 7. «Дом надежды»', text: 'Год спустя. Вечером будет дождь.', ms: 8000 });
    this.quest(); this.save();
  },

  // ── evening beats (called when the phase changes) ──
  async eveningBeat() {
    const st = this.state;
    if (this.busy || st.step !== 'free' || document.querySelector('#scene.show')) return;
    if (st.chapter === 5 && st.finds >= 4 && !st.seen.stranger && st.dogs.fox && !st.dogs.fox.adopted) return this.strangerMeet();
    if (st.chapter === 7 && !st.seen.nina) return this.finale();
  },
  async finale() {
    const st = this.state;
    st.seen.nina = true; st.weather = 'rain'; st.phase = 'night'; this.syncAtmosphere(); this.hud();
    const s = this.world.get('starik');
    const lines = STORY.ch7nina.map((l, i) => (i === 2 && s ? { ...l, run: () => { s.locked = false; this.world.goTo(s, 9.3, 5.25, (b) => { this.world.face(b, 1); b.mood = 'happy'; this.world.setClass(b); b.locked = true; }, true); } } : l));
    await this.narrate(lines);
    const c = await this.choose(STORY.ninaChoice.title, STORY.ninaChoice.text, STORY.ninaOptions);
    st.ending = c.id;
    if (s && c.id !== 'go') { s.locked = false; this.world.goTo(s, 3.75, 5.15, (b) => { this.world.face(b, 1); this.world.setPose(b, 'sleep'); b.timer = 30; b.mood = 'calm'; this.world.setClass(b); }); }
    await this.narrate(STORY[{ go: 'ninaGo', stay: 'ninaStay', self: 'ninaSelf' }[c.id]]);
    if (c.id === 'go') { st.dogs.starik.gone = true; this.world.remove('starik'); }
    st.album.push({ dog: 'starik', special: c.id, day: st.day, day0: 3, habits: [...st.dogs.starik.habits], trust: st.dogs.starik.trust, letter: true });
    this.unlockPage(9);
    await this.narrate(STORY.ending);
    await this.endCard();
    st.chapter = 8; st.weather = 'clear'; this.give({ rep: 20, coins: 50 });
    this.newDay(); this.quest(); this.nav(); this.save();
    this.toast({ icon: 'heart', title: 'История рассказана', text: 'Приют продолжает жить. Заходите: тут всегда кто-то ждёт.', reward: { rep: 20, coins: 50 }, ms: 9000 });
  },
  endCard() {
    return new Promise((resolve) => {
      const st = this.state, homed = st.album.filter((a) => !a.special).length + (st.album.some((a) => a.dog === 'chip') ? 1 : 0);
      const el = document.createElement('div'); el.className = 'veil end-card';
      el.innerHTML = `<div><i>${icon('heart')}</i><span class="end-over">Приют</span><h2>Каждой лапе нужен дом</h2>
        <ul><li><b>${homed}</b> собак нашли семью</li><li><b>${st.day}</b> дней на Садовой, 7</li><li><b>${st.album.filter((a) => a.letter).length}</b> писем в альбоме</li><li><b>${st.rep}</b> репутация приюта</li></ul>
        <p>${{ go: 'Старик уехал с той, кого ждал десять лет. По воскресеньям они приезжают в гости.', stay: 'Старик остался дома. Нина Сергеевна приходит по утрам.', self: 'Старик никого не выбрал. Он собрал всех под одной крышей.' }[st.ending]}</p>
        <button class="cta" id="endBtn">${icon('shelter')}<span>Вернуться в приют</span></button></div>`;
      document.getElementById('app').appendChild(el); setTimeout(() => el.classList.add('show'), 50); haptic.good(); sound.ui('good');
      el.querySelector('#endBtn').onclick = () => { el.classList.remove('show'); setTimeout(() => { el.remove(); resolve(); }, 800); };
    });
  },

  // ── free play after the story ──
  freePlayMorning() {
    const st = this.state;
    if (st.ending === 'go' && st.day % 4 === 0 && !this.world.get('starik')) {
      const a = this.world.add('starik', 9.3, 5.2, { visitor: true }); this.world.goTo(a, 7.7, 4.75, (b) => { this.world.face(b, -1); this.world.setPose(b, 'sleep'); b.timer = 12; });
      this.toast({ who: 'nina', title: 'Воскресенье', text: 'Нина Сергеевна и Старик приехали в гости. Он сразу лёг под своё дерево.', ms: 7000 });
      return;
    }
    const homes = st.album.filter((a) => !a.special && a.letter);
    if (homes.length && st.day % 2 === 0) {
      const a = homes[(Math.random() * homes.length) | 0], cards = POSTCARDS[a.dog];
      if (cards) { this.give({ rep: 1 }); this.toast({ icon: 'mail', title: `Открытка: ${this.dname(a.dog)}`, text: cards[(Math.random() * cards.length) | 0], reward: { rep: 1 }, ms: 9000 }); }
    }
  },
  vetHint() {
    const st = this.state, opts = [];
    for (const k of this.residents()) { const d = st.dogs[k], hm = DOG_INFO[k].hmap || {}; if (d.hidden) continue; for (const act in hm) if (HINTS[act] && !d.habits.includes(hm[act]) && (!ACTS[act] || this.actUnlocked(act))) opts.push([k, act]); }
    if (!opts.length || Math.random() < 0.35) return;
    const [k, act] = opts[(Math.random() * opts.length) | 0];
    setTimeout(() => this.toast({ who: 'anna', title: `Анна про ${CASES[k].acc}`, text: `«${/^(как|что)/.test(HINTS[act]) ? 'Понаблюдайте, ' : 'Попробуйте '}${HINTS[act]}. Потом расскажете, что вышло».`, ms: 8000 }), 2600);
  },

  // events tied to a dog can reveal its habit
  eventPool() {
    const st = this.state;
    const here = (k) => st.dogs[k] && !st.dogs[k].adopted && !st.dogs[k].hidden && !st.dogs[k].gone;
    return EVENTS.filter((e) => !st.events.includes(e.id) && e.id !== 'friends'
      && (!e.need || here(e.need)) && (!e.dog || here(e.dog)) && (!e.ch || st.chapter >= e.ch) && (!e.season || st.season === e.season) && (!e.build || st.build[e.build])
      && (!e.night || st.phase === 'night' || st.phase === 'sunset') && (!e.dusk || st.phase === 'sunset')
      && !((e.id === 'butterfly' || e.id === 'sofi') && !here('bublik')));
  },
  shareBonus() {
    const st = this.state, today = new Date().toISOString().slice(0, 10);
    if (st.shareDay === today) return; st.shareDay = today;
    const r = { supplies: 2, rep: 1 }; this.give(r);
    setTimeout(() => this.toast({ icon: 'friends', title: 'Спасибо, что рассказываете', text: 'Чем больше людей знает о приюте, тем быстрее находятся семьи.', reward: r, ms: 6000 }), 1500);
  },
  openDogSheet(key) { this.tab = 'dogs'; this.nav(); openSheet(this, 'dog', key); },
};
