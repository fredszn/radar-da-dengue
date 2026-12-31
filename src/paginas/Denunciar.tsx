import L from 'leaflet'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Marker, useMap, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { Mapa, marcador } from '../componentes/Mapa'
import { MUNICIPIO } from '../config'
import { repositorio } from '../dados/repositorio'
import { distanciaMetros } from '../dominio/geo'
import { TIPOS, type Coordenada, type TipoFoco } from '../dominio/tipos'
import { prepararFoto } from '../servicos/foto'

const pino = marcador('pino')

function PontoNoMapa({ local, aoEscolher }: { local: Coordenada | null; aoEscolher: (c: Coordenada) => void }) {
  useMapEvents({ click: (e) => aoEscolher({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return local && <Marker position={local} icon={pino} />
}

function BotaoGps({ aoEscolher, aoFalhar }: { aoEscolher: (c: Coordenada) => void; aoFalhar: (m: string) => void }) {
  const mapa = useMap()
  const [buscando, setBuscando] = useState(false)
  function localizar() {
    const falha = 'Não foi possível obter sua localização. Toque no mapa para marcar o ponto.'
    if (!navigator.geolocation) return aoFalhar(falha)
    setBuscando(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const c = { lat: coords.latitude, lng: coords.longitude }
        setBuscando(false)
        aoEscolher(c)
        mapa.setView(c, 17)
      },
      () => {
        setBuscando(false)
        aoFalhar(falha)
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }
  return (
    <button
      type="button"
      className="botao secundario gps"
      // Sem isto, o Leaflet entende o clique no botão como um toque no mapa.
      ref={(botao) => {
        if (botao) L.DomEvent.disableClickPropagation(botao)
      }}
      onClick={localizar}
      disabled={buscando}
    >
      {buscando ? 'Localizando…' : 'Usar minha localização'}
    </button>
  )
}

export function Denunciar() {
  const [tipo, setTipo] = useState<TipoFoco | null>(null)
  const [larvas, setLarvas] = useState(false)
  const [local, setLocal] = useState<Coordenada | null>(null)
  const [foto, setFoto] = useState<string | null>(null)
  const [referencia, setReferencia] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [protocolo, setProtocolo] = useState<string | null>(null)

  const longe = local !== null && distanciaMetros(local, MUNICIPIO.centro) > MUNICIPIO.raioAvisoKm * 1000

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

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!tipo) return setErro('Escolha o tipo de foco.')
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
        <p>Anote o protocolo. É com ele que você acompanha a visita.</p>
        <p className="protocolo">{protocolo}</p>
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

  return (
    <form className="estreita" onSubmit={enviar} noValidate>
      <h1>Denunciar um foco</h1>
      <p>Não informe nomes nem telefones e evite fotografar pessoas.</p>

      <fieldset>
        <legend>O que você encontrou?</legend>
        <div className="opcoes">
          {(Object.keys(TIPOS) as TipoFoco[]).map((t) => (
            <label key={t}>
              <input type="radio" name="tipo" checked={tipo === t} onChange={() => setTipo(t)} />
              {TIPOS[t].nome}
            </label>
          ))}
        </div>
        <label className="marcar">
          <input type="checkbox" checked={larvas} onChange={(e) => setLarvas(e.target.checked)} />
          Vi larvas se mexendo na água
        </label>
      </fieldset>

      <fieldset>
        <legend>Onde fica?</legend>
        <p className="dica">Toque no mapa para marcar o ponto. Só a equipe de saúde vê o local exato.</p>
        <Mapa>
          <PontoNoMapa local={local} aoEscolher={escolherLocal} />
          <BotaoGps aoEscolher={escolherLocal} aoFalhar={setErro} />
        </Mapa>
        <p className="dica" aria-live="polite">
          {!local
            ? 'Nenhum ponto marcado.'
            : longe
              ? `Atenção: o ponto está longe de ${MUNICIPIO.nome}. Confira se é o local certo.`
              : 'Ponto marcado. Toque em outro lugar para corrigir.'}
        </p>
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
      </fieldset>

      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <button className="botao" disabled={enviando}>
        {enviando ? 'Enviando…' : 'Enviar denúncia'}
      </button>
    </form>
  )
}
