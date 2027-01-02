import type { CharacterId } from '../content/characters'
import { eyeOf, MAX_EYE } from '../content/partners'
import { useI18n } from '../i18n/useI18n'

/** El ojo de un vecino para cazar señas, de un vistazo. */
export function Eye({ who }: { who: CharacterId }) {
  const { t } = useI18n()
  const n = eyeOf(who)
  return <span className="eye" role="img" aria-label={t.mates.eyeLabel(n, MAX_EYE)}>{Array.from({ length: MAX_EYE }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}<b aria-hidden="true">{t.mates.eye[n - 1]}</b></span>
}
