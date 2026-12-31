import { describe, expect, it } from 'vitest'
import { centroDaCelula, distanciaMetros } from './geo'
import { calcularPrazo, calcularPrioridade, nivelDe, ordenarPorPrioridade, PESOS } from './prioridade'
import { TIPOS, type FocoPublico } from './tipos'

const agora = new Date('2027-01-02T12:00:00Z')
const ha = (dias: number) => new Date(agora.getTime() - dias * 86_400_000).toISOString()
const foco = (parcial: Partial<FocoPublico> = {}): FocoPublico => ({
  tipo: 'pneu',
  larvas: false,
  criadaEm: ha(0),
  local: { lat: -4.27, lng: -41.78 },
  ...parcial,
})
const pontos = (f: FocoPublico, nome: string, outros: FocoPublico[] = [], chuva: number | null = 0) =>
  calcularPrioridade(f, [f, ...outros], chuva, agora).partes.find((p) => p.nome === nome)!.pontos

describe('contagem regressiva', () => {
  it('começa em 7 dias e diminui com a espera', () => {
    expect(calcularPrazo(foco(), agora).diasRestantes).toBe(7)
    expect(calcularPrazo(foco({ criadaEm: ha(3) }), agora).diasRestantes).toBe(4)
  })
  it('desconta 2 dias quando há larvas', () => {
    expect(calcularPrazo(foco({ larvas: true }), agora).diasRestantes).toBe(5)
  })
  it('vence exatamente no sétimo dia', () => {
    expect(calcularPrazo(foco({ criadaEm: ha(6.9) }), agora).vencido).toBe(false)
    expect(calcularPrazo(foco({ criadaEm: ha(7) }), agora).vencido).toBe(true)
  })
})

describe('pontuação', () => {
  it('os pesos somam 100 e nenhum tipo passa do máximo', () => {
    expect(Object.values(PESOS).reduce((a, b) => a + b)).toBe(100)
    expect(Math.max(...Object.values(TIPOS).map((t) => t.pontos))).toBe(PESOS.tipo)
  })
  it('foco quase no prazo vale mais que foco novo e que foco vencido', () => {
    const quase = pontos(foco({ criadaEm: ha(6) }), 'Prazo')
    expect(quase).toBeGreaterThan(pontos(foco(), 'Prazo'))
    expect(quase).toBeGreaterThan(pontos(foco({ criadaEm: ha(10) }), 'Prazo'))
  })
  it('chuva só conta para recipientes que dependem dela', () => {
    expect(pontos(foco({ tipo: 'pneu' }), 'Chuva', [], 60)).toBe(10)
    expect(pontos(foco({ tipo: 'pneu' }), 'Chuva', [], 15)).toBe(5)
    expect(pontos(foco({ tipo: 'caixa' }), 'Chuva', [], 60)).toBe(0)
    expect(pontos(foco({ tipo: 'pneu' }), 'Chuva', [], null)).toBe(0)
  })
  it('conta vizinhos em até 150 m, com teto de 15 pontos', () => {
    const perto = foco({ local: { lat: -4.271, lng: -41.78 } }) // cerca de 111 m
    const longe = foco({ local: { lat: -4.28, lng: -41.78 } })
    expect(pontos(foco(), 'Vizinhança', [perto, longe])).toBe(5)
    expect(pontos(foco(), 'Vizinhança', Array.from({ length: 5 }, () => ({ ...perto })))).toBe(15)
  })
  it('classifica os níveis nos limites', () => {
    expect([39, 40, 64, 65].map(nivelDe)).toEqual(['baixa', 'media', 'media', 'alta'])
  })
  it('ordena da maior para a menor prioridade', () => {
    const lista = [foco(), foco({ criadaEm: ha(4), larvas: true }), foco({ criadaEm: ha(3) })].map((f) => ({
      prioridade: calcularPrioridade(f, [], 0, agora),
    }))
    const totais = ordenarPorPrioridade(lista).map((x) => x.prioridade.total)
    expect(totais).toEqual([...totais].sort((a, b) => b - a))
  })
})

describe('localização', () => {
  it('mede distâncias em metros', () => {
    expect(distanciaMetros({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111_195, -1)
  })
  it('esconde o ponto exato: vizinhos da mesma quadra ficam iguais', () => {
    const a = centroDaCelula({ lat: -4.2711, lng: -41.7811 })
    expect(a).toEqual(centroDaCelula({ lat: -4.2718, lng: -41.7818 }))
    expect(a).toEqual({ lat: -4.271, lng: -41.781 })
  })
})
