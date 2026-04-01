'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Configuracao, DiaSemana } from '@/lib/types'

const defaultConfig: Omit<Configuracao, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
  dias_trabalho: ['qui', 'sex', 'sab', 'dom', 'seg'],
  dias_folga: ['ter', 'qua'],
  reserva_diaria: 0,
}

export function useConfiguracoes() {
  const [config, setConfig] = useState<Configuracao | null>(null)
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('configuracoes')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (data) {
      setConfig(data)
    } else {
      const { data: nova } = await supabase
        .from('configuracoes')
        .insert({ ...defaultConfig, user_id: user.id })
        .select()
        .single()
      if (nova) setConfig(nova)
    }
    setCarregando(false)
  }

  async function salvar(campos: Partial<Omit<Configuracao, 'id' | 'user_id' | 'created_at'>>) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !config) return

    const { data, error } = await supabase
      .from('configuracoes')
      .update({ ...campos, updated_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .select()
      .single()

    if (!error && data) setConfig(data)
  }

  function isDiaTrabalho(diaSemana: DiaSemana): boolean {
    return config?.dias_trabalho.includes(diaSemana) ?? false
  }

  useEffect(() => {
    carregar()
  }, [])

  return { config, carregando, salvar, isDiaTrabalho }
}