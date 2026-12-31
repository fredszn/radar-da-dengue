import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Marker, useMap } from 'react-leaflet'
import { IconeChuva } from '../componentes/Icones'
import { EnquadrarPontos, Mapa, marcador } from '../componentes/Mapa'
import { Regua } from '../componentes/Regua'
import { AGENTE_DEMO } from '../config'
import { repositorio, restaurarExemplos } from '../dados/repositorio'
import { vaiChover, type Clima } from '../dominio/alerta'
import { calcularIndicadores } from '../dominio/indicadores'
import { calcularPrioridade, NOMES_NIVEL, ordenarPorPrioridade, type Prioridade } from '../dominio/prioridade'
import { estaPendente, NOMES_STATUS, TIPOS, type Coordenada, type Denuncia, type Visita } from '../dominio/tipos'
import { formatarData } from '../formato'
import { buscarClima } from '../servicos/clima'

/** Em "Outro", mostra o que o morador escreveu. */
const tituloDe = (d: Denuncia) =>
  d.tipo === 'outro' && d.descricao ? `Outro: ${d.descricao}` : TIPOS[d.tipo].nome

type Item = Denuncia & { prioridade: Prioridade }

export function Agente() {
  const [logado, setLogado] = useState<boolean | null>(null)
  useEffect(() => {
    repositorio.estaLogado().then(setLogado)
  }, [])
  if (logado === null) return null
  return logado ? <Painel aoSair={() => setLogado(false)} /> : <Entrada aoEntrar={() => setLogado(true)} />
}

function Entrada({ aoEntrar }: { aoEntrar: () => void }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  async function entrar(e: FormEvent) {
    e.preventDefault()
    try {
      await repositorio.entrar(email, senha)
      aoEntrar()
    } catch (falha) {
      setErro((falha as Error).message)
    }
  }

  return (
    <form className="estreita" onSubmit={entrar}>
      <h1>Área do agente</h1>
      <p className="dica">
        Acesso de demonstração: {AGENTE_DEMO.email}, senha {AGENTE_DEMO.senha}
      </p>
      <label>
        E-mail
        <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Senha
        <input
          type="password"
          required
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </label>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <button className="botao">Entrar</button>
    </form>
  )
}

