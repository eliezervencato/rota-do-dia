'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import ContasPanel from '@/components/panels/ContasPanel'
import DividasPanel from '@/components/panels/DividasPanel'
import MetasPanel from '@/components/panels/MetasPanel'
import ConfigModal from '@/components/modals/ConfigModal'
import ContaModal from '@/components/modals/ContaModal'
import DayEntryModal from '@/components/modals/DayEntryModal'
import CalendarGrid from '@/components/calendar/CalendarGrid'
import { useContas } from '@/hooks/useContas'
import { useDividas } from '@/hooks/useDividas'
import { useMetas } from '@/hooks/useMetas'
import { useConfiguracoes } from '@/hooks/useConfiguracoes'
import { useRegistrosDiarios } from '@/hooks/useRegistrosDiarios'
import { useRegistrosPorConta } from '@/hooks/useRegistrosPorConta'
import { useCalendario } from '@/hooks/useCalendario'
import { Conta } from '@/lib/types'
import { getContasDoDia } from '@/lib/calculations/metaDiaria'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import AlertasPanel from '@/components/panels/AlertasPanel'
import { useAlertas } from '@/hooks/useAlertas'

type AbaAtiva = 'contas' | 'dividas' | 'metas' | 'alertas'

const formatarResumo = (valor: number) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

