import type { AvatarId } from './profile'

/**
 * Rasgos que el jugador le cambia a su personaje. Cada tabla es una lista de opciones: añadir una es una fila, su nombre
 * en cada idioma y su muestra (`npm run retratos -- rasgos`).
 */
export const SKINS = { porcelana: '#f0cdb4', rosada: '#eab596', clara: '#e3a985', dorada: '#d3946c', tostada: '#bd7d55', morena: '#9a6044', oscura: '#74472f', ebano: '#54321f' } as const
export const COLORS = { negro: '#201a1c', castano: '#5a3c28', caoba: '#6e2f22', miel: '#94663c', rubio: '#c8a468', pelirrojo: '#b4561f', gris: '#8c8880', blanco: '#e4e0d8' } as const
/** Color de los ojos: borde y centro. */
export const IRISES = { marron: ['#3b2010', '#8a5428'], avellana: ['#5b4320', '#b08a45'], miel: ['#7a4a12', '#d79a3a'], verde: ['#2f5a36', '#8fbd62'], azul: ['#2a5578', '#8cc2de'], gris: ['#46535c', '#a9b6bb'], negro: ['#17100d', '#3d2a20'] } as const
export const LIPS = { rosa: '#cc6a58', coral: '#dd5f3c', rojo: '#b8282c', granate: '#7c2331', ciruela: '#874060' } as const

/** Anchos respecto al cráneo a la altura de la frente, los pómulos, la mandíbula y la barbilla, y largo de la cara. Son medidas finales: cada forma queda igual en cualquier vecino. */
export const FACES = {
  ovalada: { anchos: [.90, .92, .81, .63], largo: 1.05 }, redonda: { anchos: [.92, 1.03, .96, .76], largo: .92 }, cuadrada: { anchos: [.94, .96, .96, .86], largo: 1 },
  alargada: { anchos: [.86, .87, .77, .64], largo: 1.17 }, corazon: { anchos: [.99, .97, .73, .46], largo: 1.03 }, diamante: { anchos: [.80, 1.03, .80, .50], largo: 1.05 },
} as const
/** `ancho` de la punta y cuánto `sale`; `sube` la punta; `lomo`: caballete; `puente`: ancho de la parte alta. */
export const NOSES = {
  recta: { ancho: .19, sale: .36 }, pequena: { ancho: .155, sale: .25 }, respingona: { ancho: .17, sale: .33, sube: .11, lomo: -.045 }, aguilena: { ancho: .175, sale: .43, sube: -.09, lomo: .085 },
  ancha: { ancho: .28, sale: .33, puente: 1.35 }, chata: { ancho: .25, sale: .22, puente: 1.2 }, larga: { ancho: .18, sale: .56, sube: -.05 },
} as const
/** `talla` del ojo, cuánto `abre` el párpado de arriba, cuánto `sube` el de abajo y cuánto se `inclina` hacia fuera. */
export const EYES = {
  redondos: { talla: 1.06, abre: 1.08, sube: 0, inclina: 0 }, grandes: { talla: 1.16, abre: 1.02, sube: 0, inclina: .03 }, pequenos: { talla: .84, abre: .96, sube: .04, inclina: 0 }, almendrados: { talla: 1.04, abre: .88, sube: .20, inclina: .17 },
  rasgados: { talla: 1, abre: .82, sube: .26, inclina: .20 }, caidos: { talla: 1.02, abre: .84, sube: .10, inclina: -.24 }, entornados: { talla: 1.02, abre: .70, sube: .12, inclina: 0 },
} as const
/** Alturas de la ceja por dentro, en medio y por fuera, y su grosor. `junta`: se toca con la otra. */
export const BROWS = {
  rectas: { alto: [.03, .045, .02], grosor: .046 }, arqueadas: { alto: [-.01, .125, -.01], grosor: .048 }, finas: { alto: [.02, .085, .01], grosor: .028 }, pobladas: { alto: [.02, .075, -.01], grosor: .084 },
  'en-angulo': { alto: [-.05, .10, .07], grosor: .062 }, caidas: { alto: [.11, .07, -.07], grosor: .058 }, juntas: { alto: [-.01, .06, 0], grosor: .066, junta: true },
} as const
/** Medio `ancho`, cuánto suben las comisuras y grosor del labio de arriba y del de abajo. */
export const MOUTHS = {
  normal: { ancho: .25, sube: .05, labios: [.034, .046] }, fina: { ancho: .25, sube: .03, labios: [.014, .020] }, carnosa: { ancho: .25, sube: .04, labios: [.060, .078] }, ancha: { ancho: .35, sube: .07, labios: [.036, .050] },
  pequena: { ancho: .155, sube: .03, labios: [.044, .054] }, risuena: { ancho: .29, sube: .13, labios: [.030, .044] }, seria: { ancho: .25, sube: -.05, labios: [.030, .040] },
} as const
/** `talla` de la oreja y cuánto se `abre`. */
export const EARS = { normales: { talla: 1, abre: 0 }, pequenas: { talla: .72, abre: 0 }, grandes: { talla: 1.34, abre: .03 }, despegadas: { talla: 1.12, abre: .15 } } as const
export const MARKS = { ninguna: null, pecas: 'pecas', lunar: 'lunar', coloretes: 'coloretes', 'pecas-y-coloretes': 'ambas' } as const
/** Ancho de hombros respecto al maniquí. */
export const BUILDS = { delgada: .90, media: 1, corpulenta: 1.16 } as const
/** Largo de las pestañas; con 0, solo la línea del párpado. */
export const LASHES = { cortas: 0, medias: .6, largas: 1.1 } as const

