import { calcularPrazo } from './prioridade'
import { estaPendente, type Denuncia } from './tipos'

export interface Indicadores {
  pendentes: number
  vencidos: number
  eliminados: number
  /** Dos focos eliminados, quantos foram a tempo. */
  aTempo: number
}

export function calcularIndicadores(denuncias: Denuncia[], agora: Date): Indicadores {
  const pendentes = denuncias.filter(estaPendente)
  const eliminados = denuncias.filter((d) => d.status === 'resolvida')
  return {
    pendentes: pendentes.length,
    vencidos: pendentes.filter((d) => calcularPrazo(d, agora).vencido).length,
    eliminados: eliminados.length,
    aTempo: eliminados.filter((d) => {
      const fim = d.visitas.at(-1)
      return fim !== undefined && !calcularPrazo(d, new Date(fim.data)).vencido
    }).length,
  }
}
