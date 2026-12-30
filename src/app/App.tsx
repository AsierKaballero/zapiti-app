import { useEffect } from 'react'
import { History } from '../screens/History'
import { Home } from '../screens/Home'
import { Learn, LessonScreen } from '../screens/Learn'
import { Ranking } from '../screens/Ranking'
import { Reference } from '../screens/Reference'
import { Review } from '../screens/Review'
import { Scorebook, SharedMatch } from '../screens/Scorebook'
import { SettingsScreen } from '../screens/Settings'
import { Table } from '../screens/Table'
import { Icon, type IconName } from '../ui/bits'
import { href, useRoute } from './router'

const NAV: readonly { path: string; label: string; icon: IconName }[] = [
  { path: '', label: 'Jugar', icon: 'cartas' },
  { path: 'aprender', label: 'Aprender', icon: 'libro' },
  { path: 'ranking', label: 'Ranking', icon: 'ranking' },
  { path: 'anotador', label: 'Anotador', icon: 'lapiz' },
  { path: 'reglas', label: 'Reglas', icon: 'reglas' },
]

export function App() {
  const [path = '', param = ''] = useRoute()
  useEffect(() => { window.scrollTo(0, 0) }, [path, param])
  // La mesa y las lecciones ocupan toda la pantalla.
  if (path === 'mesa') return <Table />
  if (path === 'leccion') return <LessonScreen key={param} id={param} />
  if (path === 'repaso') return <Review key={param} id={param} />
  return (
    <div className="shell">
      <main>{screen(path, param)}</main>
      <nav aria-label="Secciones">{NAV.map((n) => <a key={n.path} href={href(n.path)} aria-current={n.path === path ? 'page' : undefined}><Icon name={n.icon} />{n.label}</a>)}</nav>
    </div>
  )
}

function screen(path: string, param: string) {
  switch (path) {
    case 'aprender': return <Learn />
    case 'ranking': return <Ranking />
    case 'anotador': return <Scorebook />
    case 'reglas': return <Reference />
    case 'historial': return <History />
    case 'partida': return <SharedMatch code={param} />
    case 'ajustes': return <SettingsScreen />
    default: return <Home />
  }
}
