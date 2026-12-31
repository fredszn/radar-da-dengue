import { describe, expect, it } from 'vitest'
import { avaliarSemana, chaveDaSemana, TAREFAS } from './alerta'

const semana = (mm: number[], recenteMm = 0) =>
  avaliarSemana({ recenteMm, previsao: mm.map((v, i) => ({ data: `2027-01-0${i + 1}`, mm: v })) })

describe('alerta da semana', () => {
  it('pede atenção com 3 dias de chuva ou 30 mm no total', () => {
    expect(semana([1, 0, 5, 0, 2, 0, 0])).toMatchObject({
      nivel: 'atencao',
      titulo: 'Atenção: deve chover em 3 dos próximos 7 dias',
    })
    expect(semana([30, 0, 0, 0, 0, 0, 0]).nivel).toBe('atencao')
  })
  it('pede cuidado com pouca chuva prevista ou chuva recente', () => {
    expect(semana([0, 0, 8, 0, 0, 0, 0]).nivel).toBe('cuidado')
    expect(semana([0, 0, 0, 0, 0, 0, 0], 10).titulo).toBe('Cuidado: choveu nos últimos dias')
  })
  it('garoa abaixo de 1 mm não conta como chuva', () => {
    expect(semana([0.9, 0.5, 0.9, 0, 0.3, 0, 0], 9).nivel).toBe('calma')
  })
  it('nunca fala em surto, epidemia ou casos', () => {
    const textos = [semana([9, 9, 9, 9, 9, 9, 9]), semana([2, 0, 0, 0, 0, 0, 0]), semana([0, 0, 0, 0, 0, 0, 0])]
    for (const a of textos) expect(`${a.titulo} ${a.texto}`).not.toMatch(/surto|epidemia|casos/i)
  })
})

it('a semana vai de segunda a domingo, inclusive na virada do ano', () => {
  expect(chaveDaSemana(new Date(2027, 0, 3, 23))).toBe('2026-12-28') // domingo
  expect(chaveDaSemana(new Date(2027, 0, 4, 0))).toBe('2027-01-04') // segunda
})

it('as tarefas têm identificadores únicos', () => {
  const ids = TAREFAS.flatMap((g) => g.itens.map((t) => t.id))
  expect(new Set(ids).size).toBe(ids.length)
})
