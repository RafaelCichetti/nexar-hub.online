if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (const b of document.querySelectorAll('.botao, .nav__link, .nav__menu')) {
    b.addEventListener('pointermove', e => {
      if (document.documentElement.classList.contains('is-scrolling')) return;
      const box = b.getBoundingClientRect();
      b.style.setProperty('--x', (e.clientX - box.left) + 'px');
      b.style.setProperty('--y', (e.clientY - box.top) + 'px');
    });
  }
}
