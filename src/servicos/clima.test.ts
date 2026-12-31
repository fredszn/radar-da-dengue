import { expect, it } from 'vitest'
import { interpretarClima } from './clima'

const time = Array.from({ length: 13 }, (_, i) => `2027-01-${String(i + 1).padStart(2, '0')}`)

it('separa os 7 dias recentes dos 7 previstos, com hoje nos dois', () => {
  const clima = interpretarClima({ daily: { time, precipitation_sum: [1, null, 0, 0, 0, 2, 4, 5, 0, 0, 0, 0, 6] } })
  expect(clima?.recenteMm).toBe(7)
  expect(clima?.previsao).toHaveLength(7)
  expect(clima?.previsao[0]).toEqual({ data: '2027-01-07', mm: 4 })
  expect(clima?.previsao.at(-1)).toEqual({ data: '2027-01-13', mm: 6 })
})

it('devolve null quando a previsão está incompleta', () => {
  expect(interpretarClima({})).toBeNull()
  expect(interpretarClima({ daily: { time, precipitation_sum: [1, 1, 1, 1, 1, 1, 1, null, 0, 0, 0, 0, 0] } })).toBeNull()
})
