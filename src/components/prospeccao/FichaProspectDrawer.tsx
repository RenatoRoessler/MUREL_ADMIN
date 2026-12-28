"use client";

import { useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextField } from "@/components/ui/TextField";
import { useOpcoesProspeccao, useProspect } from "@/hooks/admin/useDados";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useToast } from "@/hooks/useToast";
import { ApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format/date";
import { formatPhone } from "@/lib/format/phone";
import { mapaUrl, OBJECOES } from "@/lib/prospeccao";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { qualificacaoSchema } from "@/lib/schemas/prospect";
import { STATUS_PROSPECT, type Prospect, type ProspectInteracao } from "@/types/admin";
import { Acoes } from "../assinaturas/Dialogs.styles";
import { ProximaAcao } from "./ProximaAcao";
import { Chips, Duas } from "./Prospeccao.styles";

export type AcoesFicha = {
  onWhatsApp: (prospect: Prospect) => void;
  onLigar: (prospect: Prospect) => void;
  onResultado: (prospect: Prospect) => void;
};

const Dados = styled.dl`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[3]}px;
  margin: ${({ theme }) => theme.space[4]}px 0;

  dt {
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.colors.nevoa};
  }
  dd {
    margin: 2px 0 0;
    overflow-wrap: anywhere;
  }
`;

const Secao = styled.section`
  margin-top: ${({ theme }) => theme.space[4]}px;
  padding-top: ${({ theme }) => theme.space[3] + 2}px;
  border-top: 1px solid ${({ theme }) => theme.colors.faixaCinza};

  h3 {
    margin: 0 0 ${({ theme }) => theme.space[2]}px;
    font-size: 1.0625rem;
  }
`;

const Qualificacao = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
`;

const Objecao = styled.details`
  border-bottom: 1px solid ${({ theme }) => theme.colors.faixaCinza};

  summary {
    padding: ${({ theme }) => theme.space[2] + 4}px 0;
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
    cursor: pointer;
  }
  p {
    margin: 0;
    padding-bottom: ${({ theme }) => theme.space[3]}px;
    color: ${({ theme }) => theme.colors.nevoa};
  }
`;

const Historico = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: ${({ theme }) => theme.space[2]}px 0;
  }
  span {
    display: block;
    color: ${({ theme }) => theme.colors.nevoa};
    font-size: 0.875rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
`;

const Mapa = styled.a`
  color: ${({ theme }) => theme.colors.giz};
  text-decoration-color: ${({ theme }) => theme.colors.bordaControle};
  text-underline-offset: 3px;
`;

const Mutado = styled.span`
  color: ${({ theme }) => theme.colors.nevoa};
`;

type FichaProspectDrawerProps = { prospectId: number; onClose: () => void; acoes: AcoesFicha };

export function FichaProspectDrawer({ prospectId, onClose, acoes }: FichaProspectDrawerProps) {
  const consulta = useProspect(prospectId);
  const prospect = consulta.data;

  return (
    <Modal open title={prospect?.nome ?? "Ficha do prospect"} onClose={onClose} variant="lateral">
      <Acoes>
        <Button variant="ghost" onClick={onClose}>
          Fechar
        </Button>
      </Acoes>
      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : !prospect ? (
        <div aria-busy="true">
          <Skeleton height="1.5rem" />
          <Skeleton height="6rem" />
        </div>
      ) : (
        <Conteudo prospect={prospect} acoes={acoes} />
      )}
    </Modal>
  );
}

