export type DiaSemana = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom'
export type TipoConta = 'recorrente' | 'parcelada' | 'unica'
export type TipoExcecao = 'trabalho' | 'folga'
export type Plataforma = 'uber' | '99' | 'indriver' | 'outra'

export interface Profile {
  id: string
  nome: string
  created_at: string
}

export interface Configuracao {
  id: string
  user_id: string
  dias_trabalho: DiaSemana[]
  dias_folga: DiaSemana[]
  reserva_diaria: number
  created_at: string
  updated_at: string
}

export interface Conta {
  id: string
  user_id: string
  nome: string
  valor: number
  tipo: TipoConta
  dia_vencimento?: number
  data_vencimento?: string
  num_parcelas?: number
  parcela_atual?: number
  prioridade: number
  cor?: string
  ativa: boolean
  created_at: string
}

export interface Divida {
  id: string
  user_id: string
  nome_credor: string
  valor_total: number
  valor_acumulado: number
  ordem_quitacao: number
  created_at: string
  updated_at: string
}

export interface Meta {
  id: string
  user_id: string
  nome: string
  valor_alvo: number
  valor_acumulado: number
  prazo: string
  cor: string
  ativa: boolean
  created_at: string
  updated_at: string
}

export interface RegistroDiario {
  id: string
  user_id: string
  data: string
  valor_recebido: number
  plataformas: Plataforma[]
  gasto_combustivel: number
  outros_gastos: number
  observacoes?: string
  saldo: number
  created_at: string
  updated_at: string
}

export interface Abastecimento {
  id: string
  user_id: string
  registro_diario_id: string
  data: string
  litros: number
  valor_total: number
  preco_por_litro: number
  posto?: string
  created_at: string
}

export interface ExcecaoCalendario {
  id: string
  user_id: string
  data: string
  tipo: TipoExcecao
  motivo?: string
  created_at: string
}

export interface OutroGasto {
  descricao: string
  valor: number
}

export interface RegistroPorConta {
  id: string
  user_id: string
  registro_diario_id: string
  conta_id: string
  valor_guardado: number
  data: string
  created_at: string
}