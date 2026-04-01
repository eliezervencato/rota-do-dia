"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Conta, TipoConta } from "@/lib/types";

interface ContaModalProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (conta: Omit<Conta, "id" | "user_id" | "created_at">) => void;
  contaEditar?: Conta | null;
}

const tipoLabels: Record<TipoConta, string> = {
  recorrente: "Recorrente mensal",
  parcelada: "Parcelada",
  unica: "Única",
};

export default function ContaModal({
  aberto,
  onFechar,
  onSalvar,
  contaEditar,
}: ContaModalProps) {
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<TipoConta>("recorrente");
  const [diaVencimento, setDiaVencimento] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const [numParcelas, setNumParcelas] = useState("");
  const [parcelaAtual, setParcelaAtual] = useState("");
  const [corSelecionada, setCor] = useState("#10b981");

  useEffect(() => {
    if (contaEditar) {
      setNome(contaEditar.nome);
      setValor(String(contaEditar.valor));
      setTipo(contaEditar.tipo);
      setDiaVencimento(String(contaEditar.dia_vencimento ?? ""));
      setDataVencimento(contaEditar.data_vencimento ?? "");
      setNumParcelas(String(contaEditar.num_parcelas ?? ""));
      setParcelaAtual(String(contaEditar.parcela_atual ?? ""));
      setCor(contaEditar.cor ?? "#10b981");
    } else {
      setNome("");
      setValor("");
      setTipo("recorrente");
      setDiaVencimento("");
      setDataVencimento("");
      setNumParcelas("");
      setParcelaAtual("");
      setCor("#10b981");
    }
  }, [contaEditar, aberto]);

  function handleSalvar() {
    if (!nome || !valor) return;

    onSalvar({
      nome,
      valor: parseFloat(valor),
      tipo,
      dia_vencimento:
        tipo === "recorrente" ? parseInt(diaVencimento) : undefined,
      data_vencimento: tipo !== "recorrente" ? dataVencimento : undefined,
      num_parcelas: tipo === "parcelada" ? parseInt(numParcelas) : undefined,
      parcela_atual: tipo === "parcelada" ? parseInt(parcelaAtual) : undefined,
      cor: corSelecionada,
      prioridade: 0, 
      ativa: true,
    });
    onFechar();
  }

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            {contaEditar ? "Editar conta" : "Nova conta"}
          </h2>
          <button
            onClick={onFechar}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nome
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Aluguel, Internet..."
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Valor (R$)
            </label>
            <input
              type="number"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tipo
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(tipoLabels) as TipoConta[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTipo(t)}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium transition ${
                    tipo === t
                      ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                      : "border-gray-300 text-gray-600 hover:border-gray-400"
                  }`}
                >
                  {tipoLabels[t]}
                </button>
              ))}
            </div>
          </div>

          {tipo === "recorrente" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Dia do vencimento
              </label>
              <input
                type="number"
                value={diaVencimento}
                onChange={(e) => setDiaVencimento(e.target.value)}
                placeholder="Ex: 7"
                min="1"
                max="31"
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
            </div>
          )}

          {tipo !== "recorrente" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Data de vencimento
              </label>
              <input
                type="date"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              />
            </div>
          )}

          {tipo === "parcelada" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Parcela atual
                </label>
                <input
                  type="number"
                  value={parcelaAtual}
                  onChange={(e) => setParcelaAtual(e.target.value)}
                  placeholder="Ex: 3"
                  min="1"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Total de parcelas
                </label>
                <input
                  type="number"
                  value={numParcelas}
                  onChange={(e) => setNumParcelas(e.target.value)}
                  placeholder="Ex: 12"
                  min="1"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cor no calendário
            </label>
            <div className="flex gap-2">
              {[
                "#10b981",
                "#3b82f6",
                "#f59e0b",
                "#8b5cf6",
                "#ef4444",
                "#ec4899",
                "#14b8a6",
                "#f97316",
              ].map((cor) => (
                <button
                  key={cor}
                  type="button"
                  onClick={() => setCor(cor)}
                  className={`w-7 h-7 rounded-full border-2 transition ${
                    corSelecionada === cor
                      ? "border-gray-900 scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: cor }}
                />
              ))}
            <input
              type="color"
              value={corSelecionada}
              onChange={(e) => setCor(e.target.value)}
              className="w-7 h-7 rounded-full cursor-pointer border-2 border-gray-300"
              title="Cor personalizada"
            />
            </div>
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
            disabled={!nome || !valor}
            className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-medium transition"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
