// Небольшой набор блоков, из которых собраны страницы кейсов.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Размер webp читаем из заголовка файла, чтобы страница не прыгала при загрузке.
export function size(name) {
  const b = fs.readFileSync(path.join(ROOT, 'img', name + '.webp'));
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (type === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

export const img = (name, alt, { cls = '', eager = false, style = '' } = {}) => {
  const [w, h] = size(name);
  return `<img src="@@img/${name}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};

// Раздел: подпись слева, текст справа. Как строки на главной.
export const sec = (label, ...body) =>
  `<section class="row"><h3 class="label">${label}</h3><div class="body">${body.join('')}</div></section>`;
export const p = (...t) => t.map((x) => `<p>${x}</p>`).join('');
export const ul = (...t) => `<ul>${t.map((x) => `<li>${x}</li>`).join('')}</ul>`;
export const part = (id, n, title, lead) =>
  `<section class="row part" id="${id}"><p class="label">${n}</p><div class="body"><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div></section>`;
export const dec = (title, ...t) => decs('', title, ...t);
export const decs = (label, title, ...t) =>
  `<section class="row"><p class="label">${label}</p><div class="body"><h4>${title}</h4>${p(...t)}</div></section>`;

// Ряд экранов телефона. items: [файл, подпись, описание]
export const phones = (dir, items, { cls = '' } = {}) =>
  `<div class="fig phones ${cls}" tabindex="0" role="group" aria-label="Экраны"><div class="track">${items
    .map(([f, cap, alt]) => `<figure>${img(`${dir}/${f}`, alt || cap, { cls: 'phone' })}<figcaption>${cap}</figcaption></figure>`)
    .join('')}</div></div>`;

export const wide = (name, cap, { alt, cls = '', style = '' } = {}) =>
  `<figure class="fig wide ${cls}"><div class="scroll" tabindex="0" role="group" aria-label="${esc(alt || cap)}">${img(name, alt || cap, { style })}</div><figcaption>${cap}</figcaption></figure>`;

export const table = (head, rows, cap = '') =>
  `<figure class="fig tbl${head.length < 4 ? ' stack' : ''}"><div class="scroll" tabindex="0" role="group" aria-label="${esc(cap || 'Таблица')}"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td data-l="${esc(head[i])}"><span>${c}</span></td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`)
    .join('')}</tbody></table></div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

export const svgFig = (svg, cap, alt) =>
  `<figure class="fig draw"><div class="scroll" tabindex="0" role="group" aria-label="${esc(alt || cap)}">${svg}</div><figcaption>${cap}</figcaption></figure>`;

// ---- Схемы
export const T = (x, y, s, { fill = '#000', size = 13, anchor = 'start', weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>`;

export function node(x, y, w, h, title, sub = [], { tone = 'plain' } = {}) {
  const st = { plain: ['#fff', '#d9d9d9', '#000'], main: ['#0728ff', '#0728ff', '#fff'], soft: ['#eef0ff', '#c6cdff', '#000'], bad: ['#fff1ef', '#ffcfc8', '#000'], good: ['#eaf8ee', '#bfe8cb', '#000'] }[tone];
  const subs = [].concat(sub);
  const total = 18 + subs.length * 17;
  const y0 = y + (h - total) / 2 + 13;
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="${st[0]}" stroke="${st[1]}"/>` +
    T(x + 14, y0, title, { fill: st[2] }) +
    subs.map((s, i) => T(x + 14, y0 + 18 + i * 17, s, { size: 12, fill: tone === 'main' ? '#ffffffb8' : '#0000008a' })).join('');
}
export const line = (d) => `<path class="ln" pathLength="1" d="${d}" fill="none" stroke="#9a9a9a" marker-end="url(#ar)"/>`;
export const note = (x, y, s, o) => T(x, y, s, { size: 12, fill: '#0000008a', ...o });
let uid = 0;
export const svg = (w, h, inner) => {
  const id = `ar${++uid}`;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-hidden="true" font-family="inherit"><defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1l6 3-6 3" fill="none" stroke="#9a9a9a"/></marker></defs>${inner.replaceAll('url(#ar)', `url(#${id})`)}</svg>`;
};

// Набросок интерфейса из прямоугольников
export const R = (x, y, w, h, fill = '#e6e6e6', stroke) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>`;

export const sketches = (items, cap) =>
  `<figure class="fig sketches"><div class="grid">${items
    .map(({ art, title, text, chosen }) => `<div class="sk${chosen ? ' on' : ''}"><svg viewBox="0 0 320 200" aria-hidden="true">${art}</svg><p>${title}${chosen ? ' <span>выбран</span>' : ''}</p><p class="g">${text}</p></div>`)
    .join('')}</div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

export const pair = (items, cap, cls = '') =>
  `<figure class="fig pair ${cls}"><div class="two">${items.map(([n, alt]) => img(n, alt)).join('')}</div><figcaption>${cap}</figcaption></figure>`;

// ---- Движение
// Ролик обложки: картинка стоит сразу, видео подгружается, когда блок на экране (см. app.js).
export const mov = (name, { w, h, cls = '', eager = false, alt = '' } = {}) =>
  `<span class="mov ${cls}" style="aspect-ratio:${w}/${h}"><img src="@@img/mov/${name}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}><video data-src="@@img/mov/${name}.mp4" width="${w}" height="${h}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></span>`;

export const clip = (name, w, h, cap) =>
  `<figure class="fig wide clip">${mov(name, { w, h, alt: cap })}<figcaption>${cap}</figcaption></figure>`;

// Запись с телефона: один экран на цветном поле
export const solo = (name, w, h, cap) =>
  `<figure class="fig solo"><div class="stage">${mov(name, { w, h, alt: cap })}</div><figcaption>${cap}</figcaption></figure>`;

// Живой сценарий: телефон сам проходит шаги, рядом написано, что происходит. steps: [файл, заголовок, пояснение]
export const demo = (dir, steps, cap = 'Нажмите на шаг, чтобы остановиться на нём') => {
  const [w, h] = steps.map(([f]) => size(`${dir}/${f}`)).sort((a, b) => a[1] / a[0] - b[1] / b[0])[0];
  return `<figure class="fig demo" data-demo><div class="dphone" style="aspect-ratio:${w}/${h}">${steps
    .map(([f, t], i) => `<img src="@@img/${dir}/${f}.webp" width="${w}" height="${h}" alt="${esc(t)}"${i ? ' loading="lazy"' : ' class="on"'} decoding="async">`)
    .join('')}</div><div class="dtext"><ol>${steps
    .map(([, t, d], i) => `<li${i ? '' : ' class="on"'}><button type="button"><b>${t}</b><span>${d}</span><i aria-hidden="true"></i></button></li>`)
    .join('')}</ol><figcaption>${cap}</figcaption></div></figure>`;
};

// Было и стало под одной шторкой
export const compare = (a, b, la, lb, cap) => {
  const [w, h] = size(a);
  return `<figure class="fig cmp" data-cmp><div class="cbox" style="aspect-ratio:${w}/${h};--x:50%">${img(a, la)}${img(b, lb, { cls: 'top' })}<span class="ln" aria-hidden="true"></span><input type="range" min="0" max="100" value="50" aria-label="${esc(la)} и ${esc(lb)}"></div><figcaption>${cap}</figcaption></figure>`;
};

export const nums = (label, items, cap) =>
  `<section class="row nums"><h3 class="label">${label}</h3><div class="body"><div class="ns">${items.map(([n, t]) => `<p><b data-n>${n}</b><span>${t}</span></p>`).join('')}</div>${cap ? `<p class="g sm">${cap}</p>` : ''}</div></section>`;

// Задача человека одной фразой (JTBD)
export const job = (when, want, so) =>
  `<section class="row job"><h3 class="label">JTBD</h3><div class="body"><p><span>Когда</span> ${when}, <span>хочу</span> ${want}, <span>чтобы</span> ${so}.</p></div></section>`;

export const persona = (name, who, cols) =>
  `<section class="row persona"><h3 class="label">Персона</h3><div class="body"><h4>${name}</h4><p>${who}</p><div class="pc">${cols.map(([t, l]) => `<div><p class="g">${t}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div></div></section>`;

export const wideTable = (head, rows, cap) => table(head, rows, cap).replace('fig tbl', 'fig tbl big');

// Маленькая студия внутри статьи: шесть экранов на общих переменных
export const lab = (cap) => {
  const btn = (t, ghost) => `<i class="lb${ghost ? ' gh' : ''}">${t}</i>`;
  const ln = (w, c = '') => `<i class="ll ${c}" style="width:${w}%"></i>`;
  const pic = (c, h = 46) => `<i class="lp" style="height:${h}px;--c:${c}"></i>`;
  const scr = [
    `${ln(46, 'k')}<div class="l2">${pic(1, 74)}${pic(2, 74)}</div>${ln(70)}${ln(40, 's')}${btn('Смотреть')}`,
    `<div class="lr"><i class="la"></i><div>${ln(70, 'k')}${ln(44, 's')}</div></div>${ln(94)}${ln(78)}<div class="l2">${btn('Написать')}${btn('Сравнить', 1)}</div>${pic(3, 52)}`,
    `${ln(38, 'k')}${[1, 2, 3].map((c) => `<div class="lr"><i class="lq" style="--c:${c}"></i><div>${ln(80)}${ln(50, 's')}</div>${btn('+1', 1)}</div>`).join('')}`,
    `${ln(60, 'k')}${ln(86, 's')}<i class="lf"></i><i class="lf"></i>${btn('Продолжить')}`,
    `${pic(2, 56)}<div class="lm">${ln(64, 'k')}${ln(90, 's')}<div class="l2">${btn('Отмена', 1)}${btn('Удалить')}</div></div>`,
    `${ln(30, 'k')}<i class="lc">Видели финал?</i><i class="lc me">Два раза</i><i class="lc">И как?</i><div class="lr"><i class="lf"></i>${btn('↑')}</div>`,
  ];
  return `<figure class="fig lab" data-lab><div class="lt"><label>Скругление<input type="range" min="0" max="20" value="4" data-k="r"></label><div class="lsw" role="group" aria-label="Цвет кнопки">${['#0728ff', '#ff2f7c', '#00b368', '#111111'].map((c, i) => `<button type="button" data-c="${c}" style="--s:${c}" aria-label="Цвет ${i + 1}" aria-pressed="${!i}"></button>`).join('')}</div><label>Воздух<input type="range" min="6" max="14" value="8" data-k="g"></label><button type="button" class="ltm" data-dark aria-pressed="false">Тёмная тема</button></div><div class="ls" aria-hidden="true">${scr.map((s) => `<div class="lx">${s}</div>`).join('')}</div><figcaption>${cap}</figcaption></figure>`;
};
