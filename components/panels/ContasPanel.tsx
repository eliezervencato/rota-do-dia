'use client'

import { useState, useRef } from 'react'
import { GripVertical, Plus, Pencil, Trash2 } from 'lucide-react'
import { Conta } from '@/lib/types'

interface ContasPanelProps {
  contas: Conta[]
  getTotalAcumuladoPorConta: (contaId: string) => number
  onCriar: () => void
  onAtualizar: (conta: Conta) => void
  onExcluir: (id: string) => void
  onReordenar: (contas: Conta[]) => void
  semBorda?: boolean
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function badgeDia(conta: Conta) {
  if (conta.tipo === 'recorrente' && conta.dia_vencimento) {
    return `${conta.dia_vencimento}d`
  }
  if ((conta.tipo === 'parcelada' || conta.tipo === 'unica') && conta.data_vencimento) {
    return conta.data_vencimento.slice(8, 10) + '/' + conta.data_vencimento.slice(5, 7)
  }
  return null
}

export default function ContasPanel({
  contas,
  getTotalAcumuladoPorConta,
  onCriar,
  onAtualizar,
  onExcluir,
  onReordenar,
  semBorda,
}: ContasPanelProps) {
  const total = contas.filter(c => c.ativa).reduce((acc, c) => acc + c.valor, 0)

  const dragIndex = useRef<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)

  function handleDragStart(i: number) {
    dragIndex.current = i
  }

  function handleDragOver(e: React.DragEvent, i: number) {
    e.preventDefault()
    setDragOver(i)
  }

  function handleDrop(e: React.DragEvent, i: number) {
    e.preventDefault()
    const from = dragIndex.current
    if (from === null || from === i) {
      setDragOver(null)
      return
    }
    const nova = [...contas]
    const [item] = nova.splice(from, 1)
    nova.splice(i, 0, item)
    const reordenadas = nova.map((c, idx) => ({ ...c, prioridade: idx + 1 }))
    onReordenar(reordenadas)
    dragIndex.current = null
    setDragOver(null)
  }

  function handleDragEnd() {
    dragIndex.current = null
    setDragOver(null)
  }

  return (
    <div className={semBorda ? "" : "bg-white rounded-2xl border border-gray-200 p-5"}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">Contas do mês</h2>
          <p className="text-xs text-gray-500">Total: R$ {formatarMoeda(total)}</p>
        </div>
        <button
          onClick={onCriar}
          className="flex items-center gap-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Plus size={13} />
          Nova
        </button>
      </div>

      {contas.length === 0 && (
        <p className="text-xs text-gray-400 text-center py-4">Nenhuma conta cadastrada</p>
      )}

      <div className="flex flex-col gap-1">
        {contas.map((conta, i) => {
          const badge = badgeDia(conta)
          const isDragTarget = dragOver === i
          const acumulado = getTotalAcumuladoPorConta(conta.id)
          const progresso = Math.min(100, conta.valor > 0 ? (acumulado / conta.valor) * 100 : 0)
          const falta = Math.max(0, conta.valor - acumulado)

          return (
            <div
              key={conta.id}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragOver={e => handleDragOver(e, i)}
              onDrop={e => handleDrop(e, i)}
              onDragEnd={handleDragEnd}
              className={`
                group flex items-start gap-2 rounded-lg px-2 py-2.5 transition-colors
                ${isDragTarget ? 'bg-emerald-50 border border-emerald-200' : 'border border-transparent hover:bg-gray-50'}
                ${!conta.ativa ? 'opacity-50' : ''}
              `}
            >
              {/* Handle drag */}
              <div className="mt-0.5 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-400 shrink-0">
                <GripVertical size={14} />
              </div>

              {/* Cor da conta */}
              <div
                className="mt-1 w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: (conta as any).cor ?? '#10b981' }}
              />

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-medium text-gray-800 truncate">{conta.nome}</span>
                  {badge && (
                    <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 rounded px-1 leading-4 shrink-0">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {conta.tipo === 'recorrente' && `todo dia ${conta.dia_vencimento}`}
                  {conta.tipo === 'parcelada' && `parcela ${conta.parcela_atual}/${conta.num_parcelas}`}
                  {conta.tipo === 'unica' && 'pagamento único'}
                </p>
                {/* Barra de progresso real */}
                <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${progresso}%`,
                      backgroundColor: (conta as any).cor ?? '#10b981',
                    }}
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  R$ {formatarMoeda(acumulado)} acumulado · falta R$ {formatarMoeda(falta)}
                </p>
              </div>

              {/* Valor + ações */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-sm font-semibold text-gray-800">
                  R$ {formatarMoeda(conta.valor)}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onAtualizar(conta)}
                    className="p-1 rounded text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    onClick={() => onExcluir(conta.id)}
                    className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}