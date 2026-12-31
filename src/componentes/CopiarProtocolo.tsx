import { useState } from 'react'

export function CopiarProtocolo({ protocolo }: { protocolo: string }) {
  const [aviso, setAviso] = useState('')

  async function copiar() {
    try {
      await navigator.clipboard.writeText(protocolo)
      setAviso('Protocolo copiado.')
    } catch {
      // O navegador pode negar o acesso à área de transferência.
      setAviso('Não deu para copiar. Anote o protocolo.')
    }
  }

  return (
    <div className="acoes">
      <button type="button" className="botao secundario" onClick={copiar}>
        Copiar protocolo
      </button>
      <span role="status">{aviso}</span>
    </div>
  )
}
