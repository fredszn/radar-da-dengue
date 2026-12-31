import { MUNICIPIO } from '../config'

export interface DiaPrevisto {
  /** AAAA-MM-DD, no fuso do município. */
  data: string
  mm: number
}

export interface Clima {
  /** Chuva dos últimos 7 dias, contando hoje. */
  recenteMm: number
  /** Hoje e os 6 dias seguintes. */
  previsao: DiaPrevisto[]
}

export interface RespostaClima {
  daily?: { time?: string[]; precipitation_sum?: (number | null)[] }
}

const DIAS_PASSADOS = 6
const DIAS_PREVISTOS = 7

/** Separa a resposta em chuva recente e previsão. Devolve null se faltar algum dado da previsão. */
export function interpretarClima({ daily }: RespostaClima): Clima | null {
  const datas = daily?.time ?? []
  const chuva = daily?.precipitation_sum ?? []
  const previsao: DiaPrevisto[] = []
  for (let i = DIAS_PASSADOS; i < DIAS_PASSADOS + DIAS_PREVISTOS; i++) {
    const data = datas[i]
    const mm = chuva[i]
    if (!data || typeof mm !== 'number') return null
    previsao.push({ data, mm })
  }
  const recenteMm = chuva.slice(0, DIAS_PASSADOS + 1).reduce<number>((soma, mm) => soma + (mm ?? 0), 0)
  return { recenteMm, previsao }
}

let emCache: Promise<Clima | null> | null = null

/** Open-Meteo: gratuito e sem chave para uso não comercial. Devolve null se o serviço falhar. */
export function buscarClima(): Promise<Clima | null> {
  emCache ??= consultar()
  return emCache
}

async function consultar(): Promise<Clima | null> {
  const { lat, lng } = MUNICIPIO.centro
  const parametros = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    daily: 'precipitation_sum',
    past_days: String(DIAS_PASSADOS),
    forecast_days: String(DIAS_PREVISTOS),
    timezone: MUNICIPIO.fusoHorario,
  })
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?${parametros}`, {
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const clima = interpretarClima((await r.json()) as RespostaClima)
    if (!clima) emCache = null
    return clima
  } catch {
    emCache = null // permite tentar de novo na próxima tela
    return null
  }
}
