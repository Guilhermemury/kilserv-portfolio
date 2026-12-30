import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// The sitemap only sees URLs, so article dates come from the frontmatter. English and Portuguese
// share a slug, so one lookup (by the slug-only path) covers both locales.
const dir = new URL('./src/content/research/', import.meta.url);
const date = (md, key) => md.match(new RegExp(`^${key}: *"?([\\d-]+)`, 'm'))?.[1];
const dates = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
  const md = readFileSync(new URL(f, dir), 'utf8');
  return [`/research/${f.slice(0, -3)}`, date(md, 'updatedDate') ?? date(md, 'pubDate')];
}));
// Same content as /achievements, which is their canonical page.
const duplicates = ['/cves', '/certifications', '/hall-of-fame'];
const path = (url) => new URL(url).pathname.replace(/\/$/, '');
const canonical = (url) => path(url).replace(/^\/pt(?=\/|$)/, '') || '/';

export default defineConfig({
  site: 'https://kilserv.vercel.app',
  output: 'static',
  // English has no prefix; Portuguese lives under /pt. No redirect — the pages exist statically.
  i18n: {
    locales: ['en', 'pt'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  adapter: vercel(),
  integrations: [sitemap({
    // The sitemap pairs each /pt page with its English twin via hreflang.
    i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-BR' } },
    filter: (url) => !duplicates.includes(canonical(url)),
    // No trailing slash, like the canonical links. vercel.json redirects /about/ to /about.
    serialize: (item) => ({ ...item, url: path(item.url) ? item.url.replace(/\/$/, '') : item.url, lastmod: dates[canonical(item.url)] }),
  })],
  // /mnt/c does not deliver file events to WSL, so without polling the dev server keeps serving old files
  // and small fonts must stay files: the CSP allows font-src 'self' but not data:
  vite: { server: { watch: { usePolling: true, interval: 400 } }, build: { assetsInlineLimit: 0 } },
  security: {
    checkOrigin: true
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
