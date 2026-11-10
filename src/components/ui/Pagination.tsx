"use client";

import styled from "styled-components";
import { Button } from "./Button";

const Bar = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]}px;
  padding-top: ${({ theme }) => theme.space[3]}px;
  color: ${({ theme }) => theme.colors.nevoa};
  font-size: 0.875rem;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]}px;
`;

const TAMANHOS = [10, 20, 50];

type PaginationProps = {
  page: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
};

export function Pagination({
  page,
  pageSize,
  totalRecords,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const inicio = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;
  const fim = Math.min(page * pageSize, totalRecords);

  return (
    <Bar aria-label="Paginação">
      <span aria-live="polite">
        {inicio}–{fim} de {totalRecords} {totalRecords === 1 ? "registro" : "registros"}
      </span>
      <Controls>
        {onPageSizeChange ? (
          <label>
            Por página{" "}
            <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
              {TAMANHOS.map((tamanho) => (
                <option key={tamanho} value={tamanho}>
                  {tamanho}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Anterior
        </Button>
        <span>
          Página {Math.min(page, Math.max(totalPages, 1))} de {Math.max(totalPages, 1)}
        </span>
        <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Próxima
        </Button>
      </Controls>
    </Bar>
  );
}
