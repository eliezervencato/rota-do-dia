'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Meta } from '@/lib/types'
import MetaModal from '@/components/modals/MetaModal'

interface MetasPanelProps {
  metas: Meta[]
  onCriar: (meta: Omit<Meta, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void
  onAtualizar: (id: string, campos: Partial<Meta>) => void
  onExcluir: (id: string) => void
  semBorda?: boolean
}

function calcularDiasRestantes(prazo: string): string {
  if (!prazo) return 'sem prazo'
  const hoje = new Date()
  const data = new Date(prazo + 'T00:00:00')
  const dias = Math.ceil((data.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
  if (dias < 0) return 'prazo vencido'
  if (dias === 0) return 'hoje'
  if (dias <= 30) return `${dias} dias`
  const meses = Math.ceil(dias / 30)
  return `${meses} meses`
}

function calcularMetaPorDia(meta: Meta, diasUteisMes: number = 20): string {
  if (!meta.prazo) return '—'
  const hoje = new Date()
  const prazo = new Date(meta.prazo + 'T00:00:00')
  const diasTotais = Math.ceil((prazo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
  if (diasTotais <= 0) return '—'
  const diasUteis = Math.ceil(diasTotais * (diasUteisMes / 30))
  const faltante = meta.valor_alvo - meta.valor_acumulado
  if (faltante <= 0) return 'concluída'
  const porDia = faltante / diasUteis
  return `R$ ${porDia.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/dia`
}

export default function MetasPanel({ metas, onCriar, onAtualizar, onExcluir, semBorda }: MetasPanelProps) {
  const [modalAberto, setModalAberto] = useState(false)
  const [metaEditar, setMetaEditar] = useState<Meta | null>(null)

  function handleEditar(meta: Meta) {
    setMetaEditar(meta)
    setModalAberto(true)
  }

  function handleFecharModal() {
    setModalAberto(false)
    setMetaEditar(null)
  }

  function handleSalvar(dados: Omit<Meta, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    if (metaEditar) {
      onAtualizar(metaEditar.id, dados)
    } else {
      onCriar(dados)
    }
  }

  return (
    <>
      <div className={semBorda ? "" : "bg-white rounded-2xl border border-gray-200 p-5"}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Metas e objetivos</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {metas.length} {metas.length === 1 ? 'meta ativa' : 'metas ativas'}
            </p>
          </div>
          <button
            onClick={() => setModalAberto(true)}
            className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition"
          >
            <Plus size={13} />
            Nova
          </button>
        </div>

        {metas.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">
            Nenhuma meta cadastrada
          </p>
        ) : (
          <div className="space-y-4">
            {metas.map(meta => {
              const percentual = Math.min((meta.valor_acumulado / meta.valor_alvo) * 100, 100)
              const faltante = meta.valor_alvo - meta.valor_acumulado
              const concluida = faltante <= 0
              const diasRestantes = calcularDiasRestantes(meta.prazo)
              const metaPorDia = calcularMetaPorDia(meta)

              return (
                <div key={meta.id} className="group">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.cor }}
                        />
                        <span className="text-sm font-medium text-gray-900 truncate">
                          {meta.nome}
                        </span>
                        {concluida && (
                          <span className="text-xs px-1.5 py-0.5 rounded-md border font-medium bg-emerald-50 text-emerald-700 border-emerald-200">
                            ✓
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {concluida ? 'Meta atingida!' : `${diasRestantes} restantes · ${metaPorDia}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-sm font-semibold text-gray-900">
                        R$ {meta.valor_alvo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                      <div className="hidden group-hover:flex items-center gap-0.5 ml-1">
                        <button
                          onClick={() => handleEditar(meta)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded transition"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          onClick={() => onExcluir(meta.id)}
                          className="p-1 text-gray-400 hover:text-red-500 rounded transition"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${percentual}%`,
                        backgroundColor: meta.cor,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>R$ {meta.valor_acumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} acumulado</span>
                    <span>{Math.round(percentual)}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <MetaModal
        aberto={modalAberto}
        onFechar={handleFecharModal}
        onSalvar={handleSalvar}
        metaEditar={metaEditar}
      />
    </>
  )
}