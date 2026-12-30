// Imagem que aparece ao mandar o link no WhatsApp. Uso: node scripts/gerar-compartilhar.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../public/');
const u = (f, t) => `data:image/${t};base64,` + fs.readFileSync(R + f, 'base64');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<body style="margin:0;background:#170208 url(${u('estudio/cena-larga.webp', 'webp')}) 100% 45%/1200px auto"><img src="${u('marca/logo-1400.webp', 'webp')}" style="position:absolute;left:70px;top:60px;width:560px">`); await p.waitForTimeout(500);
  await p.screenshot({ path: R + 'compartilhar.jpg', type: 'jpeg', quality: 86 }); await b.close(); })();
