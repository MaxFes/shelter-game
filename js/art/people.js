// Portraits of the townspeople. One bust builder; individuality comes from the hair silhouette,
// clothes, accessories and background colour.

const INK = '#3A322C';

export const PEOPLE = {
  mikhalych: { name: 'Михалыч', role: 'смотритель', skin: '#E3B796', hair: 'cap', hairColor: '#B9B4AA', cloth: '#727E65', cloth2: '#5C674F', bg: ['#D8C3A6', '#A3B29A'], moustache: '#D6D1C7', capColor: '#5F5A4E', brows: 'stern' },
  liza: { name: 'Лиза', role: 'волонтёр и фотограф', skin: '#F0C9A8', hair: 'bob', hairColor: '#B5573F', cloth: '#E7BB7E', cloth2: '#D19F5C', bg: ['#F4EBDD', '#CDA5AC'], camera: true, freckles: true },
  anna: { name: 'Анна', role: 'ветеринар', skin: '#D9A680', hair: 'bun', hairColor: '#3F322B', cloth: '#F4EBDD', cloth2: '#DCE6E4', bg: ['#DCE8EC', '#9DBBC9'], stetho: true },
  sofi: { name: 'Софи', role: 'соседская девочка', skin: '#F3D2B5', hair: 'tails', hairColor: '#E0B062', cloth: '#CDA5AC', cloth2: '#B88A93', bg: ['#F8E6C8', '#E7BB7E'], kid: true },
  marina: { name: 'Марина и Тёма', role: 'семья с подростком', skin: '#EFC7A6', hair: 'long', hairColor: '#6B4A36', cloth: '#C9826B', cloth2: '#A9654F', bg: ['#F4EBDD', '#E7BB7E'], earrings: true },
  oleg: { name: 'Олег', role: 'бегун, работает в офисе', skin: '#D8A27C', hair: 'short', hairColor: '#2F2A28', cloth: '#9DBBC9', cloth2: '#7B9DAE', bg: ['#E3EDE0', '#A3B29A'], beard: '#2F2A28', hood: true },
  vera: { name: 'Вера Павловна', role: 'учительница на пенсии', skin: '#EBCBB0', hair: 'greybun', hairColor: '#D9D4CC', cloth: '#8C7BA0', cloth2: '#6F5F84', bg: ['#F1E4E6', '#CDA5AC'], glasses: true, shawl: '#F4EBDD' },
  viktor: { name: 'Виктор', role: 'владелец зоомагазина', skin: '#E6BC9A', hair: 'short', hairColor: '#8A6A4A', cloth: '#D8C3A6', cloth2: '#B9A27F', bg: ['#F4EBDD', '#D8C3A6'], glasses: true, apron: '#727E65' },
  nikolai: { name: 'Николай', role: 'бывший кинолог', skin: '#D6A482', hair: 'short', hairColor: '#8E8A84', cloth: '#5F6B7A', cloth2: '#4A5562', bg: ['#DDE3E0', '#9DBBC9'], beard: '#A8A49C', brows: 'stern' },
  stranger: { name: 'Незнакомец', role: 'анонимный благотворитель', skin: '#B9B0A4', hair: 'hat', hairColor: '#4A4238', cloth: '#4A4238', cloth2: '#38322B', bg: ['#CFC6B8', '#8E8779'], faceless: true },
  kira: { name: 'Кира и папа', role: 'мечтает об аджилити', skin: '#EDC4A2', hair: 'bob', hairColor: '#2F2A28', cloth: '#A3B29A', cloth2: '#7F9477', bg: ['#E3EDE0', '#E7BB7E'], freckles: true, kid: true },
  zoya: { name: 'Зоя Аркадьевна', role: 'бывший корректор', skin: '#EBCBB0', hair: 'greybun', hairColor: '#E4DED4', cloth: '#CDA5AC', cloth2: '#B0868E', bg: ['#F4EBDD', '#D8C3A6'], glasses: true, earrings: true },
  ilya: { name: 'Илья', role: 'настройщик роялей', skin: '#E6C2A4', hair: 'short', hairColor: '#4A3D33', cloth: '#5F6B7A', cloth2: '#4A5562', bg: ['#DCE3EA', '#8E86A8'], glasses: true },
  gordeev: { name: 'Гордеевы', role: 'большая шумная семья', skin: '#F0C9A8', hair: 'long', hairColor: '#C98B4B', cloth: '#E7BB7E', cloth2: '#D19F5C', bg: ['#F8E6C8', '#C9826B'], earrings: true, freckles: true },
  oksana: { name: 'Оксана и Дима', role: 'мама и сын', skin: '#EBC3A2', hair: 'bun', hairColor: '#7A5236', cloth: '#9DBBC9', cloth2: '#7B9DAE', bg: ['#E8EEF0', '#A3B29A'] },
  lebedev: { name: 'Лебедевы', role: 'заботливые супруги', skin: '#E6BC9A', hair: 'short', hairColor: '#B9B4AA', cloth: '#D8C3A6', cloth2: '#B9A27F', bg: ['#F1E4E6', '#D8C3A6'], moustache: '#C9C4BA', glasses: true },
  stepan: { name: 'Степан', role: 'лодочник', skin: '#D2A07C', hair: 'cap', hairColor: '#8E8A84', cloth: '#727E65', cloth2: '#5C674F', bg: ['#CFE0E6', '#7FA0B1'], beard: '#A8A49C', capColor: '#4E6B7A', brows: 'stern' },
  mironov: { name: 'Мироновы', role: 'дед Паша и баба Люба', skin: '#E9C6AA', hair: 'greybun', hairColor: '#DAD5CC', cloth: '#C9826B', cloth2: '#A9654F', bg: ['#F4EBDD', '#A3B29A'], shawl: '#E7BB7E' },
  alina: { name: 'Алина', role: 'студентка', skin: '#F3D2B5', hair: 'long', hairColor: '#E0B062', cloth: '#CDA5AC', cloth2: '#B88A93', bg: ['#F4EBDD', '#9DBBC9'] },
  twins: { name: 'Тим, Тоха и папа', role: 'близнецы', skin: '#F0C9A8', hair: 'short', hairColor: '#B5573F', cloth: '#9DBBC9', cloth2: '#7B9DAE', bg: ['#E3EDE0', '#E7BB7E'], freckles: true, kid: true },
  grigory: { name: 'Григорий Палыч', role: 'хранитель музея', skin: '#E6C2A4', hair: 'short', hairColor: '#D6D1C7', cloth: '#8A6A52', cloth2: '#6F5442', bg: ['#EFE3D0', '#B9A27F'], beard: '#E4DED4', glasses: true },
  andrey: { name: 'Андрей', role: 'сын Нины Сергеевны', skin: '#DDB494', hair: 'short', hairColor: '#5E574F', cloth: '#4A4238', cloth2: '#38322B', bg: ['#CFC6B8', '#8E8779'], beard: '#6F685E', brows: 'stern' },
  gazon: { name: 'Эдуард и Инга', role: 'дизайнеры', skin: '#EDC8AA', hair: 'bob', hairColor: '#E9E2D4', cloth: '#F4EBDD', cloth2: '#DDD0BC', bg: ['#F4EFE6', '#D8C3A6'], earrings: true },
  bloggers: { name: 'Стас и Ника', role: 'ведут блог', skin: '#F0C9A8', hair: 'bob', hairColor: '#C98A9A', cloth: '#E7BB7E', cloth2: '#D19F5C', bg: ['#F1E4E6', '#9DBBC9'], camera: true },
  nina: { name: 'Нина Сергеевна', role: 'прежняя хозяйка приюта', skin: '#EBCBB0', hair: 'greybun', hairColor: '#E9E4DC', cloth: '#C9826B', cloth2: '#A9654F', bg: ['#F4EBDD', '#A3B29A'], shawl: '#A3B29A', earrings: true },
};
PEOPLE.oleg2 = PEOPLE.oleg; PEOPLE.anna2 = PEOPLE.anna; PEOPLE.sofi2 = { ...PEOPLE.sofi, name: 'Софи, мама и папа' }; PEOPLE.nikolai2 = PEOPLE.nikolai;

