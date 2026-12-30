export interface CVE {
    id: string;
    product: string;
    type: string;
    cwe: string;
    cvss: number | string;
    severity: "Critical" | "High" | "Medium" | "Low";
    status: string;
    date: string;
    link?: string;
    redacted?: boolean;
}

export const cves: CVE[] = [
    {
        id: "CVE-2026-33288",
        product: "SuiteCRM",
        type: "SQL Injection",
        cwe: "CWE-89",
        cvss: "8.8",
        severity: "High",
        status: "Patched",
        date: "2026-03-19",
        link: "/research/breaking-suitecrm-authentication-layer-double-cve"
    },
    {
        id: "CVE-2026-33289",
        product: "SuiteCRM",
        type: "LDAP Injection",
        cwe: "CWE-90",
        cvss: "8.8",
        severity: "High",
        status: "Patched",
        date: "2026-03-19",
        link: "/research/breaking-suitecrm-authentication-layer-double-cve"
    },
    {
        id: "CVE-2025-67877",
        product: "ChurchCRM",
        type: "SQL Injection",
        cwe: "CWE-89",
        cvss: 7.4,
        severity: "High",
        status: "Patched",
        date: "2025-12-17",
        link: "/research/churchcrm-sqli-cve-2025-67877"
    },
    {
        id: "CAN-2026-2039334",
        product: "Senior WMS",
        type: "Pre-Auth RCE Chain (SQLi → OS Command)",
        cwe: "CWE-306 / CWE-89 / CWE-78",
        cvss: "10.0",
        severity: "Critical",
        status: "CVE Pending",
        date: "2026-10-31",
        redacted: true,
        link: "/research/hardcoded-credentials-to-rce-senior-wms"
    },
    {
        id: "CAN-2026-2039781",
        product: "Senior WMS",
        type: "Hardcoded Authentication Bypass Tokens",
        cwe: "CWE-798",
        cvss: "9.3",
        severity: "Critical",
        status: "CVE Pending",
        date: "2026-10-31",
        redacted: true,
    },
    {
        id: "CAN-2026-2039780",
        product: "Senior WMS",
        type: "Hardcoded MQTT Master Credential",
        cwe: "CWE-798",
        cvss: "8.8",
        severity: "High",
        status: "CVE Pending",
        date: "2026-10-31",
        redacted: true,
    },
    {
        id: "CAN-2026-2039335",
        product: "Senior WMS",
        type: "Weak Crypto with Hardcoded Key",
        cwe: "CWE-327 / CWE-798",
        cvss: "8.2",
        severity: "High",
        status: "CVE Pending",
        date: "2026-10-31",
        redacted: true,
    },
];

/** Highest score among the vulnerabilities an article covers, or null when it covers none. */
export const scoreFor = (slug: string) => {
    const scores = cves.filter((c) => c.link === `/research/${slug}`).map((c) => Number(c.cvss));
    return scores.length ? Math.max(...scores) : null;
};

/** `url` is the credential itself for INE and Cyberwarfare; the other issuers only have a form that asks for the ID. */
export const certifications = [
    {
        name: "Certified Penetration Testing Professional (CPENT)",
        org: "EC-Council",
        id: "ECC5087349162",
        year: "2026",
        url: "https://aspen.eccouncil.org/Verify",
        logo: "/certs/cpent.webp",
        note: "Advanced Penetration Testing and Exploit Development"
    },
    {
        name: "Web Application Penetration Tester eXtreme (eWPTX)",
        org: "INE Security",
        id: "198741276",
        year: "2026",
        url: "https://certs.ine.com/bf4098e8-0c05-4e02-8a86-ee25f7660ba5",
        logo: "/certs/ewptx.webp",
        note: "Advanced Web App Exploitation, JWT, SQLi, SSRF, Deserialization"
    },
    {
        name: "Certified Professional Penetration Tester (eCPPT)",
        org: "INE Security",
        id: "204257099",
        year: "2026",
        url: "https://certs.ine.com/3c4505c5-6361-4ee1-b22d-6ab40155e6cd",
        logo: "/certs/ecppt.webp",
        note: "Manual Exploitation, Pivoting and Exploit Development"
    },
    {
        name: "DESEC Certified Penetration Tester (DCPT)",
        org: "DESEC",
        id: "VIXA-AIXVC-LBTK",
        year: "2026",
        url: "https://desecsecurity.com/valida-certificacao",
        logo: "/certs/dcpt.webp",
        note: "Penetration Testing and Offensive Methodology"
    },
    {
        name: "Certified AppSec Pentester (CAPen)",
        org: "TheSecOpsGroup",
        id: "10818602",
        year: "2025",
        url: "https://pentestingexams.com/certificate-validation/",
        logo: "/certs/capen.webp",
        note: "Advanced Web App Attacks"
    },
    {
        name: "eLearnSecurity Junior Penetration Tester (eJPT)",
        org: "INE Security",
        id: "165909031",
        year: "2025",
        url: "https://certs.ine.com/18c2c386-5097-48b7-ade3-b1ad07eaa272",
        logo: "/certs/ejpt.webp",
        note: "Web/Network Security Logic"
    },
    {
        name: "Certified Red Team Analyst (CRTA)",
        org: "Cyberwarfare",
        id: "CRTA-68b632b83bd10918d103db19",
        year: "2025",
        url: "https://labs.cyberwarfare.live/credential/achievement/68b632b83bd10918d103db19",
        logo: "/certs/crta.webp",
        note: "Network, Infrastructure and Active Directory Penetration Testing"
    }
];

/** "CPENT" from "Certified Penetration Testing Professional (CPENT)" */
export const certCodes = certifications.map((c) => c.name.match(/\(([^)]+)\)/)?.[1] ?? c.name);

export const bountyStats = {
    totalEarned: "$2,600+",
    reportsAccepted: 6,
    platforms: ["HackerOne", "Intigriti", "YesWeHack"],
    classes: ["RCE", "SQLi", "SSTI", "Auth Bypass", "IDOR", "Hardcoded Creds", "Info Disclosure"],
};
