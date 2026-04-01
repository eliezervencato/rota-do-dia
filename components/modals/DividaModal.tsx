'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Divida } from '@/lib/types'

interface DividaModalProps {
  aberto: boolean
  onFechar: () => void
  onSalvar: (divida: Omit<Divida, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void
  dividaEditar?: Divida | null
}

export default function DividaModal({ aberto, onFechar, onSalvar, dividaEditar }: DividaModalProps) {
  const [nomeCredor, setNomeCredor] = useState('')
  const [valorTotal, setValorTotal] = useState('')
  const [valorAcumulado, setValorAcumulado] = useState('')

  useEffect(() => {
    if (dividaEditar) {
      setNomeCredor(dividaEditar.nome_credor)
      setValorTotal(String(dividaEditar.valor_total))
      setValorAcumulado(String(dividaEditar.valor_acumulado))
    } else {
      setNomeCredor('')
      setValorTotal('')
      setValorAcumulado('0')
    }
  }, [dividaEditar, aberto])

  function handleSalvar() {
    if (!nomeCredor || !valorTotal) return

    onSalvar({
      nome_credor: nomeCredor,
      valor_total: parseFloat(valorTotal),
      valor_acumulado: parseFloat(valorAcumulado || '0'),
      ordem_quitacao: 0,
    })
    onFechar()
  }

  if (!aberto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-md p-6">

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            {dividaEditar ? 'Editar dívida' : 'Nova dívida'}
          </h2>
          <button onClick={onFechar} className="text-gray-400 hover:text-gray-600 transition">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nome do credor
            </label>
            <input
              type="text"
              value={nomeCredor}
              onChange={e => setNomeCredor(e.target.value)}
              placeholder="Ex: Cartão Nubank, Empréstimo..."
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Valor total da dívida (R$)
            </label>
            <input
              type="number"
              value={valorTotal}
              onChange={e => setValorTotal(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Valor já pago / acumulado (R$)
            </label>
            <input
              type="number"
              value={valorAcumulado}
              onChange={e => setValorAcumulado(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
            <p className="text-xs text-amber-700">
              As dívidas são quitadas na ordem do menor para o maior valor (método snowball). A projeção de quitação será calculada automaticamente.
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
            disabled={!nomeCredor || !valorTotal}
            className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-medium transition"
          >
            Salvar
          </button>
        </div>

      </div>
    </div>
  )
}