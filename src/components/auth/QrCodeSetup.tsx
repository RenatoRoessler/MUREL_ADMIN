"use client";

import QRCode from "qrcode";
import { useEffect, useRef } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";

const Box = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]}px;
`;

// Fundo claro e margem ("quiet zone") são necessários para os leitores de QR funcionarem.
const Canvas = styled.canvas`
  border-radius: ${({ theme }) => theme.radii.md};
  background: #fff;
`;

const Chave = styled.code`
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto};
  border: 1px solid ${({ theme }) => theme.colors.faixaCinza};
  border-radius: ${({ theme }) => theme.radii.md};
  font-family: ${({ theme }) => theme.fontFamilies.mono};
  letter-spacing: 0.08em;
  word-break: break-all;
`;

const Dica = styled.p`
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.nevoa};
  font-size: 0.875rem;
`;

type QrCodeSetupProps = { otpAuthUri: string; segredo: string };

// A chave em blocos de 4 é só para leitura; o que se copia é o segredo sem espaços.
function emBlocos(segredo: string): string {
  return segredo.replace(/(.{4})/g, "$1 ").trim();
}

// O QR é gerado aqui, no navegador: o segredo do 2FA nunca passa por serviço de terceiros.
export function QrCodeSetup({ otpAuthUri, segredo }: QrCodeSetupProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, otpAuthUri, { width: 208, margin: 2 }).catch(() => {
      toast.erro("Não foi possível desenhar o QR code. Use a chave manual abaixo.");
    });
  }, [otpAuthUri, toast]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(segredo);
      toast.sucesso("Chave copiada.");
    } catch {
      toast.erro("Não foi possível copiar. Selecione a chave e copie manualmente.");
    }
  }

  return (
    <Box>
      <Canvas ref={canvasRef} role="img" aria-label="QR code para o app autenticador" />
      <Dica>Escaneie com o app autenticador ou informe a chave manualmente.</Dica>
      <Chave aria-label="Chave manual">{emBlocos(segredo)}</Chave>
      <Button variant="secondary" onClick={copiar}>
        Copiar chave
      </Button>
    </Box>
  );
}
