// Fotografa a cena final do estúdio para quem não tem WebGL ou prefere sem movimento. Uso: node scripts/gerar-cenas.cjs URL PASTA
const { chromium } = require('playwright');
(async () => { const [, , url, pasta] = process.argv, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all([['larga', 1600, 900, 1], ['alta', 430, 860, 2]].map(async ([n, w, h, d]) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d }); await p.addInitScript(() => { window.__foto = 1; }); await p.goto(url + '?gl'); await p.waitForFunction(() => window.__estudio); await p.addStyleTag({ content: '.frente,.nav,.flutuante{visibility:hidden!important}' }); await p.waitForTimeout(2500); await p.locator('.cena').screenshot({ path: `${pasta}/cena-${n}.png` }); }));
  await b.close(); })();
