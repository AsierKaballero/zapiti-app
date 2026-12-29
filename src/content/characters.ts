/** Aspecto de un personaje. Son datos: el futuro editor de personajes solo tendrá que producir uno de estos. */
export interface CharacterSpec {
  id: string
  name: string
  trade: string
  skin: string
  hair: string
  hairStyle: 'corto' | 'moño' | 'melena' | 'calvo'
  hat: 'boina' | 'pañuelo' | 'gorro' | 'sombrero' | 'ninguno'
  hatColor: string
  top: 'chaleco' | 'camisa' | 'delantal' | 'pelliza'
  topColor: string
  shirt: string
  beard?: 'bigote' | 'barba'
  glasses?: boolean
}

export const CHARACTERS: readonly CharacterSpec[] = [
  { id: 'vitoria', name: 'Vitoria', trade: 'Aceitunera', skin: '#d99b72', hair: '#e4e0d8', hairStyle: 'moño', hat: 'pañuelo', hatColor: '#b8321f', top: 'camisa', topColor: '#5b6f3a', shirt: '#eef1ec' },
  { id: 'eusebio', name: 'Eusebio', trade: 'Ganadero', skin: '#c98760', hair: '#8c8a84', hairStyle: 'corto', hat: 'boina', hatColor: '#22262b', top: 'chaleco', topColor: '#4a3426', shirt: '#dfe5e6', beard: 'bigote' },
  { id: 'ovidio', name: 'Ovidio', trade: 'Panadero', skin: '#e3ae88', hair: '#3a2a20', hairStyle: 'corto', hat: 'gorro', hatColor: '#f4f5f2', top: 'delantal', topColor: '#f4f5f2', shirt: '#7fa0b5' },
  { id: 'candela', name: 'Candela', trade: 'Agricultora', skin: '#b87850', hair: '#2a1c16', hairStyle: 'melena', hat: 'sombrero', hatColor: '#d9b25f', top: 'camisa', topColor: '#c8662d', shirt: '#f4e7c8' },
  { id: 'fermin', name: 'Fermín', trade: 'Cabrero', skin: '#c58a66', hair: '#5c4a3c', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'pelliza', topColor: '#8a6a45', shirt: '#39495a', beard: 'barba' },
  { id: 'remedios', name: 'Remedios', trade: 'Quesera', skin: '#e0a883', hair: '#7a3b22', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#cfd9cf', shirt: '#7c3550', glasses: true },
]

/** Compañero y rivales de una partida, distintos según la semilla. Asientos 1, 2 y 3. */
export function castFor(seed: number): [CharacterSpec, CharacterSpec, CharacterSpec] {
  const start = Math.abs(seed) % CHARACTERS.length
  return [0, 1, 2].map((i) => CHARACTERS[(start + i) % CHARACTERS.length]) as [CharacterSpec, CharacterSpec, CharacterSpec]
}
