import { ORIENTACOES } from '../dominio/orientacoes'
import type { TipoFoco } from '../dominio/tipos'

/** Passo a passo para o morador eliminar um foco simples. */
export function GuiaEliminacao({ tipo }: { tipo: TipoFoco }) {
  const { passos, pedirVisitaSe, fontes } = ORIENTACOES[tipo]
  return (
    <>
      <ol className="guia">
        {passos.map((passo) => (
          <li key={passo}>{passo}</li>
        ))}
      </ol>
      <p className="alerta">
        <strong>Peça a visita se</strong> {pedirVisitaSe}
      </p>
      <p className="dica">
        Fontes:{' '}
        {fontes.map((f, i) => (
          <span key={f.link}>
            {i > 0 && ' e '}
            <a href={f.link} target="_blank" rel="noreferrer">
              {f.nome}
            </a>
          </span>
        ))}
        .
      </p>
    </>
  )
}