/** Modelo del que sale cada peinado: el de un vecino que lo lleva o uno hecho aparte. */
export const HAIRS = {
  corto: 'jugador-tome', degradado: 'pelo-degradado', 'de-lado': 'pelo-de-lado', tupe: 'pelo-tupe', punta: 'jugador-simon', flequillo: 'jugador-mateo', duende: 'pelo-duende', rizado: 'jugador-nico', afro: 'pelo-afro', rastas: 'pelo-rastas',
  recto: 'jugador-blanca', melena: 'jugador-candela', ondas: 'jugador-amparo', capas: 'pelo-capas', 'rizos-largos': 'pelo-rizos-largos', largo: 'jugador-agueda', 'media-coleta': 'pelo-media-coleta',
  coleta: 'jugador-ines', trenza: 'jugador-casilda', trenzas: 'pelo-trenzas', corona: 'pelo-corona', mono: 'jugador-remedios', recogido: 'pelo-recogido', calvo: 'jugador-ovidio',
} as const
/** Se suman al peinado. */
export const FRINGES = { ninguno: null, recto: 'flequillo-recto', ladeado: 'flequillo-ladeado', cortina: 'flequillo-cortina', rizado: 'flequillo-rizado' } as const
/** Mechas de otro color. `puntas`: solo al final. */
export const STREAKS = { ninguna: null, canas: '#d9d5cc', rubias: '#dcb878', cobrizas: '#c0602a', puntas: '#dcb878' } as const
/** `null`: sin ella, aunque su vecino la lleve. */
export const BEARDS = { ninguna: null, bigote: 'jugador-martin', fino: 'jugador-evaristo', perilla: 'barba-perilla', candado: 'barba-candado', corta: 'barba-corta', barba: 'jugador-damian', larga: 'jugador-silvestre' } as const
export const GLASSES = { ninguna: null, redondas: 'jugador-remedios', rojas: 'jugador-marina', finas: 'jugador-justa' } as const

export const TRAITS = {
  skin: SKINS, build: BUILDS, face: FACES, ears: EARS, marks: MARKS, eyes: EYES, iris: IRISES, lashes: LASHES, brows: BROWS, nose: NOSES, mouth: MOUTHS, lips: LIPS,
  hair: HAIRS, fringe: FRINGES, color: COLORS, streaks: STREAKS, beard: BEARDS, glasses: GLASSES,
}
export type TraitKind = keyof typeof TRAITS
export type TraitId<K extends TraitKind> = Extract<keyof (typeof TRAITS)[K], string>
/** Lo que falta se queda como lo tiene el vecino. */
export type Traits = { readonly [K in TraitKind]?: TraitId<K> }

