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
            Avise a equipe de saúde de {MUNICIPIO.nome} onde há um foco. Cada denúncia abre uma contagem regressiva, e
            os agentes visitam primeiro o que ainda dá tempo de eliminar.
          </p>
          <div className="acoes">
            <Link className="botao" to="/denunciar">
              Denunciar um foco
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
          <h2>Você denuncia</h2>
          <p>Marque o local no mapa, escolha o tipo de foco e envie uma foto. Não pedimos seu nome.</p>
        </div>
        <div>
          <h2>O sistema prioriza</h2>
          <p>A pontuação junta prazo, tipo de foco, larvas, focos vizinhos e a chuva da semana.</p>
        </div>
        <div>
          <h2>O agente visita</h2>
          <p>Você acompanha o resultado pelo protocolo. No mapa público, o local aparece só por área.</p>
        </div>
      </section>
    </>
  )
}
