// Renders the still artwork in public/covers from the same shader the home page runs live.
//   npm i -D playwright (or set PLAYWRIGHT to an existing install), then: node tools/render-covers.mjs [slug]
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const root = new URL('..', import.meta.url).pathname.replaceAll('%20', ' ');
const only = process.argv[2];
const out = process.env.OUT ?? `${root}public/covers`;
mkdirSync(out, { recursive: true });

const { outputFiles } = await build({
    stdin: { contents: `export * from './liquid'; export * from './scenes';`, resolveDir: `${root}src/liquid`, loader: 'ts' },
    bundle: true, format: 'iife', globalName: 'L', write: false,
});
const font = readFileSync(`${root}node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2`).toString('base64');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:'JetBrains Mono Variable';src:url(data:font/woff2;base64,${font});font-weight:100 800}</style>`);
await page.addScriptTag({ content: outputFiles[0].text });
await page.evaluate(() => document.fonts.load("700 80px 'JetBrains Mono Variable'"));

const slugs = await page.evaluate(() => Object.keys(L.scenes));
const jobs = [...slugs.map((n) => [n, 1600, 1000, 'cover']), ['mark', 1600, 1000, 'cover'], ['hero', 1920, 1080, 'page'], ['hero-portrait', 900, 1600, 'page']]
    .filter(([n]) => !only || n === only).flatMap((j) => [[...j, 'dark'], [...j, 'light']]);
for (const [name, w, h, kind, theme] of jobs) {
    const url = await page.evaluate(([name, w, h, kind, theme]) => {
        const big = document.createElement('canvas');
        const l = L.createLiquid(big, { hero: L.hero, 'hero-portrait': L.heroPortrait, mark: L.mark }[name] ?? L.scenes[name], L.palettes[kind][theme]);
        l.resize(w * 2, h * 2); l.frame(4);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, w, h);
        l.destroy();
        return c.toDataURL('image/webp', 0.88);
    }, [name, w, h, kind, theme]);
    const bytes = Buffer.from(url.split(',')[1], 'base64');
    writeFileSync(`${out}/${name}-${theme}.webp`, bytes);
    console.log(`${name}-${theme}`, `${Math.round(bytes.length / 1024)}KB`);
}
await browser.close();
