// Filme da marca, na entrada do site. Os vídeos saem de scripts/preparar-intro.sh.
const p = '/intro/';
export const intro = {
  larga: p + 'larga.webm', largaMp4: p + 'larga.mp4', alta: p + 'alta.webm', altaMp4: p + 'alta.mp4', quadroLargo: p + 'larga.webp', quadroAlto: p + 'alta.webp',
  largaLeve: p + 'larga-leve.webm', largaLeveMp4: p + 'larga-leve.mp4', altaLeve: p + 'alta-leve.webm', altaLeveMp4: p + 'alta-leve.mp4', // o mesmo filme, mais leve, para rede lenta
  espera: 3000, // ms até desistir do filme e abrir o site, se ele não começar
  fim: 6.8, // segundo do filme em que a passagem para o site começa (ela dura 2,3 s)
  limite: 7000, // ms desde a chegada do visitante: a passagem começa mesmo que o filme tenha atrasado, e o site abre em menos de 10 s
  pular: 'Pular abertura',
  encomendar: 'Encomendar', // atalho do WhatsApp enquanto o filme toca
};
