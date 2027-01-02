import * as T from 'three'
import { adornos, aOtraHora, HORAS } from '../adornos'
import { F, type Copia, type Taller } from '../taller'

const FACHADAS: [number, number, number, string][] = [[-14.2, 5.6, 6.9, '#f3e6cc'], [-8.9, 4.8, 5.6, '#ead2a6'], [-3.9, 5.0, 6.8, '#f7edd8'], [1.2, 5.0, 5.7, '#e6c79c'], [6.4, 5.2, 7.0, '#f5e8cf'], [12.9, 7.6, 5.8, '#eed7b0']]

/** La plaza, al aire libre: casas con balcones, el bar abierto y la torre detrás. */
export function plaza(t: Taller, a: ReturnType<typeof adornos>, luces: boolean) {
  const { cielo, plano, mat, put, ambiente, N, many } = t
  cielo('#86c8ea', '#fff0c8', (x) => {
    x.fillStyle = '#d9c39c'; x.strokeStyle = '#5a3a22'; x.lineWidth = 4; x.fillRect(1180, 90, 96, 330); x.strokeRect(1180, 90, 96, 330); x.fillStyle = '#b8623a'; x.beginPath(); x.moveTo(1168, 92); x.lineTo(1228, 30); x.lineTo(1288, 92); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#6b5a48'; x.beginPath(); x.arc(1228, 150, 22, Math.PI, 0); x.lineTo(1250, 190); x.lineTo(1206, 190); x.fill()
  }, true)
  a.empedrado(); a.casas(-17, FACHADAS, { luces }); a.casas(-8, [[-5, 5.4, 6.4, '#efe0c0'], [.6, 5.4, 5.7, '#e3c698'], [6, 5, 6.6, '#f4e8d0']], { ry: Math.PI / 2, cx: -16.4, luces }); a.casas(-8, [[-6, 5, 6.2, '#f4e8d0'], [-.6, 5.4, 6.8, '#e8cfa4'], [5, 5.4, 5.8, '#efe0c0']], { ry: -Math.PI / 2, cx: 16.4, luces })
  // el bar, con la puerta abierta
  a.pancarta('BAR', -3.9, F + 3.05, -16.7, 2.6, .8, { fondo: '#2f5a48', tinta: '#fbefcf', orla: '#e9bd45' }); const luz = new T.Mesh(new T.PlaneGeometry(1.5, 2.4), new T.MeshBasicMaterial({ color: luces ? 0xffd98a : 0x8a5a34 })); luz.position.set(-3.9, F + 1.2, -16.9); t.group.add(luz)
  // fuente de piedra
  const piedra = mat(0xbfae93, 'skin')
  return { fuente: (x: number, z: number) => { put(t.lathe([[.01, .55], [1.35, .55], [1.45, .85], [1.62, .85], [1.62, 0], [.01, 0]], 30), piedra, x, F, z); put(t.lathe([[.01, 0], [.30, 0], [.22, .5], [.20, 1.5], [.55, 1.7], [.60, 1.85], [.01, 1.9]], 20), piedra, x, F + .5, z); put(new T.CylinderGeometry(1.36, 1.36, .05, 28), new T.MeshBasicMaterial({ color: 0x8fc0cf }), x, F + .72, z, 1, false) }, N, many, mat, ambiente, plano }
}

