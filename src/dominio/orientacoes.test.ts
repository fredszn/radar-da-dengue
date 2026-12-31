import { expect, it } from 'vitest'
import { ORIENTACOES, type TipoComGuia } from './orientacoes'
import { TIPOS } from './tipos'

it('todo tipo conhecido tem passos, limite de segurança e fonte com link', () => {
  const tipos = Object.keys(TIPOS).filter((t) => t !== 'outro') as TipoComGuia[]
  for (const tipo of tipos) {
    const o = ORIENTACOES[tipo]
    expect(o.passos.length).toBeGreaterThan(0)
    expect(o.pedirVisitaSe).not.toBe('')
    expect(o.fontes.every((f) => f.link.startsWith('https://'))).toBe(true)
    expect(o.fontes.length).toBeGreaterThan(0)
  }
})
