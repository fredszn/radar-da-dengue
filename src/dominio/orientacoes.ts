import type { TipoFoco } from './tipos'

export interface Fonte {
  nome: string
  link: string
}

export interface Orientacao {
  passos: string[]
  /** Quando o morador não deve tentar sozinho. Cuidado definido pelo projeto. */
  pedirVisitaSe: string
  fontes: Fonte[]
}

export const CARTILHA: Fonte = {
  nome: 'Cartilha do Ministério da Saúde',
  link: 'https://www.gov.br/saude/pt-br/campanhas-da-saude/2022/combate-ao-mosquito-aedes-aegypti/acesse-as-pecas/cartilha-combate-ao-mosquito.pdf',
}
export const DICAS_2024: Fonte = {
  nome: 'Ministério da Saúde, 8 dicas',
  link: 'https://agenciagov.ebc.com.br/noticias/202412/confira-8-dicas-para-prevenir-os-focos-do-mosquito-com-apenas-10-minutos-por-semana',
}
const PASSOS_2024: Fonte = {
  nome: 'Ministério da Saúde, 10 passos',
  link: 'https://agenciagov.ebc.com.br/noticias/202402/confira-10-passos-para-eliminar-focos-do-mosquito-da-dengue',
}
const FIOCRUZ: Fonte = { nome: 'Fiocruz', link: 'https://www.ioc.fiocruz.br/dengue/folder.pdf' }

/** "Outro" não tem guia: sem saber o que é, o caminho é pedir ajuda. */
export type TipoComGuia = Exclude<TipoFoco, 'outro'>

/** O que o próprio morador pode fazer em cada tipo de foco. */
export const ORIENTACOES: Record<TipoComGuia, Orientacao> = {
  caixa: {
    passos: [
      'Feche bem a caixa, o tonel ou o tambor, sem deixar frestas.',
      "Coloque uma tela no ladrão da caixa d'água.",
    ],
    pedirVisitaSe: 'a caixa estiver em lugar alto, não for sua ou já tiver larvas.',
    fontes: [CARTILHA, FIOCRUZ],
  },
  pneu: {
    passos: ['Retire a água.', 'Guarde o pneu em local coberto ou entregue ao serviço de limpeza urbana.'],
    pedirVisitaSe: 'forem muitos pneus ou se eles não forem seus.',
    fontes: [CARTILHA, PASSOS_2024],
  },
  lixo: {
    passos: [
      'Esvazie garrafas, potes e latas.',
      'Coloque o lixo em sacos bem amarrados e descarte corretamente.',
      'Não acumule sucata nem entulho.',
    ],
    pedirVisitaSe: 'o lixo estiver em área pública, for muito ou tiver material cortante.',
    fontes: [DICAS_2024, CARTILHA],
  },
  terreno: {
    passos: [
      'Se o terreno for seu, recolha o lixo e esvazie tudo o que junta água.',
      'Não descarte resíduos no local.',
    ],
    pedirVisitaSe: 'o terreno não for seu ou estiver fechado ou abandonado. Não entre.',
    fontes: [PASSOS_2024, DICAS_2024],
  },
  calha: {
    passos: ['Retire folhas, galhos e o que impede a água de correr.', 'Não deixe água acumulada sobre a laje.'],
    pedirVisitaSe: 'for preciso subir em lugar alto. Não se arrisque.',
    fontes: [CARTILHA, FIOCRUZ],
  },
  vaso: {
    passos: [
      'Jogue fora a água do pratinho.',
      'Elimine o prato, encha-o de areia até a borda ou lave-o toda semana com bucha.',
    ],
    pedirVisitaSe: 'os vasos estiverem em local público ou em imóvel fechado.',
    fontes: [CARTILHA, FIOCRUZ],
  },
  balde: {
    passos: [
      'Esvazie o recipiente.',
      'Se for bebedouro de animal, lave toda semana com bucha ou escova.',
      'Mantenha baldes e bacias secos, cobertos ou abrigados da chuva.',
    ],
    pedirVisitaSe: 'estiver em imóvel fechado ou em lugar que você não alcança com segurança.',
    fontes: [CARTILHA, DICAS_2024],
  },
}
