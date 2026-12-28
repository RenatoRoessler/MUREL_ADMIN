"use client";

import styled from "styled-components";
import type { SecaoProspects } from "@/lib/prospeccao";
import { ItemProspect, type AcoesItem } from "./ItemProspect";

const Secao = styled.section`
  margin-top: ${({ theme }) => theme.space[4]}px;
`;

const Titulo = styled.h2`
  margin: 0 0 ${({ theme }) => theme.space[2]}px;
  font-size: 1.0625rem;
`;

const Total = styled.span`
  color: ${({ theme }) => theme.colors.nevoa};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
`;

const Lista = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space[2] + 2}px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

type GrupoProspectsProps = {
  secao: SecaoProspects;
  acoes: AcoesItem;
  mostrarCarteira: boolean;
  adicionandoId?: number | null;
};

export function GrupoProspects({ secao, acoes, mostrarCarteira, adicionandoId }: GrupoProspectsProps) {
  return (
    <Secao aria-label={secao.titulo}>
      <Titulo>
        {secao.titulo} <Total>{secao.total.toLocaleString("pt-BR")}</Total>
      </Titulo>
      <Lista>
        {secao.itens.map((p) => (
          <ItemProspect
            key={p.prospectId}
            prospect={p}
            acoes={acoes}
            mostrarCarteira={mostrarCarteira}
            adicionando={adicionandoId === p.prospectId}
          />
        ))}
      </Lista>
    </Secao>
  );
}
