import { useState } from 'react'
import { factsOf, FACTS } from '../achievements/dossier'
import { mateOf } from '../achievements/mates'
import { href } from '../app/router'
import { CHARACTERS, type CharacterId, type CharacterSpec } from '../content/characters'
import { sightOf, temperOf } from '../content/partners'
import { useI18n } from '../i18n/useI18n'
import { useStored } from '../storage/useStored'
import { useUnlocked } from '../storage/useUnlocked'
import { Icon, Sheet } from '../ui/bits'
import { Eye } from '../ui/Eye'
import { Retrato } from '../ui/Retrato'

const sharpest = (a: CharacterSpec, b: CharacterSpec) => sightOf(b.id).eye - sightOf(a.id).eye

/** Con quién se juega de pareja: cada uno ve las señas a su manera. Enseña también a quién le falta poco para poder sentarse contigo. */
export function MatePicker({ mates, value, onChange }: { mates: readonly CharacterSpec[]; value: CharacterSpec | undefined; onChange: (id: CharacterId | null) => void }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [together] = useStored('mates'), { dossier } = useUnlocked()
  const missing = (c: CharacterSpec) => FACTS.length - factsOf(dossier, c.id).length
  const close = CHARACTERS.filter((c) => missing(c) < FACTS.length && !mates.includes(c)).toSorted((a, b) => missing(a) - missing(b) || sharpest(a, b))
  if (!mates.length && !close.length) return null
  const unmet = CHARACTERS.length - mates.length - close.length
  const pick = (id: CharacterId | null) => { onChange(id); setOpen(false) }
  return (
    <div className="where">
      <span id="mate">{t.home.partner}</span>
      <button className="place-now mate-now" aria-haspopup="dialog" aria-describedby="mate" onClick={() => setOpen(true)}>
        {value && <Retrato who={value} label="" />}<span>{value?.name ?? t.home.anyPartner}{value && <Eye who={value.id} />}</span><Icon name="adelante" />
      </button>
      {value && <small>{t.styles[value.id]}</small>}
      {open && (
        <Sheet title={t.mates.pick} onClose={() => setOpen(false)}>
          <p className="note">{t.mates.lead}</p>
          <ul className="mates">
            <li><button aria-pressed={!value} onClick={() => pick(null)}><span><strong>{t.home.anyPartner}</strong></span>{!value && <Icon name="hecho" />}</button></li>
            {mates.toSorted(sharpest).map((c) => {
              const { calls, right } = mateOf(together, c.id)
              return <li key={c.id}><button aria-pressed={c === value} onClick={() => pick(c.id)}><Retrato who={c} label="" /><span><strong>{c.name}</strong><Eye who={c.id} /><small>{t.mates.temper[temperOf(c.id)]}</small>{calls > 0 && <small>{t.mates.hits(right, calls)}</small>}</span>{c === value && <Icon name="hecho" />}</button></li>
            })}
            {close.map((c) => <li key={c.id} className="far"><a href={href('logros', 'rivales')}><Retrato who={c} label="" /><span><strong>{c.name}</strong><Eye who={c.id} /><small><Icon name="candado" />{t.mates.left(missing(c))}</small></span></a></li>)}
          </ul>
          {unmet > 0 && <p className="note">{t.mates.unmet(unmet)}</p>}
        </Sheet>
      )}
    </div>
  )
}
