// Renders the share images in public/og: one per article (cover artwork and title) and one for every other page.
// Run it after render-covers.mjs when an article is added or its title changes:
//   npm i -D playwright (or set PLAYWRIGHT to an existing install), then: node tools/render-og.mjs
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const root = new URL('..', import.meta.url).pathname.replaceAll('%20', ' ');
const out = `${root}public/og`;
mkdirSync(out, { recursive: true });

const b64 = (file) => readFileSync(root + file).toString('base64');
const font = b64('node_modules/@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(\S+-\S+)/g, '<span>$1</span>');
// Where the drop sits in each cover, so the wide crop keeps all of it.
const focus = { 'hardcoded-credentials-to-rce-senior-wms': 9, 'churchcrm-sqli-cve-2025-67877': 16, 'breaking-suitecrm-authentication-layer-double-cve': 90, 'beyond-the-toolset-lotl-wmi-persistence': 98 };

const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${font});font-weight:300 800}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0c0c0d;color:#ececea;font-family:H;position:relative;overflow:hidden}
img{position:absolute;object-fit:cover}h1{font-weight:600;letter-spacing:-.045em;line-height:1;text-wrap:balance}span{white-space:nowrap}`;
const article = (title, slug) => `<style>${css}img{inset:0 0 auto;width:1200px;height:376px;object-position:50% ${focus[slug] ?? 50}%}
main{position:absolute;inset:376px 56px 0;display:flex;align-items:center;justify-content:space-between;gap:48px}h1{font-size:${title.length > 75 ? 50 : 58}px;max-width:860px}p{font-size:34px;font-weight:700;letter-spacing:-.045em}</style>
<img src="data:image/webp;base64,${b64(`public/covers/${existsSync(`${root}public/covers/${slug}-dark.webp`) ? slug : 'mark'}-dark.webp`)}"><main><h1>${esc(title)}</h1><p>Kilserv</p></main>`;
const home = `<style>${css}img{inset:0;width:1200px;height:630px}main{position:absolute;left:56px;bottom:52px}h1{font-size:84px}p{font-size:31px;line-height:1.3;margin-top:20px;max-width:15em;letter-spacing:-.01em}</style>
<img src="data:image/webp;base64,${b64('public/covers/hero-dark.webp')}"><main><h1>Guilherme Mury</h1><p>Kilserv, security researcher and red team operator</p></main>`;

const posts = readdirSync(`${root}src/content/research`).filter((f) => f.endsWith('.md')).map((f) => {
    const title = readFileSync(`${root}src/content/research/${f}`, 'utf8').match(/^title: *"(.*)"/m)[1];
    return [f.slice(0, -3), article(title, f.slice(0, -3))];
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, html] of [['home', home], ...posts]) {
    await page.setContent(html);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 });
    console.log(name, `${Math.round(statSync(`${out}/${name}.jpg`).size / 1024)}KB`);
}
await browser.close();
