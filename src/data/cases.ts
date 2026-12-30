// Impact-first "selected work" cards on the home. Every line is drawn from the article it links to —
// no invented metric, no client under NDA. Each case points at the full write-up by slug.
import type { Locale } from './i18n';

interface Block { title: string; challenge: string; did: string; result: string }
export interface Case { slug: string; tag: string; en: Block; pt: Block }

export const cases: Case[] = [
    {
        slug: 'hardcoded-credentials-to-rce-senior-wms',
        tag: 'CVSS 10.0',
        en: {
            title: 'Senior WMS: hardcoded credentials to pre-auth RCE',
            challenge: "A public Docker image exposed the full backend of a warehouse system from one of Brazil's largest enterprise software vendors — 65,000+ pulls, every secret shipped inside.",
            did: 'Decompiled and ran the shipped Java to rebuild the whole attack surface, touching no production system. Chained four flaws: hardcoded auth-bypass tokens, an MQTT master credential, broken crypto, and an unauthenticated update endpoint.',
            result: 'Unauthenticated remote code execution as the Oracle DBA user. All four confirmed and patched by the vendor, with credit in the release notes.',
        },
        pt: {
            title: 'Senior WMS: de credenciais embutidas a RCE pré-auth',
            challenge: 'Uma imagem Docker pública expunha todo o backend de um sistema de armazém de uma das maiores empresas de software corporativo do Brasil — mais de 65.000 pulls, com cada segredo embarcado dentro.',
            did: 'Decompilei e executei o Java distribuído para reconstruir toda a superfície de ataque, sem tocar em produção. Encadeei quatro falhas: tokens embutidos de bypass de autenticação, credencial mestre do MQTT, criptografia quebrada e um endpoint de atualização sem autenticação.',
            result: 'Execução remota de código não autenticada como o usuário DBA do Oracle. As quatro confirmadas e corrigidas pelo fornecedor, com crédito nas notas de versão.',
        },
    },
    {
        slug: 'breaking-suitecrm-authentication-layer-double-cve',
        tag: 'CVE-2026-33288 · 33289',
        en: {
            title: 'SuiteCRM: one field, two injections',
            challenge: 'The directory-login path of a widely deployed enterprise CRM handled authentication when LDAP/AD was enabled — a classic integration seam.',
            did: 'White-box review tracing the username from the login POST into the LDAP bind and the fallback SQL query. A single unescaped field carried two injection classes.',
            result: 'Unauthenticated LDAP-injection bypass straight to admin, plus an authenticated SQL-injection privilege escalation. Both patched across two release branches.',
        },
        pt: {
            title: 'SuiteCRM: um campo, duas injeções',
            challenge: 'O caminho de login por diretório de um CRM corporativo amplamente usado tratava a autenticação quando LDAP/AD estava ativo — uma costura clássica de integração.',
            did: 'Revisão caixa-branca rastreando o nome de usuário do POST de login até o bind LDAP e a query SQL de fallback. Um único campo não escapado carregava duas classes de injeção.',
            result: 'Bypass por LDAP injection não autenticado direto para admin, mais um escalonamento por SQL injection autenticado. Ambos corrigidos em dois ramos de release.',
        },
    },
    {
        slug: 'churchcrm-sqli-cve-2025-67877',
        tag: 'CVE-2025-67877',
        en: {
            title: 'ChurchCRM: an unfiltered field to the database',
            challenge: 'An open-source CRM trusted with the personal data of thousands of organisations, built on legacy PHP patterns.',
            did: 'Manual source review hunting for sinks. One parameter, PersonAddress, was concatenated raw into a SQL query while every sibling field was filtered.',
            result: 'SQL injection with full database exfiltration, assigned CVE-2025-67877 and fixed in the next release.',
        },
        pt: {
            title: 'ChurchCRM: um campo sem filtro até o banco',
            challenge: 'Um CRM de código aberto confiado com os dados pessoais de milhares de organizações, construído sobre padrões legados de PHP.',
            did: 'Revisão manual de código em busca de sinks. Um parâmetro, PersonAddress, era concatenado cru em uma query SQL enquanto todos os campos vizinhos eram filtrados.',
            result: 'SQL injection com exfiltração total do banco, registrado como CVE-2025-67877 e corrigido na versão seguinte.',
        },
    },
];

export const caseText = (c: Case, lang: Locale): Block => (lang === 'pt' ? c.pt : c.en);
