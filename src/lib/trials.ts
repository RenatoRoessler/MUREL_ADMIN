import type { Tone } from "@/lib/format/status";
import type { TrialAdmin } from "@/types/admin";

export type ClassificacaoTrial = { rotulo: string; tom: Tone; vencido: boolean };

// Limiares alinhados aos indicadores do dashboard (vencendo em 3 e em 7 dias).
export const LIMITE_URGENTE_DIAS = 3;
export const LIMITE_ATENCAO_DIAS = 7;

export function estaVencido(trial: Pick<TrialAdmin, "diasRestantes" | "dataFimTrial">, agora = new Date()): boolean {
  if (trial.diasRestantes < 0) return true;
  const fim = Date.parse(trial.dataFimTrial);
  return !Number.isNaN(fim) && fim < agora.getTime();
}

export function classificarTrial(trial: TrialAdmin, agora = new Date()): ClassificacaoTrial {
  if (estaVencido(trial, agora)) {
    const atraso = Math.abs(Math.min(trial.diasRestantes, 0));
    return { rotulo: atraso > 0 ? `Vencido há ${atraso} d` : "Vencido", tom: "alerta", vencido: true };
  }
  const dias = trial.diasRestantes;
  const rotulo = dias === 0 ? "Vence hoje" : `Em ${dias} d`;
  if (dias <= LIMITE_URGENTE_DIAS) return { rotulo, tom: "alerta", vencido: false };
  if (dias <= LIMITE_ATENCAO_DIAS) return { rotulo, tom: "aviso", vencido: false };
  return { rotulo, tom: "neutro", vencido: false };
}

// Sem entradas em 30 dias: a empresa não está usando o sistema, candidata a contato antes do fim.
export const semUsoRecente = (trial: TrialAdmin) => trial.entradasUltimos30Dias === 0;

// Mais urgente primeiro: vencidos (mais antigos antes), depois os que vencem logo.
export function ordenarPorFim(trials: TrialAdmin[]): TrialAdmin[] {
  return [...trials].sort((a, b) => a.diasRestantes - b.diasRestantes);
}
