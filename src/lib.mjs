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
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td data-l="${esc(head[i])}">${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`)
    .join('')}</tbody></table></div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

export const svgFig = (svg, cap, alt) =>
  `<figure class="fig draw"><div class="scroll" tabindex="0" role="group" aria-label="${esc(alt || cap)}">${svg}</div><figcaption>${cap}</figcaption></figure>`;

// ---- Схемы
const T = (x, y, s, { fill = '#000', size = 13, anchor = 'start', weight = 400 } = {}) =>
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
export const line = (d) => `<path d="${d}" fill="none" stroke="#9a9a9a" marker-end="url(#ar)"/>`;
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