let uid = 0;

function hairBack(p) {
  const c = p.hairColor;
  switch (p.hair) {
    case 'bob': return `<path d="M58 112 C50 70 72 42 100 42 C128 42 150 70 142 112 C142 126 130 126 128 114 L72 114 C70 126 58 126 58 112 Z" fill="${c}"/>`;
    case 'long': return `<path d="M56 160 C46 96 66 42 100 42 C134 42 154 96 144 160 C130 168 70 168 56 160 Z" fill="${c}"/>`;
    case 'bun': return `<circle cx="100" cy="42" r="15" fill="${c}"/>`;
    case 'greybun': return `<circle cx="100" cy="44" r="14" fill="${c}"/><circle cx="100" cy="44" r="14" fill="#fff" opacity=".2"/>`;
    case 'tails': return `<path d="M62 76 C40 74 34 100 44 122 C50 124 56 118 54 108 C52 96 58 86 66 82 Z" fill="${c}"/><path d="M138 76 C160 74 166 100 156 122 C150 124 144 118 146 108 C148 96 142 86 134 82 Z" fill="${c}"/>`;
    default: return '';
  }
}

function hairFront(p) {
  const c = p.hairColor;
  switch (p.hair) {
    case 'short': return `<path d="M65 90 C58 62 78 46 102 46 C124 46 140 62 135 90 C132 76 124 66 104 64 C86 63 72 72 65 90 Z" fill="${c}"/>`;
    case 'bob': case 'long': return `<path d="M65 90 C62 64 82 50 104 52 C122 54 136 66 135 90 C126 76 112 66 96 66 C82 68 71 78 65 90 Z" fill="${c}"/>`;
    case 'bun': case 'greybun': return `<path d="M65 88 C62 64 80 52 100 52 C120 52 138 64 135 88 C128 72 116 64 100 64 C84 64 72 72 65 88 Z" fill="${c}"/>`;
    case 'tails': return `<path d="M65 90 C60 64 80 50 100 50 C120 50 140 64 135 90 C130 78 122 72 112 70 C108 76 98 78 90 74 C80 74 70 80 65 90 Z" fill="${c}"/>`;
    case 'cap': return `<path d="M66 92 C64 84 66 78 68 76 L72 90 Z M134 92 C136 84 134 78 132 76 L128 90 Z" fill="${c}"/>
      <path d="M61 78 C60 56 80 44 102 44 C124 44 139 56 139 74 C148 74 155 78 153 83 C132 78 90 76 62 81 Z" fill="${p.capColor}"/>
      <path d="M139 74 C148 74 155 78 153 83 C146 81.5 140 80.5 134 80 Z" fill="#000" opacity=".18"/>`;
    case 'hat': return `<path d="M40 76 C60 70 140 70 160 76 C160 82 140 84 100 84 C60 84 40 82 40 76 Z" fill="${c}"/><path d="M66 74 C64 50 78 40 100 40 C122 40 136 50 134 74 C120 78 80 78 66 74 Z" fill="${c}"/><path d="M66 70 C80 74 120 74 134 70 L134 74 C120 78 80 78 66 74 Z" fill="#C9826B"/>`;
    default: return '';
  }
}

