/**
 * Edge refraction for .glass panels. backdrop-filter: url() only renders in Chromium,
 * so everyone else keeps the plain frosted version from liquid.css.
 */
const NS = 'http://www.w3.org/2000/svg';
const chromium = (navigator as any).userAgentData?.brands?.some((b: { brand: string }) => b.brand === 'Chromium');

function map(w: number, h: number, r: number, bevel: number) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d')!; const img = x.createImageData(w, h);
    const hx = w / 2, hy = h / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const px = i + 0.5 - hx, py = j + 0.5 - hy;
        const qx = Math.abs(px) - (hx - r), qy = Math.abs(py) - (hy - r);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
        const d = len + Math.min(Math.max(qx, qy), 0) - r;
        let nx = 0, ny = 0;
        if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
        const u = 1 - Math.min(Math.max(-d / bevel, 0), 1), m = u * u * u;
        const k = (j * w + i) * 4;
        img.data[k] = 128 - 127 * m * nx * Math.sign(px);
        img.data[k + 1] = 128 - 127 * m * ny * Math.sign(py);
        img.data[k + 2] = 128; img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL();
}

export function refract(root: ParentNode = document) {
    if (!chromium || matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    document.body.append(svg);
    let id = 0;
    root.querySelectorAll<HTMLElement>('.glass[data-lens]').forEach((el) => {
        const f = document.createElementNS(NS, 'filter'); f.id = `lens-${id++}`;
        const attrs = (n: Element, o: Record<string, string | number>) => { for (const k in o) n.setAttribute(k, String(o[k])); return n; };
        attrs(f, { filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', x: 0, y: 0 });
        const im = document.createElementNS(NS, 'feImage'), dm = document.createElementNS(NS, 'feDisplacementMap');
        attrs(im, { x: 0, y: 0, result: 'm', preserveAspectRatio: 'none' });
        attrs(dm, { in: 'SourceGraphic', in2: 'm', scale: el.dataset.lens || 48, xChannelSelector: 'R', yChannelSelector: 'G' });
        f.append(im, dm); svg.append(f);
        let last = '';
        const fit = () => {
            const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
            if (!w || !h || last === `${w}x${h}`) return;
            last = `${w}x${h}`;
            const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2);
            attrs(f, { width: w, height: h });
            attrs(im, { width: w, height: h, href: map(w, h, r, Math.min(26, h / 2)) });
            el.style.setProperty('--lens', `url(#${f.id})`);
        };
        new ResizeObserver(fit).observe(el);
    });
}
