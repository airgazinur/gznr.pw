// Холст: камера над одной большой доской. Тянуть, приближать, перелетать к проекту.
(() => {
  const view = document.querySelector('.view'), world = document.querySelector('.world');
  const boards = [...document.querySelectorAll('.board')], nav = [...document.querySelectorAll('.nv a[href^="#"]')];
  const out = document.querySelector('.tools output'), tip = document.querySelector('.tip'), root = document.documentElement;
  const still = () => root.classList.contains('calm');
  const cam = { x: 0, y: 0, z: 0.2 };
  let raf = 0, idle = 0, cur = null, moved = false;
  const MIN = 0.03, MAX = 2;
  const phone = () => innerWidth <= 760;
  // Свободное место без панелей
  const area = () => phone() ? { l: 12, t: 96, r: innerWidth - 12, b: innerHeight - 88 } : { l: 256, t: 56, r: innerWidth - 32, b: innerHeight - 72 };

  const draw = () => {
    world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`;
    view.style.setProperty('--iz', Math.min(8, Math.max(1, 1 / cam.z)));
    let g = 48 * cam.z; while (g < 18) g *= 2; while (g > 48) g /= 2;
    view.style.setProperty('--gs', g + 'px'); view.style.setProperty('--gx', cam.x + 'px'); view.style.setProperty('--gy', cam.y + 'px');
    view.classList.toggle('far', cam.z < 0.16);
    out.textContent = Math.round(cam.z * 100) + '%';
    view.classList.add('go'); clearTimeout(idle);
    idle = setTimeout(() => { view.classList.remove('go'); mark(); try { sessionStorage.setItem('cam', JSON.stringify(cam)); } catch {} }, 160);
  };
  const box = (el) => {
    let x = 0, y = 0, e = el;
    while (e && e !== world) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const all = () => ({ x: 0, y: -60, w: world.offsetWidth, h: world.offsetHeight + 60 });
  const fit = (b, max = 1, top = 0) => {
    const a = area(), z = Math.min(max, (a.r - a.l) / b.w, (a.b - a.t) / (top ? Math.min(b.h, top) : b.h));
    const h = top ? Math.min(b.h, top) : b.h;
    return { z, x: a.l + (a.r - a.l - b.w * z) / 2 - b.x * z, y: a.t + (a.b - a.t - h * z) / 2 - b.y * z };
  };
  // Перелёт: на полпути камера чуть поднимается, чтобы было видно, куда летим
  const fly = (to, ms = 900) => {
    cancelAnimationFrame(raf);
    if (still()) { Object.assign(cam, to); return draw(); }
    const a = { ...cam }, t0 = performance.now(), w = innerWidth, h = innerHeight;
    const c = (q) => ({ x: (w / 2 - q.x) / q.z, y: (h / 2 - q.y) / q.z });
    const p = c(a), q = c(to), dist = Math.hypot(p.x - q.x, p.y - q.y) * Math.min(a.z, to.z) / w;
    const lift = Math.min(0.55, dist * 0.28);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      const z = Math.exp(Math.log(a.z) + (Math.log(to.z) - Math.log(a.z)) * e) * (1 - lift * Math.sin(Math.PI * e));
      // центр идёт с поправкой на масштаб, чтобы скорость на экране была ровной
      cam.z = z; cam.x = w / 2 - (p.x + (q.x - p.x) * e) * z; cam.y = h / 2 - (p.y + (q.y - p.y) * e) * z;
      draw();
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const zoomAt = (x, y, f) => {
    const z = Math.min(MAX, Math.max(MIN, cam.z * f)), k = z / cam.z;
    cam.x = x - (x - cam.x) * k; cam.y = y - (y - cam.y) * k; cam.z = z; draw();
  };
  const mark = () => {
    const a = area(), cx = ((a.l + a.r) / 2 - cam.x) / cam.z, cy = ((a.t + a.b) / 2 - cam.y) / cam.z;
    let best = null, d0 = Infinity;
    boards.forEach((b) => { const q = box(b), dx = Math.max(q.x - cx, 0, cx - q.x - q.w), dy = Math.max(q.y - cy, 0, cy - q.y - q.h), d = Math.hypot(dx, dy); if (d < d0) { d0 = d; best = b; } });
    cur = best;
    nav.forEach((n) => { const on = cam.z > 0.12 && best && n.hash === '#' + best.id; if (on && !n.classList.contains('on') && phone()) n.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); n.classList.toggle('on', on); });
  };
  const goTo = (b) => { cur = b; hush(); fly(fit(box(b), 1, phone() ? 0 : 1720)); };
  const hush = () => tip.classList.add('off');

  // Мышь и пальцы
  const pts = new Map(); let last = null, vx = 0, vy = 0, lt = 0;
  view.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    cancelAnimationFrame(raf); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false; vx = vy = 0; last = [e.clientX, e.clientY]; lt = e.timeStamp;
  });
  addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const was = pts.get(e.pointerId), now = [e.clientX, e.clientY];
    if (pts.size === 2) {
      const other = [...pts].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(was[0] - other[0], was[1] - other[1]) || 1, d1 = Math.hypot(now[0] - other[0], now[1] - other[1]);
      cam.x += (now[0] - was[0]) / 2; cam.y += (now[1] - was[1]) / 2;
      zoomAt((now[0] + other[0]) / 2, (now[1] + other[1]) / 2, d1 / d0); moved = true;
    } else {
      if (!moved && Math.hypot(now[0] - last[0], now[1] - last[1]) < 5) return;
      if (!moved) { moved = true; view.classList.add('grab'); hush(); try { view.setPointerCapture(e.pointerId); } catch {} }
      const dt = Math.max(1, e.timeStamp - lt); lt = e.timeStamp;
      vx = 0.7 * vx + 0.3 * (now[0] - was[0]) / dt; vy = 0.7 * vy + 0.3 * (now[1] - was[1]) / dt;
      cam.x += now[0] - was[0]; cam.y += now[1] - was[1]; draw();
    }
    pts.set(e.pointerId, now);
  });
  const up = (e) => {
    if (!pts.delete(e.pointerId)) return;
    view.classList.remove('grab');
    if (moved && !pts.size && !still() && e.timeStamp - lt < 60 && Math.hypot(vx, vy) > 0.15) {
      let t0 = performance.now();
      const glide = (t) => { const dt = Math.min(32, t - t0); t0 = t; cam.x += vx * dt; cam.y += vy * dt; vx *= 0.994 ** dt; vy *= 0.994 ** dt; draw(); if (Math.hypot(vx, vy) > 0.02) raf = requestAnimationFrame(glide); };
      raf = requestAnimationFrame(glide);
    }
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  view.addEventListener('wheel', (e) => {
    e.preventDefault(); cancelAnimationFrame(raf); hush();
    const k = e.deltaMode ? 16 : 1;
    if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * k * 0.01)); else { cam.x -= e.deltaX * k; cam.y -= e.deltaY * k; draw(); }
  }, { passive: false });
  // Нажатие: издалека подлететь к проекту, вблизи — к экрану, ещё раз — обратно
  let near = null;
  view.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); return; }
    const b = e.target.closest('.board'), s = e.target.closest('.shot, .bh');
    if (!b || e.target.closest('a')) return;
    const q = box(b), full = fit(q, 1, phone() ? 0 : 1720).z;
    if (cam.z < full * 0.8 || !s) { near = null; return goTo(b); }
    if (near === s) { near = null; return goTo(b); }
    near = s; hush(); fly(fit(box(s), 1.4), 700);
  });
  view.addEventListener('dragstart', (e) => e.preventDefault());

  // Клавиатура
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const i = Math.max(0, boards.findIndex((b) => b === cur));
    const order = [boards[0], ...nav.map((n) => document.getElementById(n.hash.slice(1)))], k = Math.max(0, order.indexOf(boards[i]));
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goTo(order[(k + 1) % order.length]);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goTo(order[(k - 1 + order.length) % order.length]);
    else if (e.key === '0') fly(fit(all()));
    else if (e.key === '+' || e.key === '=') zoomAt(innerWidth / 2, innerHeight / 2, 1.25);
    else if (e.key === '-') zoomAt(innerWidth / 2, innerHeight / 2, 0.8);
    else return;
    e.preventDefault();
  });
  world.addEventListener('focusin', (e) => {
    view.scrollTo(0, 0);
    if (!e.target.matches(':focus-visible')) return;
    const b = e.target.closest('.board'); if (b && b !== cur) goTo(b);
  });
  view.addEventListener('scroll', () => view.scrollTo(0, 0));

  nav.forEach((n) => n.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', n.hash); goTo(document.getElementById(n.hash.slice(1))); }));
  document.querySelector('.tools').addEventListener('click', (e) => {
    const z = e.target.dataset.z, a = area(), x = (a.l + a.r) / 2, y = (a.t + a.b) / 2;
    if (z === 'in') zoomAt(x, y, 1.25); if (z === 'out') zoomAt(x, y, 0.8); if (z === 'fit') { hush(); fly(fit(all())); }
  });
  const night = document.querySelector('[data-night]');
  const setNight = (on) => { root.classList.toggle('night', on); night.setAttribute('aria-pressed', on); night.textContent = on ? 'Светлая' : 'Тёмная'; try { localStorage.setItem('night', on ? '1' : ''); } catch {} };
  try { if (localStorage.getItem('night')) setNight(true); } catch {}
  night.addEventListener('click', () => setNight(!root.classList.contains('night')));

  // Начало: знакомство крупно, потом отъезд, чтобы было видно, сколько всего
  const start = () => {
    const hi = box(boards[0]), first = box(boards[1]), sec = box(boards.find((b) => b.id === 'ongaku') || boards[2]);
    const home = phone() ? fit(hi) : fit({ x: hi.x, y: hi.y - 60, w: sec.x + sec.w * 0.62 - hi.x, h: Math.max(hi.h, first.h) }, 1, 2100);
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('cam')); } catch {}
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) { Object.assign(cam, fit(box(target), 1, phone() ? 0 : 1720)); draw(); return; }
    if (saved && saved.z) { Object.assign(cam, saved); draw(); return; }
    if (still()) { Object.assign(cam, home); draw(); return; }
    Object.assign(cam, fit(hi, 1.1)); draw();
    setTimeout(() => { if (!moved) fly(home, 1500); }, 500);
  };
  start();
  addEventListener('resize', () => draw());
})();
