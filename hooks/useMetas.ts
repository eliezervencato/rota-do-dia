'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Meta } from '@/lib/types'

export function useMetas() {
  const [metas, setMetas] = useState<Meta[]>([])
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from('metas')
      .select('*')
      .eq('ativa', true)
      .order('prazo', { ascending: true })

    if (data) setMetas(data)
    setCarregando(false)
  }

  async function criar(meta: Omit<Meta, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('metas')
      .insert({ ...meta, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setMetas(prev => [...prev, data])
    }
  }

  async function atualizar(id: string, campos: Partial<Meta>) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('metas')
      .update({ ...campos, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (!error && data) {
      setMetas(prev => prev.map(m => m.id === id ? data : m))
    }
  }

  async function excluir(id: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from('metas')
      .update({ ativa: false })
      .eq('id', id)

    if (!error) {
      setMetas(prev => prev.filter(m => m.id !== id))
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  return { metas, carregando, criar, atualizar, excluir }
}