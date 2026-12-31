import type { Andamento, Denuncia, Eliminacao, FocoPublico, NovaDenuncia, Visita } from '../dominio/tipos'
import { RepositorioLocal } from './repositorioLocal'

/**
 * Contrato de acesso aos dados. As telas só conhecem esta interface, então trocar o
 * armazenamento local por um banco com servidor exige uma nova classe e a linha final daqui.
 */
export interface Repositorio {
  // Público
  registrarDenuncia(nova: NovaDenuncia): Promise<string>
  consultarProtocolo(protocolo: string): Promise<Andamento | null>
  listarFocosPublicos(): Promise<FocoPublico[]>
  registrarEliminacao(nova: Omit<Eliminacao, 'data'>): Promise<void>
  /** Com o local arredondado, como nos focos públicos. */
  listarEliminacoes(): Promise<Eliminacao[]>

  /** Avisa quando os dados mudam em outra aba. Devolve a função que cancela o aviso. */
  aoMudar(avisar: () => void): () => void

  // Somente agente
  entrar(email: string, senha: string): Promise<void>
  sair(): Promise<void>
  estaLogado(): Promise<boolean>
  listarDenuncias(): Promise<Denuncia[]>
  registrarVisita(id: string, visita: Omit<Visita, 'data'>): Promise<void>
}

const local = new RepositorioLocal(window.localStorage, window.sessionStorage)

export const repositorio: Repositorio = local
/** Só existe na versão de demonstração. */
export const restaurarExemplos = () => local.restaurarExemplos()
