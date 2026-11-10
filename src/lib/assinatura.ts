import { STATUS_ASSINATURA, type StatusAssinatura } from "@/types/admin";

export type AcaoAssinatura = "estender-trial" | "alterar-plano" | "cortesia" | "bloquear" | "cancelar" | "reativar";

// Hipótese de negócio ainda não confirmada com o back: quais ações fazem sentido em cada situação.
// A API prevalece — se recusar, a tela mostra o motivo; aqui só evitamos oferecer o que claramente não cabe.
export function acoesDisponiveis(status: StatusAssinatura | null): AcaoAssinatura[] {
  switch (status) {
    case null:
      return ["alterar-plano"];
    case STATUS_ASSINATURA.Trial:
      return ["estender-trial", "alterar-plano", "cortesia", "bloquear", "cancelar"];
    case STATUS_ASSINATURA.Ativa:
      return ["alterar-plano", "cortesia", "bloquear", "cancelar"];
    case STATUS_ASSINATURA.Cortesia:
    case STATUS_ASSINATURA.Pendente:
      return ["alterar-plano", "bloquear", "cancelar"];
    case STATUS_ASSINATURA.Expirada:
      return ["alterar-plano", "reativar"];
    case STATUS_ASSINATURA.Bloqueada:
    case STATUS_ASSINATURA.Cancelada:
      return ["reativar"];
  }
}

const DIA_MS = 24 * 60 * 60 * 1000;

// Prévia (informativa) do novo fim do trial: soma os dias ao fim atual, ou a hoje se o trial já venceu.
// Quem decide o valor final é o servidor.
export function novoFimTrial(dataFimTrial: string | null, dias: number, agora = new Date()): Date {
  const fim = dataFimTrial ? new Date(dataFimTrial) : null;
  const base = fim && !Number.isNaN(fim.getTime()) && fim > agora ? fim : agora;
  return new Date(base.getTime() + dias * DIA_MS);
}