function Painel({ aoSair }: { aoSair: () => void }) {
  const [denuncias, setDenuncias] = useState<Denuncia[]>([])
  const [porMoradores, setPorMoradores] = useState(0)
  const [clima, setClima] = useState<Clima | null>(null)
  const chuva = clima?.recenteMm ?? null
  const [carregando, setCarregando] = useState(true)
  const [aba, setAba] = useState<'pendentes' | 'encerradas'>('pendentes')
  const [selecionada, setSelecionada] = useState<string | null>(null)

  const atualizar = useCallback(async () => {
    setDenuncias(await repositorio.listarDenuncias())
    setPorMoradores((await repositorio.listarEliminacoes()).length)
  }, [])

  useEffect(() => {
    Promise.all([atualizar(), buscarClima().then(setClima)]).then(() => setCarregando(false))
    // Ao voltar para esta aba, busca as denúncias novas.
    window.addEventListener('focus', atualizar)
    return () => window.removeEventListener('focus', atualizar)
  }, [atualizar])

  const { fila, encerradas, indicadores } = useMemo(() => {
    const agora = new Date()
    const pendentes = denuncias.filter(estaPendente)
    return {
      fila: ordenarPorPrioridade(
        pendentes.map((d): Item => ({ ...d, prioridade: calcularPrioridade(d, pendentes, chuva, agora) })),
      ),
      encerradas: denuncias
        .filter((d) => !estaPendente(d))
        .sort((a, b) => b.visitas.at(-1)!.data.localeCompare(a.visitas.at(-1)!.data)),
      indicadores: calcularIndicadores(denuncias, agora),
    }
  }, [denuncias, chuva])

  function selecionarNoMapa(id: string) {
    setAba('pendentes')
    setSelecionada(id)
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
  }

  async function registrar(id: string, visita: Omit<Visita, 'data'>) {
    await repositorio.registrarVisita(id, visita)
    setSelecionada(null)
    await atualizar()
  }

  if (carregando) return <p>Carregando denúncias…</p>
  const foco = fila.find((d) => d.id === selecionada)

  return (
    <section>
      <div className="titulo-painel">
        <h1>Fila de visitas</h1>
        <div>
          <button
            className="ligacao"
            onClick={() => {
              if (!window.confirm('Apagar as denúncias deste navegador e voltar aos exemplos?')) return
              restaurarExemplos()
              setSelecionada(null)
              atualizar()
            }}
          >
            Restaurar exemplos
          </button>
          <button className="ligacao" onClick={() => repositorio.sair().then(aoSair)}>
            Sair
          </button>
        </div>
      </div>

      <dl className="indicadores">
        <div>
          <dt>Focos pendentes</dt>
          <dd>{indicadores.pendentes}</dd>
        </div>
        <div>
          <dt>Com prazo vencido</dt>
          <dd>{indicadores.vencidos}</dd>
        </div>
        <div>
          <dt>Eliminados a tempo por agentes</dt>
          <dd>
            {indicadores.aTempo} <small>de {indicadores.eliminados}</small>
          </dd>
        </div>
        <div>
          <dt>Resolvidos por moradores</dt>
          <dd>{porMoradores}</dd>
        </div>
      </dl>

      <AvisoDeChuva clima={clima} fila={fila} />

      <div className="painel">
        <div className="painel-mapa">
          <Mapa>
            {fila.map((d, i) => (
              <Marker
                key={d.id}
                position={d.local}
                icon={marcador(`nivel-${d.prioridade.nivel} ${d.id === selecionada ? 'ativo' : ''}`, String(i + 1))}
                title={`${i + 1}. ${tituloDe(d)}`}
                zIndexOffset={(d.id === selecionada ? 100 : 0) * 1000 + (fila.length - i) * 1000}
                eventHandlers={{ click: () => selecionarNoMapa(d.id) }}
              />
            ))}
            <EnquadrarPontos pontos={fila.map((d) => d.local)} />
            <Centralizar local={foco?.local} />
          </Mapa>
          <p className="dica">Os números seguem a ordem da lista.</p>
        </div>

        <div>
          <div className="abas">
            <button aria-pressed={aba === 'pendentes'} onClick={() => setAba('pendentes')}>
              Pendentes ({fila.length})
            </button>
            <button aria-pressed={aba === 'encerradas'} onClick={() => setAba('encerradas')}>
              Encerradas ({encerradas.length})
            </button>
          </div>

          {aba === 'pendentes' ? (
            <ol className="lista">
              {fila.map((d, i) => (
                <ItemFila
                  key={d.id}
                  item={d}
                  posicao={i + 1}
                  aberto={d.id === selecionada}
                  aoAlternar={() => setSelecionada(d.id === selecionada ? null : d.id)}
                  aoRegistrar={(v) => registrar(d.id, v)}
                />
              ))}
              {fila.length === 0 && <li className="cartao">Nenhum foco pendente.</li>}
            </ol>
          ) : (
            <ul className="lista">
              {encerradas.map((d) => {
                const fim = d.visitas.at(-1)!
                return (
                  <li key={d.id} className="cartao">
                    <strong>{tituloDe(d)}</strong> <small>{d.protocolo}</small>
                    <p>
                      {NOMES_STATUS[d.status]} em {formatarData(fim.data)}
                      {fim.observacao && `. ${fim.observacao}`}
                    </p>
                  </li>
                )
              })}
              {encerradas.length === 0 && <li className="cartao">Nenhuma visita encerrada.</li>}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

/** Sugere antecipar visitas quando há chuva prevista e focos que enchem com ela. */
function AvisoDeChuva({ clima, fila }: { clima: Clima | null; fila: Item[] }) {
  const dias = clima?.previsao.filter(vaiChover).length ?? 0
  const expostos = fila.filter((d) => TIPOS[d.tipo].dependeDeChuva).length
  if (dias === 0 || expostos === 0) return null
  return (
    <p className="alerta aviso-chuva">
      <IconeChuva />
      <span>
        <strong>Deve chover em {dias} dos próximos 7 dias.</strong>{' '}
        {expostos === 1
          ? '1 foco pendente enche com a chuva. Se puder, antecipe a visita.'
          : `${expostos} focos pendentes enchem com a chuva. Se puder, antecipe essas visitas.`}
      </span>
    </p>
  )
}

function Centralizar({ local }: { local?: Coordenada }) {
  const mapa = useMap()
  useEffect(() => {
    if (local) mapa.panTo(local)
  }, [local, mapa])
  return null
}

interface PropsItem {
  item: Item
  posicao: number
  aberto: boolean
  aoAlternar: () => void
  aoRegistrar: (v: Omit<Visita, 'data'>) => Promise<void>
}

function ItemFila({ item: d, posicao, aberto, aoAlternar, aoRegistrar }: PropsItem) {
  const { nivel, total, partes, prazo } = d.prioridade
  return (
    <li id={d.id} className={`cartao foco ${aberto ? 'aberto' : ''}`}>
      <button className="foco-resumo" aria-expanded={aberto} onClick={aoAlternar}>
        <span className={`marcador nivel-${nivel}`}>{posicao}</span>
        <span className="foco-titulo">
          <strong>{tituloDe(d)}</strong>
          <small>
            Prioridade {NOMES_NIVEL[nivel].toLowerCase()}, {total} de 100
            {d.larvas && ', com larvas'}
            {d.status === 'retorno' && ', nova visita'}
          </small>
        </span>
        <Regua prazo={prazo} />
      </button>

      {aberto && (
        <div className="foco-detalhe">
          {d.foto && <img src={d.foto} alt={`Foto enviada na denúncia ${d.protocolo}`} />}
          <p>
            {d.descricao || 'Sem descrição.'} {d.referencia && <>Referência: {d.referencia}.</>}
          </p>
          <p className="dica">
            {d.protocolo}, registrada em {formatarData(d.criadaEm)}.{' '}
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${d.local.lat},${d.local.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              Abrir rota
            </a>
          </p>
          {d.visitas.map((v) => (
            <p key={v.data} className="dica">
              Visita em {formatarData(v.data)}: {v.observacao || NOMES_STATUS[v.resultado]}
            </p>
          ))}

          <table>
            <caption>Como a prioridade foi calculada</caption>
            <tbody>
              {partes.map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{p.nome}</th>
                  <td>{p.motivo}</td>
                  <td>
                    {p.pontos}/{p.maximo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <FormularioVisita aoRegistrar={aoRegistrar} />
        </div>
      )}
    </li>
  )
}

function FormularioVisita({ aoRegistrar }: { aoRegistrar: PropsItem['aoRegistrar'] }) {
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function registrar(resultado: Visita['resultado']) {
    setSalvando(true)
    try {
      await aoRegistrar({ resultado, observacao: observacao.trim() })
    } catch (falha) {
      setErro((falha as Error).message)
      setSalvando(false)
    }
  }

  return (
    <div className="visita">
      <label>
        Observação da visita (opcional)
        <input type="text" maxLength={200} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
      </label>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <div className="acoes">
        <button className="botao" disabled={salvando} onClick={() => registrar('resolvida')}>
          Foco eliminado
        </button>
        <button className="botao secundario" disabled={salvando} onClick={() => registrar('retorno')}>
          Precisa voltar
        </button>
        <button className="botao secundario" disabled={salvando} onClick={() => registrar('descartada')}>
          Não há foco
        </button>
      </div>
    </div>
  )
}
