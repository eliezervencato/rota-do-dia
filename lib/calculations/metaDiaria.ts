import { Configuracao, Conta, ExcecaoCalendario } from '@/lib/types'

export type DiaSemanaStr = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom'

export function getDiaSemana(date: Date): DiaSemanaStr {
  const map: DiaSemanaStr[] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab']
  return map[date.getDay()]
}

export function toISO(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function fromISO(iso: string): Date {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

export function isDiaUtil(
  date: Date,
  config: Configuracao,
  excecoes: ExcecaoCalendario[]
): boolean {
  const iso = toISO(date)
  const excecao = excecoes.find(e => e.data === iso)
  if (excecao) return excecao.tipo === 'trabalho'
  const diaSemana = getDiaSemana(date)
  return config.dias_trabalho.includes(diaSemana)
}

export function getDiasUteis(
  inicio: Date,
  fim: Date,
  config: Configuracao,
  excecoes: ExcecaoCalendario[]
): Date[] {
  const dias: Date[] = []
  const atual = new Date(inicio)
  while (atual <= fim) {
    if (isDiaUtil(atual, config, excecoes)) {
      dias.push(new Date(atual))
    }
    atual.setDate(atual.getDate() + 1)
  }
  return dias
}

export interface MetaConta {
  conta: Conta
  vencimento: Date
  inicioAcumulo: Date
  fimAcumulo: Date
  diasUteis: Date[]
  metaPorDia: number
  totalMeta: number
  acumulado: number        // quanto já foi guardado no total
  restante: number         // quanto ainda falta guardar
}

// Calcula um período de acúmulo para uma data de vencimento específica
function calcularPeriodo(
  conta: Conta,
  vencimento: Date,
  ano: number,
  mes: number,
  config: Configuracao,
  excecoes: ExcecaoCalendario[],
  getAcumulado: (contaId: string, ateData: string) => number
): MetaConta | null {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const hojeISO = toISO(hoje)

  // Início = dia seguinte ao vencimento anterior
  const vencimentoAnterior = new Date(vencimento)
  vencimentoAnterior.setMonth(vencimentoAnterior.getMonth() - 1)

  const inicioAcumulo = new Date(vencimentoAnterior)
  inicioAcumulo.setDate(inicioAcumulo.getDate() + 1)

  // Fim = dia anterior ao vencimento
  const fimAcumulo = new Date(vencimento)
  fimAcumulo.setDate(fimAcumulo.getDate() - 1)

  // Total de dias úteis no período completo
  const diasUteisTotais = getDiasUteis(inicioAcumulo, fimAcumulo, config, excecoes)
  if (diasUteisTotais.length === 0) return null

  // Quanto já foi acumulado até hoje
  const acumulado = getAcumulado(conta.id, hojeISO)
  const restante = Math.max(0, conta.valor - acumulado)

  // Dias úteis restantes a partir de hoje (inclusive hoje se ainda não registrado)
  const diasUteisRestantes = diasUteisTotais.filter(d => toISO(d) >= hojeISO)

  // metaPorDia: se há dias restantes, redistribui o restante; senão usa divisão original
  const metaPorDia = diasUteisRestantes.length > 0
    ? restante / diasUteisRestantes.length
    : conta.valor / diasUteisTotais.length

  // Filtra só os dias que pertencem ao mês exibido
  const inicioDomes = new Date(ano, mes - 1, 1)
  const fimDomes = new Date(ano, mes, 0)
  const diasUteisNoMes = diasUteisTotais.filter(d => d >= inicioDomes && d <= fimDomes)

  if (diasUteisNoMes.length === 0) return null

  return {
    conta,
    vencimento,
    inicioAcumulo,
    fimAcumulo,
    diasUteis: diasUteisNoMes,
    metaPorDia,
    totalMeta: conta.valor,
    acumulado,
    restante,
  }
}

export function calcularMetaConta(
  conta: Conta,
  ano: number,
  mes: number,
  config: Configuracao,
  excecoes: ExcecaoCalendario[],
  getAcumulado: (contaId: string, ateData: string) => number = () => 0
): MetaConta[] {
  if (conta.tipo === 'recorrente' && conta.dia_vencimento) {
    const resultados: MetaConta[] = []

    // Período 1: vencimento no mês atual
    const venc1 = new Date(ano, mes - 1, conta.dia_vencimento)
    const periodo1 = calcularPeriodo(conta, venc1, ano, mes, config, excecoes, getAcumulado)
    if (periodo1) resultados.push(periodo1)

    // Período 2: vencimento no próximo mês
    const venc2 = new Date(ano, mes, conta.dia_vencimento)
    const periodo2 = calcularPeriodo(conta, venc2, ano, mes, config, excecoes, getAcumulado)
    if (periodo2) resultados.push(periodo2)

    return resultados
  }

  if ((conta.tipo === 'parcelada' || conta.tipo === 'unica') && conta.data_vencimento) {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    const hojeISO = toISO(hoje)

    const vencimento = fromISO(conta.data_vencimento)

    const inicioAcumulo = new Date(vencimento)
    inicioAcumulo.setDate(inicioAcumulo.getDate() - 30)

    const fimAcumulo = new Date(vencimento)
    fimAcumulo.setDate(fimAcumulo.getDate() - 1)

    const diasUteisTotais = getDiasUteis(inicioAcumulo, fimAcumulo, config, excecoes)
    if (diasUteisTotais.length === 0) return []

    const acumulado = getAcumulado(conta.id, hojeISO)
    const restante = Math.max(0, conta.valor - acumulado)

    const diasUteisRestantes = diasUteisTotais.filter(d => toISO(d) >= hojeISO)
    const metaPorDia = diasUteisRestantes.length > 0
      ? restante / diasUteisRestantes.length
      : conta.valor / diasUteisTotais.length

    const inicioDomes = new Date(ano, mes - 1, 1)
    const fimDomes = new Date(ano, mes, 0)
    const diasUteisNoMes = diasUteisTotais.filter(d => d >= inicioDomes && d <= fimDomes)

    if (diasUteisNoMes.length === 0) return []

    return [{
      conta,
      vencimento,
      inicioAcumulo,
      fimAcumulo,
      diasUteis: diasUteisNoMes,
      metaPorDia,
      totalMeta: conta.valor,
      acumulado,
      restante,
    }]
  }

  return []
}

export function getMetaDoDia(date: Date, metas: MetaConta[]): number {
  return metas
    .filter(m => m.diasUteis.some(d => toISO(d) === toISO(date)))
    .reduce((acc, m) => acc + m.metaPorDia, 0)
}

export function getContasDoDia(date: Date, metas: MetaConta[]): MetaConta[] {
  return metas.filter(m => m.diasUteis.some(d => toISO(d) === toISO(date)))
}

export interface DiaCalendario {
  date: Date
  iso: string
  isHoje: boolean
  isPassado: boolean
  isFuturo: boolean
  isDiaUtil: boolean
  metaTotal: number
  contasDoDia: MetaConta[]
}

export function gerarDiasDoMes(
  ano: number,
  mes: number,
  config: Configuracao,
  excecoes: ExcecaoCalendario[],
  metaContas: MetaConta[]
): DiaCalendario[] {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  const totalDias = new Date(ano, mes, 0).getDate()
  const dias: DiaCalendario[] = []

  for (let d = 1; d <= totalDias; d++) {
    const date = new Date(ano, mes - 1, d)
    const iso = toISO(date)
    const util = isDiaUtil(date, config, excecoes)

    dias.push({
      date,
      iso,
      isHoje: toISO(hoje) === iso,
      isPassado: date < hoje,
      isFuturo: date > hoje,
      isDiaUtil: util,
      metaTotal: util ? getMetaDoDia(date, metaContas) : 0,
      contasDoDia: util ? getContasDoDia(date, metaContas) : [],
    })
  }

  return dias
}