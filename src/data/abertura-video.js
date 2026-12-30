// Filme da marca, na entrada do site. Os vídeos saem de scripts/preparar-intro.sh.
const p = '/intro/';
export const intro = {
  larga: p + 'larga.webm', largaMp4: p + 'larga.mp4', alta: p + 'alta.webm', altaMp4: p + 'alta.mp4', quadroLargo: p + 'larga.webp', quadroAlto: p + 'alta.webp',
  espera: 3500, // ms até desistir do filme e abrir o site, se ele não começar
  fim: 9.4, // segundo em que a luz dourada cresce e a passagem começa
  pular: 'Pular abertura',
  encomendar: 'Encomendar', // atalho do WhatsApp enquanto o filme toca
};
