import type { Coordenada } from './tipos'

/** Distância em metros entre dois pontos (fórmula de Haversine). */
export function distanciaMetros(a: Coordenada, b: Coordenada): number {
  const rad = (graus: number) => (graus * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h))
}

/** Lado de cada quadra do mapa público, em graus: 0,002° são cerca de 220 metros. */
export const LADO_CELULA = 0.002

/** Troca o ponto exato pelo centro da célula em que ele está, para proteger o endereço. */
export function centroDaCelula(p: Coordenada): Coordenada {
  const centro = (v: number) => Number(((Math.floor(v / LADO_CELULA) + 0.5) * LADO_CELULA).toFixed(4))
  return { lat: centro(p.lat), lng: centro(p.lng) }
}
