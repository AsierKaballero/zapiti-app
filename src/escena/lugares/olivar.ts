import * as T from 'three'
import type { Variant } from '../../content/places'
import { adornos, aOtraHora, HORAS } from '../adornos'
import { F, pueblo, type Copia, type Taller } from '../taller'

type Trio = [number, number, number]
const OLIVOS: Trio[] = [[-5.6, -8.6, 1.0], [6.0, -9.2, 1.1], [.2, -15.5, 1.0], [-11.5, -12.5, 1.15], [12, -14, 1.1], [-13.5, -3.5, 1.1], [14, -4, 1.1], [-6.5, -18.5, 1.1], [7.6, -19.5, 1.1]]

/** El olivar: con la aceituna en el árbol y el rebaño debajo, en flor en primavera o en pleno vareo. */
export function olivar(t: Taller, v: Variant) {
  const { N, mat, many, mueble, vecino, motas, cielo, nubes, aves, arboles, tapia, pasta, prado, ambiente, maleza, ladera, sombrasDeNube, group, cada, cierra } = t, a = adornos(t)
  const flor = v === 'olivar-flor', vareo = v === 'olivar-vareo'
  cielo('#8ccbe6', '#fff0c6', (x) => pueblo(x, 1075, 296))
  if (flor) prado('#8fb453', ['#7fa548', '#a5c465', '#6f9a40', '#b7cc74'], '#55803a', ['#fff6dc', '#f2c738', '#d9483a', '#d9483a', '#b58ac0'])
  else prado('#c3b26a', ['#b39f58', '#d3c47e', '#93a052', '#a8884e'], '#7d8a3c')
  arboles(OLIVOS, { hojas: flor ? ['#9db88a', '#86a56c', '#b4cb9c'] : ['#8fa172', '#7d9160', '#a3b187'], corteza: 0x7a624a, cerca: 7, fruto: flor ? { tonos: ['#fffbe9', '#fff3c9', '#fffdf4'], r: .13, n: 78 } : { tonos: ['#3a2a3e', '#5b6b2a', '#4d3350'], r: .09, n: vareo ? 30 : 58 } })
  tapia(-17, -17, 4, 44)
  ladera(flor ? { tonos: ['#9ab65c', '#7fa04a'], copas: ['#9db88a', '#86a56c', '#e9ecc8', '#b4cb9c'], bancales: true } : { tonos: ['#c2b56c', '#a3a858'], copas: ['#8fa172', '#7d9160', '#a3b187', '#6f8656'], bancales: true })
  aves(5); sombrasDeNube()
  const luz = { cielo: '#d6ecff', suelo: '#b39a5c', h: 1.35, sol: '#ffe0a6', k: 3.1, pos: [-6, 8, 7] as Trio, contra: '#ffd892', env: .6, fondo: '#cfe3d8', niebla: '#e4e3b8' }

  if (flor) {
    ;[[-2.9, -9.4], [3.0, -11.6], [9.3, -10]].forEach(([x, z], i) => pasta('oveja', x, z, i + 1)); [[-1.9, -8.8], [3.9, -10.4], [-8.6, -9.2]].forEach(([x, z], i) => pasta('oveja', x, z, i + 4, .58))
    vecino('melena', { a: '#e3b23c', b: '#c98f5a', en: [-4.4, -11], paso: .8, lleva: ['cesta', 'corona'], plan: [{ espera: 5, gesto: 'llena', mira: .5 }, { ir: [-2.2, -11.8] }, { espera: 6, gesto: 'charla', mira: .8 }, { ir: [-8.8, -10.8] }, { espera: 5, gesto: 'llena', mira: .9 }, { ir: [-4.4, -11] }] })
    vecino('calvo', { a: '#e9e2cf', b: '#6f7f4e', en: [7.9, -10.9], mira: -2.5, gesto: 'coge', lleva: ['paja'] }); vecino('boina', { a: '#6f7f4e', en: [1.2, -12.9], mira: -.2, gesto: 'charla', lleva: ['puntero'] })
    vecino('quinta', { a: '#c76a86', b: '#4f8a8a', chico: true, en: [4.6, -8.8], paso: 1.4, lleva: ['corona'], plan: [{ ir: [-6.8, -8.9] }, { espera: 2, gesto: 'baila', mira: .5 }, { ir: [5.6, -8.4] }, { espera: 3, gesto: 'saluda', mira: -.4 }] }); vecino('quinto', { a: '#4a86b8', chico: true, en: [6.4, -9.4], paso: 1.3, plan: [{ ir: [-5.0, -9.3] }, { espera: 3, gesto: 'llena', mira: .4 }, { ir: [7.2, -9.2] }, { espera: 2, gesto: 'baila', mira: -.5 }] })
    // colmenas de corcho, con sus abejas
    const corcho = mat(0xa87a4a, 'wood'); for (const [x, z] of [[9.4, -12.4], [10.7, -12.0], [11.9, -11.3]]) { mueble(new T.CylinderGeometry(.48, .52, 1.3, 16), corcho, [x, F + .7, z]); mueble(new T.CylinderGeometry(.62, .62, .12, 16), corcho, [x, F + 1.4, z]) } motas(26, 0xffd23a, .10, [5, 2.4, 3, F + .6, -11.6], .22)
    a.cae(54, 'petalos', [26, 9, 12, F, -8]); maleza(190, ['#7fa548', '#92b455', '#6f9a40', '#a8c462'], ['#fff6dc', '#f2c738', '#d9483a', '#d9483a', '#b58ac0']); ambiente([], { borde: .18, oscuro: '40,60,20' }); nubes([[-9, 5.0, 7], [5, 4.2, 6], [20, 6.4, 9]]); motas(16, 0xfffbe0, .15, [20, 6, 10, -2, -7], .06)
    return cierra({ ...luz, cielo: '#dcefff', suelo: '#8fa858', sol: '#fff0c4', pos: [-5, 9, 8], contra: '#fff0b8', niebla: '#dfeac4' })
  }
  if (vareo) {
    // mantos bajo los olivos, con la aceituna ya caída
    const mantos: [number, number, number, string][] = [[-5.4, -7.9, 2.7, '#5d7a4c'], [5.9, -8.4, 2.9, '#4f6f5a'], [-11.3, -11.4, 2.7, '#5d7a4c'], [12, -12.8, 2.7, '#4f6f5a'], [.4, -14.2, 2.4, '#6a8455']]
    for (const [x, z, r, c] of mantos) { const m = new T.Mesh(new T.CircleGeometry(r, 9), new T.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.set(x, F + .03, z); group.add(m) }
    many(new T.SphereGeometry(.09, 7, 5).scale(1, .8, 1.3), mat(0xffffff), Array.from({ length: 260 }, (_, i): Copia => { const [x, z, r] = mantos[i % 5], q = Math.sqrt(N(i, 2)) * r * .9, g = N(i, 3) * 6.28; return [[x + Math.cos(g) * q, F + .09, z + Math.sin(g) * q], [0, g, 0], [1, 1, 1], ['#3a2a3e', '#5b6b2a', '#6d4a58'][i % 3]] }), false)
    // y la que va cayendo con cada varazo
    const n = 44, cae = new T.InstancedMesh(new T.SphereGeometry(.085, 7, 5), mat(0x45304a), n), o = new T.Object3D(); cae.frustumCulled = false; group.add(cae); let r = 0
    cada.push((dt) => { r += dt; for (let i = 0; i < n; i++) { const q = (r * .46 + N(i, 1)) % 1, [x, , s] = OLIVOS[i % 2], ang = N(i, 2) * 6.28, d = Math.sqrt(N(i, 3)) * 2; o.position.set(x + Math.cos(ang) * d, F + 4.6 * s * Math.max(0, 1 - (q * 1.5) ** 2), OLIVOS[i % 2][1] + .7 + Math.sin(ang) * d * .6); o.scale.setScalar(q < .67 ? 1 : .001); o.updateMatrix(); cae.setMatrixAt(i, o.matrix) } cae.instanceMatrix.needsUpdate = true })
    vecino('calvo', { a: '#a8402c', b: '#5a4a38', en: [-3.3, -9.4], mira: -1.2, gesto: 'varea', lleva: ['palo', 'bufanda-verde'] }); vecino('gorra', { a: '#4d5f78', b: '#6a5a40', en: [3.6, -9.9], mira: 1.2, gesto: 'varea', lleva: ['palo'] }); vecino('pelo', { a: '#5f6f48', b: '#3f6688', en: [-9.0, -11.4], mira: -1.5, gesto: 'varea', lleva: ['palo', 'lana-azul'] })
    vecino('pan', { a: '#8a9bb0', b: '#b5301f', en: [-6.9, -6.9], mira: .6, gesto: 'llena' }); vecino('mono', { a: '#c9784a', b: '#4d6474', en: [2.7, -8.5], mira: .6, gesto: 'llena', lleva: ['bufanda'] })
    const cesto = new T.Group(); cesto.add(...[new T.Mesh(t.lathe([[.01, 0], [.40, 0], [.56, .55], [.50, .55], [.01, .46]], 18), mat(0xb98a4e, 'straw')), new T.Mesh(new T.SphereGeometry(.48, 12, 6).scale(1, .35, 1).translate(0, .48, 0), mat(0x4d3350, 'skin'))]); cesto.position.set(0, 2.45, .95)
    vecino('boina', { a: '#6f5a3e', cosa: cesto, en: [9.4, -9.4], paso: .85, plan: [{ ir: [2.6, -11.6] }, { espera: 3, mira: -2.9 }, { ir: [-1.9, -11.8] }, { espera: 4, mira: 2.9 }, { ir: [9.4, -9.4] }, { espera: 4, mira: -.8 }] })
    a.cajas([[1.5, F, -12.9], [2.9, F, -13.1], [2.1, F + .56, -13.0], [-1.3, F, -13.3]]); a.cestos([[1.7, -12.9, .01], [-3.9, -7.1, .9], [8.9, -8.6, .95], [-1.2, -12.1, .9]], ['#3a2a3e', '#5b6b2a', '#4d3350']); a.sacos([[-2.9, F, -13.2], [-3.9, F, -13.5], [4.4, F, -13.3]])
    // la lumbre de las migas
    a.hoguera(-10.2, F, -7.4, .62); a.humo(-10.2, F + 1.4, -7.5, .8); vecino('rizos', { a: '#7d4a63', b: '#54657a', en: [-11.7, -7.8], mira: 1.2, gesto: 'calienta' })
    maleza(120, ['#a8a552', '#b0a060', '#c4b468', '#8f8a4a']); ambiente([], { borde: .26, oscuro: '70,52,30' }); nubes([[-9, 5.0, 7], [12, 5.4, 8]]); motas(14, 0xfff6cf, .15, [20, 6, 10, -2, -7], -.12)
    return aOtraHora(cierra(luz), t, HORAS.helada)
  }
  ;[[-3.0, -9.4], [-1.6, -11.8], [3.3, -11.4], [1.7, -9.7], [9.3, -10]].forEach(([x, z], i) => pasta('oveja', x, z, i + 1)); pasta('cabra', -8.6, -9.8, 7); pasta('cabra', 4.3, -13.2, 8)
  vecino('boina', { a: '#6f5a3e', en: [-4.2, -13], paso: .8, plan: [{ espera: 6, gesto: 'charla', mira: .6 }, { ir: [2.6, -13.6] }, { espera: 9, gesto: 'quieto', mira: -.4 }, { ir: [9.5, -12.6] }, { espera: 7, mira: -1 }, { ir: [-4.2, -13] }] })
  vecino('pan', { a: '#8a9bb0', b: '#b5301f', en: [7.4, -10.6], mira: -2.4, gesto: 'coge' }); vecino('melena', { a: '#b9774a', b: '#e6d3a0', en: [-12.6, -10.6], mira: 2.7, gesto: 'coge' })
  a.cestos([[8.6, -9.9, .8], [-11.4, -9.9, .8]], ['#3a2a3e', '#5b6b2a', '#4d3350'])
  maleza(150, ['#a8a552', '#8f9a48', '#c4b468', '#7f8f42'], ['#fff6dc', '#f2c738']); ambiente([], { borde: .22, oscuro: '70,58,20' })
  nubes([[-9, 5.0, 7], [5, 4.2, 6], [20, 6.4, 9]]); motas(14, 0xfff6cf, .15, [20, 6, 10, -2, -7], -.18)
  return cierra(luz)
}
