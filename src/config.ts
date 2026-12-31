// Tudo o que muda de um município para outro fica neste arquivo.
export const MUNICIPIO = {
  nome: 'Piripiri',
  uf: 'PI',
  centro: { lat: -4.27157, lng: -41.7716 },
  zoom: 14,
  /** Acima desta distância do centro, o formulário avisa que o ponto parece fora da cidade. */
  raioAvisoKm: 30,
  fusoHorario: 'America/Fortaleza',
}

/** Login da versão de demonstração. Não protege dados reais: ver README. */
export const AGENTE_DEMO = { email: 'agente@demo.local', senha: 'demo1234' }
