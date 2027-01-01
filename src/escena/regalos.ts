import * as T from 'three'
import type { GiftId } from '../clans/clans'
import { placeOf, type Variant } from '../content/places'
import { F, type Copia, type Taller } from './taller'

/** Regalos de las familias que se ven en la mesa. Cada uno se monta con las herramientas del escenario, en el sitio que sea. */
export const REGALOS: Partial<Record<GiftId, (t: Taller, lugar: Variant) => void>> = { tinajas, vareo }

/** Tres tinajas de aceite, a la vista entre los jugadores. */
function tinajas({ many, lathe, mat, barro }: Taller) {
  const panza = lathe([[.01, 0], [.30, 0], [.42, .18], [.66, .75], [.70, 1.15], [.56, 1.6], [.36, 1.82], [.34, 1.92], [.44, 2.0], [.40, 2.04], [.01, 2.02]], 26), tapa = lathe([[.01, .16], [.07, .15], [.08, .07], [.42, .05], [.44, 0], [.01, 0]], 22)
  const sitios = [[-2.5, -6.1, 1.06], [-3.6, -6.9, 1.28], [2.75, -6.4, 1.16]]
  many(panza, barro, sitios.map(([x, z, s], i): Copia => [[x, F, z], [0, i, 0], [s, s, s]]))
  many(tapa, mat(0xa8713f, 'wood'), sitios.map(([x, z, s]): Copia => [[x, F + 2.02 * s, z], [0, 0, 0], [s, s, s]]))
  // Un reguero verde de aceite en el hombro de cada una.
  many(new T.SphereGeometry(.09, 10, 8), mat(0x9aa23a), sitios.map(([x, z, s]): Copia => [[x + .2 * s, F + 1.5 * s, z + .56 * s], [-.5, 0, 0], [s, 2.6 * s, .5 * s]]), false)
}

/** Al ganar en el olivar, caen aceitunas sobre los mantos. */
function vareo({ group, N, mat, alGanar, cada }: Taller, lugar: Variant) {
  if (placeOf(lugar) !== 'olivar') return
  const manto = new T.MeshBasicMaterial({ color: 0x5d7a4c, transparent: true, opacity: .8 })
  // En el vareo los mantos ya están puestos.
  if (lugar !== 'olivar-vareo') for (const s of [-1, 1]) { const m = new T.Mesh(new T.CircleGeometry(2.3, 28), manto); m.rotation.x = -Math.PI / 2; m.position.set(s * 2.9, F + .035, -6.2); group.add(m) }
  const n = 120, aceitunas = new T.InstancedMesh(new T.SphereGeometry(.11, 8, 6).scale(1, 1.35, 1), mat(0xffffff), n), o = new T.Object3D(), color = new T.Color()
  for (let i = 0; i < n; i++) aceitunas.setColorAt(i, color.set(['#5b6b2a', '#3a2a3e', '#7d8f3a'][i % 3]))
  aceitunas.frustumCulled = false; aceitunas.visible = false; group.add(aceitunas)
  let t = 0
  alGanar.push(() => { t = 0; aceitunas.visible = true })
  cada.push((dt) => {
    if (!aceitunas.visible) return
    t += dt
    for (let i = 0; i < n; i++) {
      const cae = Math.max(0, t - N(i, 1) * 1.6), alto = 7 + N(i, 2) * 2, y = alto - 7 * cae * cae, suelo = F + .1, bote = y < suelo ? Math.max(0, Math.sin((cae - Math.sqrt((alto - suelo) / 7)) * 9)) * .3 * Math.exp(-(cae - 1.2) * 3) : 0
      const a = N(i, 3) * 6.283, r = Math.sqrt(N(i, 4)) * 2.2; o.position.set((i % 2 ? 2.9 : -2.9) + Math.cos(a) * r, Math.max(y, suelo + bote), -6.2 + Math.sin(a) * r); o.rotation.set(cae * 4 + i, i, 0); o.scale.setScalar(t > 7 ? Math.max(.001, 1 - (t - 7)) : 1); o.updateMatrix(); aceitunas.setMatrixAt(i, o.matrix)
    }
    aceitunas.instanceMatrix.needsUpdate = true
    if (t > 8) aceitunas.visible = false
  })
}
