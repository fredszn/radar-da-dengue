import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconeAjuda, IconeChuva, IconeResolver, IconeSol } from '../componentes/Icones'
import { avaliarSemana, FONTES_TAREFAS, TAREFAS, vaiChover, type Clima, type DiaPrevisto } from '../dominio/alerta'
import { buscarClima } from '../servicos/clima'
import { lerTarefasFeitas, salvarTarefasFeitas } from '../servicos/tarefasDaSemana'

const TOTAL_TAREFAS = TAREFAS.reduce((soma, grupo) => soma + grupo.itens.length, 0)

export function AlertaSemana() {
  /** undefined enquanto carrega; null quando a previsão não respondeu. */
  const [clima, setClima] = useState<Clima | null>()
  const [feitas, setFeitas] = useState(lerTarefasFeitas)

  useEffect(() => {
    let atual = true
    buscarClima().then((c) => atual && setClima(c))
    return () => {
      atual = false
    }
  }, [])

  function alternar(id: string) {
    const novas = feitas.includes(id) ? feitas.filter((f) => f !== id) : [...feitas, id]
    setFeitas(novas)
    salvarTarefasFeitas(novas)
  }

  return (
    <section className="estreita">
      <h1>Alerta da semana</h1>
      <div aria-live="polite">
        {clima === undefined && <p>Buscando a previsão…</p>}
        {clima === null && (
          <p className="alerta-semana sem-dados">
            Não conseguimos ver a previsão agora. Os cuidados abaixo valem para qualquer semana.
          </p>
        )}
        {clima && <Resumo clima={clima} />}
      </div>

      <div className="titulo-tarefas">
        <h2>O que fazer em casa</h2>
        <p aria-live="polite">
          {feitas.length === TOTAL_TAREFAS ? 'Tudo feito! Repita na semana que vem.' : `${feitas.length} de ${TOTAL_TAREFAS} feitas`}
        </p>
      </div>
      {TAREFAS.map((grupo) => (
        <fieldset key={grupo.titulo}>
          <legend>{grupo.titulo}</legend>
          {grupo.itens.map((t) => (
            <label key={t.id} className="marcar">
              <input type="checkbox" checked={feitas.includes(t.id)} onChange={() => alternar(t.id)} />
              {t.texto}
            </label>
          ))}
        </fieldset>
      ))}
      <p className="alerta">
        <strong>Não suba em lugar alto</strong> e não entre em terreno dos outros. Peça ajuda.
      </p>

      <div className="acoes">
        <Link className="botao" to="/denunciar">
          <IconeResolver />
          Encontrei um foco
        </Link>
        <Link className="botao secundario" to="/denunciar" state={{ precisaDeAjuda: true }}>
          <IconeAjuda />
          Preciso de ajuda
        </Link>
      </div>
      <p className="dica">
        Cuidados baseados em:{' '}
        {FONTES_TAREFAS.map((f, i) => (
          <span key={f.link}>
            {i > 0 && ' e '}
            <a href={f.link} target="_blank" rel="noreferrer">
              {f.nome}
            </a>
          </span>
        ))}
        . O alerta mostra se o tempo ajuda o mosquito. Ele não prevê casos de dengue.
      </p>
    </section>
  )
}

function Resumo({ clima }: { clima: Clima }) {
  const alerta = avaliarSemana(clima)
  return (
    <div className={`alerta-semana ${alerta.nivel}`}>
      <div className="alerta-titulo">
        {alerta.nivel === 'calma' ? <IconeSol /> : <IconeChuva />}
        <h2>{alerta.titulo}</h2>
      </div>
      <p>{alerta.texto}</p>
      <ol className="dias">
        {clima.previsao.map((dia, i) => (
          <Dia key={dia.data} dia={dia} hoje={i === 0} />
        ))}
      </ol>
      <p className="dica">
        Choveu {formatarMm(clima.recenteMm)} nos últimos 7 dias. A previsão pode mudar.
      </p>
    </div>
  )
}

function Dia({ dia, hoje }: { dia: DiaPrevisto; hoje: boolean }) {
  const chove = vaiChover(dia)
  // Meio-dia evita que o fuso do aparelho mude o dia da semana.
  const nome = new Date(`${dia.data}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
  return (
    <li className={chove ? 'chove' : ''}>
      <strong>{hoje ? 'hoje' : nome}</strong>
      {chove ? <IconeChuva /> : <IconeSol />}
      <span>{chove ? formatarMm(dia.mm) : 'sem chuva'}</span>
    </li>
  )
}

const formatarMm = (mm: number) => `${mm.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} mm`
