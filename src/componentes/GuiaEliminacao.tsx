import { ORIENTACOES } from '../dominio/orientacoes'
import type { TipoFoco } from '../dominio/tipos'

/** Passo a passo para o morador eliminar um foco simples. */
export function GuiaEliminacao({ tipo }: { tipo: TipoFoco }) {
  const { passos, pedirVisitaSe, fontes } = ORIENTACOES[tipo]
  return (
    <>
      {/* Antes dos passos: a segurança vem primeiro. */}
      <p className="alerta">
        <strong>Peça ajuda se</strong> {pedirVisitaSe}
      </p>
      <ol className="guia">
        {passos.map((passo) => (
          <li key={passo}>{passo}</li>
        ))}
      </ol>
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
