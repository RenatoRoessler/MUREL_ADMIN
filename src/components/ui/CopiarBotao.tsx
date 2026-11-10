"use client";

import { Button } from "./Button";
import { useToast } from "@/hooks/useToast";

type CopiarBotaoProps = { texto: string; rotulo?: string; descricao: string };

// `descricao` diz o que está sendo copiado ("e-mail de Fulano"), para leitores de tela e para o toast.
export function CopiarBotao({ texto, rotulo = "Copiar", descricao }: CopiarBotaoProps) {
  const toast = useToast();

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      toast.sucesso(`${descricao} copiado.`);
    } catch {
      toast.erro("Não foi possível copiar. Selecione o texto e copie manualmente.");
    }
  }

  return (
    <Button variant="ghost" onClick={copiar} aria-label={`${rotulo} ${descricao}`}>
      {rotulo}
    </Button>
  );
}
