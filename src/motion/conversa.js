import { REDUZIDO } from './ease.js';
import { comercial, destino } from '../comercial.js';

export function conversa() {
  const el = id => document.getElementById(id);
  const descricao = el('descricao'), servico = el('servico');
  const aviso = el('aviso'), manual = el('manual');
  function atualizar() {
    el('endereco').hidden = servico.value !== 'reformulacao';
    el('pergunta').textContent = servico.value === 'indefinido' ? 'Qual é a principal dificuldade hoje?' : 'Descrição do projeto';
    manual.hidden = true;
  }
  const tipoInicial = new URLSearchParams(location.search).get('projeto');
  if ([...servico.options].some(o => o.value === tipoInicial)) servico.value = tipoInicial;
  atualizar();
  servico.onchange = atualizar;
  const {whatsapp,email} = comercial;
  el('abrir').textContent = whatsapp ? 'Abrir WhatsApp' : email ? 'Abrir e-mail' : 'Copiar resumo';
  aviso.textContent = whatsapp ? 'Você poderá revisar e enviar a mensagem pelo WhatsApp.' : email ? 'Revise a mensagem no seu aplicativo de e-mail.' : 'Copie o resumo para compartilhar seu pedido.';
  descricao.form.onsubmit = async e => {
    e.preventDefault();
    const tipo = servico.value, texto = descricao.value;
    const empresa = el('empresa').value, url = el('url').value;
    const assunto = servico.selectedOptions[0].dataset.acao;
    const resumo = ['Olá, Nexar! Quero um orçamento para '+assunto+'.',texto.trim(),
      empresa.trim() && 'Empresa — '+empresa.trim(),tipo==='reformulacao' && url.trim() && 'Site atual — '+url.trim()].filter(Boolean).join('\n');
    const link = destino(resumo);
    if (whatsapp) return window.open(link,'_blank','noopener,noreferrer');
    if (email) { location.href = link; return; }
    manual.hidden = false;
    const campo = manual.querySelector('textarea');
    campo.value = resumo;
    try {
      await navigator.clipboard.writeText(resumo);
      aviso.textContent = 'Resumo copiado.';
    } catch {
      aviso.textContent = 'Não foi possível copiar. Selecione e copie o resumo abaixo.';
      campo.focus();
      campo.select();
    }
  };
  const inicial = aviso.textContent;
  descricao.form.addEventListener('input', () => {
    manual.hidden = true;
    aviso.textContent = inicial;
  });
}

export function controleVideo() {
  const video = document.querySelector('video'), pausa = document.getElementById('pausa');
  pausa.hidden = REDUZIDO || navigator.connection?.saveData || !document.querySelector('.hero.is-gl');
  pausa.onclick = () => {
    const parado = !video.dataset.pausado;
    if (parado) {
      video.dataset.pausado = '1';
      video.pause();
    } else {
      delete video.dataset.pausado;
      video.play().catch(() => {});
    }
    pausa.textContent = parado ? '▶' : 'Ⅱ';
    pausa.title = parado ? 'Retomar animação' : 'Pausar animação';
    pausa.setAttribute('aria-label', pausa.title);
  };

}
