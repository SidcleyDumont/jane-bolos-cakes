// Textos e fotos das seções. As legendas descrevem só o que a foto mostra.
export const abertura = { titulo: ['Transformando', 'momentos especiais', 'em doces', 'lembranças.'], assinatura: 'Uma celebração começa aqui.', assistir: 'Assistir à abertura', quadros: 96,
  // vídeo da Hero (scripts/preparar-heroi.mjs). Sem extensão: existem .webm e .mp4. O bolo é do filme, não é produto da Jane, e o site avisa.
  bolo: { video: '/heroi/bolo', videoLeve: '/heroi/bolo-p', foto: '/heroi/bolo.webp', alt: 'Bolo de chocolate com morangos sobre uma mesa bordô, entre rosas e pétalas' } };

// Cenários da galeria: só cores da marca. claro = texto escuro sobre fundo claro.
const COR = {
  rosa: ['#f03f8b', '#c4125f', '#8a0a43'], fundo: ['#c4125f', '#8d0c46', '#5a062c'], bordo: ['#7d1040', '#4a0822', '#2b0413'], choco: ['#6b3420', '#3a1a10', '#1f0c07'],
  creme: ['#fff6ea', '#f6dfc8', '#e2bf9f', 1], ouro: ['#f6cf83', '#dfa347', '#b57a22', 1], claro: ['#ffd9e4', '#f5a9c2', '#df7a9e', 1],
};
const b = (foto, w, h, cor, marca, legenda, alt, extra = {}) => ({ foto, recorte: `/bolos/${foto}`, w, h, cor: COR[cor], claro: !!COR[cor][3], marca, legenda, alt, ...extra });
export const galeria = [
  b('bolo-dois-andares-flores', 802, 1298, 'rosa', '3', 'Flores e bichos do bosque', 'Bolo branco de dois andares com flores, raposa, coelho e ursinho'),
  b('bolo-sonic', 971, 1834, 'ouro', '5', 'Tema Sonic', 'Bolo azul metálico com estrelas amarelas e personagens do Sonic no topo'),
  b('bolo-borboletas-trinta', 708, 1298, 'bordo', '30', 'Borboletas e pérolas', 'Bolo rosa e branco com borboletas, pérolas douradas e o número 30'),
  b('bolo-dois-andares-homem-de-ferro', 734, 1833, 'creme', '9', 'Dois andares, Homem de Ferro', 'Bolo de dois andares vermelho e dourado com tema Homem de Ferro'),
  b('bolo-palmeiras', 1035, 1696, 'fundo', '11', 'Gol de aniversário', 'Bolo branco com gramado verde, bola de futebol e escudo do Palmeiras'),
  b('bolo-happy-birthday', 1024, 1024, 'claro', 'Viva', 'Parabéns em dourado', 'Bolo escuro com docinhos no topo e Happy Birthday em dourado', { recorte: '/estudio/bolo.webp', menor: true }),
  b('bolo-dois-andares-carros', 1236, 1518, 'choco', '4', 'Dois andares, tema corrida', 'Bolo de dois andares vermelho e branco com pista e bandeira quadriculada'),
  b('bolo-seis-meses-churrasco', 795, 1299, 'rosa', '6', 'Seis meses, churrasco do papai', 'Bolo branco de seis meses com tema churrasco'),
  b('bolo-naruto', 973, 1549, 'creme', '8', 'Tema Naruto', 'Bolo azul e laranja com chamas e o Naruto no topo'),
  b('bolo-bolofofos', 967, 1658, 'bordo', '7', 'Sete meses, tema Bolofofos', 'Bolo azul de sete meses com arco-íris e bichinhos'),
  b('bolo-dos-rosa', 892, 1621, 'ouro', '5', 'Cinco anos em rosa', 'Bolo rosa e azul de cinco anos com personagens no topo'),
  b('bolo-flamengo-moto', 981, 1592, 'claro', '30', 'Raça, amor e paixão', 'Bolo vermelho e preto com escudo do Flamengo e uma moto no topo'),
  b('bolo-cascao', 776, 1563, 'fundo', '5', 'Cinco meses, tema Cascão', 'Bolo amarelo de cinco meses com o Cascão no topo'),
  b('bolo-portugal', 1055, 1325, 'creme', '9', 'Tema Portugal', 'Bolo vermelho e verde com escudo e bandeira de Portugal'),
  b('bolo-animadinhos', 860, 1709, 'rosa', '9', 'Nove meses de festa', 'Bolo branco e azul de nove meses com crianças desenhadas no topo'),
  b('bolo-sempre-foi-voce', 1278, 1268, 'choco', 'Amor', 'Uma mensagem no topo', 'Bolo branco com bordas azuis e uma mensagem de amor no topo', { menor: true }),
];
// foto: arquivos em public/categorias. ilustrativa = não é produto da Jane, e o site avisa.
export const categorias = {
  aniversario: { nome: 'Bolos de aniversário', texto: 'Com o tema, o nome e a idade de quem faz a festa.', cta: 'Quero um bolo' },
  chantininho: { nome: 'Chantininho', texto: 'Bolos com cobertura em chantininho.', cta: 'Quero chantininho', foto: { larguras: [640, 1080], alt: 'Mão da Jane confeitando com bico um bolo de cobertura rosa' } },
  ganache: { nome: 'Ganache cake', texto: 'Para quem prefere um bolo com ganache.', cta: 'Quero ganache cake', botao: 'claro', foto: { larguras: [640, 1080, 1600], alt: 'Bolo de festa coberto de ganache de chocolate, com brigadeiros e morangos no topo', ilustrativa: true } },
  doces: { nome: 'Doces', texto: 'Docinhos para a mesa da festa.', cta: 'Quero doces' },
  tortas: { nome: 'Tortas', texto: 'Pergunte à Jane quais são as opções.', cta: 'Quero uma torta', foto: { larguras: [640, 1080, 1600], alt: 'Fatia de torta com camadas de creme e morangos frescos', ilustrativa: true } },
  salgados: { nome: 'Salgados', texto: 'Para completar a mesa da comemoração.', cta: 'Quero salgados', botao: 'claro', foto: { larguras: [640, 1080, 1600], alt: 'Prato com coxinhas, bolinhas, quibes e empadinhas', ilustrativa: true } },
};
export const passos = [
  'Escolha o tema e a data da sua festa.',
  'Chame a Jane pelo WhatsApp e conte o que você deseja.',
  'A Jane confirma os detalhes da encomenda com você.',
  'Combine diretamente com ela a retirada ou a entrega.',
];
