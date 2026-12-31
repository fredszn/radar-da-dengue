import { beforeEach, describe, expect, it } from 'vitest'
import { AGENTE_DEMO } from '../config'
import { calcularIndicadores } from '../dominio/indicadores'
import type { NovaDenuncia } from '../dominio/tipos'
import { somarChuva } from '../servicos/chuva'
import { gerarProtocolo, normalizarProtocolo, RepositorioLocal } from './repositorioLocal'

class Memoria implements Storage {
  private m = new Map<string, string>()
  get length() { return this.m.size }
  clear() { this.m.clear() }
  getItem(k: string) { return this.m.get(k) ?? null }
  key(i: number) { return [...this.m.keys()][i] ?? null }
  removeItem(k: string) { this.m.delete(k) }
  setItem(k: string, v: string) { this.m.set(k, v) }
}

const nova: NovaDenuncia = {
  tipo: 'pneu',
  larvas: true,
  descricao: 'teste',
  referencia: 'perto da praça',
  local: { lat: -4.27123, lng: -41.78123 },
  foto: 'data:image/jpeg;base64,AAAA',
}

let repo: RepositorioLocal
const entrar = () => repo.entrar(AGENTE_DEMO.email, AGENTE_DEMO.senha)
beforeEach(() => {
  repo = new RepositorioLocal(new Memoria(), new Memoria())
})

describe('repositório local', () => {
  it('registra a denúncia e acompanha pelo protocolo até o fim', async () => {
    const protocolo = await repo.registrarDenuncia(nova)
    expect((await repo.consultarProtocolo(protocolo))?.status).toBe('aberta')

    await entrar()
    const { id } = (await repo.listarDenuncias()).find((d) => d.protocolo === protocolo)!
    await repo.registrarVisita(id, { resultado: 'retorno', observacao: 'fechado' })
    await repo.registrarVisita(id, { resultado: 'resolvida', observacao: 'ok' })

    const andamento = await repo.consultarProtocolo(protocolo.toLowerCase())
    expect(andamento?.status).toBe('resolvida')
    expect(andamento?.visitas.map((v) => v.resultado)).toEqual(['retorno', 'resolvida'])
    await expect(repo.registrarVisita(id, { resultado: 'retorno', observacao: '' })).rejects.toThrow('encerrada')
  })

  it('não expõe local, foto nem observações ao público', async () => {
    const protocolo = await repo.registrarDenuncia(nova)
    const andamento = await repo.consultarProtocolo(protocolo)
    expect(Object.keys(andamento!).sort()).toEqual(['criadaEm', 'larvas', 'protocolo', 'status', 'tipo', 'visitas'])
    const publico = (await repo.listarFocosPublicos()).at(-1)!
    expect(publico.local).not.toEqual(nova.local)
    expect(Object.keys(publico).sort()).toEqual(['criadaEm', 'larvas', 'local', 'tipo'])
  })

  it('exige login para ver e atender denúncias', async () => {
    await expect(repo.listarDenuncias()).rejects.toThrow('Entre como agente')
    await expect(repo.registrarVisita('exemplo-1', { resultado: 'resolvida', observacao: '' })).rejects.toThrow()
    await expect(repo.entrar(AGENTE_DEMO.email, 'errada')).rejects.toThrow('incorretos')
    await entrar()
    expect((await repo.listarDenuncias()).length).toBeGreaterThan(0)
  })

  it('registra foco eliminado pelo morador sem criar denúncia', async () => {
    const focos = (await repo.listarFocosPublicos()).length
    const antes = (await repo.listarEliminacoes()).length
    await repo.registrarEliminacao({ tipo: 'vaso', local: null })
    await repo.registrarEliminacao({ tipo: 'pneu', local: nova.local })

    const lista = await repo.listarEliminacoes()
    expect(lista.length).toBe(antes + 2)
    expect(lista.at(-2)?.local).toBeNull()
    expect(lista.at(-1)?.local).toEqual({ lat: -4.271, lng: -41.781 }) // centro da quadra
    expect((await repo.listarFocosPublicos()).length).toBe(focos)
  })

  it('protocolo inexistente devolve null', async () => {
    expect(await repo.consultarProtocolo('RD-ZZZZZZ')).toBeNull()
  })

  it('calcula os indicadores a partir dos exemplos', async () => {
    await entrar()
    const r = calcularIndicadores(await repo.listarDenuncias(), new Date())
    expect(r).toEqual({ pendentes: 9, vencidos: 1, eliminados: 3, aTempo: 2 })
  })
})

it('normaliza protocolos digitados de formas diferentes', () => {
  for (const t of ['RD-AB23CD', 'rd ab23cd', 'ab23cd', ' RD-ab23cd ']) expect(normalizarProtocolo(t)).toBe('RD-AB23CD')
  // Código que por acaso começa com RD, digitado sem o prefixo
  expect(normalizarProtocolo('RDAB23')).toBe('RD-RDAB23')
  expect(gerarProtocolo()).toMatch(/^RD-[A-HJ-NP-Z2-9]{6}$/)
})

it('soma a chuva e reconhece resposta sem dados', () => {
  expect(somarChuva({ daily: { precipitation_sum: [1.5, null, 3] } })).toBe(4.5)
  expect(somarChuva({})).toBeNull()
})
