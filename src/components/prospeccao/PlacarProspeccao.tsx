"use client";

import styled from "styled-components";
import { ROTULO_STATUS } from "@/lib/prospeccao";
import { STATUS_PROSPECT, type ResumoProspeccaoItem, type StatusProspect } from "@/types/admin";

// Ordem do placar; Convertidos é só número (o cadastro segue em Empresas).
const ORDEM: readonly StatusProspect[] = [
  STATUS_PROSPECT.Novo,
  STATUS_PROSPECT.EmContato,
  STATUS_PROSPECT.EmTeste,
  STATUS_PROSPECT.Perdido,
  STATUS_PROSPECT.NaoExiste,
  STATUS_PROSPECT.Convertido,
];

const Placar = styled.dl`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  margin: ${({ theme }) => theme.space[4]}px 0;
  background: ${({ theme }) => theme.colors.asfalto2};
  border: 1px solid ${({ theme }) => theme.colors.faixaCinza};
  border-radius: ${({ theme }) => theme.radii.md};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const Celula = styled.div`
  padding: ${({ theme }) => theme.space[3]}px ${({ theme }) => theme.space[2]}px;
  text-align: center;

  & + & {
    border-left: 1px solid ${({ theme }) => theme.colors.faixaCinza};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    &:nth-child(4) {
      border-left: 0;
    }
    &:nth-child(n + 4) {
      border-top: 1px solid ${({ theme }) => theme.colors.faixaCinza};
    }
  }
`;

const Rotulo = styled.dt`
  color: ${({ theme }) => theme.colors.nevoa};
  font-size: 0.875rem;
  white-space: nowrap;
`;

const Valor = styled.dd`
  margin: ${({ theme }) => theme.space[1] / 2}px 0 0;
  color: ${({ theme }) => theme.colors.amarelo};
  font-family: ${({ theme }) => theme.fontFamilies.mono};
  font-size: 1.5rem;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-variant-numeric: tabular-nums;
`;

type PlacarProps = { resumo: ResumoProspeccaoItem[] | undefined };

export function PlacarProspeccao({ resumo }: PlacarProps) {
  const quantidade = (status: StatusProspect) => resumo?.find((i) => i.status === status)?.quantidade;
  return (
    <Placar aria-label="Prospects por status">
      {ORDEM.map((status) => {
        const n = quantidade(status);
        return (
          <Celula key={status}>
            <Rotulo>{ROTULO_STATUS[status]}</Rotulo>
            <Valor>{n === undefined ? "—" : n.toLocaleString("pt-BR")}</Valor>
          </Celula>
        );
      })}
    </Placar>
  );
}
