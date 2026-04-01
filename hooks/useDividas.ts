'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Divida } from '@/lib/types'

export function useDividas() {
  const [dividas, setDividas] = useState<Divida[]>([])
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from('dividas')
      .select('*')
      .order('ordem_quitacao', { ascending: true })

    if (data) setDividas(data)
    setCarregando(false)
  }

  async function criar(divida: Omit<Divida, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('dividas')
      .insert({ ...divida, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setDividas(prev => [...prev, data].sort((a, b) => a.valor_total - b.valor_total))
    }
  }

  async function atualizar(id: string, campos: Partial<Divida>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('dividas')
      .update({ ...campos, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (!error && data) {
      setDividas(prev => prev.map(d => d.id === id ? data : d))
    }
  }

  async function excluir(id: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from('dividas')
      .delete()
      .eq('id', id)

    if (!error) {
      setDividas(prev => prev.filter(d => d.id !== id))
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  return { dividas, carregando, criar, atualizar, excluir }
}