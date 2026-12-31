import L from 'leaflet'
import { useState } from 'react'
import { Marker, useMap, useMapEvents } from 'react-leaflet'
import { MUNICIPIO } from '../config'
import { distanciaMetros } from '../dominio/geo'
import type { Coordenada } from '../dominio/tipos'
import { Mapa, marcador } from './Mapa'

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

interface Props {
  local: Coordenada | null
  aoEscolher: (c: Coordenada) => void
  aoFalhar: (mensagem: string) => void
}

/** Mapa em que a pessoa marca o foco, por toque ou pelo GPS. */
export function SeletorLocal({ local, aoEscolher, aoFalhar }: Props) {
  const longe = local !== null && distanciaMetros(local, MUNICIPIO.centro) > MUNICIPIO.raioAvisoKm * 1000
  return (
    <>
      <Mapa>
        <PontoNoMapa local={local} aoEscolher={aoEscolher} />
        <BotaoGps aoEscolher={aoEscolher} aoFalhar={aoFalhar} />
      </Mapa>
      <p className="dica" aria-live="polite">
        {!local
          ? 'Nenhum ponto marcado.'
          : longe
            ? `Atenção: o ponto está longe de ${MUNICIPIO.nome}. Confira se é o local certo.`
            : 'Ponto marcado. Toque em outro lugar para corrigir.'}
      </p>
    </>
  )
}
