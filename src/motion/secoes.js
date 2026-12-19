// As seções do meio: imagens em pixel que chegam em blocos ao entrar na tela, 
// passos, manifesto que acende. Entradas por marco (por tempo), nunca presas ao scroll.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { criarPixel } from '../gl/pixel.js';
import { REDUZIDO } from './ease.js';

const celula = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--celula')) || 3;
const foco = (s) => (s ? s.split(' ').map(Number) : [0.5, 0.5]);

/** chama f uma vez quando el entra na tela (com folga) */
function aoVer(el, f, margem = '0px 0px -12% 0px') {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); f(); } }, { rootMargin: margem });
  io.observe(el);
}

export function secoes() {
  // imagens em pixel soltas
  document.querySelectorAll('[data-pixel]').forEach((el) => {
    const px = criarPixel(el, el.dataset.pixel, { foco: foco(el.dataset.foco), celula });
    aoVer(el, () => px.preparar(), '150% 0px 150% 0px'); // a versão fina fica pronta antes de a imagem chegar
    aoVer(el, () => px.chegar(0.6), '0px 0px 10% 0px');
  });



  passos();
  manifesto();

  entradas();
}

function passos() {
  const lista = document.querySelectorAll('.passo');
  lista.forEach((p, i) => aoVer(p, () => setTimeout(() => p.classList.add('is-visto'), i * 140)));
}

// manifesto: cada palavra acende quando a linha dela passa do meio da tela (troca por tempo, com transição)
function manifesto() {
  const el = document.querySelector('[data-acende]');
  if (!el) return;
  const palavras = el.textContent.trim().split(/\s+/);
  el.innerHTML = palavras.map((p) => `<span class="p">${p}</span>`).join(' ');
  const spans = [...el.querySelectorAll('.p')];
  if (REDUZIDO) { spans.forEach((s) => s.classList.add('is-on')); return; }
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', end: 'bottom 40%',
    onUpdate: (st) => {

      for (const s of spans) s.classList.toggle('is-on', st.progress >= spans.indexOf(s) / spans.length);
    },
  });
}

function entradas() {
  if (REDUZIDO) return;
  const grupos = [
    '.prova__selo',
    '.como__topo', '.pesquisa__texto', '.operacao', '.acao__visual', '.rodape__miolo',
  ];
  for (const sel of grupos) {
    const els = gsap.utils.toArray(sel);
    els.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 26 });
      aoVer(el, () => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'ce-out', delay: (i % 3) * 0.08 }));
    });
  }
}
