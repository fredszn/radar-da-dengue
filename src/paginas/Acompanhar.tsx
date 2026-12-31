import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Regua } from '../componentes/Regua'
import { repositorio } from '../dados/repositorio'
import { calcularPrazo } from '../dominio/prioridade'
import { estaPendente, NOMES_STATUS, TIPOS, type Andamento } from '../dominio/tipos'
import { formatarData } from '../formato'

export function Acompanhar() {
  const { protocolo = '' } = useParams()
  const navegar = useNavigate()
  const [texto, setTexto] = useState(protocolo)
  const [resultado, setResultado] = useState<Andamento | null | undefined>()

  useEffect(() => {
    setTexto(protocolo)
    setResultado(undefined)
    if (!protocolo) return
    let atual = true
    const consultar = () => repositorio.consultarProtocolo(protocolo).then((r) => atual && setResultado(r))
    consultar()
    const cancelar = repositorio.aoMudar(consultar)
    return () => {
      atual = false
      cancelar()
    }
  }, [protocolo])

  function buscar(e: FormEvent) {
    e.preventDefault()
    if (texto.trim()) navegar(`/acompanhar/${encodeURIComponent(texto.trim())}`)
  }

  return (
    <section className="estreita">
      <h1>Acompanhar denúncia</h1>
      <form className="busca" onSubmit={buscar}>
        <label>
          Protocolo
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="RD-XXXXXX"
            autoCapitalize="characters"
            autoComplete="off"
          />
        </label>
        <button className="botao">Consultar</button>
      </form>

      <div aria-live="polite">
        {resultado === null && <p className="erro">Protocolo não encontrado. Confira o código e tente de novo.</p>}
        {resultado && (
          <article className="cartao">
            <h2>{NOMES_STATUS[resultado.status]}</h2>
            <p>
              {resultado.protocolo}, {TIPOS[resultado.tipo].nome.toLowerCase()}
              {resultado.larvas && ', com larvas'}
            </p>
            {estaPendente(resultado) && <Regua prazo={calcularPrazo(resultado, new Date())} />}
            <ol className="historico">
              <li>
                <time>{formatarData(resultado.criadaEm)}</time> Denúncia registrada
              </li>
              {resultado.visitas.map((v) => (
                <li key={v.data}>
                  <time>{formatarData(v.data)}</time> Visita: {NOMES_STATUS[v.resultado].toLowerCase()}
                </li>
              ))}
            </ol>
          </article>
        )}
      </div>
    </section>
  )
}
