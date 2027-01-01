import * as T from 'three'
import { F, type Copia, type Taller } from '../taller'

/** El campo: la dehesa, con encinas, cochinos en montanera y un chozo de pastor. */
export function campo({ N, mat, put, many, lathe, mueble, vecino, motas, cielo, nubes, aves, arboles, tapia, pasta, prado, ambiente, maleza, ladera, sombrasDeNube, cierra }: Taller) {
  cielo('#7fc3e4', '#fdf3cf', () => {}, true)
  prado('#a9b45c', ['#97a54c', '#c0c270', '#86994a', '#b8a75a'], '#6b8238', ['#fff6dc', '#f2c738', '#d9684a', '#b58ac0'])
  arboles([[-6.6, -9.4, 1.15], [7.4, -11.2, 1.2], [-13.2, -5.0, 1.15], [13.8, -5.2, 1.15], [1.2, -17.5, 1.1], [-11.5, -17, 1.1], [12.6, -19, 1.1]], { hojas: ['#5d7a45', '#4d6b3b', '#6f8a50'], corteza: 0x5e4a3a, copa: [2.7, 1.1], alto: 4.6, cerca: 5 })
  // chozo de piedra y escoba
  const cx = -1.9, cz = -14.2, piedra = mat(0xb5a58c, 'skin'), fila: Copia[] = []
  put(new T.CylinderGeometry(1.75, 1.85, 2.3, 24), piedra, cx, F + 1.15, cz)
  for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) { const a = ((i + (r % 2) / 2) / 16) * 6.283; if (Math.cos(a - .35) > .93 && r < 4) continue; fila.push([[cx + Math.sin(a) * 1.85, F + .25 + r * .46, cz + Math.cos(a) * 1.85], [0, a, 0], [.36, .21, .12]]) }
  many(new T.IcosahedronGeometry(1, 1), mat(0xc4b59c, 'skin'), fila)
  put(lathe([[2.45, 0], [2.3, .25], [1.3, 1.5], [.35, 2.5], [.12, 2.9], [.01, 3.0]], 28), mat(0xb39a56, 'straw'), cx, F + 2.1, cz)
  mueble(new T.BoxGeometry(.95, 1.75, .3), mat(0x3d2a1c, 'wood'), [cx + .66, F + .88, cz + 1.72])
  // abrevadero
  mueble(new T.BoxGeometry(2.9, .75, 1.1), mat(0xa89c8a, 'skin'), [4.2, F + .38, -10.2]); put(new T.BoxGeometry(2.5, .06, .75), new T.MeshBasicMaterial({ color: 0x86b9c9 }), 4.2, F + .75, -10.2, 1, false)
  tapia(-17, -20.5, 3, 44)
  ;[[-4.3, -9.0], [-2.4, -10.4], [1.4, -9.2], [2.9, -12.6], [9.8, -9.4], [-9.8, -8.2]].forEach(([x, z], i) => pasta('cerdo', x, z, i + 1, .92 + N(i, 2) * .2))
  pasta('cabra', 5.8, -14.2, 9); pasta('oveja', 10.8, -14.5, 11)
  vecino('gorra', { a: '#7a6242', b: '#57503f', en: [.6, -13], paso: .8, plan: [{ espera: 8, gesto: 'charla', mira: .3 }, { ir: [6.4, -12.6] }, { espera: 7, mira: -.6 }, { ir: [-6.8, -12.8] }, { espera: 9, mira: .9 }, { ir: [.6, -13] }] })
  vecino('mono', { a: '#c9784a', b: '#4d6474', en: [-8.6, -9.6], paso: .85, plan: [{ espera: 5, gesto: 'llena', mira: .4 }, { ir: [-3.6, -11.6] }, { espera: 7, gesto: 'charla', mira: 1.3 }, { ir: [-8.6, -9.6] }] })
  ladera({ tonos: ['#a9b45c', '#8ea04c'], copas: ['#5d7a45', '#4d6b3b', '#6f8a50'], alto: 9 })
  maleza(170, ['#8fa348', '#a9b455', '#74903e', '#c0bf6a'], ['#fff6dc', '#f2c738', '#d9684a', '#b58ac0']); ambiente([], { borde: .22, oscuro: '45,55,20' }); sombrasDeNube()
  aves(6, 4.4); nubes([[-14, 6.2, 8], [8, 5.4, 6], [24, 7, 9]]); motas(16, 0xfffbe0, .14, [22, 5, 10, -2, -7], .06)
  return cierra({ cielo: '#dcefff', suelo: '#8f9a52', h: 1.35, sol: '#fff0c4', k: 3.1, pos: [-6, 9, 7], contra: '#fff0b8', env: .6, fondo: '#cfe6ea', niebla: '#dfe7c4' })
}
