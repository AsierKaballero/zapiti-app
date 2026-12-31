import '@fontsource-variable/figtree'
import '@fontsource/caprasimo'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { keepUpdated } from './app/update'
import './styles/base.css'
import './styles/table.css'
import './styles/review.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
keepUpdated()
