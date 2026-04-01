'use client'

import { Alerta } from '@/hooks/useAlertas'
import { AlertTriangle, Info, XCircle } from 'lucide-react'

interface AlertasPanelProps {
  alertas: Alerta[]
  semBorda?: boolean
}

const config = {
  danger: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: XCircle,
    iconColor: 'text-red-500',
    tituloColor: 'text-red-700',
    descColor: 'text-red-600',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    tituloColor: 'text-amber-700',
    descColor: 'text-amber-600',
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: Info,
    iconColor: 'text-blue-500',
    tituloColor: 'text-blue-700',
    descColor: 'text-blue-600',
  },
}

export default function AlertasPanel({ alertas, semBorda }: AlertasPanelProps) {
  return (
    <div className={semBorda ? '' : 'bg-white rounded-2xl border border-gray-200 p-5'}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Alertas</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {alertas.length === 0
              ? 'Tudo em ordem'
              : `${alertas.length} ${alertas.length === 1 ? 'alerta' : 'alertas'}`}
          </p>
        </div>
      </div>

      {alertas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" className="text-emerald-600">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="text-xs text-gray-400 text-center">
            Nenhum alerta no momento.<br />Continue assim!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {alertas.map(alerta => {
            const c = config[alerta.tipo]
            const Icon = c.icon
            return (
              <div
                key={alerta.id}
                className={`${c.bg} border ${c.border} rounded-xl px-3 py-2.5 flex gap-2.5 items-start`}
              >
                <Icon size={14} className={`${c.iconColor} mt-0.5 shrink-0`} />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${c.tituloColor} leading-snug`}>
                    {alerta.titulo}
                  </p>
                  <p className={`text-xs ${c.descColor} mt-0.5 leading-snug`}>
                    {alerta.descricao}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}