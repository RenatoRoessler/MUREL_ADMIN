"use client";

import styled from "styled-components";

// Linha de filtros de uma lista: campos lado a lado, quebrando em telas estreitas.
export const FiltrosBar = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
  align-items: end;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

export const AcoesBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[2]}px;
  margin-bottom: ${({ theme }) => theme.space[3]}px;
`;

export const Mono = styled.span`
  font-family: ${({ theme }) => theme.fontFamilies.mono};
  font-size: 0.875rem;
`;

export const Mutado = styled.span`
  color: ${({ theme }) => theme.colors.nevoa};
`;
