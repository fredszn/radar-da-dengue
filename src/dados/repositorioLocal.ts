import { AGENTE_DEMO } from '../config'
import { centroDaCelula } from '../dominio/geo'
import {
  estaPendente,
  type Andamento,
  type Denuncia,
  type Eliminacao,
  type FocoPublico,
  type NovaDenuncia,
  type Visita,
} from '../dominio/tipos'
import { gerarEliminacoes, gerarExemplos } from './exemplos'
import type { Repositorio } from './repositorio'

const CHAVE = 'radar-dengue:denuncias'
const CHAVE_ELIMINACOES = 'radar-dengue:eliminacoes'
const CHAVE_SESSAO = 'radar-dengue:agente'

/** Guarda os dados no navegador. Serve para desenvolver e demonstrar sem servidor. */
export class RepositorioLocal implements Repositorio {
  constructor(
    private dados: Storage,
    private sessao: Storage,
  ) {}

  async registrarDenuncia(nova: NovaDenuncia): Promise<string> {
    const denuncias = this.ler()
    const protocolo = gerarProtocolo()
    denuncias.push({
      ...nova,
      id: protocolo,
      protocolo,
      status: 'aberta',
      criadaEm: new Date().toISOString(),
      visitas: [],
    })
    this.gravar(CHAVE, denuncias)
    return protocolo
  }

  async consultarProtocolo(protocolo: string): Promise<Andamento | null> {
    const d = this.ler().find((x) => x.protocolo === normalizarProtocolo(protocolo))
    if (!d) return null
    return {
      protocolo: d.protocolo,
      tipo: d.tipo,
      larvas: d.larvas,
      status: d.status,
      criadaEm: d.criadaEm,
      visitas: d.visitas.map(({ resultado, data }) => ({ resultado, data })),
    }
  }

  async listarFocosPublicos(): Promise<FocoPublico[]> {
    return this.ler()
      .filter(estaPendente)
      .map(({ tipo, larvas, criadaEm, local }) => ({
        tipo,
        larvas,
        criadaEm,
        local: centroDaCelula(local),
      }))
  }

  async registrarEliminacao(nova: Omit<Eliminacao, 'data'>): Promise<void> {
    this.gravar(CHAVE_ELIMINACOES, [...this.lerEliminacoes(), { ...nova, data: new Date().toISOString() }])
  }

  async listarEliminacoes(): Promise<Eliminacao[]> {
    return this.lerEliminacoes().map((e) => ({ ...e, local: e.local && centroDaCelula(e.local) }))
  }

  /** O navegador dispara "storage" só nas outras abas, nunca na que gravou. */
  aoMudar(avisar: () => void): () => void {
    const aoGravar = (e: StorageEvent) => {
      if (e.key === CHAVE || e.key === CHAVE_ELIMINACOES) avisar()
    }
    window.addEventListener('storage', aoGravar)
    return () => window.removeEventListener('storage', aoGravar)
  }

  async entrar(email: string, senha: string): Promise<void> {
    if (email.trim().toLowerCase() !== AGENTE_DEMO.email || senha !== AGENTE_DEMO.senha) {
      throw new Error('E-mail ou senha incorretos.')
    }
    this.sessao.setItem(CHAVE_SESSAO, 'sim')
  }

  async sair(): Promise<void> {
    this.sessao.removeItem(CHAVE_SESSAO)
  }

  async estaLogado(): Promise<boolean> {
    return this.sessao.getItem(CHAVE_SESSAO) === 'sim'
  }

  async listarDenuncias(): Promise<Denuncia[]> {
    await this.exigirLogin()
    return this.ler()
  }

  async registrarVisita(id: string, visita: Omit<Visita, 'data'>): Promise<void> {
    await this.exigirLogin()
    const denuncias = this.ler()
    const d = denuncias.find((x) => x.id === id)
    if (!d) throw new Error('Denúncia não encontrada.')
    if (!estaPendente(d)) throw new Error('Esta denúncia já foi encerrada.')
    d.visitas.push({ ...visita, data: new Date().toISOString() })
    d.status = visita.resultado
    this.gravar(CHAVE, denuncias)
  }

  restaurarExemplos(): void {
    this.gravar(CHAVE, gerarExemplos(new Date()))
    this.gravar(CHAVE_ELIMINACOES, gerarEliminacoes(new Date()))
  }

  private async exigirLogin() {
    if (!(await this.estaLogado())) throw new Error('Entre como agente para continuar.')
  }

  private ler = () => this.lerLista(CHAVE, gerarExemplos)
  private lerEliminacoes = () => this.lerLista(CHAVE_ELIMINACOES, gerarEliminacoes)

  /** No primeiro acesso, grava e devolve os exemplos. */
  private lerLista<T>(chave: string, exemplos: (agora: Date) => T[]): T[] {
    const texto = this.dados.getItem(chave)
    if (texto) return JSON.parse(texto) as T[]
    const iniciais = exemplos(new Date())
    this.gravar(chave, iniciais)
    return iniciais
  }

  private gravar(chave: string, itens: unknown[]) {
    try {
      this.dados.setItem(chave, JSON.stringify(itens))
    } catch {
      throw new Error('O armazenamento deste navegador está cheio. Restaure os dados de exemplo.')
    }
  }
}

/** Aceita o protocolo com espaços, minúsculas ou sem o prefixo. */
export function normalizarProtocolo(texto: string): string {
  const codigo = texto.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return `RD-${codigo.length > 6 ? codigo.replace(/^RD/, '') : codigo}`
}

/** Seis caracteres sorteados, sem os que se confundem (0/O, 1/I). */
export function gerarProtocolo(): string {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 32 símbolos: o resto da divisão é uniforme
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return `RD-${Array.from(bytes, (b) => letras[b % letras.length]).join('')}`
}
