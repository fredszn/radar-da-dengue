import { Link } from 'react-router-dom'
import { MUNICIPIO } from '../config'

export function Inicio() {
  return (
    <section className="abertura">
      <div>
        <h1>Água parada pode virar mosquito em 7 dias.</h1>
        <p>Viu água parada, lixo ou terreno sujo em {MUNICIPIO.nome}? Conte aqui. Não precisa dizer seu nome.</p>
        <div className="acoes">
          <Link className="botao" to="/denunciar">
            Denunciar foco de dengue
          </Link>
          <Link className="botao secundario" to="/acompanhar">
            Acompanhar denúncia
          </Link>
        </div>
      </div>
      <div>
        <h2>Como funciona</h2>
        <ol className="passos">
          <li>Diga o que encontrou.</li>
          <li>Resolva ou peça ajuda.</li>
          <li>Acompanhe.</li>
        </ol>
      </div>
    </section>
  )
}
