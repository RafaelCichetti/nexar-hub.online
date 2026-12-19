// Nav: as caixas ganham fio fora do hero; o link da seção na tela acende; o menu do celular abre e fecha.
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function nav() {
  const el = document.querySelector('[data-nav]');
  const hero = document.querySelector('.hero');
  if (hero) ScrollTrigger.create({
    trigger: hero, start: 'bottom 80px', end: 'max',
    onToggle: (st) => el.classList.toggle('is-sobre-pagina', st.isActive),
  });

  const links = [...el.querySelectorAll('.nav__link[href^="#"]')];
  for (const a of links) {
    const alvo = document.querySelector(a.getAttribute('href'));
    if (!alvo) continue;
    ScrollTrigger.create({ trigger: alvo, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => a.classList.toggle('is-ativo', st.isActive) });
  }

  const botao = el.querySelector('.nav__menu');
  const menu = el.querySelector('#menu');
  const opcoes = botao.parentElement;
  const fechar = () => {
    botao.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  };
  botao.addEventListener('click', () => {
    if (!menu.hidden) return fechar();
    botao.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
    menu.scrollTop = 0;
  });
  document.addEventListener('click', e => {
    if (!menu.hidden && (!opcoes.contains(e.target) || e.target.closest('a'))) fechar();
  });
  opcoes.addEventListener('focusout', e => {
    if (e.relatedTarget && !opcoes.contains(e.relatedTarget)) fechar();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { fechar(); botao.focus(); }
  });
}
