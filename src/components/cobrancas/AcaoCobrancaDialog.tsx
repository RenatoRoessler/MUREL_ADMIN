"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAcoesCobranca } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { formatDate } from "@/lib/format/date";
import { formatMoney } from "@/lib/format/money";
import { motivoObrigatorioSchema } from "@/lib/schemas/cobrancas";
import type { Cobranca } from "@/types/admin";

type AcaoCobrancaDialogProps = {
  acao: "cancelar" | "estornar" | null;
  cobranca: Cobranca | null;
  onClose: () => void;
};

const TEXTO = {
  cancelar: { titulo: "Cancelar cobrança", confirmar: "Cancelar cobrança", sucesso: "Cobrança cancelada." },
  estornar: { titulo: "Estornar cobrança", confirmar: "Estornar", sucesso: "Cobrança estornada." },
} as const;

// Cancelar e estornar exigem motivo e confirmação; o envio fica bloqueado enquanto a chamada não termina.
export function AcaoCobrancaDialog({ acao, cobranca, onClose }: AcaoCobrancaDialogProps) {
  const { cancelar, estornar } = useAcoesCobranca();
  const { executar, loading } = useExecutar();

  if (!acao || !cobranca) return null;
  const texto = TEXTO[acao];

  async function confirmar(motivo?: string) {
    if (!cobranca || !acao) return;
    const valido = motivoObrigatorioSchema.safeParse(motivo ?? "");
    if (!valido.success) return;
    const mutacao = acao === "cancelar" ? cancelar : estornar;
    const ok = await executar(
      () => mutacao.mutateAsync({ cobrancaId: cobranca.cobrancaId, body: { motivo: valido.data } }),
      texto.sucesso,
    );
    if (ok) onClose();
  }

  return (
    <ConfirmDialog
      open
      danger
      title={texto.titulo}
      description={`Cobrança de ${formatMoney(cobranca.valor)} com vencimento em ${formatDate(cobranca.vencimento)}.`}
      confirmLabel={texto.confirmar}
      motivo="obrigatorio"
      loading={loading}
      onConfirm={confirmar}
      onCancel={onClose}
    />
  );
}
