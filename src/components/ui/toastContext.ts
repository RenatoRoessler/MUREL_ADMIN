import { createContext } from "react";

export type ToastApi = {
  sucesso: (mensagem: string) => void;
  erro: (mensagem: string) => void;
};

export const ToastContext = createContext<ToastApi | null>(null);
