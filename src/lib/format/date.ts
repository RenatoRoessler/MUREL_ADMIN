import { EMPTY_VALUE } from "./digits";

const SOMENTE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

const dataFormat = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const dataHoraFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

// "2026-11-10" (sem hora) é um dia de calendário, não um instante: não pode sofrer deslocamento de fuso.
function toDate(value: string): Date | null {
  const dia = SOMENTE_DATA.exec(value);
  const date = dia ? new Date(Number(dia[1]), Number(dia[2]) - 1, Number(dia[3])) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | null | undefined): string {
  const date = value ? toDate(value) : null;
  return date ? dataFormat.format(date) : EMPTY_VALUE;
}

export function formatDateTime(value: string | null | undefined): string {
  const date = value ? toDate(value) : null;
  return date ? dataHoraFormat.format(date).replace(",", "") : EMPTY_VALUE;
}
