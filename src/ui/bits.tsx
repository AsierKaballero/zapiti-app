import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'

/** Texto con **negrita**. */
export const Rich = ({ children }: { children: string }) => <>{children.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : <Fragment key={i}>{t}</Fragment>))}</>

export function Page({ title, back, children, action }: { title: string; back?: string; children: ReactNode; action?: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="page">
      <header className="page-head">
        {back && <a className="back" href={back} aria-label={t.common.back}><Icon name="atras" /></a>}
        <h1>{title}</h1>
        {action}
      </header>
      {children}
    </div>
  )
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="segmented">
      <legend>{label}</legend>
      <div>{options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}</div>
    </fieldset>
  )
}

/** Panel inferior accesible sobre `<dialog>`. */
export function Sheet({ title, onClose, onBack, children }: { title: string; onClose: () => void; onBack?: () => void; children: ReactNode }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose() }} aria-label={title}>
      <div className="sheet-body">
        <div className="sheet-head">{onBack && <button className="icon-btn" onClick={onBack} aria-label={t.common.back}><Icon name="atras" /></button>}<h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label={t.common.close}><Icon name="cerrar" /></button></div>
        {children}
      </div>
    </dialog>
  )
}

const PATHS = {
  atras: 'M15 5l-7 7 7 7',
  adelante: 'M9 5l7 7-7 7',
  historial: 'M4 12a8 8 0 108-8q-5 0-7 4M4 4v4h4M12 8v4l3 2',
  perfil: 'M12 4a4 4 0 100 8 4 4 0 000-8M4 20q1-6 8-6t8 6',
  cerrar: 'M6 6l12 12M18 6L6 18',
  cartas: 'M4 7l9-3 4 13-9 3zM16 6l4 1-3 11',
  libro: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13',
  ranking: 'M4 20v-6h5v6M9.500 20V8h5v12M15 20v-9h5v9M3 20h18',
  lapiz: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
  reglas: 'M6 3h9l4 4v14H6zM9 10h7M9 14h7M9 18h4',
  ajustes: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  ojo: 'M2 12q10-12 20 0-10 12-20 0zM12 9a3 3 0 100 6 3 3 0 000-6',
  alacena: 'M5 4h14v17H5zM5 12h14M9 12V8h3v4M14 21v-5h2v5',
  olivo: 'M5 20Q11 13 19 4M9 15q-5 0-6-5 5 0 6 5M13 11q-1-5 3-8 1 5-3 8M12 12q5-1 8 3-5 2-8-3',
  voz: 'M4 5h16v11h-9l-5 4v-4H4z',
  mano: 'M8 12V6q1.500-2 3 0v5V4q1.500-2 3 0v7V5.500q1.500-2 3 0V13l1.500-2q2-1 2 1-1 8-6.500 9H12q-4-1-7-7 0-2.500 3-2z',
  idea: 'M9 18h6M10 21h4M8 14q-3-2-3-6 1-5 7-5t7 5q0 4-3 6v1H8z',
  deshacer: 'M8 5L4 9l4 4M4 9h9q6 0 6 5t-6 5H9',
  compartir: 'M12 15V4M8 8l4-4 4 4M5 12v8h14v-8',
  racha: 'M12 3q1 4 4 7t3 6q-1 5-7 5t-7-5q0-3 3-6 0 3 2 4 2-5 2-11z',
  mapa: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  estrella: 'M12 3l2.700 5.700 6.300 .8-4.600 4.300 1.200 6.200-5.600-3.100-5.600 3.100 1.200-6.200L3 9.500l6.300-.8z',
  chincheta: 'M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v6',
  hecho: 'M5 12l5 5 9-10',
  lista: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  cesta: 'M3 10h18l-2 10H5zM7 10q0-6 5-6t5 6M9 13.500v3.500M15 13.500v3.500M12 13.500v3.500',
  candado: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3M12 14.500v2',
} as const
export type IconName = keyof typeof PATHS
export const Icon = ({ name }: { name: IconName }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
