"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError } from "@/lib/api/errors";
import { useToast } from "./useToast";

// Executa uma escrita com bloqueio de duplo envio e retorno por toast. Devolve true se deu certo.
// O diálogo decide o que fazer depois (fechar em sucesso, ficar aberto e preservar o formulário em erro).
export function useExecutar() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const emAndamento = useRef(false);

  const executar = useCallback(
    async (acao: () => Promise<unknown>, sucesso: string): Promise<boolean> => {
      if (emAndamento.current) return false;
      emAndamento.current = true;
      setLoading(true);
      try {
        await acao();
        toast.sucesso(sucesso);
        return true;
      } catch (error) {
        toast.erro(error instanceof ApiError ? error.message : "Ocorreu um erro inesperado.");
        return false;
      } finally {
        emAndamento.current = false;
        setLoading(false);
      }
    },
    [toast],
  );

  return { executar, loading };
}
