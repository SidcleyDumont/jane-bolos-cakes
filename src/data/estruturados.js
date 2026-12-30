// Dados estruturados (schema.org): só o que já está visível no site. Sem notas, avaliações nem horários.
import { site, negocio as n } from './negocio.js'; import { cardapio } from './conteudo.js';
const u = (c) => new URL(c, site.url).href, id = u('/#negocio');
const itens = (l) => l.map((i) => ({ '@type': 'MenuItem', name: typeof i === 'string' ? i : i[0], ...(typeof i === 'string' ? {} : { description: i[1] }) }));
const oferta = (name, price, extra = {}) => ({ '@type': 'Offer', itemOffered: { '@type': 'Product', name }, price, priceCurrency: 'BRL', url: u('/#precos'), ...extra });
export const estruturados = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebSite', '@id': u('/#site'), url: u('/'), name: n.nome, inLanguage: 'pt-BR', publisher: { '@id': id } },
  { '@type': 'Bakery', '@id': id, name: n.nome, description: site.descricao, url: u('/'), logo: u('/marca/logo-fundo-bordo.png'), image: [u('/compartilhar.jpg'), u('/fotos/bolo-dois-andares-flores-1440.webp'), u('/fotos/bolo-fazenda-899.webp')],
    telephone: '+' + n.whatsapp.numero, email: n.email, address: { '@type': 'PostalAddress', ...n.local }, hasMap: n.mapa, sameAs: [n.instagram.url], currenciesAccepted: 'BRL',
    hasMenu: { '@type': 'Menu', name: 'Cardápio', url: u('/#cardapio'), inLanguage: 'pt-BR', hasMenuSection: [['Recheios', cardapio.recheios], ['Massas', cardapio.massas]].map(([name, l]) => ({ '@type': 'MenuSection', name, hasMenuItem: itens(l) })) },
    makesOffer: [
      { '@type': 'Offer', itemOffered: { '@type': 'Product', name: 'Bolo por quilo, sem topo' }, url: u('/#precos'), priceSpecification: { '@type': 'UnitPriceSpecification', price: 80, priceCurrency: 'BRL', unitCode: 'KGM', unitText: 'quilo' } },
      oferta('Mini bolo 500 gramas', 60), oferta('Mini bolo 800 gramas', 70),
    ] },
] };
