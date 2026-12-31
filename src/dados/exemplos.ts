import { MUNICIPIO } from '../config'
import type { Coordenada, Denuncia, Eliminacao, Status, TipoFoco, Visita } from '../dominio/tipos'

/** Denúncias FICTÍCIAS. Os pontos são deslocamentos a partir do centro, não endereços reais. */
interface Exemplo {
  tipo: TipoFoco
  larvas?: boolean
  dias: number
  /** Deslocamento em metros: norte e leste. */
  norte: number
  leste: number
  descricao: string
  visita?: { resultado: Exclude<Status, 'aberta'>; dias: number; observacao: string }
}

const EXEMPLOS: Exemplo[] = [
  { tipo: 'pneu', larvas: true, dias: 4.3, norte: 620, leste: 540, descricao: 'Pilha de pneus com água no quintal.' },
  { tipo: 'lixo', dias: 3.1, norte: 690, leste: 600, descricao: 'Entulho com latas e garrafas.' },
  { tipo: 'terreno', larvas: true, dias: 2.4, norte: 560, leste: 610, descricao: 'Terreno com mato e água parada.' },
  { tipo: 'caixa', larvas: true, dias: 3.6, norte: -480, leste: -310, descricao: "Caixa d'água sem tampa." },
  { tipo: 'caixa', dias: 1.2, norte: -900, leste: 420, descricao: 'Tambor destampado na calçada.' },
  { tipo: 'pneu', dias: 9.5, norte: 180, leste: -760, descricao: 'Pneus velhos perto de uma oficina.' },
  { tipo: 'vaso', dias: 0.6, norte: -140, leste: 260, descricao: 'Vasos com água em imóvel fechado.' },
  { tipo: 'calha', dias: 5.2, norte: 980, leste: -240, descricao: 'Calha entupida em imóvel fechado.', visita: { resultado: 'retorno', dias: 2, observacao: 'Imóvel fechado. Voltar pela manhã.' } },
  { tipo: 'lixo', dias: 2.0, norte: -620, leste: 930, descricao: 'Lixo acumulado depois da chuva.' },
  { tipo: 'pneu', dias: 8, norte: 300, leste: 220, descricao: 'Pneu usado como balanço.', visita: { resultado: 'resolvida', dias: 5, observacao: 'Pneu recolhido.' } },
  { tipo: 'caixa', larvas: true, dias: 12, norte: -250, leste: -820, descricao: 'Cisterna com larvas.', visita: { resultado: 'resolvida', dias: 9, observacao: 'Larvicida aplicado e tampa instalada.' } },
  { tipo: 'terreno', dias: 15, norte: 860, leste: 330, descricao: 'Terreno alagado.', visita: { resultado: 'resolvida', dias: 6, observacao: 'Terreno limpo pelo dono.' } },
  { tipo: 'balde', dias: 6, norte: -720, leste: 120, descricao: 'Bebedouro de animal.', visita: { resultado: 'descartada', dias: 4, observacao: 'Água trocada todo dia, sem foco.' } },
]

const ELIMINACOES: Pick<Exemplo, 'tipo' | 'dias' | 'norte' | 'leste'>[] = [
  { tipo: 'vaso', dias: 1, norte: 420, leste: -420 },
  { tipo: 'balde', dias: 2, norte: -350, leste: 700 },
  { tipo: 'vaso', dias: 3, norte: 640, leste: 560 },
  { tipo: 'calha', dias: 5, norte: -1050, leste: -200 },
]

const METROS_POR_GRAU = 111_320

function deslocar(norte: number, leste: number): Coordenada {
  const { lat, lng } = MUNICIPIO.centro
  return {
    lat: lat + norte / METROS_POR_GRAU,
    lng: lng + leste / (METROS_POR_GRAU * Math.cos((lat * Math.PI) / 180)),
  }
}

const diasAntes = (agora: Date, dias: number) => new Date(agora.getTime() - dias * 86_400_000).toISOString()

export function gerarEliminacoes(agora: Date): Eliminacao[] {
  return ELIMINACOES.map(({ tipo, dias, norte, leste }) => ({
    tipo,
    data: diasAntes(agora, dias),
    local: deslocar(norte, leste),
  }))
}

export function gerarExemplos(agora: Date): Denuncia[] {
  return EXEMPLOS.map((e, i) => {
    const visitas: Visita[] = e.visita
      ? [{ resultado: e.visita.resultado, observacao: e.visita.observacao, data: diasAntes(agora, e.visita.dias) }]
      : []
    return {
      id: `exemplo-${i + 1}`,
      protocolo: `RD-DEMO${String(i + 1).padStart(2, '0')}`,
      tipo: e.tipo,
      larvas: e.larvas ?? false,
      descricao: e.descricao,
      referencia: 'Exemplo fictício',
      local: deslocar(e.norte, e.leste),
      foto: null,
      status: e.visita?.resultado ?? 'aberta',
      criadaEm: diasAntes(agora, e.dias),
      visitas,
    }
  })
}
