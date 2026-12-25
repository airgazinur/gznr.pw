// Движение на сайте. Без скрипта всё читается: картинки стоят на месте, шаги идут списком.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const media = matchMedia('(prefers-reduced-motion: reduce)');
let calm = false;
try { calm = localStorage.getItem('calm') === '1'; } catch {}
if (media.matches) calm = true;
const root = document.documentElement;
root.classList.toggle('calm', calm);
const seen = (els, fn, opt) => {
  const io = new IntersectionObserver((list) => list.forEach((e) => fn(e.target, e.isIntersecting, io)), opt);
  els.forEach((el) => io.observe(el));
};

// Обо мне
const about = document.querySelector('.about button');
if (about) {
  const box = document.getElementById('about');
  about.addEventListener('click', () => {
    const open = about.getAttribute('aria-expanded') !== 'true';
    about.setAttribute('aria-expanded', open);
    box.classList.toggle('open', open);
    about.querySelector('i').textContent = open ? '↑' : '↓';
  });
}

// Обложки: видео грузится, когда блок рядом, и играет, пока он виден
const live = new Set();
const play = (box) => {
  const v = box.querySelector('video');
  if (calm) return v.pause();
  if (!v.src) {
    v.src = v.dataset.src;
    v.addEventListener('playing', () => box.classList.add('on'), { once: true });
  }
  v.play().catch(() => {});
};
seen($$('.mov'), (box, on) => {
  if (on) { live.add(box); play(box); } else { live.delete(box); box.querySelector('video').pause(); }
}, { threshold: 0.15 });

// Ролик на обложке: с мышью играет, пока на карточку навели, на телефоне один раз, когда обложка целиком на экране
const hover = matchMedia('(hover:hover)');
$$('[data-act]').forEach((box) => {
  const v = box.querySelector('video'), card = box.closest('a');
  let timer = 0;
  const load = () => { if (!v.src) { v.preload = 'auto'; v.src = v.dataset.src; } };
  const start = () => {
    if (calm) return;
    clearTimeout(timer);
    load();
    v.currentTime = 0;
    v.play().catch(() => {});
  };
  const stop = () => {
    box.classList.remove('on');
    clearTimeout(timer);
    timer = setTimeout(() => v.pause(), 300);
  };
  v.addEventListener('playing', () => box.classList.add('on'));
  card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') start(); });
  card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') stop(); });
  seen([box], (el, on) => {
    if (hover.matches) { if (on && !calm) load(); } else if (on) start(); else stop();
  }, { threshold: 0.9 });
});

// Появление блоков
seen($$('.fig, .nums, .brief, .job'), (el, on, io) => { if (on) { el.classList.add('in'); io.unobserve(el); } }, { rootMargin: '0px 0px -12% 0px' });

// Живой сценарий
const demos = $$('[data-demo]').map((el) => {
  const imgs = $$('.dphone img', el), items = $$('li', el);
  const d = { el, i: 0, on: false, held: false };
  d.go = (n, dir = 1) => {
    if (n !== d.i) {
      imgs.forEach((im, k) => { im.classList.toggle('on', k === n); im.classList.toggle('was', k === d.i); });
      el.style.setProperty('--dir', dir);
      items.forEach((li, k) => li.classList.toggle('on', k === n));
      d.i = n;
    }
    clearTimeout(d.t);
    el.classList.remove('run');
    if (d.on && !d.held && !calm) {
      void el.offsetWidth;
      el.classList.add('run');
      d.t = setTimeout(() => d.go((d.i + 1) % items.length), 3200);
    }
  };
  items.forEach((li, k) => li.querySelector('button').addEventListener('click', () => { d.held = k === d.i ? !d.held : true; d.go(k, k < d.i ? -1 : 1); }));
  return d;
});
seen(demos.map((d) => d.el), (el, on) => {
  const d = demos.find((x) => x.el === el);
  d.on = on;
  if (on) $$('img', el).forEach((im) => { im.loading = 'eager'; });
  d.go(d.i);
}, { threshold: 0.35 });

// До и после
$$('[data-cmp]').forEach((el) => {
  const box = el.querySelector('.cbox'), input = el.querySelector('input');
  const set = (x) => box.style.setProperty('--x', x + '%');
  let touched = false;
  input.addEventListener('input', () => { touched = true; set(input.value); });
  seen([el], (_, on, io) => {
    if (!on || calm) return;
    io.disconnect();
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 2600);
      if (touched) return;
      set(50 + 38 * Math.sin(k * Math.PI * 2) * (1 - k * 0.35));
      if (k < 1) requestAnimationFrame(tick); else set(50);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.5 });
});

// Числа досчитываются один раз
seen($$('[data-n]'), (el, on, io) => {
  if (!on) return;
  io.unobserve(el);
  const m = el.textContent.match(/^(\d+)(.*)$/);
  if (calm || !m || +m[1] < 10) return;
  const t0 = performance.now(), end = +m[1];
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / 1100);
    el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4))) + m[2];
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, { threshold: 1 });

// Маленькая студия в статье
$$('[data-lab]').forEach((el) => {
  const dark = el.querySelector('[data-dark]'), range = $$('input', el), sw = $$('[data-c]', el);
  const setK = (i) => el.style.setProperty('--' + i.dataset.k, i.value + 'px');
  const setC = (b) => { el.style.setProperty('--c0', b.dataset.c); sw.forEach((x) => x.setAttribute('aria-pressed', x === b)); };
  let stop = false;
  range.forEach((i) => i.addEventListener('input', () => { stop = true; setK(i); }));
  sw.forEach((b) => b.addEventListener('click', () => { stop = true; setC(b); }));
  dark.addEventListener('click', () => { stop = true; const on = dark.getAttribute('aria-pressed') !== 'true'; dark.setAttribute('aria-pressed', on); el.classList.toggle('dark', on); });
  seen([el], (_, on, io) => {
    if (!on || calm) return;
    io.disconnect();
    const t0 = performance.now(), r = range[0];
    let c = 0;
    const tick = (t) => {
      const s = (t - t0) / 1000;
      if (stop) return;
      r.value = s < 1.6 ? 4 + 14 * (0.5 - 0.5 * Math.cos((s / 1.6) * Math.PI)) : 18;
      setK(r);
      const n = s > 3 ? 2 : s > 2.2 ? 1 : 0;
      if (n !== c) { c = n; setC(sw[n]); }
      if (s < 3.2) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.6 });
});

// Выключатель движения
$$('[data-calm]').forEach((b) => {
  const show = () => { b.querySelector('.r').textContent = calm ? 'выключено' : 'включено'; b.setAttribute('aria-pressed', calm); };
  show();
  b.addEventListener('click', () => {
    calm = !calm;
    try { localStorage.setItem('calm', calm ? '1' : '0'); } catch {}
    root.classList.toggle('calm', calm);
    show();
    live.forEach(play);
    demos.forEach((d) => d.go(d.i));
  });
});
