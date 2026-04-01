'use client'

import { useMemo } from 'react'
import { Conta, Divida, Meta, RegistroDiario } from '@/lib/types'
import { MetaConta, toISO } from '@/lib/calculations/metaDiaria'

export type TipoAlerta = 'danger' | 'warning' | 'info'

export interface Alerta {
  id: string
  tipo: TipoAlerta
  titulo: string
  descricao: string
}

interface UseAlertasProps {
  contas: Conta[]
  dividas: Divida[]
  metas: Meta[]
  registros: RegistroDiario[]
  metaContas: MetaConta[]
  metaPorDiaRestante: number
}

export function useAlertas({
  contas,
  dividas,
  metas,
  registros,
  metaContas,
  metaPorDiaRestante,
}: UseAlertasProps): Alerta[] {
  return useMemo(() => {
    const alertas: Alerta[] = []
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    const hojeISO = toISO(hoje)

    // 1. Meta de hoje não registrada (se hoje é dia útil)
    const metaHoje = metaContas.some(m =>
      m.diasUteis.some(d => toISO(d) === hojeISO)
    )
    const registroHoje = registros.find(r => r.data === hojeISO)
    if (metaHoje && !registroHoje) {
      alertas.push({
        id: 'meta-hoje',
        tipo: 'warning',
        titulo: 'Registro de hoje pendente',
        descricao: 'Você ainda não registrou os ganhos de hoje.',
      })
    }

    // 2. Contas próximas do vencimento com baixo acumulado
    contas.filter(c => c.ativa).forEach(conta => {
      let diasAteVencer = 999
      const mesAtual = hoje.getMonth()
      const anoAtual = hoje.getFullYear()

      if (conta.tipo === 'recorrente' && conta.dia_vencimento) {
        let vencimento = new Date(anoAtual, mesAtual, conta.dia_vencimento)
        if (vencimento <= hoje) vencimento = new Date(anoAtual, mesAtual + 1, conta.dia_vencimento)
        diasAteVencer = Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
      } else if (conta.data_vencimento) {
        const vencimento = new Date(conta.data_vencimento + 'T00:00:00')
        diasAteVencer = Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
      }

      // Calcula acumulado real da conta no mês
      const metaConta = metaContas.filter(m => m.conta.id === conta.id)
      const diasUteisPassados = metaConta.flatMap(m =>
        m.diasUteis.filter(d => d <= hoje)
      )
      const acumuladoEsperado = diasUteisPassados.length * (metaConta[0]?.metaPorDia ?? 0)
      const acumuladoReal = registros
        .filter(r => {
          const d = new Date(r.data + 'T00:00:00')
          return d <= hoje && d.getMonth() === mesAtual && r.saldo > 0
        })
        .reduce((acc, r) => acc + r.saldo, 0)

      const percentualAcumulado = acumuladoEsperado > 0
        ? Math.min((acumuladoReal / (conta.valor)) * 100, 100)
        : 0

      if (diasAteVencer <= 3 && percentualAcumulado < 80) {
        alertas.push({
          id: `conta-critica-${conta.id}`,
          tipo: 'danger',
          titulo: `${conta.nome} vence em ${diasAteVencer} dia${diasAteVencer === 1 ? '' : 's'}`,
          descricao: `Você acumulou aproximadamente ${Math.round(percentualAcumulado)}% do valor necessário.`,
        })
      } else if (diasAteVencer <= 7 && percentualAcumulado < 50) {
        alertas.push({
          id: `conta-atencao-${conta.id}`,
          tipo: 'warning',
          titulo: `${conta.nome} vence em ${diasAteVencer} dias`,
          descricao: `Acumulado abaixo de 50%. Meta diária: R$ ${(metaConta[0]?.metaPorDia ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`,
        })
      }

      if (diasAteVencer < 0) {
        alertas.push({
          id: `conta-vencida-${conta.id}`,
          tipo: 'danger',
          titulo: `${conta.nome} está vencida`,
          descricao: 'Esta conta passou do vencimento sem registro de pagamento.',
        })
      }
    })

    // 3. Dívidas sem movimento (valor_acumulado = 0 e criada há mais de 7 dias)
    dividas.forEach(divida => {
      const criacao = new Date(divida.created_at)
      const diasDesde = Math.ceil((hoje.getTime() - criacao.getTime()) / (1000 * 60 * 60 * 24))
      if (divida.valor_acumulado === 0 && diasDesde > 7) {
        alertas.push({
          id: `divida-parada-${divida.id}`,
          tipo: 'info',
          titulo: `Dívida sem movimento: ${divida.nome_credor}`,
          descricao: `Nenhum valor foi acumulado para esta dívida ainda.`,
        })
      }
    })

    // 4. Metas com prazo próximo e baixo progresso
    metas.filter(m => m.ativa && m.prazo).forEach(meta => {
      const prazo = new Date(meta.prazo + 'T00:00:00')
      const diasRestantes = Math.ceil((prazo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
      const percentual = Math.min((meta.valor_acumulado / meta.valor_alvo) * 100, 100)

      if (diasRestantes <= 30 && percentual < 70) {
        alertas.push({
          id: `meta-atencao-${meta.id}`,
          tipo: 'warning',
          titulo: `Meta "${meta.nome}" se aproxima do prazo`,
          descricao: `${diasRestantes} dias restantes com ${Math.round(percentual)}% concluído.`,
        })
      }
    })

    // 5. Sem registros nos últimos 3 dias úteis
    const ultimoRegistro = registros
      .filter(r => r.data <= hojeISO)
      .sort((a, b) => b.data.localeCompare(a.data))[0]

    if (ultimoRegistro) {
      const ultimaData = new Date(ultimoRegistro.data + 'T00:00:00')
      const diasSemRegistro = Math.ceil((hoje.getTime() - ultimaData.getTime()) / (1000 * 60 * 60 * 24))
      if (diasSemRegistro >= 4) {
        alertas.push({
          id: 'sem-registros',
          tipo: 'info',
          titulo: 'Registros em atraso',
          descricao: `Último registro foi há ${diasSemRegistro} dias. Mantenha os dados atualizados.`,
        })
      }
    }

    return alertas
  }, [contas, dividas, metas, registros, metaContas, metaPorDiaRestante])
}