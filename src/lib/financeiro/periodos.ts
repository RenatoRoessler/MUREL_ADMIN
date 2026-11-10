import { hojeComoDia } from "@/lib/dateRange";

export type Periodo = { de: string; ate: string };

const dia = (data: Date) => hojeComoDia(data);

export function atalhosDePeriodo(agora = new Date()): Record<"esteMes" | "mesPassado" | "ultimos90", Periodo> {
  const ano = agora.getFullYear();
  const mes = agora.getMonth();
  return {
    esteMes: { de: dia(new Date(ano, mes, 1)), ate: dia(new Date(ano, mes + 1, 0)) },
    mesPassado: { de: dia(new Date(ano, mes - 1, 1)), ate: dia(new Date(ano, mes, 0)) },
    ultimos90: { de: dia(new Date(ano, agora.getMonth(), agora.getDate() - 89)), ate: dia(agora) },
  };
}

export function periodoValido({ de, ate }: Periodo): boolean {
  return de <= ate;
}
