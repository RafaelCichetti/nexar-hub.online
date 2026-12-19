// Use apenas dígitos com DDI. Em branco, usa e-mail ou cópia local.
export const comercial = { whatsapp: '5517997691100', email: '' };

export function destino(texto) {
  const corpo = encodeURIComponent(texto);
  if (comercial.whatsapp) return 'https://wa.me/' + comercial.whatsapp + '?text=' + corpo;
  if (comercial.email) return 'mailto:' + comercial.email + '?subject=Or%C3%A7amento%20Nexar%20Hub&body=' + corpo;
  return '';
}
