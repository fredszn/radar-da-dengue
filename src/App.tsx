import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { MUNICIPIO } from './config'
import { Inicio } from './paginas/Inicio'

export function App() {
  const { pathname } = useLocation()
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
              {MUNICIPIO.nome}-{MUNICIPIO.uf}
            </small>
          </span>
        </Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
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