/** La plaza en fiestas: verbena de noche, con músicos, cabezudos y puesto de dulces. */
export function plazaFiestas(t: Taller) {
  const a = adornos(t), { vecino, motas, cierra, ambiente } = t; plaza(t, a, true)
  a.bombillas([[-14, 4.2, -15.5], [-4.5, 3.9, -8.4], [5.5, 4.1, -8.6], [14, 4.3, -15.5]], .9, 9); a.farolillos([[-15, 3.4, -9], [0, 4.5, -12.6], [15, 3.4, -9]], 1.0, 11, true); a.banderines([[-13, 3.0, -16.2], [-1, 3.5, -15.6], [12, 3.0, -16.2]], .5, 20)
  a.tarima(3.9, -13.4, 6.0, 2.6); const y = F + .79
  vecino('pelo', { a: '#8c2f3a', b: '#8c2f3a', en: [2.3, -13.3], suelo: y, mira: .05, gesto: 'toca', lleva: ['flauta', 'tamboril', 'baqueta'] }); vecino('calvo', { a: '#3f5f86', b: '#4a3a2a', en: [4.2, -13.5], suelo: y, mira: -.1, gesto: 'acordeon', lleva: ['acordeon'] }); vecino('rizos', { a: '#7d4a63', b: '#2f5a58', en: [6.0, -13.2], suelo: y, mira: -.3, gesto: 'pandereta', lleva: ['pandereta'] })
  vecino('melena', { a: '#c23f3a', b: '#c23f3a', en: [-2.7, -10.2], mira: .7, gesto: 'baila', lleva: ['corona'] }); vecino('gorra', { a: '#4a6a8a', en: [-1.0, -11.0], mira: -.9, gesto: 'baila', lleva: ['panuelo'] }); vecino('mono', { a: '#e0b040', b: '#3f6b57', en: [7.4, -9.6], mira: -.6, gesto: 'baila' })
  // los cabezudos dan la vuelta a la plaza, con la chiquillería delante
  const vuelta = (d: number) => [{ ir: [10.5, -8.6 - d] as const }, { espera: 3, gesto: 'saluda' as const, mira: -.9 }, { ir: [.8, -9.1 - d] as const }, { espera: 4, gesto: 'baila' as const, mira: 0 }, { ir: [-10.5, -8.4 - d] as const }, { espera: 3, gesto: 'saluda' as const, mira: .9 }]
  vecino('quinto', { a: '#3f6fa0', b: '#e9bd45', en: [-7.2, -9.0], paso: .8, lleva: ['cabezudo'], plan: vuelta(0) }); vecino('quinta', { a: '#a84a7a', b: '#f0c64a', en: [9.4, -10.4], paso: .75, lleva: ['cabezuda'], plan: vuelta(1.5).reverse() })
  vecino('quinto', { a: '#d9a63a', b: '#3f7a8a', chico: true, en: [-4.8, -8.6], paso: 1.5, plan: [{ ir: [-9.5, -8.6] }, { espera: 1, gesto: 'baila' }, { ir: [-4.6, -8.2] }, { espera: 3, gesto: 'baila', mira: -1 }] })
  a.puesto(-7.8, -12.6, .45, ['#c43a30', '#fbf3df'], ['#d9a055', '#f2b9c6', '#e9d9b8']); vecino('pan', { a: '#8c9a7a', b: '#c43a30', en: [-8.2, -13.6], mira: .45, gesto: 'charla' })
  ambiente([[3.9, -11.4, 6], [-3.9, -14, 5], [-7.4, -11.4, 5], [9, -10, 5]], { borde: .55, foco: '255,196,110', oscuro: '20,18,46' }); a.estrellas(); a.fuegos(-32, 9); motas(18, 0xffdf9c, .15, [22, 7, 10, -2, -8], .08)
  return aOtraHora(cierra({ cielo: '#dcecff', suelo: '#b0946a', h: 1.25, sol: '#ffe9c4', k: 2.9, pos: [-5, 9, 8], contra: '#ffcf8a', env: .58, fondo: '#cfe0e6', niebla: '#e6d8b8' }), t, HORAS.noche)
}

