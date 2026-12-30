// Every piece of UI text, in both languages, plus the helpers that map a path between locales.
// English is the default and has no prefix; Portuguese lives under /pt. The article bodies are
// separate Markdown (research / researchPt collections); only chrome and page copy live here.

export const locales = ['en', 'pt'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const htmlLang: Record<Locale, string> = { en: 'en', pt: 'pt-BR' };
export const localeName: Record<Locale, string> = { en: 'English', pt: 'Português' };
/** What the toggle shows: the language it switches TO. */
export const otherLocale = (lang: Locale): Locale => (lang === 'en' ? 'pt' : 'en');

/** Canonical (English) path for any URL, with no locale prefix and no trailing slash. */
export const stripLocale = (pathname: string): string => {
    const p = pathname.replace(/\/+$/, '') || '/';
    if (p === '/pt') return '/';
    return p.startsWith('/pt/') ? p.slice(3) : p;
};

/** The same page in a given locale. Pass an English (canonical) path. */
export const localize = (enPath: string, lang: Locale): string => {
    const p = enPath.replace(/\/+$/, '') || '/';
    if (lang === 'en') return p;
    return p === '/' ? '/pt' : `/pt${p}`;
};

export const severity: Record<Locale, Record<string, string>> = {
    en: { Critical: 'Critical', High: 'High', Medium: 'Medium', Low: 'Low' },
    pt: { Critical: 'Crítica', High: 'Alta', Medium: 'Média', Low: 'Baixa' },
};
export const status: Record<Locale, Record<string, string>> = {
    en: { Patched: 'Patched', 'CVE Pending': 'CVE Pending' },
    pt: { Patched: 'Corrigida', 'CVE Pending': 'CVE pendente' },
};

const en = {
    skip: 'Skip to content',
    menu: 'Menu',
    defaultTitle: 'Guilherme Mury (Kilserv) | Security researcher',
    themeLabel: (toDark: boolean) => `Switch to ${toDark ? 'dark' : 'light'} theme`,
    toLangLabel: (name: string) => `Switch to ${name}`,
    nav: { Research: 'Research', Achievements: 'Achievements', About: 'About', Contact: 'Contact' },
    banner: { text: 'This page is also available in English.', cta: 'View in English', dismiss: 'Not now' },
    footer: { getInTouch: 'Get in touch', rss: 'RSS' },
    readNext: 'Read next',
    contents: 'Contents',
    copy: 'Copy', copied: 'Copied', copyFail: 'Copy failed',
    minRead: (n: number) => `${n} min read`,
    date: (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),

    home: {
        bio: 'Security researcher and red team operator in Brazil, known as Kilserv. I read code to find the flaws scanners read right past, and publish how it was done.',
        latest: 'Latest',
        profile: {
            focus: ['Focus', 'Web application security and infrastructure analysis'],
            disclosed: 'Disclosed',
            disclosedValue: (total: number, cve: number, pending: number) =>
                `${total} vulnerabilities: ${cve}\u00a0with a CVE, ${pending}\u00a0pending at MITRE`,
            bounty: 'Bug bounty',
            bountyValue: (earned: string, platforms: string) => `${earned} earned on ${platforms}`,
            certified: 'Certified',
        },
        research: 'Research',
        allArticles: 'All articles',
        ledgerHead: (vulns: number, products: number) => `${vulns} vulnerabilities, ${products} products`,
        ledgerNote: 'All reported to the vendor and patched. CAN means the ID is reserved at MITRE, waiting for a CVE number.',
    },

    meta: {
        home: 'Guilherme Mury (Kilserv) is a security researcher and red team operator. CVE disclosures, offensive research and technical write-ups.',
        researchTitle: 'Security Research and CVE Write-ups',
        researchDesc: "CVE write-ups, source code review and red team techniques by Guilherme Mury (Kilserv), with the vulnerable code and how it was exploited.",
        aboutTitle: 'About Guilherme Mury (Kilserv)',
        aboutDesc: 'Who Guilherme Mury (Kilserv) is: a security researcher and red team operator in Brazil. Methodology, toolkit and certifications.',
        contactTitle: 'Contact Guilherme Mury',
        contactDesc: 'Send a message to Guilherme Mury (Kilserv), security researcher and red team operator in Brazil.',
        achievementsTitle: 'CVEs, Bug Bounty and Certifications',
        achievementsDesc: (vulns: number, products: string, certs: number) =>
            `${vulns} vulnerabilities disclosed by Guilherme Mury (Kilserv) in ${products}, plus bug bounty results and ${certs} security certifications.`,
        tagsTitle: 'Security Research by Topic',
        tagsDesc: 'Security research by Guilherme Mury (Kilserv) by topic: SQL injection, LDAP injection, RCE, hardcoded credentials, WMI persistence and more.',
        notFoundTitle: 'Page not found',
        notFoundDesc: 'Page not found.',
    },

    research: { topics: 'Topics', rss: 'RSS' },

    cases: { heading: 'Selected work', challenge: 'The challenge', did: 'What I did', result: 'Result', read: 'Read the case' },

    achievements: {
        intro: (vulns: number, products: number, earned: string, certs: number) =>
            `${vulns} vulnerabilities disclosed in ${products} products, ${earned} earned in bug bounty and ${certs} certifications.`,
        vulnerabilities: 'Vulnerabilities',
        vulnNote: 'CAN means the ID is reserved at MITRE, waiting for a CVE number. CVE numbers link to their NVD entry.',
        bugBounty: 'Bug bounty',
        bountyNote: 'Details are under NDA. Vulnerability classes and impact were verified by program triagers.',
        platforms: 'Platforms',
        acceptedReports: 'Accepted reports',
        vulnClasses: 'Vulnerability classes',
        certifications: 'Certifications',
        certNote: "Each ID links to the issuer's validation page.",
        validateAt: (id: string, org: string) => `${id}, validate at ${org}`,
    },

    about: {
        title: 'About',
        intro: [
            "I'm Guilherme Mury, a security researcher and ethical hacker specializing in web application security and infrastructure analysis.",
            'My work focuses on the logic flaws that automated scanners miss. I map the business logic first, then dissect the technical implementation. That approach has led to CVE disclosures across enterprise software.',
            'Based in Brazil, operating globally.',
        ],
        howIWork: 'How I work',
        method: [
            ['Reconnaissance', 'Passive OSINT and active mapping. I understand the attack surface before sending a single payload.'],
            ['Analysis', 'White-box source code review and reverse engineering of client-side logic.'],
            ['Exploitation', 'Custom proof-of-concept chains. No blind firing of pre-made exploits.'],
            ['Reporting', 'Findings the team can act on, with the business impact and not just a CVSS score.'],
        ] as [string, string][],
        toolkit: 'Toolkit',
        tools: [
            ['Languages', 'Python, Go, TypeScript, PHP, Bash, Java'],
            ['Testing', 'Burp Suite Pro, Caido, custom scripts'],
            ['Targets', 'REST and GraphQL APIs, cloud (AWS), legacy enterprise apps'],
            ['Certified', ''],
        ] as [string, string][],
    },

    contact: {
        title: 'Get in touch',
        subtitle: 'Your message goes straight to my inbox.',
        email: 'Your email',
        message: 'Message',
        send: 'Send message',
        sending: 'Sending',
        sent: 'Message sent. Thank you.',
        rate: 'Too many messages in a row. Wait a minute and try again.',
        failed: "Your message wasn't sent. Try again, or ",
        failedLink: 'reach me on LinkedIn',
    },

    notFound: {
        title: 'Page not found',
        missing: 'that-page',
        noSuchFile: (p: string) => `cat: ${p}: No such file or directory`,
    },
};

type Strings = typeof en;

const pt: Strings = {
    skip: 'Pular para o conteúdo',
    menu: 'Menu',
    defaultTitle: 'Guilherme Mury (Kilserv) | Pesquisador de segurança',
    themeLabel: (toDark) => `Mudar para o tema ${toDark ? 'escuro' : 'claro'}`,
    toLangLabel: (name) => `Ver em ${name}`,
    nav: { Research: 'Pesquisa', Achievements: 'Conquistas', About: 'Sobre', Contact: 'Contato' },
    banner: { text: 'Esta página também está em português.', cta: 'Ver em português', dismiss: 'Agora não' },
    footer: { getInTouch: 'Fale comigo', rss: 'RSS' },
    readNext: 'Leia a seguir',
    contents: 'Conteúdo',
    copy: 'Copiar', copied: 'Copiado', copyFail: 'Falha ao copiar',
    minRead: (n) => `${n} min de leitura`,
    date: (d) => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),

    home: {
        bio: 'Pesquisador de segurança e red team operator no Brasil, conhecido como Kilserv. Leio código para achar as falhas que os scanners passam batido, e publico como foi feito.',
        latest: 'Mais recente',
        profile: {
            focus: ['Foco', 'Segurança de aplicações web e análise de infraestrutura'],
            disclosed: 'Divulgadas',
            disclosedValue: (total, cve, pending) =>
                `${total} vulnerabilidades: ${cve}\u00a0com CVE, ${pending}\u00a0pendentes no MITRE`,
            bounty: 'Bug bounty',
            bountyValue: (earned, platforms) => `${earned} recebidos em ${platforms}`,
            certified: 'Certificações',
        },
        research: 'Pesquisa',
        allArticles: 'Todos os artigos',
        ledgerHead: (vulns, products) => `${vulns} vulnerabilidades, ${products} produtos`,
        ledgerNote: 'Todas reportadas ao fornecedor e corrigidas. CAN significa que o identificador está reservado no MITRE, aguardando um número CVE.',
    },

    meta: {
        home: 'Guilherme Mury (Kilserv) é pesquisador de segurança e red team operator. Divulgações de CVE, pesquisa ofensiva e artigos técnicos.',
        researchTitle: 'Pesquisa de Segurança e Artigos de CVE',
        researchDesc: 'Artigos de CVE, revisão de código-fonte e técnicas de red team por Guilherme Mury (Kilserv), com o código vulnerável e como foi explorado.',
        aboutTitle: 'Sobre Guilherme Mury (Kilserv)',
        aboutDesc: 'Quem é Guilherme Mury (Kilserv): pesquisador de segurança e red team operator no Brasil. Metodologia, ferramentas e certificações.',
        contactTitle: 'Fale com Guilherme Mury',
        contactDesc: 'Envie uma mensagem para Guilherme Mury (Kilserv), pesquisador de segurança e red team operator no Brasil.',
        achievementsTitle: 'CVEs, Bug Bounty e Certificações',
        achievementsDesc: (vulns, products, certs) =>
            `${vulns} vulnerabilidades divulgadas por Guilherme Mury (Kilserv) em ${products}, além de resultados em bug bounty e ${certs} certificações de segurança.`,
        tagsTitle: 'Pesquisa de Segurança por Tema',
        tagsDesc: 'Pesquisa de segurança de Guilherme Mury (Kilserv) por tema: SQL injection, LDAP injection, RCE, credenciais embutidas, persistência via WMI e mais.',
        notFoundTitle: 'Página não encontrada',
        notFoundDesc: 'Página não encontrada.',
    },

    research: { topics: 'Temas', rss: 'RSS' },

    cases: { heading: 'Trabalho em destaque', challenge: 'O desafio', did: 'O que eu fiz', result: 'Resultado', read: 'Ler o caso' },

    achievements: {
        intro: (vulns, products, earned, certs) =>
            `${vulns} vulnerabilidades divulgadas em ${products} produtos, ${earned} recebidos em bug bounty e ${certs} certificações.`,
        vulnerabilities: 'Vulnerabilidades',
        vulnNote: 'CAN significa que o identificador está reservado no MITRE, aguardando um número CVE. Os números CVE levam à página na NVD.',
        bugBounty: 'Bug bounty',
        bountyNote: 'Detalhes sob NDA. As classes de vulnerabilidade e o impacto foram verificados pelos triadores dos programas.',
        platforms: 'Plataformas',
        acceptedReports: 'Relatórios aceitos',
        vulnClasses: 'Classes de vulnerabilidade',
        certifications: 'Certificações',
        certNote: 'Cada ID leva à página de validação do emissor.',
        validateAt: (id, org) => `${id}, validar em ${org}`,
    },

    about: {
        title: 'Sobre',
        intro: [
            'Sou Guilherme Mury, pesquisador de segurança e hacker ético especializado em segurança de aplicações web e análise de infraestrutura.',
            'Meu trabalho se concentra nas falhas de lógica que os scanners automáticos não enxergam. Primeiro mapeio a lógica de negócio, depois disseco a implementação técnica. Esse caminho levou a divulgações de CVE em softwares corporativos.',
            'Baseado no Brasil, atuando globalmente.',
        ],
        howIWork: 'Como eu trabalho',
        method: [
            ['Reconhecimento', 'OSINT passivo e mapeamento ativo. Entendo a superfície de ataque antes de enviar um único payload.'],
            ['Análise', 'Revisão de código-fonte em caixa-branca e engenharia reversa da lógica do lado do cliente.'],
            ['Exploração', 'Cadeias de prova de conceito próprias. Nada de disparar exploits prontos no escuro.'],
            ['Relatório', 'Achados que o time consegue agir, com o impacto no negócio e não só a nota CVSS.'],
        ],
        toolkit: 'Ferramentas',
        tools: [
            ['Linguagens', 'Python, Go, TypeScript, PHP, Bash, Java'],
            ['Testes', 'Burp Suite Pro, Caido, scripts próprios'],
            ['Alvos', 'APIs REST e GraphQL, nuvem (AWS), sistemas corporativos legados'],
            ['Certificado', ''],
        ],
    },

    contact: {
        title: 'Fale comigo',
        subtitle: 'Sua mensagem vai direto para a minha caixa de entrada.',
        email: 'Seu e-mail',
        message: 'Mensagem',
        send: 'Enviar mensagem',
        sending: 'Enviando',
        sent: 'Mensagem enviada. Obrigado.',
        rate: 'Mensagens demais em sequência. Espere um minuto e tente de novo.',
        failed: 'Sua mensagem não foi enviada. Tente de novo, ou ',
        failedLink: 'fale comigo no LinkedIn',
    },

    notFound: {
        title: 'Página não encontrada',
        missing: 'essa-pagina',
        noSuchFile: (p) => `cat: ${p}: arquivo ou diretório inexistente`,
    },
};

export const strings: Record<Locale, Strings> = { en, pt };
export const t = (lang: Locale): Strings => strings[lang];
