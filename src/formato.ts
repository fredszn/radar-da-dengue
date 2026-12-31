import { MUNICIPIO } from './config'

export const formatarData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: MUNICIPIO.fusoHorario,
  })
