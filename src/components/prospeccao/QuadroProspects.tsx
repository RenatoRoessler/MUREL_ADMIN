"use client";

import Link from "next/link";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Mutado } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format/date";
import { statusProspectInfo } from "@/lib/format/status";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";

const Grade = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
  overflow-x: auto;
  padding-bottom: ${({ theme }) => theme.space[2]}px;
`;

const Coluna = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[2]}px;
  padding: ${({ theme }) => theme.space[2]}px;
  background: ${({ theme }) => theme.colors.asfalto2};
  border-radius: ${({ theme }) => theme.radii.lg};
`;

const Cartao = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[1]}px;
  padding: ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.superficieElevada};
  border: 1px solid ${({ theme }) => theme.colors.asfalto3};
  border-radius: ${({ theme }) => theme.radii.md};
`;

export const LIMITE_POR_COLUNA = 10;

type QuadroProspectsProps = { prospects: Prospect[]; onMudarEtapa: (prospect: Prospect) => void };

// Visão sobre a mesma lista, agrupada por etapa. Mudar de etapa é pelo botão do cartão (acessível por teclado).
export function QuadroProspects({ prospects, onMudarEtapa }: QuadroProspectsProps) {
  return (
    <Grade>
      {Object.values(STATUS_PROSPECT).map((etapa) => {
        const info = statusProspectInfo(etapa);
        const daEtapa = prospects.filter((p) => p.status === etapa);
        return (
          <Coluna key={etapa} aria-label={`Etapa ${info.label}`}>
            <header>
              <StatusBadge label={`${info.label} · ${daEtapa.length}`} tone={info.tone} />
            </header>
            {daEtapa.slice(0, LIMITE_POR_COLUNA).map((p) => (
              <Cartao key={p.prospectId}>
                <Link href={`/prospeccao/${p.prospectId}`}>{p.nome}</Link>
                <Mutado>{p.contatoNome || "Sem contato"}</Mutado>
                <Mutado>{p.dataUltimaInteracao ? `Interação em ${formatDate(p.dataUltimaInteracao)}` : "Sem interações"}</Mutado>
                <Button variant="ghost" onClick={() => onMudarEtapa(p)} aria-label={`Mudar etapa de ${p.nome}`}>
                  Mudar etapa
                </Button>
              </Cartao>
            ))}
            {daEtapa.length > LIMITE_POR_COLUNA ? (
              <Link href={`/prospeccao?status=${etapa}`}>Ver todos ({daEtapa.length})</Link>
            ) : null}
            {daEtapa.length === 0 ? <Mutado>Nenhum prospect</Mutado> : null}
          </Coluna>
        );
      })}
    </Grade>
  );
}
