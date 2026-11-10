"use client";

import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.9; }
`;

const Block = styled.div<{ $width: string; $height: string }>`
  width: ${({ $width }) => $width};
  height: ${({ $height }) => $height};
  background: ${({ theme }) => theme.colors.asfalto3};
  border-radius: ${({ theme }) => theme.radii.sm};
  animation: ${pulse} 1.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export function Skeleton({ width = "100%", height = "1rem" }: { width?: string; height?: string }) {
  return <Block $width={width} $height={height} aria-hidden="true" />;
}
