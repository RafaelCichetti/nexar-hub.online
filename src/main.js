import { iniciarRodape } from './components/ui/halftone-wordmark-footer.js';
import './motion/vidro.js';
// O CSS não entra por aqui: vem em <link> no index.html (importado pelo JS, a página aparecia crua no recarregamento).
window.__nexar = true; // avisa a trava do index.html que o JS subiu (senão a abertura cai em 4 s)

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criarScroll } from './motion/smooth.js';
import { criarGuia } from './motion/guia.js';
import { scrollbar } from './motion/scrollbar.js';
import './motion/rolando.js';
import { ancoras } from './motion/ancoras.js';
import { criarHero } from './motion/hero.js';
import { conversa as criarConversa, controleVideo } from './motion/conversa.js';
import { abertura } from './motion/abertura.js';
import { nav } from './motion/nav.js';
import { secoes } from './motion/secoes.js';
import { pesquisa } from './motion/pesquisa.js';

// nada transiciona do estilo de antes do CSS: as transições voltam depois do primeiro quadro pintado
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('assentou')));
if (location.hash === '') scrollTo(0, 0);

const lenis = criarScroll();
if (import.meta.env.DEV) window.__lenis = lenis; // auditoria headless
criarGuia({ lenis });
scrollbar({ lenis });
ancoras({ lenis });
criarConversa();
nav();

// Deixe o navegador pintar o texto antes de inicializar o WebGL.
const proximoQuadro = () => new Promise(done => requestAnimationFrame(() => setTimeout(done, 0)));
await proximoQuadro();
const hero = criarHero();
controleVideo();
await proximoQuadro();

const fonte = Promise.race([
  Promise.all([document.fonts.load('400 100px "Source Serif 4 Variable"'), document.fonts.load('500 16px "Schibsted Grotesk Variable"')]),
  new Promise((r) => setTimeout(r, 1500)),
]);
fonte.finally(async () => {
  hero.medirVeu?.();
  abertura({ hero, lenis });
  await proximoQuadro();
  secoes();
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    pesquisa();
    ScrollTrigger.refresh();
  }, { rootMargin: '65% 0px' });
  near.observe(document.querySelector('.pesquisa'));
  await proximoQuadro();
  ScrollTrigger.refresh();
  lenis?.resize();
});

iniciarRodape(lenis);
