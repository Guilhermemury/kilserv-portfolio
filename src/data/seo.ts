import { certifications } from './record';

export const site = 'https://kilserv.vercel.app';
export const social = [
    ['GitHub', 'https://github.com/Guilhermemury'],
    ['LinkedIn', 'https://www.linkedin.com/in/guilhermemury'],
    ['X', 'https://x.com/kilserv'],
];

const me = { '@id': `${site}/#person` };

/** Short form, for pages where the person is the author and not the subject. */
export const author = { '@type': 'Person', ...me, name: 'Guilherme Mury', alternateName: 'Kilserv', url: `${site}/about` };

export const person = {
    ...author,
    jobTitle: 'Security researcher and red team operator',
    sameAs: social.map(([, url]) => url),
    knowsAbout: ['Web application security', 'Vulnerability research', 'Source code review', 'Penetration testing', 'Red teaming', 'Bug bounty'],
    hasCredential: certifications.map((c) => ({
        '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: c.name,
        recognizedBy: { '@type': 'Organization', name: c.org }, url: c.url, identifier: c.id,
    })),
};

export const website = { '@type': 'WebSite', '@id': `${site}/#website`, name: 'Kilserv', alternateName: 'Guilherme Mury', url: `${site}/`, inLanguage: 'en', publisher: me };

/** Last item is the current page, so it carries no link. */
export const breadcrumb = (...items: [name: string, path?: string][]) => ({
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, ...(path && { item: site + path }) })),
});
