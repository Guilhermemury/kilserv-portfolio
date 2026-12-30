/**
 * One scene per article. The code on each plate is quoted from that article,
 * so the artwork is the finding. Lines starting with "!" are the vulnerable ones:
 * they light up when seen through the glass.
 */
/** outside gradient, code printed on it, glass interior gradient, code through glass, vulnerable line */
export interface Palette { base: [string, string]; ink: string; inner: [string, string]; text: string; hot: string }
export type Theme = 'dark' | 'light';
/** Red exists in one place only: the vulnerable line. `page` matches --paper, so the drop sits on the page itself. */
export const palettes: Record<'page' | 'cover', Record<Theme, Palette>> = {
    page: {
        dark: { base: ['#0c0c0d', '#0c0c0d'], ink: '#1f1f22', inner: ['#101012', '#1c1c1f'], text: '#8b8b8e', hot: '#ff4a2e' },
        light: { base: ['#f3f3f1', '#f3f3f1'], ink: '#dcdcd7', inner: ['#ffffff', '#e9e9e6'], text: '#8f8f8b', hot: '#d81e0c' },
    },
    cover: {
        dark: { base: ['#1a1a1d', '#121214'], ink: '#2c2c30', inner: ['#0c0c0e', '#1b1b1e'], text: '#8b8b8e', hot: '#ff4a2e' },
        light: { base: ['#e8e8e4', '#dcdcd7'], ink: '#c9c9c3', inner: ['#ffffff', '#ecece9'], text: '#8f8f8b', hot: '#d81e0c' },
    },
};

export interface Drop { x: number; y: number; r: number }
export interface Scene {
    lines: string[];
    drops: Drop[];
    /** font size relative to plate height */
    size?: number;
    /** where the code starts, relative to plate height (plate is 1.6 wide) */
    left?: number;
    /** moves the code up, relative to plate height */
    lift?: number;
    leading?: number;
    /** width of the refracting edge: smaller keeps more of the code readable */
    bevel?: number;
    seed?: number;
}

const senior = [
    'private void validateToken(String token)',
    '        throws Exception {',
    '',
    '!    if ("[REDACTED_B64_1]".equals(token)',
    '!     || "[REDACTED_B64_2]".equals(token)) {',
    '!        return;',
    '    }',
    '    if (!TsunamiMain.getInstance()',
    '          .getSessionControl().isLogIn(token)) {',
    '        throw new DefaultClientException(',
    '            "Unauthorized");',
    '    }',
    '}',
];

export const scenes: Record<string, Scene> = {
    'hardcoded-credentials-to-rce-senior-wms': {
        lines: senior,
        drops: [{ x: -0.3, y: 0.16, r: 0.2 }, { x: 0.06, y: 0.21, r: 0.19 }, { x: 0.38, y: 0.2, r: 0.17 }, { x: 0.6, y: -0.24, r: 0.07 }],
        size: 0.074, bevel: 0.075, seed: 1.7,
    },
    'breaking-suitecrm-authentication-layer-double-cve': {
        lines: ['user_name=', '!  admin)(|(&', '', '(&(objectClass=person)', '!  (uid=admin)(|(&)', '     (userPassword=...)))'],
        drops: [{ x: -0.52, y: -0.23, r: 0.17 }, { x: -0.12, y: -0.22, r: 0.2 }, { x: 0.34, y: -0.23, r: 0.17 }, { x: 0.5, y: 0.26, r: 0.07 }],
        size: 0.125, bevel: 0.075, seed: 4.2,
    },
    'churchcrm-sqli-cve-2025-67877': {
        lines: ['PersonAddress=', "!MainSt' UNION SELECT", '!1,database(),3,4,5 -- -', '', 'WHERE fam_Address1 =', '  \'" . $sAddress1 . "\''],
        drops: [{ x: -0.46, y: 0.16, r: 0.19 }, { x: -0.08, y: 0.13, r: 0.21 }, { x: 0.34, y: 0.17, r: 0.17 }, { x: 0.62, y: -0.24, r: 0.07 }],
        size: 0.115, bevel: 0.075, seed: 7.9,
    },
    'beyond-the-toolset-lotl-wmi-persistence': {
        lines: ['Set-WmiInstance', '  -Namespace root\\subscription', '!  -Class __EventFilter', '  -Arguments @{', "    Name='UpdaterFilter'", '    QueryLanguage="WQL"', '!    Query="SELECT * FROM', '!     __InstanceModification', '!     Event WITHIN 60"', '  }'],
        drops: [{ x: -0.3, y: -0.2, r: 0.18 }, { x: 0.08, y: -0.24, r: 0.22 }, { x: 0.46, y: -0.18, r: 0.16 }, { x: 0.3, y: 0.3, r: 0.07 }],
        size: 0.098, bevel: 0.075, seed: 11.3,
    },
};

/** Home hero: the lead article's finding, reflowed to sit right of the name. */
export const hero: Scene = {
    lines: ['private void validateToken(', '        String token) {', '  if (', '!    "[REDACTED_B64_1]"', '        .equals(token) ||', '!    "[REDACTED_B64_2]"', '        .equals(token)) {', '    return;', '', ''],
    size: 0.075, left: 0.6, seed: 1.7, bevel: 0.1,
    drops: [{ x: 0.17, y: 0.09, r: 0.18 }, { x: 0.44, y: 0.05, r: 0.205 }, { x: 0.69, y: 0.09, r: 0.16 }, { x: 0.12, y: -0.21, r: 0.033 }],
};
export const heroPortrait: Scene = {
    ...hero,
    lines: hero.lines.map((l, i) => (i < 6 ? l : '')),
    size: 0.046, left: 0.53, lift: 0.2, bevel: 0.06,
    drops: [{ x: -0.42, y: 0.265, r: 0.085 }, { x: 0.2, y: 0.25, r: 0.1 }, { x: 0.8, y: 0.12, r: 0.02 }],
};

/** Fallback cover for articles without a scene: the ASCII mark from the previous site. */
export const mark: Scene = {
    lines: [
        ' _  __ ___  _        ____   _____  ____  __     __',
        '| |/ /|_ _|| |      / ___| | ____||  _ \\ \\ \\   / /',
        "| ' /  | | | |      \\___ \\ |  _|  | |_) | \\ \\ / / ",
        '| . \\  | | | |___    ___) || |___ |  _ <   \\ V /  ',
        '|_|\\_\\|___||_____| |____/ |_____||_| \\_\\   \\_/   ',
    ],
    drops: [{ x: -0.1, y: 0, r: 0.17 }, { x: 0.2, y: -0.01, r: 0.18 }, { x: 0.5, y: 0.01, r: 0.18 }, { x: 0.76, y: 0, r: 0.15 }],
    size: 0.053, left: 0.02, leading: 1.12, bevel: 0.055, seed: 2.6,
};
