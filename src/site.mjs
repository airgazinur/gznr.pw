import fiz from './cases/fiz.mjs';
import ongaku from './cases/ongaku.mjs';
import apicbase from './cases/apicbase.mjs';
import apicbaseMobile from './cases/apicbase-mobile.mjs';
import article from './article.mjs';
import superlook from './cases/superlook.mjs';
import bet from './cases/bet.mjs';
import sabu from './cases/sabu.mjs';
import more from './cases/more.mjs';

const m = Object.fromEntries(more.map((c) => [c.slug, c]));

// Порядок и форма карточек на главной: sq — квадрат, cap — обложка с подписью справа, wide — во всю колонку.
export const projects = [
  [fiz, 'sq'], [ongaku, 'sq'], [apicbase, 'wide'],
  [apicbaseMobile, 'sq'], [superlook, 'sq'], [article, 'cap'],
  [bet, 'sq'], [sabu, 'sq'], [m.omron, 'cap'], [m['ya-shkolnik'], 'wide'],
  [m.locolo, 'sq'], [m['uv-melitta'], 'sq'], [m.difc, 'cap'], [m.kazanexpress, 'wide'],
  [m['akbars-med'], 'sq'], [m.mineserv, 'sq'], [m.finalprice, 'cap'],
].map(([c, shape]) => ({ ...c, shape, key: c.slug === 'design-in-code' ? 'studio' : c.slug }));

export const site = {
  url: 'https://gznr.pw',
  name: 'Газинур',
  role: 'Продуктовый и UX/UI дизайнер',
  desc: 'Портфолио продуктового и UX/UI дизайнера. 10 лет проектирую интерфейсы: FoodTech, AI, E-commerce, Healthcare, FinTech.',
  about: [
    '10 лет исследую и проектирую интерфейсы продуктов. + специализация в работе со смыслами, коммуникационном дизайне, маркетинге и медиа',
    'Образование: Прикладная информатика, бакалавр',
    'Русский, Английский (B2)',
    'Методы: JTBD, CustDev, CJM, user flow, A/B-тесты, конкурентный анализ, Service Design. Беру тот, который отвечает на вопрос, а не все сразу',
    'Инструменты: Figma, FigJam, Miro, React и Claude Code для прототипов и дизайн-системы, Google Analytics, Яндекс.Метрика',
    'FoodTech, AI, E-commerce, Healthcare, Media and social, Travel, Edu, FinTech',
    'Пишу музыку, играю на гитаре и пианино, спорт, аниме. Глубоко разбираюсь в медиа и трендах, видеомонтаж.',
  ],
  jobs: [
    ['Частная практика', 'UX/UI дизайнер', '2024 — сегодня'],
    ['Apicbase', 'Продуктовый дизайнер', '2022 — 2024'],
    ['ЦЦТ РТ', 'Продуктовый дизайнер', '2020 — 2022'],
    ['Technaxis', 'Дизайнер', '2019 — 2020'],
    ['Rockylabs', 'Дизайнер', '2016 — 2019'],
  ],
  texts: [
    ['design-in-code', 'Дизайн в коде', 'как Ongaku переехал из Figma в свою студию', '2026'],
    ['approach', 'Подход', 'как я работаю', '2026'],
  ],
  contacts: [
    ['Telegram', '@akbalin', 'https://t.me/akbalin'],
    ['LinkedIn', 'gazinurakbalin', 'https://www.linkedin.com/in/gazinurakbalin/'],
    ['Dribbble', 'gazinur', 'https://dribbble.com/gazinur'],
  ],
};

