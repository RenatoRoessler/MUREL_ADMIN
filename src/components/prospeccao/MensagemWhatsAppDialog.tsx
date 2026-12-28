"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorText, Label, Wrapper } from "@/components/ui/FormField.styles";
import { Modal } from "@/components/ui/Modal";
import { useSession } from "@/hooks/useSession";
import { formatPhone } from "@/lib/format/phone";
import {
  MODELOS_MENSAGEM,
  modeloSugerido,
  montarMensagem,
  whatsappUrl,
  type ModeloMensagem,
} from "@/lib/prospeccao";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";
import { Acoes, Form } from "../assinaturas/Dialogs.styles";
import { AreaTexto, Chips, Opcao, Subtitulo } from "./Prospeccao.styles";

type MensagemWhatsAppDialogProps = {
  prospect: Prospect;
  onClose: () => void;
  /** Chamado depois de abrir a conversa: a tela pede o resultado do contato. */
  onEnviada: (prospect: Prospect) => void;
};

export function MensagemWhatsAppDialog({ prospect, onClose, onEnviada }: MensagemWhatsAppDialogProps) {
  const { admin } = useSession();
  const idTexto = useId();
  const remetente = admin?.nome.split(" ")[0] ?? "a equipe";
  const contexto = {
    contato: prospect.contatoNome,
    empresa: prospect.nome,
    cidade: prospect.cidade,
    remetente,
    respondeu: prospect.respondeu,
  };

  const [modelo, setModelo] = useState<ModeloMensagem>(
    modeloSugerido({
      emTeste: prospect.status === STATUS_PROSPECT.EmTeste,
      visitaMarcada: prospect.proximaAcaoDescricao?.toLowerCase().includes("visita") ?? false,
      temHistorico: prospect.dataUltimaInteracao !== null,
    }),
  );
  const [texto, setTexto] = useState(() => montarMensagem(modelo, contexto));
  const [erro, setErro] = useState<string>();

  function escolher(proximo: ModeloMensagem) {
    setModelo(proximo);
    setTexto(montarMensagem(proximo, contexto));
  }

  function enviar(event: FormEvent) {
    event.preventDefault();
    const url = whatsappUrl(prospect.telefone, texto.trim());
    if (!url) {
      setErro("Este prospect não tem um telefone com DDD para o WhatsApp.");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    onEnviada(prospect);
  }

  return (
    <Modal open title={`Mensagem para ${prospect.contatoNome || prospect.nome}`} onClose={onClose}>
      <Subtitulo>{formatPhone(prospect.telefone)}</Subtitulo>
      <Form onSubmit={enviar} noValidate>
        <Chips role="group" aria-label="Modelo de mensagem">
          {MODELOS_MENSAGEM.map((m) => (
            <Opcao key={m} type="button" aria-pressed={m === modelo} onClick={() => escolher(m)}>
              {m}
            </Opcao>
          ))}
        </Chips>
        <Wrapper>
          <Label htmlFor={idTexto}>Mensagem</Label>
          <AreaTexto
            id={idTexto}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            $invalid={Boolean(erro)}
            aria-invalid={erro ? true : undefined}
          />
          {erro ? <ErrorText role="alert">{erro}</ErrorText> : null}
        </Wrapper>
        <Acoes>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={texto.trim() === ""}>
            Abrir WhatsApp
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