/** La fiesta de los quintos: quienes cumplen dieciocho este año se adueñan de la plaza. */
export function plazaQuintos(t: Taller) {
  const a = adornos(t), { vecino, cierra, mat, many, put, ambiente, nubes, aves } = t; const { fuente } = plaza(t, a, false)
  const nacidos = String((new Date().getFullYear() - 18) % 100).padStart(2, '0')
  a.pancarta(`¡VIVAN LOS QUINTOS DEL ${nacidos}!`, .4, 1.75, -13.2, 10.6, 1.35); const cuerda = mat(0x3a2a1e); for (const s of [-1, 1]) put(new T.CylinderGeometry(.03, .03, 6, 5).rotateZ(Math.PI / 2 - s * .24), cuerda, .4 + s * 8.2, 2.95, -13.2, 1, false)
  a.banderines([[-15, 3.3, -9.4], [-4, 4.4, -11.4], [5, 4.4, -11.4], [15, 3.3, -9.4]], .7, 15, ['#c43a30', '#f0c64a', '#4f9a5a'])
  const B = '#c43a30', quinto = (tipo: 'quinto' | 'quinta', o: Parameters<typeof vecino>[1]) => vecino(tipo, { b: B, ...o })
  quinto('quinto', { a: '#f4eede', en: [-2.9, -9.6], mira: .5, gesto: 'baila' }); quinto('quinta', { a: '#f4eede', en: [-1.0, -10.6], mira: -.4, gesto: 'baila', pelo: '#2f2019' }); quinto('quinto', { a: '#f4eede', pelo: '#8a5a30', piel: '#dda57f', en: [1.3, -10.0], mira: 0, gesto: 'vara', lleva: ['bandera', 'banda'] }); quinto('quinta', { a: '#f4eede', piel: '#c98f68', en: [3.2, -10.5], mira: -.5, gesto: 'baila', lleva: ['banda'] })
  quinto('quinto', { a: '#f4eede', piel: '#b9805a', en: [8.3, -9.6], mira: -.9, gesto: 'brinda' }); quinto('quinta', { a: '#f4eede', pelo: '#b07a3a', en: [6.6, -10.3], mira: .8, gesto: 'brinda', lleva: ['corona'] })
  vecino('pelo', { a: '#33404a', b: '#6b4a2c', en: [-5.6, -10.8], mira: .5, gesto: 'toca', lleva: ['flauta', 'tamboril', 'baqueta'] }); vecino('rizos', { a: '#6d5a78', b: '#54657a', en: [-8.9, -11], mira: .8, gesto: 'saluda' }); vecino('boina', { a: '#5d6f55', en: [-10.3, -10.2], mira: .9, gesto: 'charla' })
  vecino('quinto', { a: '#d9a63a', b: '#4f8a5a', chico: true, en: [10.5, -8.6], paso: 1.5, plan: [{ ir: [4.6, -8.8] }, { espera: 3, gesto: 'baila', mira: -.4 }, { ir: [-6.6, -8.8] }, { espera: 2, gesto: 'baila', mira: .4 }, { ir: [10.5, -8.6] }, { espera: 2 }] })
  a.mesaLarga(8.2, -12, 4.2, '#fbf3df', ['#7a1f2e', '#d9a055', '#e9e2d0', '#5c3a20']); fuente(-10.6, -13.4)
  // el mayo: un chopo pelado que los quintos levantan en la plaza
  put(new T.CylinderGeometry(.10, .20, 10.5, 10), mat(0xd9c49a, 'wood'), 4.9, F + 5.2, -14.6); many(new T.IcosahedronGeometry(1, 1), mat(0x6f9a4a), Array.from({ length: 9 }, (_, i): Copia => [[4.9 + Math.sin(i * 2.4) * .45, F + 10.1 + (i % 4) * .38, -14.6 + Math.cos(i * 2.4) * .4], [0, i, 0], [.48, .40, .48]])); a.banderines([[4.9, F + 9.4, -14.5], [10.5, 2.6, -15.8]], .4, 9, ['#c43a30', '#f0c64a', '#4f9a5a']); a.banderines([[4.9, F + 9.4, -14.5], [-1, 2.9, -15.8]], .4, 9, ['#c43a30', '#f0c64a', '#4f9a5a'])
  ambiente([], { borde: .3, oscuro: '60,40,24' }); a.cae(70, 'confeti', [18, 9, 9, F, -10]); nubes([[-9, 7.4, 7], [12, 7.0, 8]]); aves(5, 7)
  return cierra({ cielo: '#dcecff', suelo: '#b0946a', h: 1.28, sol: '#ffeec8', k: 3.0, pos: [-5, 9, 8], contra: '#ffdf9f', env: .6, fondo: '#cfe0e6', niebla: '#e9dcc0' })
}
