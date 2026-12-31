import { distanciaMetros } from './geo'
import { TIPOS, type FocoPublico } from './tipos'

const DIA_MS = 24 * 60 * 60 * 1000

/**
 * Do ovo ao adulto, o Aedes aegypti leva de 7 a 10 dias (Fiocruz/IOC).
 * Usamos o menor valor: é melhor o agente chegar cedo do que tarde.
 */
export const CICLO_DIAS = 7

/** Se o morador já viu larvas, parte do ciclo passou. Estimativa do projeto. */
export const DIAS_JA_PASSADOS_COM_LARVAS = 2

/** Pesos da pontuação. São uma escolha do projeto e somam 100. */
export const PESOS = { prazo: 40, tipo: 20, larvas: 15, vizinhanca: 15, chuva: 10 }

/** Depois do prazo, o mosquito já pode ter nascido, mas o criadouro continua ativo. */
const PONTOS_PRAZO_VENCIDO = 25
const RAIO_VIZINHANCA_M = 150
const PONTOS_POR_VIZINHO = 5
const CHUVA_MAXIMA_MM = 30

export type Nivel = 'alta' | 'media' | 'baixa'

export interface Prazo {
  /** Idade estimada do foco em dias, contando o que passou antes da denúncia. */
  idadeDias: number
  /** Dias até o possível nascimento de mosquitos. Negativo quando o prazo venceu. */
  diasRestantes: number
  vencido: boolean
}

export interface Prioridade {
  total: number
  nivel: Nivel
  prazo: Prazo
  partes: { nome: string; pontos: number; maximo: number; motivo: string }[]
}

export function calcularPrazo(foco: Pick<FocoPublico, 'larvas' | 'criadaEm'>, agora: Date): Prazo {
  const espera = Math.max(0, (agora.getTime() - new Date(foco.criadaEm).getTime()) / DIA_MS)
  const idadeDias = espera + (foco.larvas ? DIAS_JA_PASSADOS_COM_LARVAS : 0)
  const diasRestantes = CICLO_DIAS - idadeDias
  return { idadeDias, diasRestantes, vencido: diasRestantes <= 0 }
}

/**
 * Pontua um foco de 0 a 100.
 * `pendentes` são os focos ainda sem solução; `chuvaMm` é a chuva dos últimos 7 dias
 * (null quando o serviço de clima não respondeu).
 */
export function calcularPrioridade(
  foco: FocoPublico,
  pendentes: FocoPublico[],
  chuvaMm: number | null,
  agora: Date,
): Prioridade {
  const prazo = calcularPrazo(foco, agora)
  const tipo = TIPOS[foco.tipo]

  const pontosPrazo = prazo.vencido
    ? PONTOS_PRAZO_VENCIDO
    : Math.round(PESOS.prazo * (prazo.idadeDias / CICLO_DIAS))

  const vizinhos = pendentes.filter(
    (outro) => outro !== foco && distanciaMetros(outro.local, foco.local) <= RAIO_VIZINHANCA_M,
  ).length
  const pontosVizinhanca = Math.min(PESOS.vizinhanca, vizinhos * PONTOS_POR_VIZINHO)

  const chuvaConta = tipo.dependeDeChuva && chuvaMm !== null
  const pontosChuva = chuvaConta
    ? Math.round(PESOS.chuva * Math.min(1, chuvaMm / CHUVA_MAXIMA_MM))
    : 0

  const partes = [
    {
      nome: 'Prazo',
      pontos: pontosPrazo,
      maximo: PESOS.prazo,
      motivo: prazo.vencido ? 'prazo vencido, criadouro ainda ativo' : textoPrazo(prazo).toLowerCase(),
    },
    { nome: 'Tipo de foco', pontos: tipo.pontos, maximo: PESOS.tipo, motivo: tipo.nome },
    {
      nome: 'Larvas',
      pontos: foco.larvas ? PESOS.larvas : 0,
      maximo: PESOS.larvas,
      motivo: foco.larvas ? 'vistas pelo morador' : 'não relatadas',
    },
    {
      nome: 'Vizinhança',
      pontos: pontosVizinhanca,
      maximo: PESOS.vizinhanca,
      motivo: `${vizinhos} ${vizinhos === 1 ? 'outro foco' : 'outros focos'} em ${RAIO_VIZINHANCA_M} m`,
    },
    {
      nome: 'Chuva',
      pontos: pontosChuva,
      maximo: PESOS.chuva,
      motivo: !tipo.dependeDeChuva
        ? 'não influencia este tipo'
        : chuvaMm === null
          ? 'dado indisponível'
          : `${chuvaMm.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mm em 7 dias`,
    },
  ]
  const total = partes.reduce((soma, p) => soma + p.pontos, 0)
  return { total, nivel: nivelDe(total), prazo, partes }
}

export function nivelDe(total: number): Nivel {
  if (total >= 65) return 'alta'
  if (total >= 40) return 'media'
  return 'baixa'
}

export const NOMES_NIVEL: Record<Nivel, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' }

export function textoPrazo(prazo: Prazo): string {
  if (prazo.vencido) return 'Prazo vencido'
  const dias = Math.ceil(prazo.diasRestantes)
  if (dias === 1) return 'Menos de 1 dia para agir'
  return `Até ${dias} dias para agir`
}

/** Maior pontuação primeiro. No empate, quem tem menos tempo restante. */
export function ordenarPorPrioridade<T extends { prioridade: Prioridade }>(itens: T[]): T[] {
  return [...itens].sort(
    (a, b) =>
      b.prioridade.total - a.prioridade.total ||
      a.prioridade.prazo.diasRestantes - b.prioridade.prazo.diasRestantes,
  )
}
