// Fonte única dos dados do negócio. Só entra aqui o que a Jane confirmou.
export const site = {
  url: 'https://jane-bolos-cakes.vercel.app',
  indexar: true, // liberado para o Google em 30/12/2026, com autorização da proprietária. false volta a bloquear
  titulo: 'Bolos de aniversário em Mamanguape, PB | Jane Bolos Cakes',
  descricao: 'Confeitaria em Mamanguape, PB. Bolos personalizados para aniversários e festas, mini bolos, doces e salgados. Veja preços e encomende pelo WhatsApp.',
  verificacaoGoogle: '', // código da etiqueta HTML do Search Console. Vazio = não aparece na página
};
export const negocio = {
  nome: 'Jane Bolos Cakes',
  cidade: 'Mamanguape, PB',
  // o mesmo endereço em partes, para o Google. Tem de bater com o Perfil da Empresa
  local: { streetAddress: 'Rua Rivaldo Calixto, S/N, Areal', addressLocality: 'Mamanguape', addressRegion: 'PB', postalCode: '58280-000', addressCountry: 'BR' },
  endereco: 'Rua Rivaldo Calixto, S/N, Areal, Mamanguape, PB.',
  // sem "S/N, Areal": com eles o Google Maps não encontra a rua. Trocar pelo link do ponto exato quando a Jane enviar
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rua Rivaldo Calixto, Mamanguape - PB, 58280-000'),
  email: 'janethebarbosasilva@gmail.com',
  whatsapp: { numero: '5583991824256', exibicao: '(83) 99182-4256' },
  instagram: { usuario: '@janeboloscakes', url: 'https://www.instagram.com/janeboloscakes' },
  // perfil parceiro @mund_odosalgado: fora do site até a Jane confirmar a descrição
};
// toda mensagem diz que veio do site e lembra as duas regras da encomenda
const INFO = 'Vi no seu site que a encomenda é com pelo menos 3 dias de antecedência e 50% de entrada. Pode me passar mais informações?';
export const mensagens = {
  geral: `Oi, Jane! Quero fazer uma encomenda. ${INFO}`,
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
export const linkBolo = (legenda) => link(`Oi, Jane! Quero um bolo como o da foto "${legenda}". ${INFO}`);
export const linkWhatsApp = (tipo = 'geral') => {
  if (!mensagens[tipo]) throw new Error(`Mensagem de WhatsApp inexistente: ${tipo}`);
  return link(mensagens[tipo]);
};
export const menu = [
  { nome: 'Início', href: '#inicio' }, { nome: 'Bolos', href: '#bolos' }, { nome: 'Cardápio', href: '#cardapio' }, { nome: 'Preços', href: '#precos' },
  { nome: 'Como encomendar', href: '#como-encomendar' }, { nome: 'Contato', href: '#contato' },
];