export const approach = {
  slug: 'approach', title: 'Подход', sub: 'Как я работаю',
  desc: 'Как я проектирую продукты: с чего начинаю, какие методы беру и когда от них отказываюсь.',
  lead: 'Можно сделать всё по учебнику: JTBD, карта пути, десять A/B-тестов, и получить такой же продукт, как у соседей. Метод отвечает на тот вопрос, который ему задали. Поэтому начинаю с вопроса.',
  items: [
    ['Сначала ситуация, потом экран', 'Что у человека сейчас в руках, чего он боится, что будет, если ошибётся. На приёмке заказа ответ был простой: в руках коробка, рядом водитель, который торопится. Из этого ответа вырос весь сценарий.', ['apicbase-mobile', 'Сканер раньше заказа в Apicbase']],
    ['Одна сильная гипотеза важнее десяти вариантов', 'Десять вариантов слабой идеи останутся слабой идеей. Поэтому сравниваю разные подходы, а не оттенки одного. Отброшенное сохраняю вместе с причиной.', ['apicbase', 'Девять вариантов и три идеи в Apicbase']],
    ['Сначала карта, потом экраны', 'Рисую, кто приходит, что про него известно и куда он может попасть. На карте сразу видно места, из которых нет выхода. На готовом экране они не видны.', ['bookmaker', 'Карта состояний в приложении букмекера']],
    ['Ошибка это тоже экран', 'Удачный путь занимает малую часть работы. Остальное про то, что банк не ответил, фото размыто, а сеть пропала. Если это не спроектировать, оно всё равно случится, только без меня.', ['fiz', 'Одиннадцать состояний одного экрана в Fiz']],
    ['Система предлагает, человек решает', 'Автоматика хороша, пока видно, что она сделала и как это отменить. Чем дороже ошибка, тем заметнее должно быть подтверждение.', ['fiz', 'Совпадения и правила в Fiz']],
    ['Слова часть интерфейса', 'Подписи пишу сам и сразу настоящие. Если кнопку трудно назвать, обычно неясно, что она делает.', ['ongaku', 'Кнопка, которая считает, в Ongaku']],
    ['Дизайн живёт в продукте', 'Лучше всего, когда макет и продукт собраны из одного и того же. Тогда нечему расходиться и нечего передавать.', ['design-in-code', 'Дизайн в коде']],
    ['Метрика до запуска', 'До разработки договариваемся, что должно измениться и где это увидим. Иначе после запуска любое число покажется успехом.', ['superlook', 'Гипотезы примерочной Superlook']],
  ],
  methods: [
    ['JTBD', 'Непонятно, зачем человек вообще сюда пришёл', '<a href="##apicbase-mobile/">Apicbase</a>, <a href="##superlook/">Superlook</a>, <a href="##ongaku/">Ongaku</a>'],
    ['Интервью', 'Надо услышать, как люди решают это сейчас, без нас', '<a href="##ongaku/">Ongaku</a>, <a href="##superlook/">Superlook</a>, <a href="##ya-shkolnik/">Я — школьник</a>'],
    ['Персона', 'В команде спорят о разных людях и не замечают этого', '<a href="##apicbase-mobile/">Apicbase</a>, <a href="##ya-shkolnik/">Я — школьник</a>'],
    ['Карта пути, CJM', 'Сценарий начинается до экрана и заканчивается после', '<a href="##apicbase-mobile/">Apicbase</a>'],
    ['Карта состояний', 'Много внешних сервисов, и каждый может не ответить', '<a href="##bookmaker/">Приложение букмекера</a>, <a href="##fiz/">Fiz</a>'],
    ['Разбор конкурентов', 'Нужно понять, что у всех одинаково по привычке, а что по делу', '<a href="##kazanexpress/">KazanExpress</a>, <a href="##ongaku/">Ongaku</a>'],
    ['Тест сценария', 'Решение кажется очевидным. Обычно только мне', '<a href="##superlook/">Superlook</a>, <a href="##omron/">Omron</a>'],
    ['A/B-тест', 'Вариантов два, оба хороши, людей хватает на честный ответ', '<a href="##superlook/">Superlook</a>'],
  ],
  end: 'Когда метод начинают заполнять ради заполнения, я его убираю. Карта пути нужна, пока после неё меняется экран. Если не меняется ничего, это отчёт.',
};

// Цвет фона плаката и цвет подписи под ним
export const inks = {
  studio: ['#0728ff', '#fff'], fiz: ['#ffd21e', '#0b0b0f'], ongaku: ['#ffe3cf', '#0b0b0f'], apicbase: ['#fff3c9', '#0b0b0f'], 'apicbase-mobile': ['#00c274', '#06130d'],
  superlook: ['#ff2f7c', '#fff'], bookmaker: ['#1540ff', '#fff'], sabu: ['#0a0a0c', '#fff'], omron: ['#ff3347', '#fff'], 'ya-shkolnik': ['#5b35f5', '#fff'],
  locolo: ['#b9c6ff', '#0b0b0f'], 'uv-melitta': ['#090714', '#fff'], difc: ['#e4e6ff', '#0b0b0f'], kazanexpress: ['#ff2b3f', '#fff'],
  'akbars-med': ['#00b3a1', '#fff'], mineserv: ['#c6f57a', '#0b0b0f'], finalprice: ['#7a2cff', '#fff'],
};

// Экраны, которые лежат на холсте рядом с обложкой
const of = (dir, ...f) => f.map((x) => `${dir}/${x}`);
export const shots = {
  fiz: { phones: of('fiz', 'cat', 'match', 'similar', 'later', 'done'), wide: of('fiz', 'team') },
  ongaku: { phones: [...of('ongaku', 'mark', 'ready', 'match', 'home', 'title'), ...of('ongaku', 'own', 'fav', 'taste', 'catalog', 'home-d')] },
  studio: { wide: of('studio', 'profile', 'changes') },
  'apicbase-mobile': { phones: of('apicbase', 'orders', 'scan', 'found', 'receive', 'overview') },
  superlook: { phones: of('superlook', 'up1', 'tip1', 'mask2', 'gen', 'result'), wide: of('superlook', 'web-result') },
  apicbase: { wide: of('apicbase', 'plans', 'plan-runs') },
  bookmaker: { phones: of('bet', 'login', 'methods', 'wait', 'ok', 'pay') },
  sabu: { phones: of('sabu', 'lobby', 'r1', 'r2', 'r3'), wide: of('sabu', 'landing') },
  ...Object.fromEntries([['omron'], ['ya-shkolnik', 'school'], ['locolo'], ['uv-melitta', 'uv'], ['difc'], ['kazanexpress'], ['akbars-med', 'akbars'], ['mineserv'], ['finalprice']].map(([k, f]) => [k, { wide: [`more/${f || k}`] }])),
};
