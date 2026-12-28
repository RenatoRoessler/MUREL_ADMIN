"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorText } from "@/components/ui/FormField.styles";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useOpcoesProspeccao } from "@/hooks/admin/useDados";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useToast } from "@/hooks/useToast";
import { ApiError } from "@/lib/api/errors";
import { isoEmDias, quandoProximaAcao } from "@/lib/prospeccao";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { resultadoSchema } from "@/lib/schemas/prospect";
import {
  CANAL_PROSPECT,
  RESULTADO_PROSPECT as R,
  STATUS_PROSPECT,
  type CanalProspect,
  type OpcoesProspeccao,
  type Prospect,
  type ResultadoProspect,
} from "@/types/admin";
import { Acoes, Form } from "../assinaturas/Dialogs.styles";
import { Aviso, Duas, Opcao, Opcoes, Passo, Subtitulo } from "./Prospeccao.styles";

type RegistrarResultadoDialogProps = {
  prospect: Prospect;
  /** Canal do contato que acabou de acontecer (WhatsApp ou Ligação). */
  canal?: CanalProspect;
  /** Resultado já escolhido (ex.: "Aguardando retorno" logo depois de abrir o WhatsApp). */
  resultadoInicial?: ResultadoProspect;
  onClose: () => void;
};

// Texto do rótulo da data em cada resultado.
const ROTULO_DATA: Partial<Record<ResultadoProspect, string>> = {
  [R.AguardandoRetorno]: "Verificar resposta em",
  [R.NaoRespondeu]: "Tentar de novo em",
  [R.FalarDepois]: "Retornar em",
  [R.TemInteresse]: "Marcar visita até",
  [R.VisitaMarcada]: "Dia da visita",
  [R.ComecouTeste]: "Primeiro acompanhamento em",
  [R.AcompanhamentoFeito]: "Próximo acompanhamento em",
  [R.NumeroErrado]: "Buscar o telefone correto até",
  [R.Reabrir]: "Primeiro contato em",
};

type Campos = { data: string; hora: string; canal: string; motivo: string; anotacao: string };

const mensagemDe = (erro: unknown) => (erro instanceof ApiError ? erro.message : "Ocorreu um erro inesperado.");

function mensagemDeSucesso(p: Prospect, resultado: ResultadoProspect, salvo: Prospect | undefined): string {
  if (resultado === R.VirouCliente) return `${p.nome} agora é cliente e foi para Empresas.`;
  if (resultado === R.SemInteresse) return "Prospect encerrado.";
  if (resultado === R.LocalNaoExiste) return "Movido para Não existe.";
  const acao = salvo?.proximaAcaoDescricao;
  const quando = quandoProximaAcao(salvo?.proximaAcaoData ?? null, salvo?.proximaAcaoHora ?? null);
  if (!acao || !quando) return "Resultado salvo.";
  return resultado === R.AguardandoRetorno
    ? `Salvo. Verificar resposta: ${quando.texto.toLowerCase()}.`
    : `Salvo. Próxima ação: ${acao.toLowerCase()}, ${quando.texto.toLowerCase()}.`;
}

export function RegistrarResultadoDialog(props: RegistrarResultadoDialogProps) {
  const opcoes = useOpcoesProspeccao();
  return (
    <Modal open title={props.prospect.status === STATUS_PROSPECT.NaoExiste ? "Reabrir este prospect?" : "Como foi o contato?"} onClose={props.onClose}>
      <Subtitulo>{props.prospect.nome}</Subtitulo>
      {opcoes.isError ? (
        <>
          <ErrorText role="alert">{opcoes.error.message}</ErrorText>
          <Acoes>
            <Button variant="secondary" onClick={() => opcoes.refetch()}>
              Tentar de novo
            </Button>
          </Acoes>
        </>
      ) : opcoes.data ? (
        <Formulario {...props} opcoes={opcoes.data} />
      ) : (
        <p role="status">Carregando opções…</p>
      )}
    </Modal>
  );
}

