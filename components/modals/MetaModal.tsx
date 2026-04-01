"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Meta } from "@/lib/types";

interface MetaModalProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (
    meta: Omit<Meta, "id" | "user_id" | "created_at" | "updated_at">,
  ) => void;
  metaEditar?: Meta | null;
}

const cores = [
  { label: "Roxo", valor: "#7F77DD" },
  { label: "Verde", valor: "#1D9E75" },
  { label: "Âmbar", valor: "#EF9F27" },
  { label: "Coral", valor: "#D85A30" },
  { label: "Azul", valor: "#378ADD" },
  { label: "Rosa", valor: "#D4537E" },
];

export default function MetaModal({
  aberto,
  onFechar,
  onSalvar,
  metaEditar,
}: MetaModalProps) {
  const [nome, setNome] = useState("");
  const [valorAlvo, setValorAlvo] = useState("");
  const [valorAcumulado, setValorAcumulado] = useState("0");
  const [prazo, setPrazo] = useState("");
  const [cor, setCor] = useState("#7F77DD");

  useEffect(() => {
    if (metaEditar) {
      setNome(metaEditar.nome);
      setValorAlvo(String(metaEditar.valor_alvo));
      setValorAcumulado(String(metaEditar.valor_acumulado));
      setPrazo(metaEditar.prazo ?? "");
      setCor(metaEditar.cor);
    } else {
      setNome("");
      setValorAlvo("");
      setValorAcumulado("0");
      setPrazo("");
      setCor("#7F77DD");
    }
  }, [metaEditar, aberto]);

  function handleSalvar() {
    if (!nome || !valorAlvo) return;

    onSalvar({
      nome,
      valor_alvo: parseFloat(valorAlvo),
      valor_acumulado: parseFloat(valorAcumulado || "0"),
      prazo: prazo || (null as any),
      cor,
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
            {metaEditar ? "Editar meta" : "Nova meta"}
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
              Nome da meta
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Viagem, Previdência, Reserva..."
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Valor alvo (R$)
            </label>
            <input
              type="number"
              value={valorAlvo}
              onChange={(e) => setValorAlvo(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Valor já acumulado (R$)
            </label>
            <input
              type="number"
              value={valorAcumulado}
              onChange={(e) => setValorAcumulado(e.target.value)}
              placeholder="0,00"
              min="0"
              step="0.01"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Prazo desejado (opcional)
            </label>
            <input
              type="date"
              value={prazo}
              onChange={(e) => setPrazo(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Cor no calendário
            </label>
            <div className="flex gap-2">
              {cores.map((c) => (
                <button
                  key={c.valor}
                  onClick={() => setCor(c.valor)}
                  title={c.label}
                  className={`w-8 h-8 rounded-full border-2 transition ${
                    cor === c.valor
                      ? "border-gray-900 scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: c.valor }}
                />
              ))}
              <input
                type="color"
                value={cor}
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
            disabled={!nome || !valorAlvo}
            className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-medium transition"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
