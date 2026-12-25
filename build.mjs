// Сборка сайта: node build.mjs → папка docs/, её раздаёт GitHub Pages. Зависимостей нет.
// Три версии из одних и тех же кейсов: основная /, плакаты /v2/, холст /v3/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { site, projects, approach, shots, inks } from './src/site.mjs';
import { img, mov, table, size } from './src/lib.mjs';

const fields = JSON.parse(fs.readFileSync('src/covers.json', 'utf8'));

const OUT = 'docs';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync('src/img', `${OUT}/img`, { recursive: true });
fs.cpSync('src/fonts', `${OUT}/fonts`, { recursive: true });
const ver = {};
for (const f of ['style.css', 'v2.css', 'v3.css', 'app.js', 'canvas.js']) {
  let s = fs.readFileSync(`src/${f}`, 'utf8');
  if (f.endsWith('.css')) s = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
  fs.writeFileSync(`${OUT}/${f}`, s);
  ver[f] = `${f}?v=${crypto.createHash('sha1').update(s).digest('hex').slice(0, 8)}`;
}

const themes = {
  main: { base: '', css: ['style.css'], js: ['app.js'] },
  v2: { base: 'v2/', css: ['style.css', 'v2.css'], js: ['app.js'] },
  v3: { base: 'v3/', css: ['style.css', 'v3.css'], js: ['app.js'] },
};

