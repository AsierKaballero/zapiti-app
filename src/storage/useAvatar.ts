import { CHARACTERS, type CharacterSpec } from '../content/characters'
import { isUnlocked } from '../content/neighbours'
import { useStored } from './useStored'
import { useOpenLeague } from './useUnlocked'

/** El personaje que representa al jugador, si lo ha elegido y lo tiene abierto. */
export function useAvatar(): CharacterSpec | undefined {
  const [{ avatar }] = useStored('profile'), league = useOpenLeague()
  return CHARACTERS.find((c) => c.id === avatar && isUnlocked(c.id, league))
}
