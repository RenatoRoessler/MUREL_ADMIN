"use client";

import { useRef, type KeyboardEvent } from "react";
import styled from "styled-components";
import { ABAS_PROSPECCAO } from "@/lib/schemas/filtros";
import { ROTULO_STATUS } from "@/lib/prospeccao";
import type { StatusProspect } from "@/types/admin";

export const idAba = (status: StatusProspect) => `aba-prospeccao-${status}`;
export const ID_PAINEL_PROSPECCAO = "painel-prospeccao";

const Lista = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space[1]}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.faixaCinza};
  overflow-x: auto;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: grid;
    grid-template-columns: repeat(5, auto);
    gap: 0;
    overflow-x: visible;
  }
`;

const Aba = styled.button`
  min-height: 48px;
  padding: 0 ${({ theme }) => theme.space[3]}px;
  background: none;
  border: 0;
  border-bottom: 3px solid transparent;
  color: ${({ theme }) => theme.colors.nevoa};
  font: inherit;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.giz};
  }

  &[aria-selected="true"] {
    color: ${({ theme }) => theme.colors.giz};
    border-bottom-color: ${({ theme }) => theme.colors.amarelo};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.amarelo};
    outline-offset: -3px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 0 ${({ theme }) => theme.space[1]}px;
    font-size: 0.8125rem;
  }
`;

type AbasStatusProps = { ativa: StatusProspect; onChange: (status: StatusProspect) => void };

export function AbasStatus({ ativa, onChange }: AbasStatusProps) {
  const refs = useRef<Partial<Record<StatusProspect, HTMLButtonElement | null>>>({});

  function aoTeclar(e: KeyboardEvent, indice: number) {
    const ultimo = ABAS_PROSPECCAO.length - 1;
    const destino =
      e.key === "ArrowRight" ? (indice + 1) % ABAS_PROSPECCAO.length
      : e.key === "ArrowLeft" ? (indice - 1 + ABAS_PROSPECCAO.length) % ABAS_PROSPECCAO.length
      : e.key === "Home" ? 0
      : e.key === "End" ? ultimo
      : null;
    if (destino === null) return;
    e.preventDefault();
    const status = ABAS_PROSPECCAO[destino];
    onChange(status);
    refs.current[status]?.focus();
  }

  return (
    <Lista role="tablist" aria-label="Status do prospect">
      {ABAS_PROSPECCAO.map((status, indice) => (
        <Aba
          key={status}
          ref={(el) => {
            refs.current[status] = el;
          }}
          type="button"
          role="tab"
          id={idAba(status)}
          aria-selected={status === ativa}
          aria-controls={ID_PAINEL_PROSPECCAO}
          tabIndex={status === ativa ? 0 : -1}
          onClick={() => onChange(status)}
          onKeyDown={(e) => aoTeclar(e, indice)}
        >
          {ROTULO_STATUS[status]}
        </Aba>
      ))}
    </Lista>
  );
}
