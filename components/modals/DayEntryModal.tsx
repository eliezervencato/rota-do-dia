"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2, Coffee } from "lucide-react";
import { RegistroDiario, OutroGasto } from "@/lib/types";
import { MetaConta } from "@/lib/calculations/metaDiaria";

interface DayEntryModalProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (
    campos: Omit<
      RegistroDiario,
      "id" | "user_id" | "created_at" | "updated_at"
    >,
  ) => Promise<RegistroDiario | null>;
  onSalvarPorConta: (
    registroDiarioId: string,
    data: string,
    valores: { conta_id: string; valor_guardado: number }[],
  ) => Promise<boolean>;
  data: string;
  registroExistente?: RegistroDiario;
  contasDoDia?: MetaConta[];
  getValorGuardadoNoDia: (contaId: string, data: string) => number | null;
}

function formatarDataExibicao(data: string): string {
  const [ano, mes, dia] = data.split("-");
  const nomes = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];
  return `${dia} de ${nomes[parseInt(mes) - 1]} de ${ano}`;
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function isFuturo(data: string): boolean {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const [ano, mes, dia] = data.split("-").map(Number);
  const dataDate = new Date(ano, mes - 1, dia);
  return dataDate > hoje;
}

export default function DayEntryModal({
  aberto,
  onFechar,
  onSalvar,
  onSalvarPorConta,
  data,
  registroExistente,
  contasDoDia = [],
  getValorGuardadoNoDia,
}: DayEntryModalProps) {
  const soLeitura = isFuturo(data);

  const [folga, setFolga] = useState(false);
  const [valorRecebido, setValorRecebido] = useState("");
  const [gastoCombustivel, setGastoCombustivel] = useState("");
  const [outrosGastos, setOutrosGastos] = useState<OutroGasto[]>([]);
  const [observacoes, setObservacoes] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  // Valores guardados por conta: { [conta_id]: valor }
  const [valoresPorConta, setValoresPorConta] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (aberto) {
      if (registroExistente) {
        const ehFolga =
          registroExistente.valor_recebido === 0 &&
          registroExistente.gasto_combustivel === 0 &&
          registroExistente.observacoes === "__folga__";
        setFolga(ehFolga);
        setValorRecebido(
          ehFolga ? "" : String(registroExistente.valor_recebido),
        );
        setGastoCombustivel(
          ehFolga ? "" : String(registroExistente.gasto_combustivel),
        );
        setOutrosGastos([]);
        setObservacoes(ehFolga ? "" : (registroExistente.observacoes ?? ""));
      } else {
        setFolga(false);
        setValorRecebido("");
        setGastoCombustivel("");
        setOutrosGastos([]);
        setObservacoes("");
      }

      // Inicializa valores por conta: usa valor já salvo ou metaPorDia
      const iniciais: Record<string, string> = {};
      contasDoDia.forEach((meta) => {
        const jaGuardado = getValorGuardadoNoDia(meta.conta.id, data);
        iniciais[meta.conta.id] =
          jaGuardado !== null
            ? String(jaGuardado)
            : String(meta.metaPorDia.toFixed(2));
      });
      setValoresPorConta(iniciais);

      setErro("");
    }
  }, [aberto, registroExistente]);

  function adicionarOutroGasto() {
    setOutrosGastos((prev) => [...prev, { descricao: "", valor: 0 }]);
  }

  function atualizarOutroGasto(
    index: number,
    campo: keyof OutroGasto,
    valor: string,
  ) {
    setOutrosGastos((prev) =>
      prev.map((g, i) =>
        i === index
          ? {
              ...g,
              [campo]: campo === "valor" ? parseFloat(valor || "0") : valor,
            }
          : g,
      ),
    );
  }

  function removerOutroGasto(index: number) {
    setOutrosGastos((prev) => prev.filter((_, i) => i !== index));
  }

  const recebido = parseFloat(valorRecebido || "0");
  const combustivel = parseFloat(gastoCombustivel || "0");
  const totalOutros = outrosGastos.reduce((acc, g) => acc + g.valor, 0);
  const saldo = recebido - combustivel - totalOutros;
  const liquidoParaContas = recebido - combustivel - totalOutros;
  const metaTotalDia = contasDoDia.reduce((acc, m) => acc + m.metaPorDia, 0);
  const diferencaMeta = liquidoParaContas - metaTotalDia;

  async function handleSalvarFolga() {
    setSalvando(true);
    setErro("");
    const registro = await onSalvar({
      data,
      valor_recebido: 0,
      plataformas: [],
      gasto_combustivel: 0,
      outros_gastos: 0,
      observacoes: "__folga__",
      saldo: 0,
    });
    setSalvando(false);
    if (registro) onFechar();
    else setErro("Erro ao salvar. Tente novamente.");
  }

  async function handleSalvar() {
    if (!valorRecebido || recebido <= 0) {
      setErro("Informe o valor recebido no dia.");
      return;
    }
    setSalvando(true);
    setErro("");

    const registro = await onSalvar({
      data,
      valor_recebido: recebido,
      plataformas: [],
      gasto_combustivel: combustivel,
      outros_gastos: totalOutros,
      observacoes,
      saldo,
    });

    if (registro && contasDoDia.length > 0) {
      const valores = contasDoDia.map((meta) => ({
        conta_id: meta.conta.id,
        valor_guardado: parseFloat(valoresPorConta[meta.conta.id] || "0"),
      }));
      await onSalvarPorConta(registro.id, data, valores);
    }

    setSalvando(false);
    if (registro) onFechar();
    else setErro("Erro ao salvar. Tente novamente.");
  }

  if (!aberto) return null;

  const ehFolgaRegistrada = folga;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-4 sticky top-0 bg-white border-b border-gray-100 z-10">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {soLeitura
                ? "Previsão do dia"
                : ehFolgaRegistrada
                  ? "Dia de folga"
                  : "Registro do dia"}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {formatarDataExibicao(data)}
            </p>
          </div>
          <button
            onClick={onFechar}
            className="text-gray-400 hover:text-gray-600 transition p-1"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Contas previstas com campos editáveis */}
          {contasDoDia.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Contas previstas
              </p>
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                {contasDoDia.map((meta, i) => (
                  <div
                    key={`${meta.conta.id}-${i}`}
                    className={`flex items-center gap-3 px-3 py-2.5 ${
                      i < contasDoDia.length - 1
                        ? "border-b border-gray-100"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: (meta.conta as any).cor ?? "#10b981",
                        }}
                      />
                      <span className="text-sm text-gray-700 truncate">
                        {meta.conta.nome}
                      </span>
                    </div>
                    {/* Campo editável — só nos dias não futuros e sem folga */}
                    {!soLeitura && !ehFolgaRegistrada ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-xs text-gray-400">R$</span>
                        <input
                          type="number"
                          value={valoresPorConta[meta.conta.id] ?? ""}
                          onChange={(e) =>
                            setValoresPorConta((prev) => ({
                              ...prev,
                              [meta.conta.id]: e.target.value,
                            }))
                          }
                          min="0"
                          step="0.01"
                          className="w-24 px-2 py-1 rounded-lg border border-gray-300 text-sm text-right text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                        />
                      </div>
                    ) : (
                      <span className="text-sm font-semibold text-gray-800 shrink-0">
                        R$ {formatarMoeda(meta.metaPorDia)}
                      </span>
                    )}
                  </div>
                ))}
                <div className="flex items-center justify-between px-3 py-2.5 bg-gray-50 border-t border-gray-200">
                  <span className="text-xs font-semibold text-gray-500">
                    Meta do dia
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    R$ {formatarMoeda(metaTotalDia)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Dia futuro */}
          {soLeitura && (
            <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-3 text-sm text-blue-600">
              Dia ainda não chegou. Abra novamente quando for hoje ou depois
              para registrar o ganho.
            </div>
          )}

          {/* Folga registrada */}
          {!soLeitura && ehFolgaRegistrada && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-4 flex flex-col items-center gap-3 text-center">
              <Coffee size={24} className="text-amber-500" />
              <div>
                <p className="text-sm font-semibold text-amber-700">
                  Dia de folga registrado
                </p>
                <p className="text-xs text-amber-600 mt-0.5">
                  Este dia foi marcado como folga avulsa.
                </p>
              </div>
              <button
                onClick={() => setFolga(false)}
                className="text-xs text-amber-700 underline hover:no-underline"
              >
                Desfazer e registrar ganho
              </button>
            </div>
          )}

          {/* Campos editáveis */}
          {!soLeitura && !ehFolgaRegistrada && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Total recebido no dia (R$)
                </label>
                <input
                  type="number"
                  value={valorRecebido}
                  onChange={(e) => setValorRecebido(e.target.value)}
                  placeholder="0,00"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Combustível (R$)
                </label>
                <input
                  type="number"
                  value={gastoCombustivel}
                  onChange={(e) => setGastoCombustivel(e.target.value)}
                  placeholder="0,00"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Outros gastos
                  </label>
                  <button
                    onClick={adicionarOutroGasto}
                    className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium transition"
                  >
                    <Plus size={13} />
                    Adicionar
                  </button>
                </div>
                {outrosGastos.length === 0 ? (
                  <p className="text-xs text-gray-400">Nenhum outro gasto</p>
                ) : (
                  <div className="space-y-2">
                    {outrosGastos.map((gasto, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={gasto.descricao}
                          onChange={(e) =>
                            atualizarOutroGasto(i, "descricao", e.target.value)
                          }
                          placeholder="Descrição"
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                        />
                        <input
                          type="number"
                          value={gasto.valor || ""}
                          onChange={(e) =>
                            atualizarOutroGasto(i, "valor", e.target.value)
                          }
                          placeholder="R$"
                          min="0"
                          step="0.01"
                          className="w-24 px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                        />
                        <button
                          onClick={() => removerOutroGasto(i)}
                          className="text-gray-400 hover:text-red-500 transition"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Observações
                </label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Anotações livres sobre o dia..."
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition resize-none"
                />
              </div>

              {/* Saldo calculado */}
              <div
                className={`rounded-xl border px-4 py-3 ${
                  saldo >= 0
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">
                      Líquido disponível
                    </p>
                    <p
                      className={`text-xl font-bold ${saldo >= 0 ? "text-emerald-700" : "text-red-600"}`}
                    >
                      R$ {formatarMoeda(saldo)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      R$ {formatarMoeda(recebido)} recebido
                      {combustivel > 0 &&
                        ` − R$ ${formatarMoeda(combustivel)} combustível`}
                      {totalOutros > 0 &&
                        ` − R$ ${formatarMoeda(totalOutros)} outros`}
                    </p>
                  </div>

                  {metaTotalDia > 0 && (
                    <div className="text-right">
                      <p className="text-xs text-gray-400 mb-0.5">
                        Meta do dia
                      </p>
                      <p className="text-sm font-semibold text-gray-600">
                        R$ {formatarMoeda(metaTotalDia)}
                      </p>
                      <p
                        className={`text-xs font-medium mt-0.5 ${
                          diferencaMeta >= 0
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }`}
                      >
                        {diferencaMeta >= 0
                          ? `✓ +R$ ${formatarMoeda(diferencaMeta)}`
                          : `− R$ ${formatarMoeda(Math.abs(diferencaMeta))}`}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {erro && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {erro}
                </div>
              )}
            </>
          )}
        </div>

        {/* Botões */}
        <div className="flex gap-3 p-5 pt-0">
          <button
            onClick={onFechar}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            {soLeitura ? "Fechar" : "Cancelar"}
          </button>
          {!soLeitura && !ehFolgaRegistrada && (
            <>
              <button
                onClick={handleSalvarFolga}
                disabled={salvando}
                className="py-2.5 px-4 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 text-sm font-medium transition flex items-center gap-1.5"
              >
                <Coffee size={14} />
                Folga
              </button>
              <button
                onClick={handleSalvar}
                disabled={salvando}
                className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium transition"
              >
                {salvando ? "Salvando..." : "Salvar"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
