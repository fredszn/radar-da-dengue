import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CopiarProtocolo } from '../componentes/CopiarProtocolo'
import { GuiaEliminacao } from '../componentes/GuiaEliminacao'
import { IconeAjuda, IconeResolver } from '../componentes/Icones'
import { SeletorLocal } from '../componentes/SeletorLocal'
import { repositorio } from '../dados/repositorio'
import { TIPOS, type Coordenada, type TipoFoco } from '../dominio/tipos'
import { prepararFoto } from '../servicos/foto'

export function Denunciar() {
  const { state } = useLocation()
  const [tipo, setTipo] = useState<TipoFoco | null>(null)
  const [larvas, setLarvas] = useState(false)
  /** Resposta da triagem. Já vem como "preciso de ajuda" quando a pessoa pediu ajuda no alerta. */
  const [resolve, setResolve] = useState<boolean | null>(state?.precisaDeAjuda ? false : null)
  const [marcarNoMapa, setMarcarNoMapa] = useState(false)
  const [eliminado, setEliminado] = useState(false)
  const [local, setLocal] = useState<Coordenada | null>(null)
  const [foto, setFoto] = useState<string | null>(null)
  const [referencia, setReferencia] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [protocolo, setProtocolo] = useState<string | null>(null)

  const mensagemErro = erro && (
    <p className="erro" role="alert">
      {erro}
    </p>
  )

  /** "Outro" pula a triagem: sem saber o que é, não há passo a passo para mostrar. */
  function escolherTipo(novo: TipoFoco) {
    if (novo === 'outro') setResolve(false)
    else if (tipo === 'outro') setResolve(null)
    setTipo(novo)
    setErro('')
  }

  function responder(consegue: boolean) {
    setResolve(consegue)
    setErro('')
  }

  function escolherLocal(c: Coordenada) {
    setLocal(c)
    setErro('')
  }

  async function escolherFoto(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    setErro('')
    try {
      setFoto(await prepararFoto(arquivo))
    } catch (falha) {
      setFoto(null)
      setErro((falha as Error).message)
    }
    e.target.value = ''
  }

  async function confirmarEliminacao() {
    if (!tipo) return
    setEnviando(true)
    setErro('')
    try {
      await repositorio.registrarEliminacao({ tipo, local })
      setEliminado(true)
      window.scrollTo(0, 0)
    } catch (falha) {
      setErro((falha as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!tipo) return setErro('Escolha o tipo de foco.')
    if (resolve) return confirmarEliminacao()
    if (!local) return setErro('Marque o local do foco no mapa.')
    setEnviando(true)
    setErro('')
    try {
      setProtocolo(
        await repositorio.registrarDenuncia({
          tipo,
          larvas,
          local,
          foto,
          referencia: referencia.trim(),
          descricao: descricao.trim(),
        }),
      )
      window.scrollTo(0, 0)
    } catch (falha) {
      setErro((falha as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  if (protocolo) {
    return (
      <section className="estreita">
        <h1>Denúncia registrada</h1>
        <p>Copie ou anote o protocolo. Com ele, você acompanha a visita.</p>
        <p className="protocolo">{protocolo}</p>
        <CopiarProtocolo protocolo={protocolo} />
        <div className="acoes">
          <Link className="botao" to={`/acompanhar/${protocolo}`}>
            Acompanhar agora
          </Link>
          <Link className="botao secundario" to="/mapa">
            Ver o mapa
          </Link>
        </div>
      </section>
    )
  }

  if (eliminado) {
    return (
      <section className="estreita">
        <h1>Foco resolvido. Obrigado!</h1>
        <p>Você resolveu na hora, sem esperar uma visita. Verifique o local de novo toda semana.</p>
        <div className="acoes">
          <Link className="botao" to="/mapa">
            Ver o mapa
          </Link>
          <Link className="botao secundario" to="/">
            Voltar ao início
          </Link>
        </div>
      </section>
    )
  }

  return (
    <form className="estreita" onSubmit={enviar} noValidate>
      <h1>Denunciar foco de dengue</h1>
      <p>Se for fácil, você resolve agora. Se for difícil, um agente visita o local.</p>

      <fieldset>
        <legend>O que você encontrou?</legend>
        <div className="opcoes">
          {(Object.keys(TIPOS) as TipoFoco[]).map((t) => (
            <label key={t}>
              <input type="radio" name="tipo" checked={tipo === t} onChange={() => escolherTipo(t)} />
              {TIPOS[t].nome}
            </label>
          ))}
        </div>
        {tipo === 'outro' && (
          <label>
            O que é? Escreva com poucas palavras (opcional)
            <input
              type="text"
              maxLength={80}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: piscina suja"
            />
            <small>Não escreva nomes nem telefones.</small>
          </label>
        )}
        <label className="marcar">
          <input type="checkbox" checked={larvas} onChange={(e) => setLarvas(e.target.checked)} />
          Vi larvas se mexendo na água
        </label>
      </fieldset>

      {tipo && tipo !== 'outro' && (
        <fieldset>
          <legend>É fácil para você resolver?</legend>
          <div className="opcoes grandes">
            <label>
              <input type="radio" name="resolve" checked={resolve === true} onChange={() => responder(true)} />
              <IconeResolver />
              Eu consigo resolver
            </label>
            <label>
              <input type="radio" name="resolve" checked={resolve === false} onChange={() => responder(false)} />
              <IconeAjuda />
              Preciso de ajuda
            </label>
          </div>
        </fieldset>
      )}

      {tipo && tipo !== 'outro' && resolve && (
        <fieldset>
          <legend>Como resolver: {TIPOS[tipo].nome.toLowerCase()}</legend>
          <GuiaEliminacao tipo={tipo} />
          {marcarNoMapa ? (
            <SeletorLocal local={local} aoEscolher={escolherLocal} aoFalhar={setErro} />
          ) : (
            <button type="button" className="ligacao" onClick={() => setMarcarNoMapa(true)}>
              Marcar o local no mapa (opcional)
            </button>
          )}
          {mensagemErro}
          <div className="acoes">
            <button className="botao" disabled={enviando}>
              <IconeResolver />
              Já resolvi
            </button>
            <button type="button" className="botao secundario" onClick={() => responder(false)}>
              <IconeAjuda />
              Preciso de ajuda
            </button>
          </div>
        </fieldset>
      )}

      {tipo && resolve === false && (
        <>

          <fieldset>
            <legend>Onde fica?</legend>
            <p className="dica">Toque no mapa para marcar o ponto. Só a equipe de saúde vê o local exato.</p>
            <SeletorLocal local={local} aoEscolher={escolherLocal} aoFalhar={setErro} />
            <label>
              Ponto de referência (opcional)
              <input
                type="text"
                value={referencia}
                maxLength={120}
                onChange={(e) => setReferencia(e.target.value)}
                placeholder="Ex.: ao lado da praça"
              />
            </label>
          </fieldset>

          <fieldset>
            <legend>Foto e detalhes</legend>
            <p className="dica">Não informe nomes nem telefones e evite fotografar pessoas.</p>
            <label className="botao secundario enviar-foto">
              {foto ? 'Trocar foto' : 'Adicionar foto'}
              <input type="file" accept="image/*" onChange={escolherFoto} />
            </label>
            {foto && (
              <div className="previa">
                <img src={foto} alt="Prévia da foto do foco" />
                <button type="button" className="ligacao" onClick={() => setFoto(null)}>
                  Remover foto
                </button>
              </div>
            )}
            {tipo !== 'outro' && (
              <label>
                Descrição (opcional)
                <textarea
                  rows={3}
                  maxLength={400}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Ex.: pneus com água no quintal"
                />
              </label>
            )}
          </fieldset>

          {mensagemErro}
          <button className="botao" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar denúncia'}
          </button>
        </>
      )}
    </form>
  )
}