function Conteudo({ prospect: p, acoes }: { prospect: Prospect; acoes: AcoesFicha }) {
  const opcoes = useOpcoesProspeccao();
  const ativo = [STATUS_PROSPECT.Novo, STATUS_PROSPECT.EmContato, STATUS_PROSPECT.EmTeste].includes(
    p.status as 1 | 2 | 6,
  );
  const registrar = (opcoes.data?.status.find((s) => s.id === p.status)?.resultados.length ?? 0) > 0;

  return (
    <>
      <ProximaAcao prospect={p} />
      <Chips>
        {ativo && p.responsavelGuid ? (
          <>
            <Button onClick={() => acoes.onWhatsApp(p)}>WhatsApp</Button>
            <Button variant="secondary" onClick={() => acoes.onLigar(p)}>
              Ligar
            </Button>
          </>
        ) : null}
        {registrar ? (
          <Button variant="secondary" onClick={() => acoes.onResultado(p)}>
            Registrar resultado
          </Button>
        ) : null}
      </Chips>

      <Dados>
        <div>
          <dt>Contato</dt>
          <dd>{p.contatoNome || <Mutado>Não informado</Mutado>}</dd>
        </div>
        <div>
          <dt>Telefone</dt>
          <dd>{p.telefone ? formatPhone(p.telefone) : <Mutado>Não informado</Mutado>}</dd>
        </div>
        <div>
          <dt>Endereço</dt>
          <dd>
            {p.observacao ? (
              <Mapa href={mapaUrl(p.observacao, p.cidade, p.uf)} target="_blank" rel="noopener noreferrer">
                {p.observacao}
              </Mapa>
            ) : (
              <Mutado>Não informado</Mutado>
            )}
          </dd>
        </div>
        <div>
          <dt>Cidade</dt>
          <dd>{[p.cidade, p.uf].filter(Boolean).join("/") || <Mutado>Não informada</Mutado>}</dd>
        </div>
        <div>
          <dt>Responsável</dt>
          <dd>{p.responsavelNome ?? <Mutado>Sem responsável</Mutado>}</dd>
        </div>
      </Dados>

      <Secao aria-labelledby="ficha-negocio">
        <h3 id="ficha-negocio">Para entender o negócio</h3>
        <QualificacaoForm key={p.prospectId} prospect={p} />
      </Secao>

      <Secao aria-labelledby="ficha-objecoes">
        <h3 id="ficha-objecoes">Se ele disser…</h3>
        {OBJECOES.map((o) => (
          <Objecao key={o.titulo}>
            <summary>{o.titulo}</summary>
            <p>{o.resposta}</p>
          </Objecao>
        ))}
      </Secao>

      <Secao aria-labelledby="ficha-historico">
        <h3 id="ficha-historico">Histórico</h3>
        <LinhaHistorico interacoes={p.interacoes ?? []} />
      </Secao>
    </>
  );
}

function QualificacaoForm({ prospect }: { prospect: Prospect }) {
  const toast = useToast();
  const { salvarQualificacao } = useAcoesProspect();
  const [campos, setCampos] = useState({
    vagas: prospect.vagas ?? "",
    sistemaAtual: prospect.sistemaAtual ?? "",
    decisor: prospect.decisor ?? "",
    maiorProblema: prospect.maiorProblema ?? "",
  });
  const [erros, setErros] = useState<Record<string, string>>({});

  const campo = (nome: keyof typeof campos) => ({
    value: campos[nome],
    error: erros[nome],
    onChange: (e: { target: { value: string } }) => setCampos((c) => ({ ...c, [nome]: e.target.value })),
  });

  async function salvar(event: FormEvent) {
    event.preventDefault();
    const resultado = qualificacaoSchema.safeParse(vazioParaUndefined(campos));
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const d = resultado.data;
    try {
      // O PUT substitui as quatro respostas: campo vazio apaga o valor.
      await salvarQualificacao.mutateAsync({
        prospectId: prospect.prospectId,
        body: {
          vagas: d.vagas ?? null,
          sistemaAtual: d.sistemaAtual ?? null,
          decisor: d.decisor ?? null,
          maiorProblema: d.maiorProblema ?? null,
        },
      });
      toast.sucesso("Respostas salvas.");
    } catch (erro) {
      toast.erro(erro instanceof ApiError ? erro.message : "Ocorreu um erro inesperado.");
    }
  }

  return (
    <Qualificacao onSubmit={salvar} noValidate>
      <Duas>
        <TextField label="Quantas vagas?" {...campo("vagas")} />
        <TextField label="O que usa hoje?" {...campo("sistemaAtual")} />
        <TextField label="Quem decide?" {...campo("decisor")} />
        <TextField label="Maior problema?" {...campo("maiorProblema")} />
      </Duas>
      <Acoes>
        <Button type="submit" variant="secondary" loading={salvarQualificacao.isPending}>
          Salvar respostas
        </Button>
      </Acoes>
    </Qualificacao>
  );
}

function LinhaHistorico({ interacoes }: { interacoes: ProspectInteracao[] }) {
  if (interacoes.length === 0) return <Mutado>Nenhum contato registrado.</Mutado>;
  // O servidor já entrega do mais recente para o mais antigo.
  return (
    <Historico>
      {interacoes.map((i) => {
        const detalhes = [i.canalDescricao, i.motivoDescricao, i.resultadoDescricao ? i.anotacao : null].filter(Boolean);
        return (
          <li key={i.prospectInteracaoId}>
            {i.resultadoDescricao ?? i.anotacao}
            <span>
              {formatDateTime(i.data)}
              {i.adminNome ? ` · ${i.adminNome}` : ""}
              {detalhes.length > 0 ? ` · ${detalhes.join(". ")}` : ""}
            </span>
          </li>
        );
      })}
    </Historico>
  );
}
