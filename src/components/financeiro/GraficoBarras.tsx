"use client";

import styled from "styled-components";
import { formatMoney } from "@/lib/format/money";
import type { PontoSerie } from "@/lib/financeiro/series";

const Moldura = styled.figure`
  margin: 0 0 ${({ theme }) => theme.space[4]}px;
  padding: ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto2};
  border: 1px solid ${({ theme }) => theme.colors.asfalto3};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow-x: auto;
`;

const Legenda = styled.figcaption`
  margin-bottom: ${({ theme }) => theme.space[2]}px;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const LARGURA_BARRA = 48;
const ESPACO = 16;
const ALTURA = 180;
const MARGEM_TOPO = 24;
const MARGEM_BASE = 28;

type GraficoBarrasProps = { pontos: PontoSerie[]; titulo: string };

// Barras em SVG: o valor vem escrito acima de cada barra e a tabela da própria tela repete os números,
// então o gráfico nunca é a única fonte da informação (nem depende só de cor).
export function GraficoBarras({ pontos, titulo }: GraficoBarrasProps) {
  if (pontos.length === 0) return null;

  const maximo = Math.max(...pontos.map((p) => p.valor), 0);
  const largura = pontos.length * (LARGURA_BARRA + ESPACO) + ESPACO;
  const altura = ALTURA + MARGEM_TOPO + MARGEM_BASE;
  const resumo = `${titulo}: ${pontos.map((p) => `${p.rotulo} ${formatMoney(p.valor)}`).join("; ")}.`;

  return (
    <Moldura>
      <Legenda>{titulo}</Legenda>
      <svg role="img" aria-label={resumo} viewBox={`0 0 ${largura} ${altura}`} width={largura} height={altura}>
        <line x1={0} x2={largura} y1={MARGEM_TOPO + ALTURA} y2={MARGEM_TOPO + ALTURA} stroke="currentColor" opacity={0.3} />
        {pontos.map((ponto, indice) => {
          // Barra mínima de 2px para valores pequenos continuarem visíveis; zero não desenha nada.
          const barra = maximo > 0 && ponto.valor > 0 ? Math.max((ponto.valor / maximo) * ALTURA, 2) : 0;
          const x = ESPACO + indice * (LARGURA_BARRA + ESPACO);
          const y = MARGEM_TOPO + ALTURA - barra;
          return (
            <g key={`${ponto.rotulo}-${indice}`}>
              <rect x={x} y={y} width={LARGURA_BARRA} height={barra} rx={4} fill="#FFC20E" />
              <text x={x + LARGURA_BARRA / 2} y={y - 6} textAnchor="middle" fontSize={11} fill="currentColor">
                {formatMoney(ponto.valor)}
              </text>
              <text x={x + LARGURA_BARRA / 2} y={altura - 8} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.8}>
                {ponto.rotulo}
              </text>
            </g>
          );
        })}
      </svg>
    </Moldura>
  );
}