// В разметке @@ — путь до корня сайта, ## — путь до корня текущей версии.
const page = ({ theme = themes.main, dir = '', title, desc, og, body, cls = '', abs, js = [], color = '#ffffff' }) => {
  const at = theme.base + (dir ? dir + '/' : '');
  const up = abs ? '/' : '../'.repeat(at.split('/').length - 1);
  const url = `${site.url}/${dir ? dir + '/' : ''}`;
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${abs || theme.base ? '<meta name="robots" content="noindex">\n' : ''}${abs ? '' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/img/og/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${color}">
<link rel="icon" type="image/png" href="@@img/favicon.png">
<link rel="apple-touch-icon" href="@@img/apple-touch-icon.png">
<link rel="preload" href="@@fonts/inter-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="@@fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${theme.css.map((f) => `<link rel="stylesheet" href="@@${ver[f]}">`).join('\n')}
<script>document.documentElement.classList.add('js')</script>
<noscript><style>.about .more{grid-template-rows:1fr;visibility:visible}.about button{pointer-events:none}.about button i,[data-calm]{display:none}.demo li span{max-height:none;opacity:.62}</style></noscript>
</head>
<body class="${cls}">
${body}
${[...theme.js, ...js].map((f) => `<script src="@@${ver[f]}" defer></script>`).join('\n')}
</body>
</html>
`.replaceAll('@@', up).replaceAll('##', up + theme.base);
  const file = abs ? `${OUT}/404.html` : path.join(OUT, at, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const links = site.contacts.map(([n, h, u]) => `<a class="line" href="${u}" target="_blank" rel="noopener"><span>${n}</span><span class="r">${h}</span></a>`).join('');
const contacts = `<section class="row"><h2 class="label">Контакты</h2><div class="body rows">${links}</div></section><hr>
<section class="row"><h2 class="label">Сайт</h2><div class="body rows"><button type="button" class="line" data-calm><span>Движение на сайте</span><span class="r">включено</span></button></div></section>`;

const DIM = { sq: [720, 720], wide: [1200, 768], hero: [1600, 900], post: [840, 840] };
const cover = (p, dim, o = {}) => mov(`${p.key}-${dim}`, { w: DIM[dim][0], h: DIM[dim][1], ...o });

// Обложка: неподвижный фон и одна деталь продукта поверх. Слой с деталью шире на 8% с каждой стороны, чтобы при наведении не открылся край.
// Ролик поверх экрана: стоит, пока карточку не тронули (см. app.js). Доли: место экрана в обложке из tools/covers.
const clips = { 'ongaku-sq': [110 / 720, 78 / 720, 500 / 720] };
const pc = (n) => `${+(n * 100).toFixed(3)}%`;
const still = (p, dim, eager) => {
  const c = clips[`${p.key}-${dim}`];
  const act = c ? `<span class="act" data-act><video data-src="@@img/cover/${p.key}-${dim}.mp4" style="left:${pc(c[0])};top:${pc(c[1])};width:${pc(c[2])}" width="720" height="926" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video></span>` : '';
  const [W, H] = DIM[dim], f = `@@img/cover/${p.key}-${dim}`, w = Math.round(W * 1.16), h = Math.round(H * 1.16);
  return `<span class="still" style="${dim === 'hero' ? `aspect-ratio:${W}/${H};` : ''}background:${fields[p.key]}"><img src="${f}.webp"${dim === 'hero' ? ` srcset="${f}-s.webp 1160w, ${f}.webp 2784w" sizes="(max-width:760px) 116vw, 1378px"` : ''} width="${w}" height="${h}" alt=""${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>${act}</span>`;
};

// ---- Основная: главная
const card = (p, i) => `<a class="card ${p.shape}" href="##${p.slug}/"><span class="cover" style="view-transition-name:c-${p.slug}">${still(p, p.shape === 'sq' || p.shape === 'cap one' ? 'sq' : 'wide', i < 2)}</span><span class="cap"><span>${p.title}</span><span class="g">${p.sub}</span></span></a>`;
const title = `${site.name}, продуктовый и UX/UI дизайнер`;

page({
  title, desc: site.desc, og: 'home', cls: 'home',
  body: `<div class="col">
<header class="head">${img('avatar', 'Портрет Газинура', { cls: 'photo', eager: true })}<h1>${site.name}</h1><p class="g">${site.role}</p></header>
<main>
<section class="row about"><h2 class="label"><button type="button" aria-expanded="false" aria-controls="about">Обо мне <i aria-hidden="true">↓</i></button></h2>
<div class="more" id="about"><div>${site.about.map((t) => `<p>${t}</p>`).join('')}</div></div></section>
<hr>
<section class="row"><h2 class="label">Опыт</h2><div class="body rows">${site.jobs.map(([a, b, c]) => `<p class="line"><span>${a}<span class="g">, ${b}</span></span><span class="r">${c}</span></p>`).join('')}</div></section>
<hr>
<section class="row"><h2 class="label">Тексты</h2><div class="body rows">${site.texts.map(([s, a, b, c]) => `<a class="line" href="##${s}/"><span>${a}<span class="g">, ${b}</span></span><span class="r">${c}</span></a>`).join('')}</div></section>
<hr>
<section class="row" id="work"><h2 class="label">Портфолио</h2><div class="body grid">${projects.map(card).join('')}</div></section>
<hr>
${contacts}
</main></div>`,
});

// ---- Плакаты: главная
const post = (p, i) => `<a class="post" href="##${p.slug}/" style="--bg:${inks[p.key][0]};--fg:${inks[p.key][1]}"><span class="art" style="view-transition-name:c-${p.slug}">${cover(p, 'post', { eager: i < 6 })}</span><span class="pt"><b>${p.title}</b><span>${p.sub}</span></span></a>`;
page({
  theme: themes.v2, title, desc: site.desc, og: 'home', cls: 'wall',
  body: `<main class="tiles"><header class="tile intro"><div><h1>${site.name}</h1><p>${site.role}. 10 лет в продуктах: FoodTech, AI, E-commerce, Healthcare, FinTech.</p></div><nav>${site.texts.map(([s, a, b]) => `<a href="##${s}/">${a}<span>, ${b}</span></a>`).join('')}</nav></header>
${projects.map(post).join('\n')}
<footer class="tile outro"><div>${site.contacts.map(([n, , u]) => ext(u, n)).join('')}</div><button type="button" data-calm>Движение <span class="r">включено</span></button></footer></main>`,
});

// ---- Холст: главная
const shot = (f, wide) => { const [w, h] = size(f); return `<button type="button" class="shot${wide ? ' w' : ''}" style="aspect-ratio:${w}/${Math.min(h, w * 2.17)}">${img(f, '')}</button>`; };
const board = (p) => {
  const s = shots[p.key] || {};
  return `<section class="board" id="${p.slug}"><h2><a href="##${p.slug}/">${p.title}</a><span>${p.sub}</span></h2><div class="bh">${cover(p, 'hero')}</div>${s.phones ? `<div class="br p">${s.phones.map((f) => shot(f)).join('')}</div>` : ''}${s.wide ? `<div class="br w${s.wide.length}">${s.wide.map((f) => shot(f, 1)).join('')}</div>` : ''}<div class="bt"><p>${p.gist || p.desc}</p><a href="##${p.slug}/">Открыть ${p.kind === 'text' ? 'статью' : 'кейс'} →</a></div></section>`;
};
const cols = [[], [], [], [], [], []];
projects.forEach((p, i) => cols[i % 6].push(board(p)));
page({
  theme: themes.v3, title, desc: site.desc, og: 'home', cls: 'cv', js: ['canvas.js'], color: '#e9e9ec',
  body: `<header class="who"><h1>${site.name}</h1><p>${site.role}</p></header>
<nav class="nv" aria-label="Проекты">${projects.map((p) => `<a href="#${p.slug}">${p.title}</a>`).join('')}<hr>${site.texts.slice(1).map(([s, a]) => `<a href="##${s}/">${a}</a>`).join('')}${site.contacts.map(([n, , u]) => ext(u, n)).join('')}</nav>
<main class="view" tabindex="-1"><div class="world">
<div class="c0"><section class="board card0" id="hi"><div><p class="big">${site.name}</p><p class="big g">${site.role}</p></div><p>10 лет проектирую интерфейсы. Здесь все работы сразу: отъезжайте, приближайте, открывайте. Как в файле, только собрано в коде.</p><ul>${site.jobs.map(([a, , c]) => `<li><span>${a}</span><span>${c}</span></li>`).join('')}</ul></section></div>
${cols.map((c) => `<div class="cN">${c.join('')}</div>`).join('\n')}
</div></main>
<div class="tools"><button type="button" data-z="out" aria-label="Отдалить">−</button><output>100%</output><button type="button" data-z="in" aria-label="Приблизить">+</button><button type="button" data-z="fit">Вместить</button><button type="button" data-night aria-pressed="false">Тёмная</button><a href="@@">Списком</a></div>
<p class="tip" aria-hidden="true"><span class="d">Тяните холст, приближайте щипком или ⌘ и колесом. Стрелки ведут по проектам</span><span class="t">Тяните и приближайте двумя пальцами</span></p>`,
});

// ---- Кейсы, статья и подход, в каждой версии
for (const [name, theme] of Object.entries(themes)) {
  const head = (c, sub) => `<header class="col head"><a class="back" href="##"><i class="al" aria-hidden="true">↑</i> ${site.name}</a><h1>${c}</h1><p class="g">${sub}</p></header>`;
  const hero = (c) => name === 'v2'
    ? `<div class="band" style="background:${inks[c.key][0]}"><div style="view-transition-name:c-${c.slug}">${cover(c, 'post', { eager: true })}</div></div>`
    : `<div class="hero" style="view-transition-name:c-${c.slug}">${still(c, 'hero', true)}</div>`;
  projects.forEach((c, i) => {
    const next = projects[(i + 1) % projects.length];
    const meta = c.meta || [['Роль', c.role], ['Период', c.period], c.team && ['Команда', c.team], ['Платформы', c.platforms], c.link && ['Сайт', ext(c.link[1], c.link[0])]].filter(Boolean);
    const nextCard = name === 'v2' ? post(next, 9) : card({ ...next, shape: next.shape === 'wide' ? 'wide' : next.shape === 'sq' ? 'cap one' : 'cap' }, 9);
    page({
      theme, dir: c.slug, title: `${c.title}. ${c.sub}`, desc: c.desc, og: c.slug, cls: `case ${name}${c.kind === 'text' ? ' story' : ''}`,
      body: `${head(c.title, c.sub)}
<main style="--tint:${c.tint}">
${hero(c)}
${c.gist ? `<p class="gist">${c.gist}</p>` : ''}
<section class="row facts"><h2 class="label">${c.kind === 'text' ? 'Статья' : 'Проект'}</h2><dl class="body rows">${meta.map(([a, b]) => `<div class="line"><dt>${a}</dt><dd class="r">${b}</dd></div>`).join('')}</dl></section>
${c.brief ? `<section class="row brief"><h2 class="label">Коротко</h2><dl class="body">${c.brief.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>` : ''}
${c.toc ? `<nav class="row toc" aria-label="Содержание"><p class="label">Содержание</p><div class="body">${c.toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</div></nav>` : ''}
<div class="col"><hr></div>
${c.body.join('\n')}
</main>
<footer class="col"><hr><section class="row"><p class="label">Дальше</p><div class="body grid">${nextCard}</div></section><hr>${contacts}</footer>`,
    });
  });
  page({
    theme, dir: approach.slug, title: 'Подход. Как я работаю', desc: approach.desc, og: 'home', cls: `case text ${name}`,
    body: `${head(approach.title, approach.sub)}
<main><p class="gist">${approach.lead}</p>${approach.items.map(([t, b, [s, l]]) => `<section class="row"><p class="label"></p><div class="body"><h2 class="h">${t}</h2><p>${b}</p><p><a href="##${s}/">${l}</a></p></div></section>`).join('')}
<section class="row part" id="methods"><p class="label"></p><div class="body"><h2>Методы</h2><p class="lead">Каждый отвечает на свой вопрос. Беру тот, который сейчас нужен.</p></div></section>
${table(['Метод', 'Когда беру', 'Где пригодился'], approach.methods)}
<section class="row"><p class="label"></p><div class="body"><p>${approach.end}</p></div></section></main>
<footer class="col"><hr>${contacts}</footer>`,
  });
}

// ---- 404
page({
  abs: true, title: 'Страница не найдена', desc: 'Такой страницы нет.', og: 'home', cls: 'case text',
  body: `<header class="col head"><a class="back" href="/"><i class="al" aria-hidden="true">↑</i> ${site.name}</a><h1>Такой страницы нет</h1><p class="g">Возможно, она переехала. Все проекты <a href="/#work">на главной</a>.</p></header>`,
});

const urls = ['', ...projects.map((p) => p.slug + '/'), approach.slug + '/'];
fs.writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${site.url}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync(`${OUT}/CNAME`, 'gznr.pw\n');
fs.writeFileSync(`${OUT}/.nojekyll`, '');
console.log(`Готово: ${urls.length} страниц, версий ${Object.keys(themes).length}`);
