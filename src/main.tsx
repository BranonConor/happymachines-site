import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './fonts.css'
import './styles.css'
import App from './App'
import { loadExperiments } from './journal/content'
import { resolveRoute } from './journal/model'
import { applyMetadata, routeMetadata } from './journal/metadata'

async function start() {
  const experiments = await loadExperiments()
  const pathname = window.location.pathname
  applyMetadata(routeMetadata(resolveRoute(pathname, import.meta.env.BASE_URL, experiments), import.meta.env.DEV))
  const root = document.getElementById('root')!
  const app = <StrictMode><App pathname={pathname} experiments={experiments} /></StrictMode>
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}

void start()
