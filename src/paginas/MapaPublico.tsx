import { useEffect, useState } from 'react'
import { Popup, Rectangle } from 'react-leaflet'
import { EnquadrarPontos, Mapa } from '../componentes/Mapa'
import { repositorio } from '../dados/repositorio'
import { LADO_CELULA } from '../dominio/geo'
import { calcularPrioridade, NOMES_NIVEL, textoPrazo, type Prioridade } from '../dominio/prioridade'
import type { Coordenada, Eliminacao, FocoPublico } from '../dominio/tipos'
import { buscarClima } from '../servicos/clima'

const CORES = { alta: '#b3261e', media: '#b86e00', baixa: '#2b6c8f' }

interface Area {
  foco: FocoPublico
  quantidade: number
  /** Maior prioridade entre os focos da área. */
  pior: Prioridade
}

function agruparPorArea(focos: FocoPublico[], chuva: number | null): Area[] {
  const areas = new Map<string, Area>()
  const agora = new Date()
  for (const foco of focos) {
    const chave = chaveDe(foco.local)
    const prioridade = calcularPrioridade(foco, focos, chuva, agora)
    const area = areas.get(chave)
    if (!area) areas.set(chave, { foco, quantidade: 1, pior: prioridade })
    else {
      area.quantidade++
      if (prioridade.total > area.pior.total) area.pior = prioridade
    }
  }
  return [...areas.values()]
}

/** Áreas onde moradores eliminaram focos e não há nada pendente. */
function areasEliminadas(eliminacoes: Eliminacao[], pendentes: Area[]) {
  const ocupadas = new Set(pendentes.map((a) => chaveDe(a.foco.local)))
  const areas = new Map<string, { local: Coordenada; quantidade: number }>()
  for (const { local } of eliminacoes) {
    if (!local || ocupadas.has(chaveDe(local))) continue
    const area = areas.get(chaveDe(local))
    if (area) area.quantidade++
    else areas.set(chaveDe(local), { local, quantidade: 1 })
  }
  return [...areas.values()]
}

const chaveDe = ({ lat, lng }: Coordenada) => `${lat},${lng}`

function limites({ lat, lng }: Coordenada): [[number, number], [number, number]] {
  const meio = LADO_CELULA / 2
  return [
    [lat - meio, lng - meio],
    [lat + meio, lng + meio],
  ]
}

export function MapaPublico() {
  const [areas, setAreas] = useState<Area[] | null>(null)
  const [eliminacoes, setEliminacoes] = useState<Eliminacao[]>([])
  const [chuva, setChuva] = useState<number | null>(null)

  useEffect(() => {
    let atual = true
    Promise.all([
      repositorio.listarFocosPublicos(),
      repositorio.listarEliminacoes(),
      buscarClima(),
    ]).then(([focos, feitas, clima]) => {
      if (!atual) return
      setChuva(clima?.recenteMm ?? null)
      setEliminacoes(feitas)
      setAreas(agruparPorArea(focos, clima?.recenteMm ?? null))
    })
    return () => {
      atual = false
    }
  }, [])

  return (
    <section>
      <h1>Mapa de risco</h1>
      <p>
        Cada quadrado tem cerca de 220 metros e mostra a maior prioridade entre os focos pendentes ali. O endereço exato
        não é divulgado.
      </p>
      <ul className="legenda">
        {(['alta', 'media', 'baixa'] as const).map((n) => (
          <li key={n}>
            <i style={{ background: CORES[n] }} /> {NOMES_NIVEL[n]}
          </li>
        ))}
        <li>
          <i className="vazado" /> Eliminado por moradores
        </li>
        <li>{textoChuva(chuva, areas === null)}</li>
      </ul>
      <Mapa className="grande">
        <EnquadrarPontos pontos={areas?.map((a) => a.foco.local) ?? []} />
        {areas &&
          areasEliminadas(eliminacoes, areas).map(({ local, quantidade }) => (
            <Rectangle
              key={chaveDe(local)}
              bounds={limites(local)}
              pathOptions={{ color: '#2f6b3a', weight: 2, dashArray: '5 4', fillOpacity: 0.08 }}
            >
              <Popup>
                {quantidade === 1 ? '1 foco eliminado por morador' : `${quantidade} focos eliminados por moradores`}
              </Popup>
            </Rectangle>
          ))}
        {areas?.map(({ foco, quantidade, pior }) => (
          <Rectangle
            key={chaveDe(foco.local)}
            bounds={limites(foco.local)}
            pathOptions={{ color: CORES[pior.nivel], weight: 2, fillOpacity: 0.4 }}
          >
            <Popup>
              <strong>Prioridade {NOMES_NIVEL[pior.nivel].toLowerCase()}</strong>
              <br />
              {quantidade} {quantidade === 1 ? 'foco pendente' : 'focos pendentes'}
              <br />
              {textoPrazo(pior.prazo)}
            </Popup>
          </Rectangle>
        ))}
      </Mapa>
      {areas?.length === 0 && <p>Nenhum foco pendente no momento.</p>}
    </section>
  )
}

export function textoChuva(chuva: number | null, carregando = false) {
  if (carregando) return 'Consultando a chuva…'
  if (chuva === null) return 'Chuva: dado indisponível agora'
  return `Chuva em 7 dias: ${chuva.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mm`
}
