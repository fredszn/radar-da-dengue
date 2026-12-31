import { CICLO_DIAS, textoPrazo, type Prazo } from '../dominio/prioridade'

/** Contagem regressiva: cada casa é um dia do ciclo do mosquito. */
export function Regua({ prazo }: { prazo: Prazo }) {
  return (
    <div className={`regua ${prazo.vencido ? 'vencida' : ''}`}>
      <div className="regua-casas" aria-hidden="true">
        {Array.from({ length: CICLO_DIAS }, (_, dia) => {
          const cheio = Math.min(1, Math.max(0, prazo.idadeDias - dia))
          return (
            <span key={dia}>
              <i style={{ width: `${cheio * 100}%` }} />
            </span>
          )
        })}
      </div>
      <strong>{textoPrazo(prazo)}</strong>
    </div>
  )
}
