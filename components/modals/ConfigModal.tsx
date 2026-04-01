'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Configuracao, DiaSemana } from '@/lib/types'

interface ConfigModalProps {
  aberto: boolean
  onFechar: () => void
  onSalvar: (campos: Partial<Omit<Configuracao, 'id' | 'user_id' | 'created_at'>>) => void
  config: Configuracao | null
}

const diasSemana: { valor: DiaSemana; label: string }[] = [
  { valor: 'seg', label: 'Seg' },
  { valor: 'ter', label: 'Ter' },
  { valor: 'qua', label: 'Qua' },
  { valor: 'qui', label: 'Qui' },
  { valor: 'sex', label: 'Sex' },
  { valor: 'sab', label: 'Sáb' },
  { valor: 'dom', label: 'Dom' },
]

export default function ConfigModal({ aberto, onFechar, onSalvar, config }: ConfigModalProps) {
  const [diasTrabalho, setDiasTrabalho] = useState<DiaSemana[]>(['qui', 'sex', 'sab', 'dom', 'seg'])
  const [reservaDiaria, setReservaDiaria] = useState('0')

  useEffect(() => {
    if (config) {
      setDiasTrabalho(config.dias_trabalho)
      setReservaDiaria(String(config.reserva_diaria))
    }
  }, [config, aberto])

  function toggleDia(dia: DiaSemana) {
    setDiasTrabalho(prev =>
      prev.includes(dia)
        ? prev.filter(d => d !== dia)
        : [...prev, dia]
    )
  }

  function handleSalvar() {
    const diasFolga = diasSemana
      .map(d => d.valor)
      .filter(d => !diasTrabalho.includes(d))

    onSalvar({
      dias_trabalho: diasTrabalho,
      dias_folga: diasFolga,
      reserva_diaria: parseFloat(reservaDiaria || '0'),
    })
    onFechar()
  }

  if (!aberto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-md p-6">

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">Configurações</h2>
          <button onClick={onFechar} className="text-gray-400 hover:text-gray-600 transition">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dias de trabalho
            </label>
            <div className="flex gap-2">
              {diasSemana.map(dia => (
                <button
                  key={dia.valor}
                  onClick={() => toggleDia(dia.valor)}
                  className={`flex-1 py-2 rounded-lg border text-xs font-medium transition ${
                    diasTrabalho.includes(dia.valor)
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                      : 'border-gray-300 text-gray-400 hover:border-gray-400'
                  }`}
                >
                  {dia.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Dias de folga: {diasSemana
                .filter(d => !diasTrabalho.includes(d.valor))
                .map(d => d.label)
                .join(', ') || 'nenhum'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Reserva de emergência por dia trabalhado (R$)
            </label>
            <input
              type="number"
              value={reservaDiaria}
              onChange={e => setReservaDiaria(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
            <p className="text-xs text-gray-400 mt-1.5">
              Valor guardado automaticamente a cada dia trabalhado
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2.5">
            <p className="text-xs text-blue-700">
              Estas configurações afetam o cálculo de meta diária no calendário. Você pode marcar exceções diretamente no calendário (ex: folgou numa sexta).
            </p>
          </div>

        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onFechar}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSalvar}
            className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition"
          >
            Salvar
          </button>
        </div>

      </div>
    </div>
  )
}