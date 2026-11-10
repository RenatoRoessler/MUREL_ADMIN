"use client";

import { DataTable, type Column } from "./DataTable";
import { EmptyState } from "./EmptyState";
import type { Registro } from "@/types/admin";

const LIMITE_COLUNAS = 6;

function texto(valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") return "—";
  if (typeof valor === "object") return JSON.stringify(valor);
  return String(valor);
}

type TabelaRegistrosProps = { caption: string; registros: Registro[]; vazio: string };

// Tabela para listas cujo formato ainda não foi observado na API: mostra as chaves que vierem, sem inventar tipos.
// Trocar por colunas tipadas assim que houver dados reais.
export function TabelaRegistros({ caption, registros, vazio }: TabelaRegistrosProps) {
  const chaves = Array.from(new Set(registros.flatMap((registro) => Object.keys(registro)))).slice(0, LIMITE_COLUNAS);
  const colunas: Column<Registro>[] = chaves.map((chave) => ({
    key: chave,
    header: chave,
    cell: (registro) => texto(registro[chave]),
  }));

  return (
    <DataTable
      caption={caption}
      columns={colunas}
      rows={registros}
      getRowKey={(registro) => JSON.stringify(registro)}
      empty={<EmptyState title={vazio} />}
    />
  );
}
