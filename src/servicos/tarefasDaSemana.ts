import { chaveDaSemana } from '../dominio/alerta'

const CHAVE = 'radar-dengue:tarefas'

interface Registro {
  semana: string
  feitas: string[]
}

/** Lembrete pessoal: fica só neste aparelho e recomeça toda segunda-feira. */
export function lerTarefasFeitas(): string[] {
  try {
    const registro = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Registro | null
    return registro?.semana === chaveDaSemana(new Date()) ? registro.feitas : []
  } catch {
    return []
  }
}

export function salvarTarefasFeitas(feitas: string[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ semana: chaveDaSemana(new Date()), feitas } satisfies Registro))
  } catch {
    // Sem espaço no navegador, a marcação vale só enquanto a tela estiver aberta.
  }
}
