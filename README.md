# Jane Bolos Cakes

Site de apresentação da confeiteira Jane Bolos Cakes, de Mamanguape, PB. Vitrine com contato pelo WhatsApp, sem pedidos, pagamento ou cadastro.

## Rodar

    npm install
    npm run dev       # desenvolvimento
    npm run build     # gera a pasta dist
    npm run fotos     # refaz public/fotos a partir de fotos-originais (precisa de Python e Pillow)

## Onde fica cada coisa

| Pasta ou arquivo | Conteúdo |
|---|---|
| `src/data/negocio.js` | Contatos, links, mensagens de WhatsApp, menu e SEO. Fonte única. |
| `src/data/conteudo.js` | Título, legendas, cor e número de cada cenário da galeria, categorias e passos. |
| `src/components/Marca.astro` | A logo oficial, usada em todo o site. |
| `identidade/` | Logo e chapéu em alta, com fundo transparente, extraídos do filme vertical. |
| `src/components/` | Uma peça por arquivo. |
| `src/scripts/estudio.js` | Estúdio virtual em WebGL: luz, foco, reflexo e câmera sobre a foto real. |
| `src/scripts/abertura.js` | Direção do filme: chegada automática e roteiro da rolagem. |
| `src/scripts/galeria.js`, `secoes.js` | Carrossel e movimento das seções. |
| `src/components/Intro.astro`, `src/scripts/intro.js`, `src/data/abertura-video.js` | Filme da marca na entrada: quando toca, como sai e textos. |
| `public/intro/` | Filme em versão larga e alta (WebM e MP4), cópias `-leve` para rede lenta e foto de reserva. |
| `src/styles/` | Cores e fontes em `global.css`, abertura e seções separadas. |
| `public/marca/` | Logo oficial em três tamanhos e versão com fundo bordô. |
| `public/estudio/`, `public/bolos/` | Bolo da abertura com mapa de relevo e recortes da galeria. |
| `src/components/Categoria.astro` | Foto e texto de cada categoria. A foto vem de `public/categorias/`. |
| `imagens-ilustrativas/` | Fotos das categorias em alta, com origem e licença em `CREDITOS.md`. |
| `src/scripts/bolo-vivo.js`, `public/heroi/` | Vídeo do bolo na Hero, em loop, com foto de reserva. |
| `public/chocolate/` | Quadros do vídeo, em versão larga e alta. |
| `fotos-originais/` | Fotos como foram enviadas. Nunca inclua foto com rosto de criança sem autorização da família: a pasta `reservadas/` fica fora do Git. |

## Tarefas comuns

- **Trocar telefone, endereço ou mensagem:** `src/data/negocio.js`.
- **Incluir bolo na galeria:** foto em `fotos-originais/` e `npm run fotos`; recorte sem fundo (PNG, feito com rembg) e `python3 scripts/preparar-recortes.py PASTA`; depois uma linha em `galeria`, em `conteudo.js`.
- **Trocar foto de categoria:** substitua o JPG em `imagens-ilustrativas/`, rode `node scripts/preparar-categorias.mjs` e, se a foto for da Jane, tire `ilustrativa: true` em `conteudo.js`.
- **Logo:** `python3 scripts/gerar-marca.py` refaz os tamanhos web e os ícones a partir de `identidade/`. A extração do filme está em `scripts/extrair-logo/`.
- **Bolo antigo da Hero (hoje só na galeria e na imagem de compartilhar):** `scripts/texturas-estudio.py RECORTE.png PROFUNDIDADE.npy`, com mapa do MiDaS, e depois `node scripts/gerar-cenas.cjs URL PASTA` para a cena de reserva.
- **Trocar o filme da marca:** troque `video-original/logo-reveal-vertical.mp4` e rode `scripts/preparar-intro.sh`. O segundo em que a passagem começa fica em `src/data/abertura-video.js` (`fim`), junto do tempo máximo (`limite`). Se o filme mudar, meça de novo a posição da logo (`TRILHO` em `intro.js`). Para retirar, apague `<Intro />` de `src/pages/index.astro`. Ele toca uma vez por visita.
- **Refazer o vídeo da Hero:** `node scripts/preparar-heroi.mjs` recorta o bolo de `video-original/logo-reveal-vertical.mp4`, sem a logo. Textos e caminhos em `conteudo.js` (`abertura.bolo`).
- **Movimento reduzido:** quem desliga as animações no sistema vê a página parada e o botão "Assistir à abertura" (texto em `conteudo.js`), que liga o movimento só naquele carregamento.
- **Aparecer no Google:** `site.indexar` em `src/data/negocio.js`. Com `true`, o site libera a busca, o `sitemap.xml` e o aviso dele no `robots.txt`. O código do Search Console entra em `verificacaoGoogle`.
- **Perfil da Empresa e Instagram:** nome, telefone e endereço têm de ser iguais aos de `negocio`. Links prontos: Instagram `/?utm_source=instagram&utm_medium=bio`, Google `/?utm_source=google&utm_medium=perfil`, cardápio `/#cardapio`, preços `/#precos` (links com `#` abrem direto, sem o filme).
- **Depoimentos:** lista `depoimentos` em `src/data/conteudo.js`. Só reais e com `autorizado: true`; vazia, a seção não existe.
- **Medição:** `src/scripts/medir.js` já separa os eventos (WhatsApp por produto, Instagram, mapa, seções vistas), mas só envia se houver uma ferramenta com `gtag` instalada. Nenhuma está.
- **Preços, cardápio e regras:** textos em `src/data/conteudo.js` (`precos`, `cardapio`, `regras`); mensagens do WhatsApp em `src/data/negocio.js`. Item sem `real: true` aparece como "Imagem ilustrativa".
- **Materiais provisórios:** card do topo 3D usa um trecho do vídeo da Jane (trocar por `public/videos/topo-borboletas.mp4` e `.webp`); a foto do cardápio entra em `cardapio.foto`.
- **Fotos novas, miniaturas, fotos dos preços e vídeos:** `scripts/preparar-materiais.mjs`. Foto inteira, sem recorte, entra na galeria com `q(...)`.
- **Trocar o filme do chocolate:** `python3 scripts/fatiar-chocolate.py`. O corte em 5,3 s é proposital: depois disso o vídeo mostra um bolo que não é da Jane.
- **Liberar para o Google:** `indexar: true` em `negocio.js`, depois da aprovação da proprietária.

## Pontos de extensão (nada disso está implementado)

- **Cardápio com preços:** novo `src/data/cardapio.js` e um componente ao lado de `Servicos.astro`. As categorias já vêm de `conteudo.js`.
- **Formulário de orçamento:** nova seção entre `ComoEncomendar` e `ChamadaFinal`, em `src/pages/index.astro`.
- **Área de encomendas:** novas páginas em `src/pages/`.
- **Domínio próprio:** troque `site.url` em `negocio.js`. Canônico e imagem de compartilhamento acompanham.
- **Integrações e SEO:** `src/layouts/Base.astro`.

O arquivo `especificacao-melhorias-futuras.md` não estava no projeto, então nenhuma orientação foi atribuída a ele.
