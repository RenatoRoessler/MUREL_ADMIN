"use client";

import styled from "styled-components";
import { toneColor } from "@/components/ui/tone";
import { statusProspectInfo, type Tone } from "@/lib/format/status";
import { aguardandoRetorno, quandoProximaAcao, textoUltimoContato } from "@/lib/prospeccao";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";

const Etapa = styled.span<{ $tone: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[1] + 2}px;
  color: ${({ theme, $tone }) => toneColor(theme, $tone)};
  font-size: 0.875rem;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }
`;

const Acao = styled.div`
  margin-top: 2px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

const Linha = styled.div<{ $tone?: Tone }>`
  margin-top: 2px;
  font-size: 0.9375rem;
  color: ${({ theme, $tone }) => ($tone ? toneColor(theme, $tone) : theme.colors.nevoa)};
`;

const Atraso = styled.span`
  color: ${({ theme }) => theme.colors.alerta};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

type ProximaAcaoProps = { prospect: Prospect; hoje?: Date };

// Etapa, próxima ação com data, e a situação que interessa em cada fase (uso do teste ou último contato).
export function ProximaAcao({ prospect: p, hoje }: ProximaAcaoProps) {
  const etapa = statusProspectInfo(p.status);
  const quando = quandoProximaAcao(p.proximaAcaoData, p.proximaAcaoHora, hoje);
  const verificar = aguardandoRetorno(p) && quando && !quando.atrasado;

  return (
    <div>
      <Etapa $tone={etapa.tone}>{etapa.label}</Etapa>
      {p.proximaAcaoDescricao ? (
        <>
          <Acao>{p.proximaAcaoDescricao}</Acao>
          {quando ? (
            <Linha>
              {quando.atrasado ? (
                <Atraso>{quando.texto}</Atraso>
              ) : verificar ? (
                `Verificar ${quando.texto.charAt(0).toLowerCase()}${quando.texto.slice(1)}`
              ) : (
                quando.texto
              )}
            </Linha>
          ) : null}
        </>
      ) : p.motivoDescricao ? (
        <Linha>{p.motivoDescricao}</Linha>
      ) : null}
      {p.status === STATUS_PROSPECT.EmTeste && p.usoDescricao ? (
        <>
          <Linha $tone={p.usoParado ? "alerta" : "ok"}>{p.usoDescricao}</Linha>
          {p.diasRestantesTeste !== null ? <Linha>Faltam {p.diasRestantesTeste} dias de teste</Linha> : null}
        </>
      ) : p.status === STATUS_PROSPECT.Novo ? null : (
        <Linha>{textoUltimoContato(p.dataUltimaInteracao, hoje)}</Linha>
      )}
    </div>
  );
}
