import type { Palette, Scene } from './scenes';

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

// Drops are a 2D signed-distance field with a rounded profile, treated as liquid
// resting on a printed page: one refracting surface, dispersion, softbox light, shadow.
const FRAG = `
precision highp float;
#define N 7
uniform vec2 uRes; uniform float uT, uSeed, uPlateAspect, uBevel;
uniform vec3 uDrop[N];
uniform sampler2D uPlate;
uniform vec3 uBaseA,uBaseB,uInk,uInA,uInB,uText,uHot;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float sdf(vec2 p){
  float t=uT*.35+uSeed;
  p+=.022*vec2(sin(p.y*7.+t)+.6*sin(p.y*13.-t*1.3),cos(p.x*6.-t*.9)+.6*sin(p.x*11.+t*.7));
  float d=10.;
  for(int i=0;i<N;i++){ if(uDrop[i].z>0.) d=smin(d,length(p-uDrop[i].xy)-uDrop[i].z,.2); }
  return d;
}
// bevel follows the local drop size, so small drops stay smooth domes instead of cones
float bevel(vec2 p){
  float w=0.,b=0.;
  for(int i=0;i<N;i++){ if(uDrop[i].z>0.){ float k=exp(-14.*(length(p-uDrop[i].xy)-uDrop[i].z)); w+=k; b+=k*uDrop[i].z; } }
  return min(uBevel,.80*b/max(w,1e-5));
}
vec2 plate(vec2 p){
  float asp=uRes.x/uRes.y;
  float s=asp>uPlateAspect?uPlateAspect/asp:1.;
  vec2 uv=vec2(p.x*s/uPlateAspect,p.y*s)+.5;
  return texture2D(uPlate,vec2(uv.x,uv.y)).rg;
}
float grad(vec2 p){float asp=uRes.x/uRes.y;return clamp(.5+.55*p.x/asp-.62*p.y+.10*sin(p.x*2.4+p.y*3.1+uSeed),0.,1.);}
vec3 outside(vec2 p){vec2 m=plate(p);return mix(mix(uBaseA,uBaseB,grad(p)),uInk,m.r);}
vec3 inside(vec2 p,float sh){vec2 m=plate(p);vec3 b=mix(uInA,uInB,clamp(grad(p)+sh,0.,1.));return mix(b,mix(uText,uHot,m.g),m.r);}

void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float px=1.5/uRes.y;
  float d=sdf(p);
  vec3 col=outside(p);

  // contact shadow and the light the drop focuses past its far edge
  float ds=sdf(p-vec2(.018,-.034));
  col*=1.-.42*smoothstep(.055,-.05,ds)*smoothstep(-.004,.004,d);
  float dc=sdf(p-vec2(.010,-.020));
  col+=uBaseA*.55*smoothstep(.016,.0,abs(dc+.004))*smoothstep(-.002,.004,d);

  if(d<px){
    float B=bevel(p), e=.0025;
    vec2 g=vec2(sdf(p+vec2(e,0.))-d,sdf(p+vec2(0.,e))-d)/e;
    float t=clamp(-d/B,0.,1.), u=1.-t;
    float prof=sqrt(max(1.-u*u,1e-4));
    float h=B*prof;
    float slope=min(u/prof,5.);
    vec3 n=normalize(vec3(g*slope,1.));

    vec3 gl;
    float k=1.15;
    gl.r=inside(p-n.xy*h*k*.985,-.1).r;
    gl.g=inside(p-n.xy*h*k,-.1).g;
    gl.b=inside(p-n.xy*h*k*1.015,-.1).b;

    // the page colour bleeds into the rim
    float rim=pow(1.-n.z,1.6);
    gl=mix(gl,mix(uBaseA,uBaseB,.35),rim*.62);

    vec3 r=reflect(vec3(0.,0.,-1.),n);
    // large softbox, upper left, with a window bar
    vec2 q=r.xy-vec2(-.50,.62);
    q=mat2(.86,.5,-.5,.86)*q;
    float box=smoothstep(.36,.27,abs(q.x))*smoothstep(.17,.11,abs(q.y));
    box*=1.-.75*smoothstep(.022,.008,abs(q.x-.06));
    gl+=box*.85;
    // strip light, lower right
    vec2 s=r.xy-vec2(.60,-.60); s=mat2(.7,.7,-.7,.7)*s;
    gl+=uBaseA*.9*smoothstep(.42,.2,abs(s.y))*smoothstep(.10,.03,abs(s.x));
    // hairline edge
    float edge=smoothstep(.0075,.0,abs(d+.0035));
    gl+=edge*(.25+.75*clamp(dot(g,normalize(vec2(-.6,.8))),0.,1.))*.8;
    gl*=1.-.35*smoothstep(-.03,.0,d)*clamp(dot(g,normalize(vec2(.6,-.8))),0.,1.);

    col=mix(gl,col,smoothstep(-px,px,d));
  }
  gl_FragColor=vec4(col,1.);
}`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export const PLATE_ASPECT = 1.6;

