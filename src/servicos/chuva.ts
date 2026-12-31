import { MUNICIPIO } from '../config'

export interface RespostaChuva {
  daily?: { precipitation_sum?: (number | null)[] }
}

/** Soma a chuva dos dias recebidos. Devolve null se a resposta não tiver dados. */
export function somarChuva(resposta: RespostaChuva): number | null {
  const dias = resposta.daily?.precipitation_sum?.filter((v): v is number => typeof v === 'number')
  if (!dias?.length) return null
  return dias.reduce((soma, mm) => soma + mm, 0)
}

let emCache: Promise<number | null> | null = null

/** Chuva acumulada nos últimos 7 dias (Open-Meteo, gratuito e sem chave para uso não comercial). */
export function buscarChuva(): Promise<number | null> {
  emCache ??= consultar()
  return emCache
}

async function consultar(): Promise<number | null> {
  const { lat, lng } = MUNICIPIO.centro
  const parametros = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    daily: 'precipitation_sum',
    past_days: '6', // seis dias anteriores + hoje = 7
    forecast_days: '1',
    timezone: MUNICIPIO.fusoHorario,
  })
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${parametros}`, {
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return somarChuva((await r.json()) as RespostaChuva)
  } catch {
    emCache = null // permite tentar de novo na próxima tela
    return null
  }
}
