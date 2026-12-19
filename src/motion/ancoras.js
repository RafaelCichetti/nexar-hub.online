export function ancoras({ lenis }) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey) return;
    const alvo = document.querySelector(a.hash);
    if (!alvo) return;
    e.preventDefault();
    const titulo = alvo.querySelector('h1,h2');
    if (titulo) {
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll:true });
    }
    const destino = Math.max(0, alvo.getBoundingClientRect().top + scrollY - (alvo.id === 'orcamento' ? 0 : 72));
    history.replaceState(null, '', a.hash);
    if (!lenis) return scrollTo(0, destino);
    const delta = destino - lenis.scroll;
    if (Math.abs(delta) > innerHeight * 2.5) lenis.scrollTo(destino - Math.sign(delta)*innerHeight, { immediate:true, force:true });
    lenis.scrollTo(destino, { duration:0.85, easing:t => 1-(1-t)**3, force:true });
  });
}
