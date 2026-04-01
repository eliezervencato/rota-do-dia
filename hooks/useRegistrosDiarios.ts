'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RegistroDiario } from '@/lib/types'

export function useRegistrosDiarios() {
  const [registros, setRegistros] = useState<RegistroDiario[]>([])
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from('registros_diarios')
      .select('*')
      .order('data', { ascending: false })

    if (data) setRegistros(data)
    setCarregando(false)
  }

  async function salvarRegistro(
    campos: Omit<RegistroDiario, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  ): Promise<RegistroDiario | null> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    // Verifica se já existe registro para essa data
    const existente = registros.find(r => r.data === campos.data)

    if (existente) {
      const { data, error } = await supabase
        .from('registros_diarios')
        .update({ ...campos, updated_at: new Date().toISOString() })
        .eq('id', existente.id)
        .select()
        .single()

      if (!error && data) {
        setRegistros(prev => prev.map(r => r.id === existente.id ? data : r))
        return data
      }
    } else {
      const { data, error } = await supabase
        .from('registros_diarios')
        .insert({ ...campos, user_id: user.id })
        .select()
        .single()

      if (!error && data) {
        setRegistros(prev => [data, ...prev])
        return data
      }
    }

    return null
  }

  function getRegistroPorData(data: string): RegistroDiario | undefined {
    return registros.find(r => r.data === data)
  }

  useEffect(() => {
    carregar()
  }, [])

  return { registros, carregando, salvarRegistro, getRegistroPorData }
}