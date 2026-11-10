"use client";

import styled from "styled-components";
import { EmptyState } from "@/components/ui/EmptyState";
import { toneColor } from "@/components/ui/tone";
import { statusAssinaturaInfo, type Tone } from "@/lib/format/status";
import type { DashboardAdmin } from "@/types/admin";

const Barra = styled.div`
  display: flex;
  width: 100%;
  height: 20px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.full};
  background: ${({ theme }) => theme.colors.asfalto3};
`;

const Segmento = styled.div<{ $tone: Tone; $parte: number }>`
  flex: ${({ $parte }) => $parte} 0 0;
  background: ${({ theme, $tone }) => toneColor(theme, $tone)};
`;

const Legenda = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space[2]}px;
  margin: ${({ theme }) => theme.space[3]}px 0 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]}px;
`;

const Amostra = styled.span<{ $tone: Tone }>`
  width: 12px;
  height: 12px;
  border-radius: 3px;
  background: ${({ theme, $tone }) => toneColor(theme, $tone)};
`;

type Item = DashboardAdmin["assinaturasPorStatus"][number];

// A legenda (rótulo, quantidade e percentual) é a versão em texto da barra: o gráfico nunca fica sozinho.
export function DistribuicaoAssinaturas({ itens }: { itens: DashboardAdmin["assinaturasPorStatus"] }) {
  const total = itens.reduce((soma, item) => soma + item.quantidade, 0);
  if (total === 0) {
    return <EmptyState title="Sem assinaturas" description="Quando houver, a distribuição por situação aparece aqui." />;
  }

  return (
    <div>
      <Barra role="img" aria-label={`Assinaturas por situação: ${itens.map((i) => `${i.statusDescricao} ${i.quantidade}`).join(", ")}`}>
        {itens
          .filter((item) => item.quantidade > 0)
          .map((item) => (
            <Segmento key={item.status} $tone={statusAssinaturaInfo(item.status).tone} $parte={item.quantidade} />
          ))}
      </Barra>
      <Legenda aria-label="Assinaturas por situação">
        {itens.map((item) => (
          <Item key={item.status}>
            <Amostra $tone={statusAssinaturaInfo(item.status).tone} />
            <span>
              {item.statusDescricao}: <strong>{item.quantidade}</strong> ({((item.quantidade / total) * 100).toFixed(0)}%)
            </span>
          </Item>
        ))}
      </Legenda>
    </div>
  );
}
