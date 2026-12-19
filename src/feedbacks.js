import { iniciarRodape } from './components/ui/halftone-wordmark-footer.js';
import { nav } from './motion/nav.js';
import './motion/vidro.js';
import { destino } from './comercial.js';
import { Testimonials3D } from './components/ui/3d-testimonials.js';

nav({ lenis: null });
iniciarRodape(null);
const get = id => document.getElementById(id);
const link = destino('Olá, Nexar! Quero compartilhar minha experiência com o projeto.');
if (link) {
  const action = get('opinar');
  action.href = link;
  action.target = '_blank';
  action.rel = 'noopener noreferrer';
  action.hidden = false;
  get('canal').hidden = !link.startsWith('https://wa.me/');
}

const wall = get('parede');
const items = [...wall.querySelectorAll('.relatos > figure')];
get('status').textContent = items.length + ' depoimentos de clientes';
Testimonials3D(wall, items);
wall.classList.remove('lista');
const pause = get('pause'), mode = get('modo');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
mode.hidden = false;
function controls() {
  const list = wall.classList.contains('lista');
  wall.querySelectorAll('.ampliar').forEach(button => button.hidden = !list);
  pause.hidden = reduce.matches || list;
  pause.textContent = wall.classList.contains('parada') ? 'Retomar' : 'Pausar';
  mode.textContent = list ? 'Ver mural' : 'Ver lista';
}
pause.onclick = () => { wall.classList.toggle('parada'); controls(); };
mode.onclick = () => {
  wall.classList.toggle('lista');
  wall.scrollTop = 0;
  controls();
};
reduce.addEventListener('change', controls);
const dialog = get('leitura');
const closeButton = get('fechar');
const field = (card, selector) => card.querySelector(selector).textContent;

// Somente os originais da lista recebem botões. As cópias do mural ficam fora da ordem de Tab.
for (const card of items) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ampliar';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label', 'Ampliar depoimento de ' + field(card,'.t3d-card__name'));
  card.append(button);
}
controls();

function openCard(card) {
  if (!card || dialog.open) return;
  get('autor').textContent = field(card,'.t3d-card__name');
  get('cargo').textContent = field(card,'.t3d-card__user');
  get('inicial').textContent = field(card,'.t3d-avatar');
  get('relato').textContent = field(card,'blockquote');
  dialog.showModal();
  dialog.scrollTop = 0;
}

wall.addEventListener('click', event => openCard(event.target.closest('.t3d-card')));
wall.addEventListener('keydown', event => {
  if (event.target !== wall || wall.classList.contains('lista') || !['Enter',' '].includes(event.key)) return;
  event.preventDefault();
  const rect = wall.getBoundingClientRect();
  const middle = document.elementFromPoint(rect.left + rect.width/2, rect.top + rect.height/2);
  openCard(middle?.closest('.t3d-card') || items[0]);
});
closeButton.onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
