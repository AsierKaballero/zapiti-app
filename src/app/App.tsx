import { useEffect } from 'react'
import { catchUp } from '../achievements/catchUp'
import { useI18n } from '../i18n/useI18n'
import { Daily, DailyRepeat, DailyTable } from '../screens/Daily'
import { Cupboard } from '../screens/Cupboard'
import { Families } from '../screens/Families'
import { Guide, GuideTable } from '../screens/Guide'
import { History } from '../screens/History'
import { Home } from '../screens/Home'
import { Learn, LessonScreen } from '../screens/Learn'
import { Notebook } from '../screens/Notebook'
import { ProfileScreen } from '../screens/Profile'
import { Ranking } from '../screens/Ranking'
import { Reference } from '../screens/Reference'
import { Review } from '../screens/Review'
import { Scorebook, SharedMatch } from '../screens/Scorebook'
import { SettingsScreen } from '../screens/Settings'
import { Tour } from '../screens/Tour'
import { Table } from '../screens/Table'
import { storage } from '../storage/storage'
import { Icon, type IconName } from '../ui/bits'
import { href, useRoute } from './router'
import { Achievements } from '../screens/Achievements'
import { openCashier } from '../market/cashier'
import { Market } from '../screens/Market'
import { PayNotice } from '../screens/PayNotice'

const NAV: readonly { path: string; label: 'play' | 'learn' | 'ranking' | 'scorebook' | 'rules'; icon: IconName }[] = [
  { path: '', label: 'play', icon: 'cartas' },
  { path: 'aprender', label: 'learn', icon: 'libro' },
  { path: 'ranking', label: 'ranking', icon: 'ranking' },
  { path: 'anotador', label: 'scorebook', icon: 'lapiz' },
  { path: 'reglas', label: 'rules', icon: 'reglas' },
]

export const App = () => <><Screen /><PayNotice /></>

function Screen() {
  const [path = '', param = '', extra = ''] = useRoute()
  const { t, tag } = useI18n()
  useEffect(() => { document.documentElement.lang = tag }, [tag])
  useEffect(() => { window.scrollTo(0, 0) }, [path, param])
  useEffect(() => { void catchUp(storage) }, [])
  useEffect(() => openCashier(storage), [])
  // La mesa y las lecciones ocupan toda la pantalla.
  if (path === 'mesa') return <Table />
  if (path === 'reto' && param === 'mesa') return <DailyTable />
  if (path === 'reto' && param === 'repetir') return <DailyRepeat key={extra} index={Number(extra) - 1} />
  if (path === 'guiada' && param === 'mano') return <GuideTable key={extra} only={extra ? Number(extra) - 1 : null} />
  if (path === 'leccion') return <LessonScreen key={param} id={param} />
  if (path === 'repaso') return <Review key={param} id={param} />
  return (
    <div className="shell">
      <main>{screen(path, param, extra)}</main>
      <nav aria-label={t.nav.label}>{NAV.map((n) => <a key={n.path} href={href(n.path)} aria-current={n.path === path ? 'page' : undefined}><Icon name={n.icon} />{t.nav[n.label]}</a>)}</nav>
    </div>
  )
}

function screen(path: string, param: string, extra: string) {
  switch (path) {
    case 'reto': return <Daily />
    case 'guiada': return <Guide />
    case 'aprender': return <Learn />
    case 'logros': return <Achievements tab={param} />
    case 'cuaderno': return <Notebook tab={param} />
    case 'alacena': return <Cupboard />
    case 'familias': return <Families clan={param} person={extra} />
    case 'invitar': return <Home invited={param} />
    case 'gira': return <Tour village={param} />
    case 'mercado': return <Market stall={param} good={extra} />
    case 'perfil': return <ProfileScreen />
    case 'ranking': return <Ranking />
    case 'anotador': return <Scorebook />
    case 'reglas': return <Reference />
    case 'historial': return <History />
    case 'partida': return <SharedMatch code={param} />
    case 'ajustes': return <SettingsScreen />
    default: return <Home />
  }
}
