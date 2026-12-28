"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";

const Overlay = styled.div<{ $lateral: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: flex;
  align-items: ${({ $lateral }) => ($lateral ? "stretch" : "center")};
  justify-content: ${({ $lateral }) => ($lateral ? "flex-end" : "center")};
  padding: ${({ theme, $lateral }) => ($lateral ? 0 : theme.space[3])}px;
  background: rgba(7, 12, 22, 0.72);
`;

const Panel = styled.div<{ $lateral: boolean }>`
  width: min(520px, 100%);
  max-height: ${({ $lateral }) => ($lateral ? "100dvh" : "calc(100vh - 32px)")};
  overflow-y: auto;
  padding: ${({ theme }) => theme.space[4]}px;
  background: ${({ theme }) => theme.colors.superficieElevada};
  border: 1px solid ${({ theme }) => theme.colors.faixaCinza};
  border-radius: ${({ theme, $lateral }) => ($lateral ? 0 : theme.radii.lg)};
  box-shadow: ${({ theme }) => theme.shadows.modal};
`;

const Title = styled.h2`
  margin: 0 0 ${({ theme }) => theme.space[3]}px;
  font-size: 1.125rem;
`;

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** "lateral": painel ancorado à direita, em altura total (ficha de um registro). */
  variant?: "centro" | "lateral";
};

export function Modal({ open, title, onClose, children, variant = "centro" }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const disparador = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const primeiro = panel?.querySelector<HTMLElement>(FOCAVEIS);
    (primeiro ?? panel)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focaveis = Array.from(panel.querySelectorAll<HTMLElement>(FOCAVEIS));
      if (focaveis.length === 0) {
        event.preventDefault();
        return;
      }
      const inicio = focaveis[0];
      const fim = focaveis[focaveis.length - 1];
      if (event.shiftKey && document.activeElement === inicio) {
        event.preventDefault();
        fim.focus();
      } else if (!event.shiftKey && document.activeElement === fim) {
        event.preventDefault();
        inicio.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      disparador?.focus();
    };
  }, [open]);

  if (!open) return null;
  const lateral = variant === "lateral";

  return createPortal(
    <Overlay
      $lateral={lateral}
      // Só a ficha lateral fecha ao clicar fora; nos formulários um clique perdido não pode descartar o que foi digitado.
      onMouseDown={lateral ? (e) => e.target === e.currentTarget && onCloseRef.current() : undefined}
    >
      <Panel $lateral={lateral} ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <Title id={titleId}>{title}</Title>
        {children}
      </Panel>
    </Overlay>,
    document.body,
  );
}
