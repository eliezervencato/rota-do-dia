'use client'

import { DiaCalendario, MetaConta, toISO } from '@/lib/calculations/metaDiaria'
import { RegistroDiario } from '@/lib/types'

interface DiaComRegistro extends DiaCalendario {
  registro?: RegistroDiario
}

interface CalendarGridProps {
  dias: DiaComRegistro[]
  diasSemanaHeader: string[]
  offsetInicio: number
  metaContas: MetaConta[]
  onClickDia: (iso: string) => void
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

const MAX_BARRAS = 3

export default function CalendarGrid({
  dias,
  diasSemanaHeader,
  offsetInicio,
  metaContas,
  onClickDia,
}: CalendarGridProps) {
  if (dias.length === 0) return null

  const totalCelulas = offsetInicio + dias.length
  const totalLinhas = Math.ceil(totalCelulas / 7)

  const barrasPorIso: Record<string, { cor: string; contaId: string; isPast: boolean }[]> = {}

  metaContas.forEach(meta => {
    const cor = (meta.conta as any).cor ?? '#10b981'
    meta.diasUteis.forEach(d => {
      const iso = toISO(d)
      if (!barrasPorIso[iso]) barrasPorIso[iso] = []
      const jaExiste = barrasPorIso[iso].some(b => b.contaId === meta.conta.id)
      if (!jaExiste) {
        barrasPorIso[iso].push({ cor, contaId: meta.conta.id, isPast: false })
      }
    })
  })

  dias.forEach(d => {
    const barras = barrasPorIso[d.iso]
    if (barras) barras.forEach(b => { b.isPast = d.isPassado })
  })

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Cabeçalho dias da semana */}
      <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
        {diasSemanaHeader.map(d => (
          <div
            key={d}
            className="text-center text-[10px] sm:text-xs font-medium text-gray-500 py-1.5 sm:py-2 border-r border-gray-200 last:border-r-0"
          >
            {/* Mobile: só primeira letra. Desktop: abreviação completa */}
            <span className="sm:hidden">{d[0]}</span>
            <span className="hidden sm:inline">{d}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {Array.from({ length: offsetInicio }).map((_, i) => (
          <div
            key={`offset-${i}`}
            className="border-r border-b border-gray-100 bg-gray-50 h-14 sm:h-20"
          />
        ))}

        {dias.map((dia, i) => {
          const posicao = i + offsetInicio
          const isUltimaColuna = posicao % 7 === 6
          const isUltimaLinha = Math.floor(posicao / 7) === totalLinhas - 1
          const coluna = posicao % 7

          const barras = barrasPorIso[dia.iso] ?? []
          const barrasVisiveis = barras.slice(0, MAX_BARRAS)
          const excesso = barras.length > MAX_BARRAS ? barras.length - MAX_BARRAS : 0

          const barrasComBordas = barrasVisiveis.map(barra => {
            const isoPrev = coluna === 0 ? null : (dias[i - 1]?.iso ?? null)
            const isoNext = isUltimaColuna ? null : (dias[i + 1]?.iso ?? null)
            const temPrev = isoPrev ? (barrasPorIso[isoPrev] ?? []).some(b => b.contaId === barra.contaId) : false
            const temNext = isoNext ? (barrasPorIso[isoNext] ?? []).some(b => b.contaId === barra.contaId) : false
            return { ...barra, isInicio: !temPrev, isFim: !temNext }
          })

          return (
            <DiaCell
              key={dia.iso}
              dia={dia}
              barras={barrasComBordas}
              excesso={excesso}
              isUltimaColuna={isUltimaColuna}
              isUltimaLinha={isUltimaLinha}
              onClick={() => onClickDia(dia.iso)}
            />
          )
        })}
      </div>
    </div>
  )
}

function DiaCell({
  dia,
  barras,
  excesso,
  isUltimaColuna,
  isUltimaLinha,
  onClick,
}: {
  dia: DiaComRegistro
  barras: { cor: string; isPast: boolean; isInicio: boolean; isFim: boolean }[]
  excesso: number
  isUltimaColuna: boolean
  isUltimaLinha: boolean
  onClick: () => void
}) {
  const { date, isHoje, isPassado, isFuturo, isDiaUtil, metaTotal, registro } = dia
  const numero = date.getDate()
  const temRegistro = !!registro
  const saldo = registro?.saldo ?? 0
  const saldoPositivo = saldo >= 0

  let bgClass = 'bg-white'
  if (!isDiaUtil) bgClass = 'bg-gray-50'
  if (isHoje) bgClass = 'bg-emerald-50'

  return (
    <div
      className={`
        relative ${bgClass} cursor-pointer transition-colors hover:bg-emerald-50 overflow-hidden
        flex flex-col h-14 sm:h-20
        ${!isUltimaColuna ? 'border-r border-gray-200' : ''}
        ${!isUltimaLinha ? 'border-b border-gray-200' : ''}
      `}
      onClick={onClick}
    >
      <div className="flex items-center gap-0.5 sm:gap-1 px-1 sm:px-2 pt-1 sm:pt-2">
        <span className={`
          text-[10px] sm:text-xs font-semibold w-5 h-5 sm:w-6 sm:h-6
          flex items-center justify-center rounded-full shrink-0
          ${isHoje ? 'bg-emerald-600 text-white' : ''}
          ${!isHoje && isPassado && isDiaUtil ? 'text-gray-700' : ''}
          ${!isHoje && isFuturo && isDiaUtil ? 'text-gray-400' : ''}
          ${!isDiaUtil ? 'text-gray-300' : ''}
        `}>
          {numero}
        </span>

        {/* Valor — esconde no mobile para células pequenas */}
        {isDiaUtil && (
          <span className="hidden sm:block text-[10px] leading-none truncate min-w-0 flex-1">
            {(isPassado || isHoje) && temRegistro && (
              <span className={`font-bold ${saldoPositivo ? 'text-emerald-600' : 'text-red-500'}`}>
                R${formatarMoeda(saldo)}
              </span>
            )}
            {isPassado && !temRegistro && (
              <span className="text-gray-300">—</span>
            )}
            {(isFuturo || (isHoje && !temRegistro)) && metaTotal > 0 && (
              <span className="text-gray-400">R${formatarMoeda(metaTotal)}</span>
            )}
          </span>
        )}

        {excesso > 0 && (
          <span className="hidden sm:block text-[9px] font-bold bg-gray-200 text-gray-600 rounded px-1 leading-4 shrink-0">
            +{excesso}
          </span>
        )}
      </div>

      {/* Barras de progresso */}
      {isDiaUtil && barras.length > 0 && (
        <div className="mt-auto flex flex-col gap-[2px] sm:gap-[3px] pb-[3px] sm:pb-[5px]">
          {barras.map((barra, idx) => (
            <div
              key={idx}
              style={{
                height: 3,
                backgroundColor: barra.cor,
                opacity: barra.isPast ? 0.3 : 0.85,
                marginLeft: barra.isInicio ? 2 : 0,
                marginRight: barra.isFim ? 2 : 0,
                borderRadius: barra.isInicio && barra.isFim
                  ? 2
                  : barra.isInicio
                  ? '2px 0 0 2px'
                  : barra.isFim
                  ? '0 2px 2px 0'
                  : 0,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}