export default function DashboardPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [configAberto, setConfigAberto] = useState(false)
  const [dataModal, setDataModal] = useState<string | null>(null)
  const [contaParaEditar, setContaParaEditar] = useState<Conta | null>(null)
  const [contaModalAberto, setContaModalAberto] = useState(false)
  const [abaAtiva, setAbaAtiva] = useState<AbaAtiva>('contas')

  const { contas, carregando: carregandoContas, criar: criarConta, atualizar: atualizarConta, reordenar: reordenarContas, excluir: excluirConta } = useContas()
  const { dividas, carregando: carregandoDividas, criar: criarDivida, atualizar: atualizarDivida, excluir: excluirDivida } = useDividas()
  const { metas, carregando: carregandoMetas, criar: criarMeta, atualizar: atualizarMeta, excluir: excluirMeta } = useMetas()
  const { config, carregando: carregandoConfig, salvar: salvarConfig } = useConfiguracoes()
  const { registros, carregando: carregandoRegistros, salvarRegistro, getRegistroPorData } = useRegistrosDiarios()
  const {
    carregando: carregandoRegistrosPorConta,
    salvarRegistrosPorConta,
    getAcumuladoPorConta,
    getTotalAcumuladoPorConta,
    getValorGuardadoNoDia,
  } = useRegistrosPorConta()

  const {
    ano, mes, nomeMes,
    dias, diasSemanaHeader, offsetInicio,
    resumo, metaContas,
    irParaMesAnterior, irParaProximoMes, irParaHoje,
  } = useCalendario({
    config,
    contas,
    excecoes: [],
    registros,
    getAcumuladoPorConta,
  })

  const alertas = useAlertas({
    contas,
    dividas,
    metas,
    registros,
    metaContas,
    metaPorDiaRestante: resumo.metaPorDiaRestante,
  })

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/login'); return }
      setEmail(user.email ?? '')
    })
  }, [router])

  const carregando = carregandoContas || carregandoDividas || carregandoMetas || carregandoConfig || carregandoRegistros || carregandoRegistrosPorConta

  if (carregando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Carregando...</p>
      </div>
    )
  }

  const contasDoDiaModal = dataModal
    ? getContasDoDia(new Date(dataModal + 'T00:00:00'), metaContas)
    : []

  const abas: { id: AbaAtiva; label: string; badge?: number }[] = [
    { id: 'contas', label: 'Contas', badge: contas.length },
    { id: 'dividas', label: 'Dívidas', badge: dividas.length },
    { id: 'metas', label: 'Metas', badge: metas.length },
    { id: 'alertas', label: 'Alertas', badge: alertas.length },
  ]

  const sidebarContent = (
    <div className="flex flex-col gap-4">
      <ContasPanel
        contas={contas}
        getTotalAcumuladoPorConta={getTotalAcumuladoPorConta}
        onCriar={() => {
          setContaParaEditar(null)
          setContaModalAberto(true)
        }}
        onAtualizar={(conta) => {
          setContaParaEditar(conta)
          setContaModalAberto(true)
        }}
        onExcluir={(id) => excluirConta(id)}
        onReordenar={reordenarContas}
      />
      <DividasPanel
        dividas={dividas}
        metaPorDiaRestante={resumo.metaPorDiaRestante}
        onCriar={criarDivida}
        onAtualizar={atualizarDivida}
        onExcluir={excluirDivida}
      />
      <MetasPanel
        metas={metas}
        onCriar={criarMeta}
        onAtualizar={atualizarMeta}
        onExcluir={excluirMeta}
      />
      <AlertasPanel alertas={alertas} />
    </div>
  )

  const calendarioContent = (
    <div className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-5">

      {/* Cabeçalho do calendário */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={irParaMesAnterior}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition"
          >
            <ChevronLeft size={16} />
          </button>
          <h2 className="text-sm sm:text-base font-semibold text-gray-900">
            {nomeMes} {ano}
          </h2>
          <button
            onClick={irParaProximoMes}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={irParaHoje}
            className="text-xs text-emerald-600 hover:text-emerald-700 font-medium px-2 py-1 rounded-lg hover:bg-emerald-50 transition"
          >
            Hoje
          </button>
        </div>
      </div>

      {/* Resumo do mês */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-5">
        <div className="bg-gray-50 rounded-xl p-2.5 sm:p-3">
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Meta total</p>
          <p className="text-xs sm:text-sm font-bold text-gray-900">
            R$ {formatarResumo(resumo.metaTotal)}
          </p>
        </div>
        <div className="bg-emerald-50 rounded-xl p-2.5 sm:p-3">
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Acumulado</p>
          <p className="text-xs sm:text-sm font-bold text-emerald-700">
            R$ {formatarResumo(resumo.acumulado)}
          </p>
        </div>
        <div className="bg-amber-50 rounded-xl p-2.5 sm:p-3">
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Faltam</p>
          <p className="text-xs sm:text-sm font-bold text-amber-700">
            R$ {formatarResumo(resumo.faltam)}
          </p>
        </div>
        <div className="bg-blue-50 rounded-xl p-2.5 sm:p-3">
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Por dia útil</p>
          <p className="text-xs sm:text-sm font-bold text-blue-700">
            R$ {formatarResumo(resumo.metaPorDiaRestante)}
          </p>
        </div>
      </div>

      {/* Grade do calendário */}
      <CalendarGrid
        dias={dias}
        diasSemanaHeader={diasSemanaHeader}
        offsetInicio={offsetInicio}
        metaContas={metaContas}
        onClickDia={(iso) => setDataModal(iso)}
      />
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        email={email}
        alertas={alertas.filter(a => a.tipo === 'danger').length}
        onAbrirConfig={() => setConfigAberto(true)}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">

        {/* Layout desktop: duas colunas */}
        <div className="hidden lg:flex gap-4">
          <div className="flex-1 min-w-0">
            {calendarioContent}
          </div>
          <div className="w-72 shrink-0">
            {sidebarContent}
          </div>
        </div>

        {/* Layout mobile/tablet: coluna única */}
        <div className="lg:hidden flex flex-col gap-4">

          {/* Calendário */}
          {calendarioContent}

          {/* Abas da sidebar */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="flex border-b border-gray-200">
              {abas.map(aba => (
                <button
                  key={aba.id}
                  onClick={() => setAbaAtiva(aba.id)}
                  className={`flex-1 py-3 text-xs font-medium transition flex items-center justify-center gap-1.5 ${
                    abaAtiva === aba.id
                      ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {aba.label}
                  {aba.badge !== undefined && aba.badge > 0 && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      abaAtiva === aba.id
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {aba.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-4">
              {abaAtiva === 'contas' && (
                <ContasPanel
                  contas={contas}
                  getTotalAcumuladoPorConta={getTotalAcumuladoPorConta}
                  onCriar={() => { setContaParaEditar(null); setContaModalAberto(true) }}
                  onAtualizar={(conta) => { setContaParaEditar(conta); setContaModalAberto(true) }}
                  onExcluir={(id) => excluirConta(id)}
                  onReordenar={reordenarContas}
                  semBorda
                />
              )}
              {abaAtiva === 'dividas' && (
                <DividasPanel
                  dividas={dividas}
                  metaPorDiaRestante={resumo.metaPorDiaRestante}
                  onCriar={criarDivida}
                  onAtualizar={atualizarDivida}
                  onExcluir={excluirDivida}
                  semBorda
                />
              )}
              {abaAtiva === 'metas' && (
                <MetasPanel
                  metas={metas}
                  onCriar={criarMeta}
                  onAtualizar={atualizarMeta}
                  onExcluir={excluirMeta}
                  semBorda
                />
              )}
              {abaAtiva === 'alertas' && (
                <AlertasPanel alertas={alertas} semBorda />
              )}
            </div>
          </div>

        </div>
      </div>

      <ConfigModal
        aberto={configAberto}
        onFechar={() => setConfigAberto(false)}
        onSalvar={salvarConfig}
        config={config}
      />

      {contaModalAberto && (
        <ContaModal
          aberto={contaModalAberto}
          onFechar={() => { setContaModalAberto(false); setContaParaEditar(null) }}
          onSalvar={async (dados) => {
            if (contaParaEditar) {
              await atualizarConta(contaParaEditar.id, dados)
            } else {
              await criarConta(dados)
            }
            setContaModalAberto(false)
            setContaParaEditar(null)
          }}
          contaEditar={contaParaEditar ?? undefined}
        />
      )}

      {dataModal && (
        <DayEntryModal
          aberto={true}
          onFechar={() => setDataModal(null)}
          onSalvar={salvarRegistro}
          onSalvarPorConta={salvarRegistrosPorConta}
          data={dataModal}
          registroExistente={getRegistroPorData(dataModal)}
          contasDoDia={contasDoDiaModal}
          getValorGuardadoNoDia={getValorGuardadoNoDia}
        />
      )}
    </div>
  )
}