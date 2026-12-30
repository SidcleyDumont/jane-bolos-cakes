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
  // sem "S/N, Areal": com eles o Google Maps não encontra a rua. Trocar pelo link do ponto exato quando a Jane enviar
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rua Rivaldo Calixto, Mamanguape - PB, 58280-000'),
  email: 'janethebarbosasilva@gmail.com',
  whatsapp: { numero: '5583991824256', exibicao: '(83) 99182-4256' },
  instagram: { usuario: '@janeboloscakes', url: 'https://www.instagram.com/janeboloscakes' },
  // perfil parceiro @mund_odosalgado: fora do site até a Jane confirmar a descrição
};
// toda mensagem lembra as duas regras da encomenda
const INFO = 'Já vi que a encomenda é com pelo menos 3 dias de antecedência e 50% de entrada. Pode me passar mais informações?';
export const mensagens = {
  geral: `Oi, Jane! Vi seu site e quero fazer uma encomenda. ${INFO}`,
  aniversario: `Oi, Jane! Quero encomendar um bolo de aniversário. ${INFO}`,
  chantininho: `Oi, Jane! Quero um bolo em chantininho. ${INFO}`,
  ganache: `Oi, Jane! Quero um ganache cake. ${INFO}`,
  doces: `Oi, Jane! Quero encomendar doces para uma festa. ${INFO}`,
  tortas: `Oi, Jane! Quero encomendar uma torta. ${INFO}`,
  salgados: `Oi, Jane! Quero encomendar salgados. ${INFO}`,
  quilo: `Oi, Jane! Quero encomendar um bolo por quilo, sem topo. ${INFO}`,
  topoSimples: `Oi, Jane! Quero encomendar um bolo por quilo com topo simples. ${INFO}`,
  topo3d: `Oi, Jane! Quero encomendar um bolo por quilo com topo mais elaborado, em 3D. ${INFO}`,
  mini500: `Oi, Jane! Quero encomendar um mini bolo de 500 gramas. ${INFO}`,
  mini800: `Oi, Jane! Quero encomendar um mini bolo de 800 gramas. ${INFO}`,
  cardapio: `Oi, Jane! Vi o cardápio e quero escolher o recheio e a massa do meu bolo. ${INFO}`,
};
const link = (texto) => `https://wa.me/${negocio.whatsapp.numero}?text=${encodeURIComponent(texto)}`;
export const linkBolo = (legenda) => link(`Oi, Jane! Quero um bolo como este do seu site: ${legenda}. ${INFO}`);
export const linkWhatsApp = (tipo = 'geral') => {
  if (!mensagens[tipo]) throw new Error(`Mensagem de WhatsApp inexistente: ${tipo}`);
  return link(mensagens[tipo]);
};
export const menu = [
  { nome: 'Início', href: '#inicio' }, { nome: 'Bolos', href: '#bolos' }, { nome: 'Cardápio', href: '#cardapio' }, { nome: 'Preços', href: '#precos' },
  { nome: 'Como encomendar', href: '#como-encomendar' }, { nome: 'Contato', href: '#contato' },
];
