import { pueblo, type Taller } from '../taller'

/** El olivar: rebaño, pastor y aceituneras, con la sierra detrás. */
export function olivar({ vecino, motas, cielo, nubes, aves, arboles, tapia, pasta, prado, ambiente, maleza, ladera, sombrasDeNube, cierra }: Taller) {
  cielo('#8ccbe6', '#fff0c6', (x) => pueblo(x, 1075, 296))
  prado('#c3b26a', ['#b39f58', '#d3c47e', '#93a052', '#a8884e'], '#7d8a3c')
  arboles([[-5.6, -8.6, 1.0], [6.0, -9.2, 1.1], [.2, -15.5, 1.0], [-11.5, -12.5, 1.15], [12, -14, 1.1], [-13.5, -3.5, 1.1], [14, -4, 1.1], [-6.5, -18.5, 1.1], [7.6, -19.5, 1.1]], { hojas: ['#8fa172', '#7d9160', '#a3b187'], corteza: 0x7a624a, cerca: 7 })
  tapia(-17, -17, 4, 44)
  ;[[-3.0, -9.4], [-1.6, -11.8], [3.3, -11.4], [1.7, -9.7], [9.3, -10]].forEach(([x, z], i) => pasta('oveja', x, z, i + 1)); pasta('cabra', -8.6, -9.8, 7); pasta('cabra', 4.3, -13.2, 8)
  vecino('boina', { a: '#6f5a3e', en: [-4.2, -13], paso: .8, plan: [{ espera: 6, gesto: 'charla', mira: .6 }, { ir: [2.6, -13.6] }, { espera: 9, gesto: 'quieto', mira: -.4 }, { ir: [9.5, -12.6] }, { espera: 7, mira: -1 }, { ir: [-4.2, -13] }] })
  vecino('pan', { a: '#8a9bb0', b: '#b5301f', en: [7.4, -10.6], mira: -2.4, gesto: 'coge' }); vecino('melena', { a: '#b9774a', b: '#e6d3a0', en: [-12.6, -10.6], mira: 2.7, gesto: 'coge' })
  ladera({ tonos: ['#c2b56c', '#a3a858'], copas: ['#8fa172', '#7d9160', '#a3b187', '#6f8656'], bancales: true })
  maleza(150, ['#a8a552', '#8f9a48', '#c4b468', '#7f8f42'], ['#fff6dc', '#f2c738']); ambiente([], { borde: .22, oscuro: '70,58,20' }); sombrasDeNube()
  aves(5); nubes([[-9, 5.0, 7], [5, 4.2, 6], [20, 6.4, 9]]); motas(14, 0xfff6cf, .15, [20, 6, 10, -2, -7], -.18)
  return cierra({ cielo: '#d6ecff', suelo: '#b39a5c', h: 1.35, sol: '#ffe0a6', k: 3.1, pos: [-6, 8, 7], contra: '#ffd892', env: .6, fondo: '#cfe3d8', niebla: '#e4e3b8' })
}
