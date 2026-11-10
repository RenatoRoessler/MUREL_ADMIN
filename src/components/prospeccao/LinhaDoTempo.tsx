"use client";

import styled from "styled-components";
import { Mutado } from "@/components/ui/FiltrosBar";
import { formatDateTime } from "@/lib/format/date";
import type { ProspectInteracao } from "@/types/admin";

const Lista = styled.ol`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  padding: ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto2};
  border-left: 3px solid ${({ theme }) => theme.colors.amarelo};
  border-radius: ${({ theme }) => theme.radii.md};
`;

const Texto = styled.p`
  margin: ${({ theme }) => theme.space[1]}px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

// Mais recente primeiro. A anotação é texto livre e nunca é interpretada como HTML.
export function LinhaDoTempo({ interacoes }: { interacoes: ProspectInteracao[] }) {
  if (interacoes.length === 0) return <Mutado>Nenhuma interação registrada.</Mutado>;

  const ordenadas = [...interacoes].sort((a, b) => Date.parse(b.data) - Date.parse(a.data));

  return (
    <Lista aria-label="Interações, da mais recente para a mais antiga">
      {ordenadas.map((interacao, indice) => (
        <Item key={`${interacao.data}-${indice}`}>
          <Mutado>
            {formatDateTime(interacao.data)}
            {interacao.adminNome ? ` · ${interacao.adminNome}` : ""}
          </Mutado>
          <Texto>{interacao.anotacao}</Texto>
        </Item>
      ))}
    </Lista>
  );
}