export function personPortrait(key, opts = {}) {
  const p = PEOPLE[key];
  const id = 'pp' + (uid++);
  const k = p.kid ? 1.06 : 1;
  const stern = p.brows === 'stern';
  const face = p.faceless ? `<path d="M66 84 C80 90 120 90 134 84 L134 96 C120 110 80 110 66 96 Z" fill="#000" opacity=".25"/>` : `
      <ellipse cx="78" cy="104" rx="8" ry="5" fill="#E58F7E" opacity=".28"/><ellipse cx="122" cy="104" rx="8" ry="5" fill="#E58F7E" opacity=".28"/>
      ${p.freckles ? `<g fill="#B5573F" opacity=".45"><circle cx="76" cy="101" r="1"/><circle cx="81" cy="104" r="1"/><circle cx="84" cy="100" r="1"/><circle cx="118" cy="100" r="1"/><circle cx="122" cy="104" r="1"/><circle cx="126" cy="101" r="1"/></g>` : ''}
      <g class="pp-eyes"><ellipse cx="86" cy="93" rx="2.8" ry="3.3" fill="${INK}"/><ellipse cx="114" cy="93" rx="2.8" ry="3.3" fill="${INK}"/><circle cx="87" cy="91.8" r=".9" fill="#fff"/><circle cx="115" cy="91.8" r=".9" fill="#fff"/></g>
      <path d="${stern ? 'M79 85 C83 84 88 84.5 92 86.5 M108 86.5 C112 84.5 117 84 121 85' : 'M80 85 C83 82.5 89 82.5 92 84.5 M108 84.5 C111 82.5 117 82.5 120 85'}" fill="none" stroke="${p.hair === 'cap' || p.hair === 'greybun' ? '#9A948A' : p.hairColor}" stroke-width="${stern ? 3 : 2.2}" stroke-linecap="round"/>
      <path d="M100 95 C98 101 97.5 105 101 106" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
      ${p.moustache ? `<path d="M100 109 C92 106 84 110 80 117 C88 118 96 116 100 113 C104 116 112 118 120 117 C116 110 108 106 100 109 Z" fill="${p.moustache}"/>` : `<path d="${stern ? 'M93 115 C97 116.5 103 116.5 107 115' : 'M92 113 C96 118 104 118 108 113'}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".75"/>`}
      ${p.beard ? `<path d="M67 100 C68 124 82 134 100 134 C118 134 132 124 133 100 C128 112 118 120 100 120 C82 120 72 112 67 100 Z" fill="${p.beard}" opacity=".92"/>` : ''}
      ${p.glasses ? `<g fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="2" opacity=".8"><circle cx="85" cy="93" r="10"/><circle cx="115" cy="93" r="10"/><path d="M95 92 C98 90 102 90 105 92" fill="none"/></g>` : ''}`;
  return `<svg class="person-portrait" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient>
    <clipPath id="cl${id}"><rect width="200" height="200" rx="${opts.round ? 100 : 28}"/></clipPath>
  </defs>
  <g clip-path="url(#cl${id})">
    <rect width="200" height="200" fill="url(#bg${id})"/>
    <circle cx="150" cy="48" r="60" fill="#fff" opacity=".18"/>
    <path d="M0 150 C40 132 70 160 110 146 C150 132 170 150 200 140 L200 200 L0 200 Z" fill="#fff" opacity=".14"/>
    <g class="pp-all" style="transform-origin:100px 200px">
      ${hairBack(p)}
      <path d="M26 206 C26 164 58 146 100 146 C142 146 174 164 174 206 Z" fill="${p.cloth}"/>
      <path d="M26 206 C26 180 40 164 60 156 C56 172 56 190 58 206 Z" fill="${p.cloth2}" opacity=".7"/>
      ${p.hood ? `<path d="M64 150 C74 168 126 168 136 150 C140 160 130 176 100 176 C70 176 60 160 64 150 Z" fill="${p.cloth2}"/>` : ''}
      ${p.apron ? `<path d="M74 206 L78 168 C90 174 110 174 122 168 L126 206 Z" fill="${p.apron}"/>` : ''}
      <path d="M86 122 L86 150 C92 160 108 160 114 150 L114 122 Z" fill="${p.skin}"/>
      <path d="M86 130 C94 138 106 138 114 130 L114 122 L86 122 Z" fill="#000" opacity=".1"/>
      ${p.shawl ? `<path d="M52 160 C70 146 84 150 100 168 C116 150 130 146 148 160 C140 176 118 184 100 184 C82 184 60 176 52 160 Z" fill="${p.shawl}"/>` : ''}
      ${p.stetho ? `<path d="M78 152 C76 176 84 188 100 188 C116 188 124 176 122 152" fill="none" stroke="#5F6B7A" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="189" r="6" fill="#9DBBC9" stroke="#5F6B7A" stroke-width="2.5"/>` : ''}
      ${p.camera ? `<path d="M70 152 L92 196 M130 152 L108 196" stroke="#4A4238" stroke-width="4" stroke-linecap="round"/><rect x="80" y="182" width="40" height="26" rx="6" fill="#4A4238"/><circle cx="100" cy="196" r="9" fill="#2E2A26" stroke="#8E8779" stroke-width="2.5"/><circle cx="97" cy="193" r="2.4" fill="#fff" opacity=".5"/>` : ''}
      <g class="pp-head" style="transform-origin:100px 130px" transform="translate(100 130) scale(${k}) translate(-100 -130)">
        <ellipse cx="66" cy="96" rx="5" ry="7" fill="${p.skin}"/><ellipse cx="134" cy="96" rx="5" ry="7" fill="${p.skin}"/>
        ${p.earrings ? `<circle cx="66" cy="106" r="2.6" fill="#E7BB7E"/><circle cx="134" cy="106" r="2.6" fill="#E7BB7E"/>` : ''}
        <path d="M66 90 C66 66 80 54 100 54 C120 54 134 66 134 90 C134 114 120 131 100 131 C80 131 66 114 66 90 Z" fill="${p.skin}"/>
        ${face}
        ${hairFront(p)}
      </g>
    </g>
  </g></svg>`;
}
