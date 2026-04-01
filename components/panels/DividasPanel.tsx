'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Divida } from '@/lib/types'
import DividaModal from '@/components/modals/DividaModal'

interface DividasPanelProps {
  dividas: Divida[]
  metaPorDiaRestante: number
  onCriar: (divida: Omit<Divida, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void
  onAtualizar: (id: string, campos: Partial<Divida>) => void
  onExcluir: (id: string) => void
  semBorda?: boolean
}

function calcularProjecao(divida: Divida, valorPorDia: number): string {
  if (valorPorDia <= 0) return 'indefinido'
  const faltante = divida.valor_total - divida.valor_acumulado
  if (faltante <= 0) return 'quitada'
  const dias = Math.ceil(faltante / valorPorDia)
  const meses = Math.ceil(dias / 22)
  if (meses <= 1) return `~${dias} dias úteis`
  return `~${meses} meses`
}

export default function DividasPanel({ dividas, metaPorDiaRestante, onCriar, onAtualizar, onExcluir, semBorda }: DividasPanelProps) {
  const [modalAberto, setModalAberto] = useState(false)
  const [dividaEditar, setDividaEditar] = useState<Divida | null>(null)

  function handleEditar(divida: Divida) {
    setDividaEditar(divida)
    setModalAberto(true)
  }

  function handleFecharModal() {
    setModalAberto(false)
    setDividaEditar(null)
  }

  function handleSalvar(dados: Omit<Divida, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    if (dividaEditar) {
      onAtualizar(dividaEditar.id, dados)
    } else {
      onCriar(dados)
    }
  }

  const totalDividas = dividas.reduce((acc, d) => acc + (d.valor_total - d.valor_acumulado), 0)
  const dividasOrdenadas = [...dividas].sort((a, b) => a.valor_total - b.valor_total)

  return (
    <>
      <div className={semBorda ? "" : "bg-white rounded-2xl border border-gray-200 p-5"}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Dívidas em aberto</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Total: R$ {totalDividas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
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

        {dividas.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">
            Nenhuma dívida cadastrada
          </p>
        ) : (
          <div className="space-y-4">
            {dividasOrdenadas.map((divida, index) => {
              const faltante = divida.valor_total - divida.valor_acumulado
              const percentual = Math.min((divida.valor_acumulado / divida.valor_total) * 100, 100)
              const projecao = calcularProjecao(divida, metaPorDiaRestante)
              const quitada = faltante <= 0

              return (
                <div key={divida.id} className="group">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-400">#{index + 1}</span>
                        <span className="text-sm font-medium text-gray-900 truncate">
                          {divida.nome_credor}
                        </span>
                        {quitada && (
                          <span className="text-xs px-1.5 py-0.5 rounded-md border font-medium bg-emerald-50 text-emerald-700 border-emerald-200">
                            Quitada
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {quitada ? 'Parabéns!' : `proj. quitação: ${projecao}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-sm font-semibold text-red-500">
                        R$ {faltante.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                      <div className="hidden group-hover:flex items-center gap-0.5 ml-1">
                        <button
                          onClick={() => handleEditar(divida)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded transition"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          onClick={() => onExcluir(divida.id)}
                          className="p-1 text-gray-400 hover:text-red-500 rounded transition"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-400 transition-all"
                      style={{ width: `${percentual}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>R$ {divida.valor_acumulado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} pago</span>
                    <span>total R$ {divida.valor_total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <DividaModal
        aberto={modalAberto}
        onFechar={handleFecharModal}
        onSalvar={handleSalvar}
        dividaEditar={dividaEditar}
      />
    </>
  )
}