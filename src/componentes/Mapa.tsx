import L from 'leaflet'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import { MUNICIPIO } from '../config'
import type { Coordenada } from '../dominio/tipos'

/** Mapa base do OpenStreetMap, centralizado no município. */
export function Mapa({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const [falhou, setFalhou] = useState(false)
  return (
    <div className={`mapa ${className}`}>
      <MapContainer center={MUNICIPIO.centro} zoom={MUNICIPIO.zoom} scrollWheelZoom>
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          attribution='&copy; colaboradores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          eventHandlers={{ tileerror: () => setFalhou(true), tileload: () => setFalhou(false) }}
        />
        {children}
      </MapContainer>
      {falhou && <p className="mapa-falha">O fundo do mapa não carregou. Confira sua internet.</p>}
    </div>
  )
}

/** Na primeira vez que houver pontos, ajusta o zoom para mostrar todos. */
export function EnquadrarPontos({ pontos }: { pontos: Coordenada[] }) {
  const mapa = useMap()
  const enquadrou = useRef(false)
  useEffect(() => {
    if (enquadrou.current || pontos.length === 0) return
    enquadrou.current = true
    mapa.fitBounds(L.latLngBounds(pontos), { padding: [36, 36], maxZoom: 16, animate: false })
  }, [mapa, pontos])
  return null
}

/** Marcador desenhado com CSS. `texto` deve ser sempre gerado pelo sistema, nunca pelo usuário. */
export const marcador = (classe: string, texto = '') =>
  L.divIcon({ className: `marcador ${classe}`, html: texto, iconSize: [30, 30], iconAnchor: [15, 15] })
