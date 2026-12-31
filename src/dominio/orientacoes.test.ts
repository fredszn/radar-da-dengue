import { expect, it } from 'vitest'
import { ORIENTACOES } from './orientacoes'
import { TIPOS, type TipoFoco } from './tipos'

it('todo tipo de foco tem passos, limite de segurança e fonte com link', () => {
  for (const tipo of Object.keys(TIPOS) as TipoFoco[]) {
    const o = ORIENTACOES[tipo]
    expect(o.passos.length).toBeGreaterThan(0)
    expect(o.pedirVisitaSe).not.toBe('')
    expect(o.fontes.every((f) => f.link.startsWith('https://'))).toBe(true)
    expect(o.fontes.length).toBeGreaterThan(0)
  }
})
