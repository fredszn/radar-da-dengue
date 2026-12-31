import '@fontsource-variable/archivo/wdth.css'
import 'leaflet/dist/leaflet.css'
import './estilos.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App } from './App'

// HashRouter: as rotas ficam depois do "#", então funcionam em hospedagem estática.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
