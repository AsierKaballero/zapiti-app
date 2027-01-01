import * as T from 'three'
import type { Variant } from '../../content/places'
import { adornos, aOtraHora, HORAS } from '../adornos'
import { F, type Copia, type Taller } from '../taller'

/** El campo: la dehesa con su chozo, con los cochinos a la bellota, en flor o a punto de siega. */
export function campo(t: Taller, v: Variant) {
  const { N, mat, put, many, lathe, mueble, vecino, motas, cielo, nubes, aves, arboles, tapia, pasta, prado, ambiente, maleza, ladera, sombrasDeNube, cada, cierra } = t, a = adornos(t)
  const primavera = v === 'campo-primavera', siega = v === 'campo-siega'
  cielo('#7fc3e4', '#fdf3cf', () => {}, true)
  if (primavera) prado('#8fbb4f', ['#7dab42', '#a6cb62', '#6c9c3c', '#b8d470'], '#55853a', ['#ffffff', '#f2c738', '#d9483a', '#b58ac0', '#ffffff'])
  else if (siega) prado('#dcb95c', ['#cfa94c', '#e8cc78', '#c49a42', '#d9b868'], '#b08a3a')
  else prado('#a9b45c', ['#97a54c', '#c0c270', '#86994a', '#b8a75a'], '#6b8238')
  arboles([[-6.6, -9.4, 1.15], [7.4, -11.2, 1.2], [-13.2, -5.0, 1.15], [13.8, -5.2, 1.15], [1.2, -17.5, 1.1], [-11.5, -17, 1.1], [12.6, -19, 1.1]], { hojas: primavera ? ['#6f9a4a', '#5f8a42', '#8db25c'] : ['#5d7a45', '#4d6b3b', '#6f8a50'], corteza: 0x5e4a3a, copa: [2.7, 1.1], alto: 4.6, cerca: 5, fruto: primavera || siega ? undefined : { tonos: ['#9a6a34', '#b07c3c', '#7f5a2c'], r: .10, n: 46 } })
  // chozo de piedra y escoba
  const cx = -1.9, cz = -14.2, piedra = mat(0xb5a58c, 'skin'), fila: Copia[] = []
  put(new T.CylinderGeometry(1.75, 1.85, 2.3, 24), piedra, cx, F + 1.15, cz)
  for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) { const a = ((i + (r % 2) / 2) / 16) * 6.283; if (Math.cos(a - .35) > .93 && r < 4) continue; fila.push([[cx + Math.sin(a) * 1.85, F + .25 + r * .46, cz + Math.cos(a) * 1.85], [0, a, 0], [.36, .21, .12]]) }
  many(new T.IcosahedronGeometry(1, 1), mat(0xc4b59c, 'skin'), fila)
  put(lathe([[2.45, 0], [2.3, .25], [1.3, 1.5], [.35, 2.5], [.12, 2.9], [.01, 3.0]], 28), mat(0xb39a56, 'straw'), cx, F + 2.1, cz)
  mueble(new T.BoxGeometry(.95, 1.75, .3), mat(0x3d2a1c, 'wood'), [cx + .66, F + .88, cz + 1.72])
  // abrevadero
  const [AX, AZ] = primavera || siega ? [12, -11.6] : [2.6, -14.6]
  mueble(new T.BoxGeometry(2.9, .75, 1.1), mat(0xa89c8a, 'skin'), [AX, F + .38, AZ]); put(new T.BoxGeometry(2.5, .06, .75), new T.MeshBasicMaterial({ color: 0x86b9c9 }), AX, F + .75, AZ, 1, false)
  tapia(-17, -20.5, 3, 44)
  const luz = { cielo: '#dcefff', suelo: '#8f9a52', h: 1.35, sol: '#fff0c4', k: 3.1, pos: [-6, 9, 7] as [number, number, number], contra: '#fff0b8', env: .6, fondo: '#cfe6ea', niebla: '#dfe7c4' }
  if (primavera) {
    // jaras en flor: mata verde y flor blanca con el centro amarillo
    const jaras: [number, number, number][] = [[-5.2, -7.6, 1], [5.5, -8.0, 1.1], [-3.3, -12.4, 1], [8.3, -13.4, 1.3], [-9.4, -11.8, 1.3], [10.9, -8.8, 1.1], [2.2, -14.6, 1.1], [-11.8, -8.2, 1.2]]
    many(new T.IcosahedronGeometry(1, 1), mat(0xffffff), jaras.flatMap(([x, z, e], k) => [0, 1, 2].map((i): Copia => [[x + (i - 1) * .62 * e, F + (.48 + (i % 2) * .22) * e, z + N(i, k) * .3], [i, k, 0], [.66 * e, .58 * e, .58 * e], ['#5f8a42', '#6f9a4a', '#53803c'][i]])))
    const fl = jaras.flatMap(([x, z, e], k) => Array.from({ length: 17 }, (_, i): [number, number, number] => { const g = N(i, k) * 3.14, h = N(i, k + 9); return [x + Math.cos(g) * (1.25 - h * .5) * e, F + (.35 + h * .85) * e, z + (.35 + Math.sin(g) * .38) * e] }))
    many(new T.SphereGeometry(.15, 8, 4).scale(1, .9, .45), mat(0xffffff), fl.map((q): Copia => [q, [-.4, 0, 0]]), false); many(new T.SphereGeometry(.055, 6, 4), mat(0xf2c738), fl.map(([x, y, z]): Copia => [[x, y + .03, z + .07]]), false)
    // la charca, con su cigüeña
    const agua = put(new T.CircleGeometry(2.1, 30).rotateX(-Math.PI / 2).scale(1.35, 1, .62), new T.MeshBasicMaterial({ color: 0x8cc6d8 }), -8.2, F + .03, -14.4, 1, false); let r = 0; cada.push((dt) => { r += dt; agua.scale.setScalar(1 + Math.sin(r * .8) * .012) }); vecino('ciguena', { en: [-7.4, -13.4], mira: .6, escala: .95 })
    ;[[-2.8, -9.2], [3.3, -12.4], [9.6, -10.4]].forEach(([x, z], i) => pasta('oveja', x, z, i + 1)); [[-1.9, -8.6], [2.6, -9.4], [3.9, -11.2], [-3.7, -10.3]].forEach(([x, z], i) => pasta('oveja', x, z, i + 5, .56)); pasta('cabra', 6.0, -14.2, 9); pasta('cabra', 5.1, -13.5, 10, .6)
    vecino('melena', { a: '#4f8a8a', b: '#e3b23c', en: [4.9, -10.2], paso: .8, lleva: ['cesta', 'corona'], plan: [{ espera: 6, gesto: 'llena', mira: -.3 }, { ir: [2.5, -11.4] }, { espera: 6, gesto: 'charla', mira: -.6 }, { ir: [4.9, -10.2] }] }); vecino('gorra', { a: '#7a8a4a', b: '#57503f', en: [-4.4, -11.0], mira: .6, gesto: 'charla', lleva: ['puntero'] }); vecino('pelo', { a: '#3f6b57', b: '#4a5a66', en: [7.6, -9.4], mira: -.8, gesto: 'toca', lleva: ['flauta'] })
    vecino('quinto', { a: '#e0793a', chico: true, en: [-6, -8.9], paso: 1.5, plan: [{ ir: [5.4, -8.7] }, { espera: 2, gesto: 'baila', mira: -.3 }, { ir: [-5.4, -8.4] }, { espera: 3, gesto: 'saluda', mira: .5 }] })
    ladera({ tonos: ['#9cc05a', '#7fae48'], copas: ['#6f9a4a', '#5f8a42', '#8db25c'], alto: 9 }); maleza(220, ['#7dab42', '#93bd55', '#6c9c3c', '#aacb66'], ['#ffffff', '#f2c738', '#d9483a', '#b58ac0', '#d9483a']); ambiente([], { borde: .18, oscuro: '36,60,20' }); sombrasDeNube()
    aves(7, 4.4); nubes([[-14, 6.2, 8], [8, 5.4, 6], [24, 7, 9]]); motas(26, 0xfff6b0, .13, [22, 5, 10, -2, -7], .10)
    return cierra({ ...luz, suelo: '#8fb054', h: 1.4, niebla: '#dceec6' })
  }
  if (siega) {
    // el trigo sin segar, al fondo, y los haces atados en el rastrojo
    const tallo = new T.ConeGeometry(.05, 1.5, 3).translate(0, .75, 0), espiga = new T.SphereGeometry(.10, 5, 4).scale(.8, 2.1, .8).translate(0, 1.55, 0); const trigo = [tallo, espiga]
    const sitios = Array.from({ length: 620 }, (_, i): Copia => { const x = -15 + (i % 62) * .49 + N(i, 1) * .4, f = (i / 62) | 0, e = .85 + N(i, 3) * .35; return [[x, F, (Math.abs(x - 1) < 5 ? -12.6 : -11.4) - f * .44 + N(i, 2) * .3], [(N(i, 4) - .5) * .3, N(i, 5) * 6, (N(i, 6) - .5) * .3], [e, e, e], ['#e9c45c', '#dcb04a', '#f0d27c', '#cf9f3e'][(N(i, 7) * 4) | 0]] }).filter(([[x, , z]]) => Math.hypot(x + 1.9, z + 14.2) > 2.4)
    trigo.forEach((g) => many(g, mat(0xffffff), sitios, false))
    const haz = lathe([[.01, 0], [.48, .0], [.20, .72], [.24, .82], [.56, 1.55], [.40, 1.72], [.01, 1.66]], 14), haces: [number, number][] = [[-2.6, -8.6], [-3.5, -9.1], [-3.0, -9.7], [5.0, -9.6], [5.9, -9.9], [5.3, -10.5], [-7.6, -8.2], [-8.4, -8.8], [9.8, -8.2], [10.6, -8.9]]
    many(haz, mat(0xe3bc58, 'straw'), haces.map(([x, z], i): Copia => [[x, F, z], [(N(i, 1) - .5) * .3, i, (N(i, 2) - .5) * .3]])); many(new T.TorusGeometry(.23, .05, 6, 14).rotateX(Math.PI / 2), mat(0xa87a34), haces.map(([x, z]): Copia => [[x, F + .76, z]]), false)
    put(lathe([[.01, 0], [1.9, 0], [2.05, .7], [1.5, 2.1], [.6, 3.3], [.01, 3.6]], 26), mat(0xd9b050, 'straw'), 9.4, F, -14.2)
    vecino('calvo', { a: '#e9e2cf', b: '#5a4a38', en: [2.5, -11.0], mira: .5, gesto: 'siega', lleva: ['hoz', 'paja'] }); vecino('melena', { a: '#a8504a', b: '#5d6f7a', en: [-4.8, -10.8], mira: -.4, gesto: 'siega', lleva: ['hoz', 'paja'] }); vecino('pelo', { a: '#4f6f8a', b: '#5a4a38', en: [6.9, -11.0], mira: .2, gesto: 'siega', lleva: ['hoz', 'paja', 'panuelo'] })
    const carga = new T.Group(); carga.add(new T.Mesh(haz, mat(0xe3bc58, 'straw')), new T.Mesh(haz, t.inkM)); carga.rotation.z = Math.PI / 2; carga.position.set(.85, 2.75, .9)
    vecino('quinto', { a: '#6f7f4e', b: '#7a5a3a', cosa: carga, en: [-1.0, -10.4], paso: .9, lleva: ['paja'], plan: [{ ir: [4.0, -9.2] }, { espera: 3, mira: 1.2 }, { ir: [-2.0, -10.2] }, { espera: 4, mira: -1 }] }); vecino('pan', { a: '#8a9bb0', b: '#7a2f28', en: [8.6, -9.0], mira: -.8, gesto: 'charla' }); vecino('gorra', { a: '#9a7a4a', b: '#57503f', en: [-9.8, -9.8], mira: .9, gesto: 'brinda' })
    // el botijo y el cesto de la merienda
    put(t.jarra, mat(0xf0dcc0, 'skin'), 4.2, F, -8.3, .5); a.cestos([[-6.2, -9.0, .9]], ['#d9a055', '#c43a30', '#e9d9b8'], .15)
    ladera({ tonos: ['#dcb95c', '#c9a04a'], copas: ['#5d7a45', '#4d6b3b', '#6f8a50'], alto: 9 }); maleza(120, ['#d9b455', '#c99f42', '#e6c670'], ['#d9483a', '#d9483a']); ambiente([], { borde: .24, oscuro: '90,55,20' }); sombrasDeNube()
    aves(6, 4.4); nubes([[-14, 6.2, 8], [14, 5.8, 7]]); motas(30, 0xffe7a0, .13, [22, 6, 10, -2, -7], .07)
    return aOtraHora(cierra({ ...luz, suelo: '#b8954c', niebla: '#ead9a0' }), t, { ...HORAS.tarde, suelo: '#fde2c6', h: .92, mezcla: { ...HORAS.tarde.mezcla, niebla: ['#f0b878', .55] } })
  }
  ;[[-4.3, -9.0], [-2.4, -10.4], [1.4, -9.2], [2.9, -12.6], [9.8, -9.4], [-9.8, -8.2]].forEach(([x, z], i) => pasta('cerdo', x, z, i + 1, .92 + N(i, 2) * .2))
  pasta('cabra', 5.8, -14.2, 9); pasta('oveja', 10.8, -14.5, 11)
  // bellotas caídas bajo las encinas
  many(new T.SphereGeometry(.09, 7, 5).scale(1, 1, 1.5), mat(0xffffff), Array.from({ length: 90 }, (_, i): Copia => { const g = N(i, 1) * 6.28, q = .7 + N(i, 2) * 2.3, [x, z] = [[-6.6, -9.4], [7.4, -11.2]][i % 2]; return [[x + Math.cos(g) * q, F + .08, z + Math.sin(g) * q], [0, g, 0], [1, 1, 1], ['#9a6a34', '#7f5a2c'][i % 2]] }), false)
  vecino('gorra', { a: '#7a6242', b: '#57503f', en: [4.6, -10.4], mira: 1.5, gesto: 'varea', lleva: ['palo'] })
  vecino('mono', { a: '#c9784a', b: '#4d6474', en: [-8.6, -9.6], paso: .85, plan: [{ espera: 5, gesto: 'llena', mira: .4 }, { ir: [-3.6, -11.6] }, { espera: 7, gesto: 'charla', mira: 1.3 }, { ir: [-8.6, -9.6] }] }); vecino('boina', { a: '#5d6f55', en: [.6, -13], paso: .8, lleva: ['puntero'], plan: [{ espera: 8, gesto: 'charla', mira: .3 }, { ir: [6.4, -13.6] }, { espera: 7, mira: -.6 }, { ir: [-6.8, -12.8] }, { espera: 9, mira: .9 }, { ir: [.6, -13] }] })
  ladera({ tonos: ['#a9b45c', '#8ea04c'], copas: ['#5d7a45', '#4d6b3b', '#6f8a50'], alto: 9 })
  maleza(170, ['#8fa348', '#a9b455', '#74903e', '#c0bf6a'], ['#fff6dc', '#f2c738']); ambiente([], { borde: .22, oscuro: '45,55,20' }); sombrasDeNube()
  aves(6, 4.4); nubes([[-14, 6.2, 8], [8, 5.4, 6], [24, 7, 9]]); motas(16, 0xfffbe0, .14, [22, 5, 10, -2, -7], .06)
  return cierra(luz)
}
