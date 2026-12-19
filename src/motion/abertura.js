import gsap from 'gsap';
import { REDUZIDO } from './ease.js';

export function abertura({ hero, lenis }) {
  const html = document.documentElement;
  const tl = gsap.timeline({ paused: true });

  if (!html.classList.contains('abertura') || REDUZIDO) {
    if (hero.ceu) {
      hero.ceu.estado.abre = 1;
      hero.medirVeu();
    }
    html.classList.remove('abertura');

    return;
  }
  html.classList.add('abertura-viva');
  lenis?.stop();

  hero.abrir(tl);
  if (!hero.ceu) tl.to({}, {duration:.8});
  const pular = () => { if (tl.progress() < 1) tl.progress(1); };
  const fim = () => {
    lenis?.start();
    html.classList.remove('abertura', 'abertura-viva');
    ['wheel', 'touchstart', 'keydown'].forEach((t) => removeEventListener(t, pular));
  };
  tl.eventCallback('onComplete', fim);
  ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, pular, { passive: true }));
  requestAnimationFrame(() => tl.play());
}
