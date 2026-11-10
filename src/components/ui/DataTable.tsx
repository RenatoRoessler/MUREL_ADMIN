"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "./Skeleton";

const Scroller = styled.div`
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.asfalto3};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9375rem;
`;

const Th = styled.th<{ $align: "left" | "right" }>`
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  text-align: ${({ $align }) => $align};
  font-size: 0.8125rem;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.nevoa};
  background: ${({ theme }) => theme.colors.asfalto2};
  white-space: nowrap;
`;

const Td = styled.td<{ $align: "left" | "right" }>`
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  text-align: ${({ $align }) => $align};
  border-top: 1px solid ${({ theme }) => theme.colors.asfalto3};
`;

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
};

type DataTableProps<T> = {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  loading?: boolean;
  empty?: ReactNode;
};

const LINHAS_ESQUELETO = 5;

export function DataTable<T>({ caption, columns, rows, getRowKey, loading = false, empty }: DataTableProps<T>) {
  const vazio = !loading && rows.length === 0;

  return (
    <Scroller>
      <Table aria-busy={loading || undefined}>
        <caption style={visuallyHidden}>
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <Th key={column.key} scope="col" $align={column.align ?? "left"}>
                {column.header}
              </Th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: LINHAS_ESQUELETO }, (_, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <Td key={column.key} $align={column.align ?? "left"}>
                      <Skeleton />
                    </Td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr key={getRowKey(row)}>
                  {columns.map((column) => (
                    <Td key={column.key} $align={column.align ?? "left"}>
                      {column.cell(row)}
                    </Td>
                  ))}
                </tr>
              ))}
        </tbody>
      </Table>
      {vazio ? (empty ?? <EmptyState title="Nenhum registro encontrado" />) : null}
    </Scroller>
  );
}

// Legenda só para tecnologias assistivas (a tabela já tem título visual na página).
const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
} as const;