function Formulario({
  prospect,
  canal,
  resultadoInicial,
  onClose,
  opcoes,
}: RegistrarResultadoDialogProps & { opcoes: OpcoesProspeccao }) {
  const toast = useToast();
  const { registrarResultado } = useAcoesProspect();
  const validos = opcoes.status.find((s) => s.id === prospect.status)?.resultados ?? [];
  const diasPadrao = (r: ResultadoProspect) => opcoes.resultados.find((x) => x.id === r)?.diasPadrao ?? null;

  const [resultado, setResultado] = useState<ResultadoProspect | null>(
    resultadoInicial && validos.includes(resultadoInicial) ? resultadoInicial : null,
  );
  const [campos, setCampos] = useState<Campos>({
    data: resultadoInicial ? isoEmDias(diasPadrao(resultadoInicial) ?? 0) : "",
    hora: "10:00",
    canal: String(canal ?? CANAL_PROSPECT.WhatsApp),
    motivo: "",
    anotacao: "",
  });
  const [erros, setErros] = useState<Record<string, string>>({});

  function escolher(r: ResultadoProspect) {
    setResultado(r);
    setErros({});
    const dias = diasPadrao(r);
    setCampos((c) => ({ ...c, data: dias === null ? "" : isoEmDias(dias), motivo: "" }));
  }

  const campo = (nome: keyof Campos) => ({
    value: campos[nome],
    error: erros[nome],
    onChange: (e: { target: { value: string } }) => setCampos((c) => ({ ...c, [nome]: e.target.value })),
  });

  // A tentativa conta ao enviar; "Não respondeu" depois de "Aguardando retorno" não conta de novo.
  const aguardando = prospect.proximaAcaoDescricao?.toLowerCase().includes("aguardando") ?? false;
  const ultimaTentativa = prospect.tentativas + (aguardando ? 0 : 1) >= opcoes.maximoTentativas;

  async function salvar(event: FormEvent) {
    event.preventDefault();
    if (resultado === null) {
      setErros({ resultado: "Escolha o resultado do contato." });
      return;
    }
    const bruto = vazioParaUndefined({
      resultado: String(resultado),
      canal: resultado === R.AguardandoRetorno ? campos.canal : "",
      data: resultado === R.NaoRespondeu && ultimaTentativa ? "" : campos.data,
      hora: resultado === R.VisitaMarcada ? campos.hora : "",
      motivo: campos.motivo,
      anotacao: campos.anotacao,
    });
    const validado = resultadoSchema.safeParse(bruto);
    if (!validado.success) {
      setErros(errosPorCampo(validado.error));
      return;
    }
    setErros({});
    const d = validado.data;
    try {
      const salvo = await registrarResultado.mutateAsync({
        prospectId: prospect.prospectId,
        body: {
          resultado: d.resultado,
          canal: d.canal ?? null,
          data: d.data ?? null,
          hora: d.hora ?? null,
          motivo: d.motivo ?? null,
          anotacao: d.anotacao ?? null,
        },
      });
      toast.sucesso(mensagemDeSucesso(prospect, d.resultado, salvo));
      onClose();
    } catch (erro) {
      toast.erro(mensagemDe(erro));
    }
  }

  const enviando = registrarResultado.isPending;
  const rotuloData = resultado === null ? undefined : ROTULO_DATA[resultado];
  const motivos =
    resultado === R.SemInteresse ? opcoes.motivosPerda : resultado === R.LocalNaoExiste ? opcoes.motivosNaoExiste : null;

  return (
    <Form onSubmit={salvar} noValidate>
      <Opcoes role="group" aria-label="Resultado do contato">
        {validos.map((id) => (
          <Opcao
            key={id}
            type="button"
            aria-pressed={resultado === id}
            $larga={id === R.AguardandoRetorno}
            onClick={() => escolher(id)}
          >
            {opcoes.resultados.find((r) => r.id === id)?.descricao}
          </Opcao>
        ))}
      </Opcoes>
      {erros.resultado ? <ErrorText role="alert">{erros.resultado}</ErrorText> : null}

      {resultado !== null ? (
        <Passo>
          {resultado === R.AguardandoRetorno ? (
            <Duas>
              <SelectField label="Contato por" {...campo("canal")}>
                {opcoes.canais.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.descricao}
                  </option>
                ))}
              </SelectField>
              <TextField label={rotuloData ?? ""} type="date" min={isoEmDias(0)} {...campo("data")} />
            </Duas>
          ) : resultado === R.VisitaMarcada ? (
            <Duas>
              <TextField label={rotuloData ?? ""} type="date" min={isoEmDias(0)} {...campo("data")} />
              <TextField label="Horário" type="time" {...campo("hora")} />
            </Duas>
          ) : resultado === R.NaoRespondeu && ultimaTentativa ? (
            <Aviso>
              {opcoes.maximoTentativas}ª tentativa sem resposta. Sai da fila e volta em {opcoes.diasPausa} dias.
            </Aviso>
          ) : rotuloData ? (
            <TextField label={rotuloData} type="date" min={isoEmDias(0)} {...campo("data")} />
          ) : resultado === R.VirouCliente ? (
            <p>O prospect vira cliente e passa para Empresas.</p>
          ) : null}

          {motivos ? (
            <SelectField label={resultado === R.SemInteresse ? "Motivo" : "O que aconteceu?"} {...campo("motivo")}>
              <option value="">Escolha o motivo</option>
              {motivos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.descricao}
                </option>
              ))}
            </SelectField>
          ) : null}
        </Passo>
      ) : null}

      <TextField label="Anotação (opcional)" {...campo("anotacao")} />

      <Acoes>
        <Button variant="ghost" onClick={onClose} disabled={enviando}>
          Cancelar
        </Button>
        <Button type="submit" loading={enviando}>
          Salvar resultado
        </Button>
      </Acoes>
    </Form>
  );
}
