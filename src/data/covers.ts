import { scenes, type Theme } from '../liquid/scenes';
export const coverFor = (slug: string, theme: Theme) => `/covers/${slug in scenes ? slug : 'mark'}-${theme}.webp`;
/** Share image, made by tools/render-og.mjs. A new article uses the general one until its own is rendered. */
export const shareImage = (slug: string) => `/og/${slug in scenes ? slug : 'home'}.jpg`;
export const readingTime = (body = '') => Math.max(1, Math.ceil(body.split(/\s+/).length / 200));
export const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const topics = (tags: string[] = []) => tags.filter((t) => !['CVE', 'Web Security', 'Responsible Disclosure'].includes(t)).slice(0, 2);

/** vertical focus for wide crops, so the glass is never cut */
const focus: Record<string, string> = {
    'hardcoded-credentials-to-rce-senior-wms': '10%', 'churchcrm-sqli-cve-2025-67877': '14%',
    'breaking-suitecrm-authentication-layer-double-cve': '88%', 'beyond-the-toolset-lotl-wmi-persistence': '88%',
};
export const focusFor = (slug: string) => focus[slug] ?? '50%';
export const coverStyle = (slug: string) => `object-position:50% ${focusFor(slug)};view-transition-name:c-${slug}`;
