// Filtros de data chegam da URL como yyyy-MM-dd (dia de calendário) e vão para a API como instante ISO.
const DIA = /^(\d{4})-(\d{2})-(\d{2})$/;

function diaLocal(valor: string, hora: [number, number, number, number]): string | undefined {
  const partes = DIA.exec(valor);
  if (!partes) return undefined;
  const data = new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]), ...hora);
  return Number.isNaN(data.getTime()) ? undefined : data.toISOString();
}

export const inicioDoDia = (valor: string | undefined) => (valor ? diaLocal(valor, [0, 0, 0, 0]) : undefined);
export const fimDoDia = (valor: string | undefined) => (valor ? diaLocal(valor, [23, 59, 59, 999]) : undefined);

export function hojeComoDia(agora = new Date()): string {
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}
