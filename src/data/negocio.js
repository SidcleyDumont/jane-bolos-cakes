// Fonte única dos dados do negócio. Só entra aqui o que a Jane confirmou.
export const site = {
  url: 'https://jane-bolos-cakes.vercel.app',
  indexar: false, // versão de apresentação. Mudar para true quando a proprietária aprovar.
  titulo: 'Jane Bolos Cakes, bolos e doces em Mamanguape, PB',
  descricao: 'Bolos para aniversário, chantininho, ganache cake, doces, tortas e salgados em Mamanguape, Paraíba. Encomende com a Jane pelo WhatsApp.',
};
export const negocio = {
  nome: 'Jane Bolos Cakes',
  cidade: 'Mamanguape, PB',
  endereco: 'Rua Rivaldo Calixto, S/N, Areal, Mamanguape, PB.',
  email: 'Janethebarbosasilva@gmail.com',
  whatsapp: { numero: '5583991824256', exibicao: '(83) 99182-4256' },
  instagram: { usuario: '@janeboloscakes', url: 'https://www.instagram.com/janeboloscakes' },
  parceiro: { usuario: '@mund_odosalgado', url: 'https://www.instagram.com/mund_odosalgado' },
};
const INFO = 'Pode me passar mais informações?';
export const mensagens = {
  geral: `Oi, Jane! Vi seu site e quero fazer uma encomenda. ${INFO}`,
  aniversario: `Oi, Jane! Quero encomendar um bolo de aniversário. ${INFO}`,
  chantininho: `Oi, Jane! Quero um bolo em chantininho. ${INFO}`,
  ganache: `Oi, Jane! Quero um ganache cake. ${INFO}`,
  doces: `Oi, Jane! Quero encomendar doces para uma festa. ${INFO}`,
  tortas: `Oi, Jane! Quero encomendar uma torta. ${INFO}`,
  salgados: `Oi, Jane! Quero encomendar salgados. ${INFO}`,
};
export const linkWhatsApp = (tipo = 'geral') => {
  if (!mensagens[tipo]) throw new Error(`Mensagem de WhatsApp inexistente: ${tipo}`);
  return `https://wa.me/${negocio.whatsapp.numero}?text=${encodeURIComponent(mensagens[tipo])}`;
};
export const menu = [
  { nome: 'Início', href: '#inicio' }, { nome: 'Bolos', href: '#bolos' },
  { nome: 'Como encomendar', href: '#como-encomendar' }, { nome: 'Contato', href: '#contato' },
];
