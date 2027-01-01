import * as T from 'three'

/** Estilo de la mesa: tinta con el detalle de una figura modelada. Tres tonos de luz suavizados, contorno oscuro y textura propia de cada material. */
export type Clase = 'skin' | 'cloth' | 'hair' | 'straw' | 'wood'
const NOISE = `
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`
// Detalle por material: relieve fino, vetas o tejido, calculado sobre la propia pieza.
const DETAIL: Record<Clase, string> = {
  skin: 'h=n3(vO*46.)*.25; tint=1.+(n3(vO*7.)-.5)*.07;',
  cloth: 'float f=1.-smoothstep(.2,1.1,length(fwidth(vO))*95.); h=sin(vO.x*95.+vO.z*40.)*sin(vO.y*95.)*.34*f+n3(vO*16.)*.35; tint=1.+(n3(vO*vec3(60.,5.,60.))-.5)*.12;',
  hair: 'h=sin(atan(vO.x,vO.z)*44.+n3(vO*4.)*7.)*.45; tint=1.+h*.10;',
  straw: 'float f=1.-smoothstep(.25,1.2,length(fwidth(vO))*62.); h=sin(length(vO.xz)*62.+vO.y*62.)*sin(atan(vO.x,vO.z)*54.)*.9*f; tint=1.+h*.09;',
  wood: 'float r=length(vO.xz*vec2(1.,.8)+vec2(.35,.2))+n3(vO*vec3(2.2,.7,2.2))*.35; float ring=sin(r*52.); h=ring*.35+n3(vO*vec3(70.,5.,70.))*.7; tint=.93+ring*.05+(n3(vO*vec3(60.,4.,60.))-.5)*.22;',
}
interface Detalle { ao?: boolean; bump?: number; sss?: number; rim?: number; dots?: boolean }
export function detail<M extends T.Material>(mat: M, kind: Clase, { ao = true, bump = .5, sss = 0, rim = 0, dots = false }: Detalle = {}): M {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = `${ao ? 'attribute float ao;' : ''} varying float vAo; varying vec3 vO;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vO=position; vAo=${ao ? 'ao' : '1.'};`)
    s.fragmentShader = 'varying float vAo; varying vec3 vO;\n' + NOISE + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float h=0.,tint=1.; { ${DETAIL[kind]} }
        ${dots ? DOTS : ''} diffuseColor.rgb*=tint;
        vec3 aoc=mix(vec3(vAo),vec3(1.),${sss ? 'vec3(.38,.12,.08)' : 'vec3(.10,.07,.06)'}); diffuseColor.rgb*=mix(aoc,vec3(1.),smoothstep(.75,1.,vAo));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1);
          vec3 g=sign(det)*(hx*r1+hy*r2); normal=normalize(abs(det)*normal-g*${(bump * .012).toFixed(5)}); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.42,.28)*${sss.toFixed(2)}*(.35+fr*.65)+diffuseColor.rgb*pow(fr,3.)*${rim.toFixed(2)};`)
  }
  mat.customProgramCacheKey = () => kind + bump + sss + rim + dots + ao + mat.type; return mat
}
function toonRamp(steps: number[]) {
  const t = new T.DataTexture(new Uint8Array(steps.flatMap((v) => [v, v, v, 255])), steps.length, 1); t.needsUpdate = true; return t
}
// Tres tonos como en la tinta, pero con el paso entre ellos suavizado para que se vea el volumen.
export const softRamp = (() => { const s = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }, t = toonRamp(Array.from({ length: 128 }, (_, i) => { const x = i / 127; return Math.round(96 + 78 * s(.42, .58, x) + 81 * s(.66, .84, x)) })); t.minFilter = t.magFilter = T.LinearFilter; return t })()
export function outline(w: number, color = 0x2a1710) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide })
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `transformed+=normalize(normal)*${w.toFixed(4)};\n#include <project_vertex>`) }
  m.customProgramCacheKey = () => 'ink' + w; return m
}
const DOTS = `{ float s=.225,b=vO.y/s,row=floor(b),yc=(row+.5)*s; float rr=sqrt(max(.02,1.30-(yc-.2)*(yc-.2))); float n=max(3.,floor(6.2832*rr/s)); float a=(atan(vO.x,vO.z)/6.2832+.5)*n+.5*mod(row,2.); float u=length(vec2(fract(a)-.5,fract(b)-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.68,.36),(1.-smoothstep(.15,.19,u))*step(-.55,vO.y)); }`

const AMPLIA = 1 / .64
/** Vecinos del fondo: el mismo detalle que los jugadores en un solo material. `clase` dice si es piel, tela, pelo o liso. */
export function gente(): T.Material {
  const mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: softRamp })
  mat.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute float ao; attribute float clase; varying float vAo; varying float vK; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vO=position*${AMPLIA.toFixed(4)}; vAo=ao; vK=clase;`)
    s.fragmentShader = 'varying float vAo; varying float vK; varying vec3 vO;\n' + NOISE + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float h=0.,tint=1.; if(vK<.5){ ${DETAIL.skin} h*=.35; } else if(vK<1.5){ ${DETAIL.cloth} } else if(vK<2.5){ ${DETAIL.hair} }
        diffuseColor.rgb*=tint; diffuseColor.rgb*=mix(mix(vec3(vAo),vec3(1.),vK<.5?vec3(.38,.12,.08):vec3(.10,.07,.06)),vec3(1.),smoothstep(.75,1.,vAo));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1);
          vec3 g=sign(det)*(hx*r1+hy*r2); normal=normalize(abs(det)*normal-g*.0062); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
        totalEmissiveRadiance+=vK>2.5?diffuseColor.rgb*.22:diffuseColor.rgb*pow(fr,3.)*.22+(vK<.5?diffuseColor.rgb*vec3(1.,.42,.28)*.05*(.35+fr*.65):vec3(0.));`)
  }
  mat.customProgramCacheKey = () => 'gente'; return mat
}
/** Contorno de quien lleva esqueleto: se aparta según la normal ya girada, y los ojos no lo llevan. */
export function contornoGente(w: number, color = 0x2a1710) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide })
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute float clase;\n' + s.vertexShader.replace('#include <project_vertex>', `transformed+=normalize(objectNormal)*(clase>2.5?0.:${w.toFixed(4)});\n#include <project_vertex>`) }
  m.customProgramCacheKey = () => 'inkgente' + w; return m
}

export type Materiales = ReturnType<typeof materiales>
export function materiales() {
  const m = (kind: Clase, o: Detalle) => detail(new T.MeshToonMaterial({ vertexColors: true, gradientMap: softRamp }), kind, o)
  return {
    skin: m('skin', { bump: .3, sss: .05, rim: .20 }), cloth: m('cloth', { bump: .8, rim: .22 }), scarf: m('cloth', { bump: .6, rim: .22, dots: true }),
    hair: m('hair', { bump: 1, rim: .35 }), straw: m('straw', { bump: 1.3, rim: .15 }), mouth: new T.MeshBasicMaterial({ vertexColors: true }),
    ink: outline(.016), inkThin: outline(.009),
  }
}
export function textura(c: HTMLCanvasElement, srgb = true) {
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t
}
