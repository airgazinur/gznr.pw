// Сборка сайта: node build.mjs → папка docs/, её раздаёт GitHub Pages. Зависимостей нет.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { site, projects, approach } from './src/site.mjs';
import { img } from './src/lib.mjs';

const OUT = 'docs';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync('src/img', `${OUT}/img`, { recursive: true });
fs.cpSync('src/fonts', `${OUT}/fonts`, { recursive: true });
const css = fs.readFileSync('src/style.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
const js = fs.readFileSync('src/app.js', 'utf8');
const v = crypto.createHash('sha1').update(css + js).digest('hex').slice(0, 8);
fs.writeFileSync(`${OUT}/style.css`, css);
fs.writeFileSync(`${OUT}/app.js`, js);

const page = ({ dir = '', title, desc, og, body, cls = '', abs }) => {
  const up = abs ? '/' : dir ? '../' : '';
  const url = `${site.url}/${dir ? dir + '/' : ''}`;
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${abs ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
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
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/png" href="@@img/favicon.png">
<link rel="apple-touch-icon" href="@@img/apple-touch-icon.png">
<link rel="preload" href="@@fonts/inter-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="@@fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="@@style.css?v=${v}">
<noscript><style>.about .more{grid-template-rows:1fr;visibility:visible}.about button{pointer-events:none}.about button i{display:none}</style></noscript>
</head>
<body class="${cls}">
${body}
<script src="@@app.js?v=${v}" defer></script>
</body>
</html>
`.replaceAll('@@', up);
  const file = path.join(OUT, dir, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(abs ? `${OUT}/404.html` : file, html);
};

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const contacts = `<section class="row"><h2 class="label">Контакты</h2><div class="body rows">${site.contacts
  .map(([n, h, u]) => `<a class="line" href="${u}" target="_blank" rel="noopener"><span>${n}</span><span class="r">${h}</span></a>`).join('')}</div></section>`;

// ---- Главная
const card = (p, i) => `<a class="card ${p.shape}" href="@@${p.slug}/"><span class="cover" style="view-transition-name:c-${p.slug}">${img(p.cover, '', { eager: i < 4 })}</span><span class="cap"><span>${p.title}</span><span class="g">${p.sub}</span></span></a>`;

page({
  title: `${site.name}, продуктовый и UX/UI дизайнер`, desc: site.desc, og: 'home', cls: 'home',
  body: `<div class="col">
<header class="head">${img('avatar', 'Портрет Газинура', { cls: 'photo', eager: true })}<h1>${site.name}</h1><p class="g">${site.role}</p></header>
<main>
<section class="row about"><h2 class="label"><button type="button" aria-expanded="false" aria-controls="about">Обо мне <i aria-hidden="true">↓</i></button></h2>
<div class="more" id="about"><div>${site.about.map((t) => `<p>${t}</p>`).join('')}</div></div></section>
<hr>
<section class="row"><h2 class="label">Опыт</h2><div class="body rows">${site.jobs.map(([a, b, c]) => `<p class="line"><span>${a}<span class="g">, ${b}</span></span><span class="r">${c}</span></p>`).join('')}</div></section>
<hr>
<section class="row"><h2 class="label">Тексты</h2><div class="body rows">${site.texts.map(([s, a, b, c]) => `<a class="line" href="@@${s}/"><span>${a}<span class="g">, ${b}</span></span><span class="r">${c}</span></a>`).join('')}</div></section>
<hr>
<section class="row" id="work"><h2 class="label">Портфолио</h2><div class="body grid">${projects.map(card).join('')}</div></section>
<hr>
${contacts}
</main></div>`,
});

// ---- Кейсы
projects.forEach((c, i) => {
  const next = projects[(i + 1) % projects.length];
  const meta = [['Роль', c.role], ['Период', c.period], c.team && ['Команда', c.team], ['Платформы', c.platforms], c.link && ['Сайт', ext(c.link[1], c.link[0])]].filter(Boolean);
  page({
    dir: c.slug, title: `${c.title}. ${c.sub}`, desc: c.desc, og: c.slug, cls: 'case',
    body: `<header class="col head"><a class="back" href="@@"><i class="al" aria-hidden="true">↑</i> ${site.name}</a><span class="photo" style="view-transition-name:c-${c.slug}">${img(c.cover, '', { eager: true })}</span><h1>${c.title}</h1><p class="g">${c.sub}</p></header>
<main style="--tint:${c.tint}">
<section class="row facts"><h2 class="label">Проект</h2><dl class="body rows">${meta.map(([a, b]) => `<div class="line"><dt>${a}</dt><dd class="r">${b}</dd></div>`).join('')}</dl></section>
${c.toc ? `<nav class="row toc" aria-label="Содержание"><p class="label">Содержание</p><div class="body">${c.toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</div></nav>` : ''}
<div class="col"><hr></div>
${c.body.join('\n')}
</main>
<footer class="col"><hr><section class="row"><p class="label">Дальше</p><div class="body grid">${card({ ...next, shape: next.shape === 'wide' ? 'wide' : next.shape === 'sq' ? 'cap one' : 'cap' }, 9)}</div></section><hr>${contacts}</footer>`,
  });
});

// ---- Подход
page({
  dir: approach.slug, title: 'Подход. Как я работаю', desc: approach.desc, og: 'home', cls: 'case text',
  body: `<header class="col head"><a class="back" href="@@"><i class="al" aria-hidden="true">↑</i> ${site.name}</a>${img('avatar', '', { cls: 'photo', eager: true })}<h1>${approach.title}</h1><p class="g">${approach.sub}</p></header>
<main>${approach.items.map(([t, b, [s, l]]) => `<section class="row"><p class="label"></p><div class="body"><h2 class="h">${t}</h2><p>${b}</p><p><a href="@@${s}/">${l}</a></p></div></section>`).join('')}</main>
<footer class="col"><hr>${contacts}</footer>`,
});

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
console.log(`Готово: ${urls.length} страниц`);
