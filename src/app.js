const b = document.querySelector('.about button');
if (b) {
  const box = document.getElementById('about');
  b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    box.classList.toggle('open', open);
    b.querySelector('i').textContent = open ? '↑' : '↓';
  });
}
