export interface Coordenada {
  lat: number
  lng: number
}

export type TipoFoco = 'caixa' | 'pneu' | 'lixo' | 'terreno' | 'vaso' | 'calha' | 'balde' | 'outro'

/**
 * aberta:     aguardando a primeira visita
 * retorno:    o agente foi, mas não conseguiu vistoriar (imóvel fechado, por exemplo)
 * resolvida:  o foco foi eliminado
 * descartada: o agente vistoriou e não encontrou foco
 */
export type Status = 'aberta' | 'retorno' | 'resolvida' | 'descartada'

export interface Visita {
  resultado: Exclude<Status, 'aberta'>
  observacao: string
  data: string
}

export interface Denuncia {
  id: string
  protocolo: string
  tipo: TipoFoco
  larvas: boolean
  descricao: string
  referencia: string
  local: Coordenada
  /** Imagem JPEG em data URL. */
  foto: string | null
  status: Status
  criadaEm: string
  visitas: Visita[]
}

export type NovaDenuncia = Pick<
  Denuncia,
  'tipo' | 'larvas' | 'descricao' | 'referencia' | 'local' | 'foto'
>

/** O que qualquer pessoa com o protocolo pode ver: sem local, foto ou observações do agente. */
export interface Andamento {
  protocolo: string
  tipo: TipoFoco
  larvas: boolean
  status: Status
  criadaEm: string
  visitas: Pick<Visita, 'resultado' | 'data'>[]
}

/** Foco simples que o próprio morador eliminou. Não passa pela fila do agente. */
export interface Eliminacao {
  tipo: TipoFoco
  data: string
  /** Opcional, para o registro ser rápido. */
  local: Coordenada | null
}

/** O que aparece no mapa público: o local é arredondado para não apontar uma casa. */
export type FocoPublico = Pick<Denuncia, 'tipo' | 'larvas' | 'criadaEm' | 'local'>

export const TIPOS: Record<TipoFoco, { nome: string; pontos: number; dependeDeChuva: boolean }> = {
  caixa: { nome: "Caixa d'água ou tambor", pontos: 20, dependeDeChuva: false },
  pneu: { nome: 'Pneu', pontos: 18, dependeDeChuva: true },
  lixo: { nome: 'Lixo ou entulho', pontos: 15, dependeDeChuva: true },
  terreno: { nome: 'Terreno baldio', pontos: 12, dependeDeChuva: true },
  calha: { nome: 'Calha ou laje', pontos: 10, dependeDeChuva: true },
  vaso: { nome: 'Vaso de planta', pontos: 10, dependeDeChuva: false },
  balde: { nome: 'Balde ou bebedouro', pontos: 10, dependeDeChuva: true },
  outro: { nome: 'Outro', pontos: 8, dependeDeChuva: false },
}

export const NOMES_STATUS: Record<Status, string> = {
  aberta: 'Aguardando visita',
  retorno: 'Precisa de nova visita',
  resolvida: 'Foco eliminado',
  descartada: 'Foco não encontrado',
}

export const estaPendente = (d: { status: Status }) => d.status === 'aberta' || d.status === 'retorno'
