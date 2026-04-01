'use client'

import { useState, useMemo } from 'react'
import { Configuracao, Conta, ExcecaoCalendario, RegistroDiario } from '@/lib/types'
import {
  calcularMetaConta,
  gerarDiasDoMes,
  MetaConta,
  DiaCalendario,
} from '@/lib/calculations/metaDiaria'

interface UseCalendarioProps {
  config: Configuracao | null
  contas: Conta[]
  excecoes: ExcecaoCalendario[]
  registros: RegistroDiario[]
  getAcumuladoPorConta: (contaId: string, ateData: string) => number
}

export function useCalendario({ config, contas, excecoes, registros, getAcumuladoPorConta }: UseCalendarioProps) {
  const hoje = new Date()
  const [ano, setAno] = useState(hoje.getFullYear())
  const [mes, setMes] = useState(hoje.getMonth() + 1)

  function irParaMesAnterior() {
    if (mes === 1) { setAno(a => a - 1); setMes(12) }
    else setMes(m => m - 1)
  }

  function irParaProximoMes() {
    if (mes === 12) { setAno(a => a + 1); setMes(1) }
    else setMes(m => m + 1)
  }

  function irParaHoje() {
    setAno(hoje.getFullYear())
    setMes(hoje.getMonth() + 1)
  }

  // Calcula metas de cada conta para o mês atual, com acumulado real
  const metaContas: MetaConta[] = useMemo(() => {
    if (!config) return []
    return contas
      .filter(c => c.ativa)
      .flatMap(c => calcularMetaConta(c, ano, mes, config, excecoes, getAcumuladoPorConta))
  }, [config, contas, excecoes, ano, mes, getAcumuladoPorConta])

  // Gera os dias do mês com todas as informações
  const dias: DiaCalendario[] = useMemo(() => {
    if (!config) return []
    return gerarDiasDoMes(ano, mes, config, excecoes, metaContas)
  }, [config, excecoes, metaContas, ano, mes])

  // Enriquece os dias com dados reais dos registros
  const diasComRegistros = useMemo(() => {
    return dias.map(dia => {
      const registro = registros.find(r => r.data === dia.iso)
      return { ...dia, registro }
    })
  }, [dias, registros])

  // Resumo do mês
  const resumo = useMemo(() => {
    // Apenas contas cujo vencimento cai no mês sendo visualizado
    const metaTotal = metaContas
      .filter(m => {
        const v = m.vencimento
        return v.getFullYear() === ano && v.getMonth() === mes - 1
      })
      .reduce((acc, m) => acc + m.totalMeta, 0)

    const acumulado = registros
      .filter(r => {
        const [a, m] = r.data.split('-').map(Number)
        return a === ano && m === mes && r.saldo > 0
      })
      .reduce((acc, r) => acc + r.saldo, 0)

    const faltam = Math.max(0, metaTotal - acumulado)

    const diasUteisRestantes = diasComRegistros.filter(
      d => d.isDiaUtil && d.isFuturo
    ).length

    const metaPorDiaRestante = diasUteisRestantes > 0
      ? Math.round(faltam / diasUteisRestantes)
      : 0

    return { metaTotal, acumulado, faltam, diasUteisRestantes, metaPorDiaRestante }
  }, [metaContas, registros, ano, mes, diasComRegistros])

  // Dias da semana para o cabeçalho (começa na segunda)
  const diasSemanaHeader = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

  // Quantos dias em branco antes do dia 1 (segunda = 0)
  const offsetInicio = useMemo(() => {
    const primeiroDia = new Date(ano, mes - 1, 1).getDay()
    return primeiroDia === 0 ? 6 : primeiroDia - 1
  }, [ano, mes])

  const nomeMes = useMemo(() => {
    const nomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho',
                   'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
    return nomes[mes - 1]
  }, [mes])

  return {
    ano,
    mes,
    nomeMes,
    dias: diasComRegistros,
    diasSemanaHeader,
    offsetInicio,
    metaContas,
    resumo,
    irParaMesAnterior,
    irParaProximoMes,
    irParaHoje,
  }
}