'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RegistroPorConta } from '@/lib/types'

export function useRegistrosPorConta() {
  const [registrosPorConta, setRegistrosPorConta] = useState<RegistroPorConta[]>([])
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from('registros_por_conta')
      .select('*')
      .order('data', { ascending: false })

    if (data) setRegistrosPorConta(data)
    setCarregando(false)
  }

  // Salva (upsert) os valores guardados por conta de um registro diário
  async function salvarRegistrosPorConta(
    registroDiarioId: string,
    data: string,
    valores: { conta_id: string; valor_guardado: number }[]
  ): Promise<boolean> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false

    const registros = valores.map(v => ({
      user_id: user.id,
      registro_diario_id: registroDiarioId,
      conta_id: v.conta_id,
      valor_guardado: v.valor_guardado,
      data,
    }))

    const { error } = await supabase
      .from('registros_por_conta')
      .upsert(registros, {
        onConflict: 'user_id,registro_diario_id,conta_id',
      })

    if (!error) {
      await carregar()
      return true
    }

    return false
  }

  // Retorna o total acumulado para uma conta até uma data (exclusive)
  function getAcumuladoPorConta(contaId: string, ateData: string): number {
    return registrosPorConta
      .filter(r => r.conta_id === contaId && r.data < ateData)
      .reduce((acc, r) => acc + r.valor_guardado, 0)
  }

  // Retorna o total acumulado para uma conta em todo o período
  function getTotalAcumuladoPorConta(contaId: string): number {
    return registrosPorConta
      .filter(r => r.conta_id === contaId)
      .reduce((acc, r) => acc + r.valor_guardado, 0)
  }

  // Retorna o valor guardado para uma conta em uma data específica
  function getValorGuardadoNoDia(contaId: string, data: string): number | null {
    const registro = registrosPorConta.find(
      r => r.conta_id === contaId && r.data === data
    )
    return registro ? registro.valor_guardado : null
  }

  useEffect(() => {
    carregar()
  }, [])

  return {
    registrosPorConta,
    carregando,
    salvarRegistrosPorConta,
    getAcumuladoPorConta,
    getTotalAcumuladoPorConta,
    getValorGuardadoNoDia,
  }
}