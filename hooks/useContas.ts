'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Conta } from '@/lib/types'

export function useContas() {
  const [contas, setContas] = useState<Conta[]>([])
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from('contas')
      .select('*')
      .eq('ativa', true)
      .order('prioridade', { ascending: true })

    if (data) setContas(data)
    setCarregando(false)
  }

  async function criar(conta: Omit<Conta, 'id' | 'user_id' | 'created_at'>) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Nova conta vai para o fim da lista (prioridade = maior atual + 1)
    const maxPrioridade = contas.length > 0 ? Math.max(...contas.map(c => c.prioridade ?? 0)) : 0

    const { data, error } = await supabase
      .from('contas')
      .insert({ ...conta, user_id: user.id, prioridade: maxPrioridade + 1 })
      .select()
      .single()

    if (!error && data) {
      setContas(prev => [...prev, data].sort((a, b) => (a.prioridade ?? 0) - (b.prioridade ?? 0)))
    }
  }

  async function atualizar(id: string, campos: Partial<Conta>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('contas')
      .update(campos)
      .eq('id', id)
      .select()
      .single()

    if (!error && data) {
      setContas(prev => prev.map(c => c.id === id ? data : c))
    }
  }

  async function reordenar(contasReordenadas: Conta[]) {
    // Atualiza estado local imediatamente para UI responsiva
    setContas(contasReordenadas)

    // Persiste no Supabase em paralelo
    const supabase = createClient()
    await Promise.all(
      contasReordenadas.map((c, i) =>
        supabase
          .from('contas')
          .update({ prioridade: i + 1 })
          .eq('id', c.id)
      )
    )
  }

  async function excluir(id: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from('contas')
      .update({ ativa: false })
      .eq('id', id)

    if (!error) {
      setContas(prev => prev.filter(c => c.id !== id))
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  return { contas, carregando, criar, atualizar, reordenar, excluir }
}