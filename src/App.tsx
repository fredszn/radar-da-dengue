import { useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { MUNICIPIO } from './config'
import { Acompanhar } from './paginas/Acompanhar'
import { Agente } from './paginas/Agente'
import { AlertaSemana } from './paginas/AlertaSemana'
import { Denunciar } from './paginas/Denunciar'
import { Inicio } from './paginas/Inicio'
import { MapaPublico } from './paginas/MapaPublico'

export function App() {
  const { pathname, key } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <p className="aviso-demo">Protótipo acadêmico com denúncias fictícias. Os dados ficam só neste navegador.</p>
      <header className="topo">
        <Link to="/" className="marca">
          <img src="./icone.svg" alt="" width="32" height="32" />
          <span>
            Radar da Dengue
            <small>
              Projeto-piloto em {MUNICIPIO.nome}-{MUNICIPIO.uf}
            </small>
          </span>
        </Link>
        <nav aria-label="Principal">
          <NavLink to="/denunciar">Denunciar</NavLink>
          <NavLink to="/acompanhar">Acompanhar</NavLink>
          <NavLink to="/mapa">Mapa</NavLink>
          <NavLink to="/alerta">Alerta</NavLink>
          <NavLink to="/agente" className="area-agente">
            Área do agente
          </NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          {/* A key muda a cada clique no menu e recomeça o formulário. */}
          <Route path="/denunciar" element={<Denunciar key={key} />} />
          <Route path="/acompanhar/:protocolo?" element={<Acompanhar />} />
          <Route path="/mapa" element={<MapaPublico />} />
          <Route path="/alerta" element={<AlertaSemana />} />
          <Route path="/agente" element={<Agente />} />
          <Route path="*" element={<Inicio />} />
        </Routes>
      </main>
      <footer>
        Projeto individual do IFPI. Chuva: <a href="https://open-meteo.com/">Open-Meteo</a> (CC BY 4.0). Ciclo do
        mosquito: <a href="https://www.ioc.fiocruz.br/dengue/folder.pdf">Fiocruz</a>.
      </footer>
    </>
  )
}
