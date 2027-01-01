export type CharacterId = 'vitoria' | 'eusebio' | 'ovidio' | 'candela' | 'fermin' | 'remedios' | 'evaristo' | 'saturnina' | 'bernabe' | 'nico' | 'casilda' | 'zacarias' | 'amparo' | 'julian' | 'ines' | 'tome' | 'justa' | 'marina' | 'mateo' | 'fulgencio' | 'damian' | 'rocio' | 'leonor' | 'adela' | 'alvaro' | 'diego' | 'meliton' | 'gabriel' | 'jimena' | 'hugo' | 'basilisa' | 'lorenzo' | 'elvira' | 'bruno' | 'ramona' | 'silvestre' | 'vera' | 'martin' | 'hipolito' | 'aurelia' | 'celso' | 'blanca' | 'simon' | 'petra' | 'gervasio' | 'pilar' | 'quica' | 'ramiro' | 'severo' | 'engracia' | 'librado' | 'telmo' | 'agueda'

/** Aspecto de un personaje. Son datos: el futuro editor de personajes solo tendrá que producir uno de estos. */
export interface CharacterSpec {
  id: CharacterId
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
  { id: 'evaristo', name: 'Don Evaristo', trade: 'Magnate del jamón', skin: '#e3a680', hair: '#1e191b', hairStyle: 'corto', hat: 'sombrero', hatColor: '#efe4cb', top: 'chaleco', topColor: '#3b2c44', shirt: '#f4efe2', beard: 'bigote' },
  { id: 'saturnina', name: 'Saturnina', trade: 'Tabernera', skin: '#e8b08d', hair: '#1d1619', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#b0263c', shirt: '#f0dfbb' },
  { id: 'bernabe', name: 'Tío Bernabé', trade: 'Pastor', skin: '#bd7d58', hair: '#e4dfd4', hairStyle: 'corto', hat: 'sombrero', hatColor: '#4a3a2c', top: 'chaleco', topColor: '#6a3f2a', shirt: '#d8cdb4', beard: 'barba' },
  { id: 'nico', name: 'Nico', trade: 'Tamborilero', skin: '#cb9069', hair: '#3a2216', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#e2a52c', shirt: '#f6f0e2' },
  { id: 'casilda', name: 'Casilda', trade: 'Colmenera', skin: '#dfa27a', hair: '#b4592a', hairStyle: 'melena', hat: 'sombrero', hatColor: '#e2bd69', top: 'camisa', topColor: '#f1ecdd', shirt: '#e6b32e' },
  { id: 'zacarias', name: 'Zacarías', trade: 'Herrero', skin: '#ab6d4c', hair: '#241a18', hairStyle: 'calvo', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#6b4128', shirt: '#5b6470', beard: 'barba' },
  { id: 'amparo', name: 'Amparo', trade: 'Molinera', skin: '#d79a73', hair: '#6b4a36', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#ece2cc', shirt: '#c4623a' },
  { id: 'julian', name: 'Julián', trade: 'Vareador', skin: '#b87a56', hair: '#8d867c', hairStyle: 'corto', hat: 'boina', hatColor: '#6d6a52', top: 'chaleco', topColor: '#7a5636', shirt: '#4f7390', beard: 'bigote' },
  { id: 'ines', name: 'Inés', trade: 'Catadora de aceite', skin: '#dda27b', hair: '#5a3522', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#3f6b4a', shirt: '#f0ead9' },
  { id: 'tome', name: 'Tomé', trade: 'Tractorista', skin: '#c98d66', hair: '#57402f', hairStyle: 'corto', hat: 'boina', hatColor: '#3f8a55', top: 'delantal', topColor: '#3e5f8a', shirt: '#c8452f' },
  { id: 'justa', name: 'Justa', trade: 'Hornera', skin: '#e6b494', hair: '#dcd8d0', hairStyle: 'moño', hat: 'pañuelo', hatColor: '#f4efe3', top: 'delantal', topColor: '#f3e6cf', shirt: '#55749a', glasses: true },
  { id: 'marina', name: 'Marina', trade: 'Pastelera', skin: '#eab795', hair: '#7c4024', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#f6f1e6', shirt: '#d9667a', glasses: true },
  { id: 'mateo', name: 'Mateo', trade: 'Repartidor', skin: '#e5b28d', hair: '#46301f', hairStyle: 'corto', hat: 'gorro', hatColor: '#d8452f', top: 'camisa', topColor: '#2f7f86', shirt: '#f0b93a' },
  { id: 'fulgencio', name: 'Fulgencio', trade: 'Forjador', skin: '#b57852', hair: '#e6e2da', hairStyle: 'corto', hat: 'gorro', hatColor: '#5e3a22', top: 'delantal', topColor: '#7a5230', shirt: '#8c3b2e', beard: 'barba' },
  { id: 'damian', name: 'Damián', trade: 'Campanero', skin: '#b0724f', hair: '#2b1d18', hairStyle: 'corto', hat: 'gorro', hatColor: '#b5552c', top: 'camisa', topColor: '#3d5470', shirt: '#3d5470', beard: 'barba' },
  { id: 'rocio', name: 'Rocío', trade: 'Bailadora', skin: '#c68a63', hair: '#1f1516', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'chaleco', topColor: '#1f6f78', shirt: '#f4ecdc' },
  { id: 'leonor', name: 'Leonor', trade: 'Ganadera', skin: '#dfa480', hair: '#ece8e0', hairStyle: 'moño', hat: 'sombrero', hatColor: '#3a2c26', top: 'pelliza', topColor: '#47603d', shirt: '#f3ead6' },
  { id: 'adela', name: 'Adela', trade: 'Bodeguera', skin: '#e1a783', hair: '#211a1c', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'chaleco', topColor: '#7c2340', shirt: '#efe3cf' },
  { id: 'alvaro', name: 'Álvaro', trade: 'Cortador de jamón', skin: '#dc9f78', hair: '#1c181b', hairStyle: 'corto', hat: 'gorro', hatColor: '#8e2432', top: 'delantal', topColor: '#8e2432', shirt: '#2f3138' },
  { id: 'diego', name: 'Diego', trade: 'Secador de jamones', skin: '#e0a47e', hair: '#231c1e', hairStyle: 'corto', hat: 'sombrero', hatColor: '#6b5a48', top: 'chaleco', topColor: '#8b97a1', shirt: '#f2ecdf' },
  { id: 'meliton', name: 'Melitón', trade: 'Colmenero', skin: '#dd9f78', hair: '#c08a5e', hairStyle: 'corto', hat: 'sombrero', hatColor: '#dcb765', top: 'chaleco', topColor: '#c98a2b', shirt: '#efe6cf', beard: 'barba' },
  { id: 'gabriel', name: 'Gabriel', trade: 'Mielero', skin: '#e0a27b', hair: '#b4552a', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#e3b24a', shirt: '#4f7a4a', beard: 'barba' },
  { id: 'jimena', name: 'Jimena', trade: 'Cerera', skin: '#e6ad88', hair: '#bd5f2c', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#8d78b0', shirt: '#f3ead8' },
  { id: 'hugo', name: 'Hugo', trade: 'Feriante', skin: '#e4a982', hair: '#c2602b', hairStyle: 'corto', hat: 'sombrero', hatColor: '#ecd08a', top: 'chaleco', topColor: '#c8382c', shirt: '#f6efe0' },
  { id: 'basilisa', name: 'Basilisa', trade: 'Hortelana', skin: '#b9784f', hair: '#e4dccd', hairStyle: 'moño', hat: 'sombrero', hatColor: '#e2bd6a', top: 'chaleco', topColor: '#d39a2d', shirt: '#f4ead2' },
  { id: 'lorenzo', name: 'Lorenzo', trade: 'Hortelano', skin: '#b5734b', hair: '#3a261b', hairStyle: 'corto', hat: 'sombrero', hatColor: '#d3a955', top: 'delantal', topColor: '#4d7343', shirt: '#efe2c4', beard: 'bigote' },
  { id: 'elvira', name: 'Elvira', trade: 'Frutera', skin: '#c58a5e', hair: '#4a2a1a', hairStyle: 'melena', hat: 'sombrero', hatColor: '#3f8a55', top: 'camisa', topColor: '#f6efdf', shirt: '#c5283a' },
  { id: 'bruno', name: 'Bruno', trade: 'Setero', skin: '#bd7f55', hair: '#352219', hairStyle: 'corto', hat: 'sombrero', hatColor: '#a5693a', top: 'camisa', topColor: '#8a3a34', shirt: '#efe3c8' },
  { id: 'ramona', name: 'Ramona', trade: 'Vaquera', skin: '#c98a63', hair: '#6f625a', hairStyle: 'melena', hat: 'sombrero', hatColor: '#5b6a4a', top: 'pelliza', topColor: '#7a5536', shirt: '#9c4a33' },
  { id: 'silvestre', name: 'Silvestre', trade: 'Guarda del monte', skin: '#c4855d', hair: '#5b4536', hairStyle: 'corto', hat: 'sombrero', hatColor: '#48583a', top: 'camisa', topColor: '#5f6b45', shirt: '#d8b04e', beard: 'barba' },
  { id: 'vera', name: 'Vera', trade: 'Castañera', skin: '#d09670', hair: '#33261f', hairStyle: 'melena', hat: 'gorro', hatColor: '#b8632c', top: 'delantal', topColor: '#e7d7b4', shirt: '#3f5f6b' },
  { id: 'martin', name: 'Martín', trade: 'Carpintero', skin: '#cc9069', hair: '#4a382c', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#a9743c', shirt: '#7f8f6a', beard: 'bigote' },
  { id: 'hipolito', name: 'Hipólito', trade: 'Boticario', skin: '#ecc6a8', hair: '#f1eee6', hairStyle: 'calvo', hat: 'ninguno', hatColor: '#000', top: 'chaleco', topColor: '#3f7a62', shirt: '#f4f2ea', beard: 'bigote' },
  { id: 'aurelia', name: 'Aurelia', trade: 'Herbolaria', skin: '#efcaae', hair: '#b79a72', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#7d9a78', shirt: '#f3ead6' },
  { id: 'celso', name: 'Celso', trade: 'Practicante', skin: '#eac3a5', hair: '#5a4630', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#7fa6bd', shirt: '#f0eadb', beard: 'bigote' },
  { id: 'blanca', name: 'Blanca', trade: 'Farmacéutica', skin: '#f0cdb4', hair: '#8a6a48', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'chaleco', topColor: '#f7f5ee', shirt: '#4f9a86' },
  { id: 'simon', name: 'Simón', trade: 'Perfumista', skin: '#edc8ab', hair: '#a07a4c', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'pelliza', topColor: '#6d4a86', shirt: '#d88aa0' },
  { id: 'petra', name: 'Petra', trade: 'Gallinera', skin: '#e3a683', hair: '#c98258', hairStyle: 'corto', hat: 'pañuelo', hatColor: '#cf3a2c', top: 'delantal', topColor: '#3f6f8c', shirt: '#f6ecd8' },
  { id: 'gervasio', name: 'Gervasio', trade: 'Criador de gallinas', skin: '#dc9a74', hair: '#b3541f', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'chaleco', topColor: '#8a4a2c', shirt: '#e9dcc0' },
  { id: 'pilar', name: 'Pilar', trade: 'Huevera', skin: '#e8ae8a', hair: '#c0622a', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#f8efdb', shirt: '#4f86a8' },
  { id: 'quica', name: 'Quica', trade: 'Cocinera', skin: '#ebb592', hair: '#c4682c', hairStyle: 'corto', hat: 'gorro', hatColor: '#fcf9f0', top: 'camisa', topColor: '#faf6ec', shirt: '#d8452f' },
  { id: 'ramiro', name: 'Ramiro', trade: 'Feriante de aves', skin: '#e2a47e', hair: '#bd5a22', hairStyle: 'corto', hat: 'sombrero', hatColor: '#5a3a2c', top: 'chaleco', topColor: '#d09a2c', shirt: '#dfe7ea' },
  { id: 'severo', name: 'Severo', trade: 'Enterrador', skin: '#dcb49a', hair: '#ebe8e4', hairStyle: 'melena', hat: 'sombrero', hatColor: '#2f2f3c', top: 'pelliza', topColor: '#3a3a4a', shirt: '#8f7ab0' },
  { id: 'engracia', name: 'Engracia', trade: 'Florista', skin: '#e2bba2', hair: '#2f2a36', hairStyle: 'moño', hat: 'ninguno', hatColor: '#000', top: 'camisa', topColor: '#8a6aa6', shirt: '#f4ecdf' },
  { id: 'librado', name: 'Librado', trade: 'Cantero', skin: '#d3a98d', hair: '#8b8680', hairStyle: 'corto', hat: 'gorro', hatColor: '#efe7d2', top: 'delantal', topColor: '#7a5436', shirt: '#a9b4b8', beard: 'barba' },
  { id: 'telmo', name: 'Telmo', trade: 'Campanillero', skin: '#dfb69c', hair: '#28242e', hairStyle: 'corto', hat: 'ninguno', hatColor: '#000', top: 'pelliza', topColor: '#31486b', shirt: '#f0e6d2' },
  { id: 'agueda', name: 'Águeda', trade: 'Jardinera', skin: '#e4bfa6', hair: '#2b2630', hairStyle: 'melena', hat: 'ninguno', hatColor: '#000', top: 'delantal', topColor: '#56804a', shirt: '#f2dcae' },
]

export const characterOf = (id: CharacterId): CharacterSpec => CHARACTERS.find((c) => c.id === id)!

/** Quién se sentaba a una partida guardada, en los asientos 1, 2 y 3. Las de antes de repartir a los personajes por ligas solo tienen la semilla. */
export const castOf = ({ cast, seed }: { cast?: readonly CharacterId[]; seed: number }): readonly CharacterSpec[] => {
  const who = cast?.map(characterOf)
  return who?.length === 3 && who.every(Boolean) ? who : castFor(seed)
}

/** Cuántos personajes había cuando el reparto salía de la semilla. No cambia, para que esas partidas sigan con los suyos. */
const FIRST = 12
/** Reparto de las partidas antiguas: sale solo de la semilla. */
export function castFor(seed: number): [CharacterSpec, CharacterSpec, CharacterSpec] {
  // Avanzar un paso primo con el total mezcla la cuadrilla sin repetir a nadie.
  const n = FIRST, s = Math.abs(Math.trunc(seed)), paso = [1, 5, 7, 11][Math.floor(s / n) % 4]
  return [0, 1, 2].map((i) => CHARACTERS[(s + i * paso) % n]) as [CharacterSpec, CharacterSpec, CharacterSpec]
}
