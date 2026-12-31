import { Link } from 'react-router-dom'
import { Regua } from '../componentes/Regua'
import { MUNICIPIO } from '../config'
import { calcularPrazo } from '../dominio/prioridade'

const agora = new Date()
const exemplo = calcularPrazo(
  { larvas: true, criadaEm: new Date(agora.getTime() - 2.4 * 86_400_000).toISOString() },
  agora,
)

export function Inicio() {
  return (
    <>
      <section className="abertura">
        <div>
          <h1>Água parada pode virar mosquito em 7 dias.</h1>
          <p>
            Encontrou um foco em {MUNICIPIO.nome}? Se for simples, mostramos como eliminar agora. Se não, pedimos a
            visita de um agente, com prioridade para o que ainda dá tempo de evitar.
          </p>
          <div className="acoes">
            <Link className="botao" to="/denunciar">
              Denunciar água parada
            </Link>
            <Link className="botao secundario" to="/acompanhar">
              Acompanhar denúncia
            </Link>
          </div>
        </div>
        <figure>
          <Regua prazo={exemplo} />
          <figcaption>
            Exemplo: larvas vistas e denúncia feita há 2 dias. O ciclo do ovo ao adulto leva de 7 a 10 dias; contamos o
            menor prazo.
          </figcaption>
        </figure>
      </section>
      <section className="passos">
        <div>
          <h2>Você resolve o simples</h2>
          <p>Um pratinho com água não precisa de visita. O passo a passo segue materiais oficiais de saúde.</p>
        </div>
        <div>
          <h2>O sistema prioriza o resto</h2>
          <p>Terreno fechado ou caixa alta viram denúncia. A pontuação junta prazo, tipo de foco, larvas, focos vizinhos e a chuva da semana.</p>
        </div>
        <div>
          <h2>O agente visita</h2>
          <p>Você acompanha o resultado pelo protocolo. No mapa público, o local aparece só por área.</p>
        </div>
      </section>
    </>
  )
}
