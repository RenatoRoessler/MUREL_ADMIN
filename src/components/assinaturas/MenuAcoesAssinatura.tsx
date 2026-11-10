"use client";

import { useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { acoesDisponiveis, type AcaoAssinatura } from "@/lib/assinatura";
import type { EmpresaResumo } from "@/types/admin";
import { AcaoComMotivoDialog, type AcaoComMotivo } from "./AcaoComMotivoDialog";
import { AlterarPlanoDialog } from "./AlterarPlanoDialog";
import { EstenderTrialDialog } from "./EstenderTrialDialog";

const Linha = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]}px;
`;

const ROTULO: Record<AcaoAssinatura, string> = {
  "estender-trial": "Estender trial",
  "alterar-plano": "Alterar plano",
  cortesia: "Conceder cortesia",
  bloquear: "Bloquear",
  cancelar: "Cancelar assinatura",
  reativar: "Reativar",
};

const VARIANTE: Partial<Record<AcaoAssinatura, "danger" | "secondary">> = { bloquear: "secondary", cancelar: "secondary" };

type MenuAcoesAssinaturaProps = { empresa: Pick<EmpresaResumo, "empresaGuid" | "nomeFantasia" | "razaoSocial" | "statusAssinatura" | "dataFimTrial"> };

// Oferece só as ações que cabem na situação atual; cada uma abre o diálogo correspondente.
export function MenuAcoesAssinatura({ empresa }: MenuAcoesAssinaturaProps) {
  const [aberta, setAberta] = useState<AcaoAssinatura | null>(null);
  const nome = empresa.nomeFantasia || empresa.razaoSocial;
  const fechar = () => setAberta(null);
  const comMotivo: AcaoComMotivo | null =
    aberta === "cancelar" || aberta === "bloquear" || aberta === "cortesia" || aberta === "reativar" ? aberta : null;

  return (
    <>
      <Linha role="group" aria-label="Ações da assinatura">
        {acoesDisponiveis(empresa.statusAssinatura).map((acao) => (
          <Button key={acao} variant={VARIANTE[acao] ?? "secondary"} onClick={() => setAberta(acao)}>
            {ROTULO[acao]}
          </Button>
        ))}
      </Linha>
      <EstenderTrialDialog
        open={aberta === "estender-trial"}
        empresaGuid={empresa.empresaGuid}
        nomeEmpresa={nome}
        dataFimTrial={empresa.dataFimTrial}
        onClose={fechar}
      />
      <AlterarPlanoDialog open={aberta === "alterar-plano"} empresaGuid={empresa.empresaGuid} nomeEmpresa={nome} onClose={fechar} />
      <AcaoComMotivoDialog acao={comMotivo} empresaGuid={empresa.empresaGuid} nomeEmpresa={nome} onClose={fechar} />
    </>
  );
}