/** Red channel: every glyph. Green channel: glyphs on vulnerable lines. */
export function drawPlate(scene: Scene, height = 1280, font = "'JetBrains Mono Variable', monospace") {
    const c = document.createElement('canvas');
    c.height = height; c.width = Math.round(height * PLATE_ASPECT);
    const x = c.getContext('2d')!;
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    const fs = (scene.size ?? 0.09) * height, lh = fs * (scene.leading ?? 1.28);
    x.font = `700 ${fs}px ${font}`; x.textBaseline = 'middle';
    const total = scene.lines.length * lh;
    let y = (height - total) / 2 + lh / 2 - (scene.lift ?? 0) * height;
    for (const raw of scene.lines) {
        const hot = raw.startsWith('!');
        x.fillStyle = hot ? '#ff0' : '#f00';
        x.fillText(hot ? raw.slice(1) : raw, height * (scene.left ?? 0.05), y);
        y += lh;
    }
    return c;
}

export interface Liquid { paint(p: Palette): void; frame(t: number): void; resize(w: number, h: number): void; pointer: { x: number; y: number; r: number }; destroy(): void }

/** With `gpuOnly`, returns null where WebGL would run on the processor and freeze the page. */
export function createLiquid(canvas: HTMLCanvasElement, scene: Scene, palette: Palette, gpuOnly = false): Liquid | null {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: gpuOnly });
    if (!gl) return null;
    // The option above misses some software renderers, so check the name too.
    if (gpuOnly) {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
    }
    const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
        return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, drawPlate(scene));
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    const U = (n: string) => gl.getUniformLocation(pr, n);
    const c3 = (n: string, h: string) => gl.uniform3fv(U(n), rgb(h));
    const paint = (c: Palette) => { c3('uBaseA', c.base[0]); c3('uBaseB', c.base[1]); c3('uInk', c.ink); c3('uInA', c.inner[0]); c3('uInB', c.inner[1]); c3('uText', c.text); c3('uHot', c.hot); };
    paint(palette);
    gl.uniform1f(U('uSeed'), scene.seed ?? 0); gl.uniform1f(U('uBevel'), scene.bevel ?? 0.125); gl.uniform1f(U('uPlateAspect'), PLATE_ASPECT);
    const uT = U('uT'), uRes = U('uRes'), uDrop = U('uDrop[0]');
    const pointer = { x: 0, y: 0, r: 0 };
    const buf = new Float32Array(21);

    return {
        pointer, paint,
        resize(w, h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); },
        frame(t) {
            const asp = canvas.width / canvas.height;
            const drops = scene.drops;
            buf.fill(0);
            drops.slice(0, 6).forEach((d, i) => {
                buf[i * 3] = d.x * asp / 2 + 0.02 * Math.sin(t * 0.23 + i * 2.1);
                buf[i * 3 + 1] = d.y + 0.022 * Math.sin(t * 0.31 + i * 1.3);
                buf[i * 3 + 2] = d.r * (1 + 0.03 * Math.sin(t * 0.4 + i));
            });
            buf[18] = pointer.x; buf[19] = pointer.y; buf[20] = pointer.r;
            gl.uniform1f(uT, t); gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform3fv(uDrop, buf);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
        destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
