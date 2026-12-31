import { CARTILHA, DICAS_2024, type Fonte } from './orientacoes'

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

/** A partir de 1 mm no dia, contamos como dia de chuva. */
export const CHUVA_MINIMA_MM = 1

/** Limites escolhidos por este projeto. Não são uma norma de saúde. */
const DIAS_PARA_ATENCAO = 3
const TOTAL_PARA_ATENCAO_MM = 30
const RECENTE_PARA_CUIDADO_MM = 10

export type NivelAlerta = 'atencao' | 'cuidado' | 'calma'

export interface Alerta {
  nivel: NivelAlerta
  titulo: string
  texto: string
}

export const vaiChover = (dia: DiaPrevisto) => dia.mm >= CHUVA_MINIMA_MM

/** Fala das condições para o mosquito. Não prevê casos de dengue. */
export function avaliarSemana({ previsao, recenteMm }: Clima): Alerta {
  const dias = previsao.filter(vaiChover).length
  const total = previsao.reduce((soma, d) => soma + d.mm, 0)
  const previsto = `deve chover em ${dias} dos próximos ${previsao.length} dias`
  const texto = 'A chuva enche o que está aberto. Água parada ajuda o mosquito a nascer.'

  if (dias >= DIAS_PARA_ATENCAO || total >= TOTAL_PARA_ATENCAO_MM) {
    return { nivel: 'atencao', titulo: `Atenção: ${previsto}`, texto }
  }
  if (dias > 0) return { nivel: 'cuidado', titulo: `Cuidado: ${previsto}`, texto }
  if (recenteMm >= RECENTE_PARA_CUIDADO_MM) {
    return {
      nivel: 'cuidado',
      titulo: 'Cuidado: choveu nos últimos dias',
      texto: 'Procure água parada em casa e jogue fora.',
    }
  }
  return {
    nivel: 'calma',
    titulo: 'Pouca chuva nesta semana',
    texto: 'Cuide da água guardada em caixas e tambores. O mosquito também nasce nela.',
  }
}

export interface Tarefa {
  id: string
  texto: string
}

export const TAREFAS: { titulo: string; itens: Tarefa[] }[] = [
  {
    titulo: 'Antes da chuva',
    itens: [
      { id: 'caixa', texto: "Tampar a caixa d'água e os tambores" },
      { id: 'pneus', texto: 'Guardar os pneus em lugar coberto' },
      { id: 'baldes', texto: 'Guardar baldes e bacias longe da chuva' },
      { id: 'lixo', texto: 'Amarrar bem os sacos de lixo' },
    ],
  },
  {
    titulo: 'Depois da chuva',
    itens: [
      { id: 'agua', texto: 'Jogar fora a água de potes, garrafas e vasos' },
      { id: 'pratos', texto: 'Colocar areia nos pratos das plantas' },
      { id: 'laje', texto: 'Olhar se ficou água no quintal ou na laje' },
    ],
  },
]

export const FONTES_TAREFAS: Fonte[] = [CARTILHA, DICAS_2024]

/** Data da segunda-feira da semana. A lista de tarefas recomeça a cada semana. */
export function chaveDaSemana(agora: Date): string {
  const segunda = new Date(agora)
  segunda.setDate(agora.getDate() - ((agora.getDay() + 6) % 7))
  const doisDigitos = (n: number) => String(n).padStart(2, '0')
  return `${segunda.getFullYear()}-${doisDigitos(segunda.getMonth() + 1)}-${doisDigitos(segunda.getDate())}`
}
