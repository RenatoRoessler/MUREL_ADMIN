"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import styled from "styled-components";
import { ToastContext } from "./toastContext";

type ToastKind = "sucesso" | "erro";
type ToastItem = { id: number; kind: ToastKind; mensagem: string };

const DURACAO_MS = { sucesso: 4000, erro: 7000 } as const;

const Region = styled.div`
  position: fixed;
  right: ${({ theme }) => theme.space[4]}px;
  bottom: ${({ theme }) => theme.space[4]}px;
  z-index: ${({ theme }) => theme.zIndex.toast};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[2]}px;
  max-width: min(420px, calc(100vw - 32px));
`;

const Toast = styled.div<{ $kind: ToastKind }>`
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.superficieElevada};
  border: 1px solid ${({ theme, $kind }) => ($kind === "erro" ? theme.colors.alerta : theme.colors.ok)};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.modal};
`;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const remover = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((atuais) => atuais.filter((toast) => toast.id !== id));
  }, []);

  const adicionar = useCallback(
    (kind: ToastKind, mensagem: string) => {
      const id = nextId.current++;
      setToasts((atuais) => [...atuais, { id, kind, mensagem }]);
      timers.current.set(
        id,
        setTimeout(() => remover(id), DURACAO_MS[kind]),
      );
    },
    [remover],
  );

  useEffect(() => {
    const ativos = timers.current;
    return () => ativos.forEach((timer) => clearTimeout(timer));
  }, []);

  const api = useMemo(
    () => ({
      sucesso: (mensagem: string) => adicionar("sucesso", mensagem),
      erro: (mensagem: string) => adicionar("erro", mensagem),
    }),
    [adicionar],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Region>
        {toasts.map((toast) => (
          <Toast key={toast.id} $kind={toast.kind} role={toast.kind === "erro" ? "alert" : "status"}>
            {toast.mensagem}
          </Toast>
        ))}
      </Region>
    </ToastContext.Provider>
  );
}