export const TRAIT_KINDS = Object.keys(TRAITS) as TraitKind[]
export const optionsOf = <K extends TraitKind>(kind: K): TraitId<K>[] => Object.keys(TRAITS[kind]) as TraitId<K>[]

/** Cómo se reparten en la ventana «Aspecto». Un rasgo sin apartado no compila. */
const TAB_OF = {
  skin: 'face', face: 'face', ears: 'face', marks: 'face', build: 'face', eyes: 'eyes', iris: 'eyes', lashes: 'eyes', brows: 'eyes', glasses: 'eyes',
  nose: 'mouth', mouth: 'mouth', lips: 'mouth', beard: 'mouth', hair: 'hair', fringe: 'hair', color: 'hair', streaks: 'hair',
} as const satisfies Record<TraitKind, string>
export type TraitTab = (typeof TAB_OF)[TraitKind]
export const TRAIT_TABS: readonly TraitTab[] = ['face', 'eyes', 'mouth', 'hair']
export const kindsIn = (tab: TraitTab): TraitKind[] => (Object.keys(TAB_OF) as TraitKind[]).filter((k) => TAB_OF[k] === tab)
/** Los que se eligen por su color, sin foto. */
export const SWATCHES: Partial<Record<TraitKind, Record<string, string>>> = {
  skin: SKINS, color: COLORS, lips: LIPS, iris: Object.fromEntries(Object.entries(IRISES).map(([id, [, centro]]) => [id, centro])),
}

/** De dónde parte el personaje propio. Siempre los tiene todos: no hay vecino del que tomar los que falten. */
export const START: Required<Traits> = {
  skin: 'dorada', build: 'media', face: 'ovalada', ears: 'normales', marks: 'ninguna', eyes: 'redondos', iris: 'marron', lashes: 'cortas', brows: 'rectas', nose: 'recta', mouth: 'normal', lips: 'rosa',
  hair: 'duende', fringe: 'ninguno', color: 'castano', streaks: 'ninguna', beard: 'ninguna', glasses: 'ninguna',
}

/** Pone un rasgo, o lo deja como era con `null`. */
export function withTrait<K extends TraitKind>(traits: Traits, kind: K, id: TraitId<K> | null): Traits {
  const next: { -readonly [T in TraitKind]?: TraitId<T> } = { ...traits }
  delete next[kind]
  return id === null ? next : { ...next, [kind]: id }
}

/** Solo rasgos que existen y siempre en el mismo orden; `null` si no hay ninguno. Lo guardado puede venir de otra versión. */
export function cleanTraits(traits: Traits | undefined): Traits | null {
  const own = TRAIT_KINDS.flatMap((k) => { const id = traits?.[k]; return id !== undefined && Object.hasOwn(TRAITS[k], id) ? [[k, id]] : [] })
  return own.length ? Object.fromEntries(own) as Traits : null
}
/** Los rasgos con los que se ve a quien representa al jugador. */
export const traitsOf = (id: AvatarId, looks: Partial<Record<AvatarId, Traits>>): Traits | null => (id === 'propio' ? { ...START, ...cleanTraits(looks.propio) } : cleanTraits(looks[id]))

/** Una cara al azar. Lo que suele faltar (barba, gafas, flequillo…) sale pocas veces, para que no lo lleve todo a la vez. */
export function randomTraits(random: () => number = Math.random): Required<Traits> {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]
  return Object.fromEntries(TRAIT_KINDS.map((k) => {
    const ids = optionsOf(k), none = Object.entries(TRAITS[k]).find(([, v]) => v === null)?.[0]
    return [k, none && random() < .65 ? none : pick(ids)]
  })) as unknown as Required<Traits>
}
