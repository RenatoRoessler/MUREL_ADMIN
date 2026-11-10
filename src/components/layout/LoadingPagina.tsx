"use client";

import styled from "styled-components";
import { Skeleton } from "@/components/ui/Skeleton";

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
`;

export function LoadingPagina() {
  return (
    <Stack role="status" aria-label="Carregando">
      <Skeleton width="240px" height="2rem" />
      <Skeleton height="6rem" />
      <Skeleton height="12rem" />
    </Stack>
  );
}
