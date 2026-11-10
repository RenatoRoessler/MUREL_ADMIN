"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError } from "@/lib/api/errors";
import { useToast } from "./useToast";

type Options = {
  // Recebe o motivo digitado no diálogo (se houver) e devolve a promessa da mutação.
  action: (motivo?: string) => Promise<unknown>;
  sucesso: string;
};

// Orquestra: abrir confirmação → executar → toast de sucesso ou erro → fechar.
export function useConfirmedAction({ action, sucesso }: Options) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // O estado só atualiza no próximo render; a ref barra o segundo disparo no mesmo instante.
  const emAndamento = useRef(false);

  const solicitar = useCallback(() => setOpen(true), []);
  const cancelar = useCallback(() => {
    if (!emAndamento.current) setOpen(false);
  }, []);

  const confirmar = useCallback(
    async (motivo?: string) => {
      if (emAndamento.current) return;
      emAndamento.current = true;
      setLoading(true);
      try {
        await action(motivo);
        toast.sucesso(sucesso);
        setOpen(false);
      } catch (error) {
        toast.erro(error instanceof ApiError ? error.message : "Ocorreu um erro inesperado.");
      } finally {
        emAndamento.current = false;
        setLoading(false);
      }
    },
    [action, sucesso, toast],
  );

  return { open, loading, solicitar, cancelar, confirmar };
}
