"use client";

import { useMemo, useState } from "react";
import styled from "styled-components";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { AcoesBar } from "@/components/ui/FiltrosBar";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useOpcoesProspeccao, useProspects, useResumoProspeccao } from "@/hooks/admin/useDados";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useToast } from "@/hooks/useToast";
import { useSession } from "@/hooks/useSession";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { agruparPorGrupo, ROTULO_STATUS, telefoneUrl } from "@/lib/prospeccao";
import { prospectFiltrosSchema } from "@/lib/schemas/filtros";
import { CANAL_PROSPECT, RESULTADO_PROSPECT, STATUS_PROSPECT, type CanalProspect, type Prospect, type ResultadoProspect } from "@/types/admin";
import { AbasStatus, ID_PAINEL_PROSPECCAO, idAba } from "./AbasStatus";
import { FichaProspectDrawer } from "./FichaProspectDrawer";
import { FiltrosProspeccao } from "./FiltrosProspeccao";
import { FormProspect } from "./FormProspect";
import { GrupoProspects } from "./GrupoProspects";
import type { AcoesItem } from "./ItemProspect";
import { ListaVazia } from "./ListaVazia";
import { MensagemWhatsAppDialog } from "./MensagemWhatsAppDialog";
import { PlacarProspeccao } from "./PlacarProspeccao";
import { RegistrarResultadoDialog } from "./RegistrarResultadoDialog";

const Carregando = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[2] + 2}px;
  margin-top: ${({ theme }) => theme.space[4]}px;
`;

type Dialogo =
  | { tipo: "whatsapp"; prospect: Prospect }
  | { tipo: "resultado"; prospect: Prospect; canal?: CanalProspect; resultadoInicial?: ResultadoProspect };

const TAMANHO_LOTE_PADRAO = 10;
const mensagemDe = (erro: unknown) => (erro instanceof Error ? erro.message : "Não foi possível concluir a ação.");

export function ProspeccaoView() {
  const toast = useToast();
  const { filtros, atualizar } = useUrlFilters(prospectFiltrosSchema);
  const { status, busca, uf, cidade, responsavelGuid, pagina, tamanhoPagina, ficha } = filtros;
  const { admin } = useSession();

  // O placar segue a carteira escolhida; sem carteira, é o total geral.
  const resumo = useResumoProspeccao({ responsavelGuid });
  const opcoes = useOpcoesProspeccao();
  const consulta = useProspects({ status, busca, uf, cidade, responsavelGuid, pagina, tamanhoPagina });
  const { adicionarNaCarteira, pegarLote } = useAcoesProspect();

  const [criando, setCriando] = useState(false);
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [adicionandoId, setAdicionandoId] = useState<number | null>(null);
  // Trocar a chave recria os filtros e esvazia o campo de busca ao limpar.
  const [chaveFiltros, setChaveFiltros] = useState(0);

  const pagina_ = consulta.data;
  const secoes = useMemo(
    () => agruparPorGrupo(pagina_?.items ?? [], pagina_?.grupos ?? [], ROTULO_STATUS[status], pagina_?.totalRecords ?? 0),
    [pagina_, status],
  );

  async function adicionar(p: Prospect) {
    setAdicionandoId(p.prospectId);
    try {
      await adicionarNaCarteira.mutateAsync(p.prospectId);
      toast.sucesso(`${p.nome} entrou na sua carteira.`);
    } catch (erro) {
      toast.erro(mensagemDe(erro));
    } finally {
      setAdicionandoId(null);
    }
  }

  async function pegarProximos() {
    try {
      const entraram = await pegarLote.mutateAsync({ busca, uf, cidade });
      const n = Array.isArray(entraram) ? entraram.length : 0;
      if (n === 0) toast.erro("Não há novos prospects com esses filtros.");
      else toast.sucesso(`${n} ${n === 1 ? "prospect entrou" : "prospects entraram"} na sua carteira.`);
    } catch (erro) {
      toast.erro(mensagemDe(erro));
    }
  }

  const limparFiltros = () => {
    setChaveFiltros((c) => c + 1);
    atualizar({ busca: null, uf: null, cidade: null, pagina: 1 });
  };

  const fecharFicha = () => atualizar({ ficha: null });
  const contatos = {
    onWhatsApp: (prospect: Prospect) => setDialogo({ tipo: "whatsapp", prospect }),
    onLigar: (prospect: Prospect) => {
      const url = telefoneUrl(prospect.telefone);
      if (url) window.location.assign(url);
      else toast.erro("Este prospect não tem telefone cadastrado.");
      setDialogo({ tipo: "resultado", prospect, canal: CANAL_PROSPECT.Ligacao });
    },
    onResultado: (prospect: Prospect) => setDialogo({ tipo: "resultado", prospect }),
  };
  const acoes: AcoesItem = {
    onFicha: (p) => atualizar({ ficha: p.prospectId }),
    onAdicionar: adicionar,
    ...contatos,
  };
  // Da ficha, o contato abre por cima da lista: a ficha fecha antes (o diálogo de resultado volta para a lista).
  const acoesFicha = {
    onWhatsApp: (p: Prospect) => (fecharFicha(), contatos.onWhatsApp(p)),
    onLigar: (p: Prospect) => (fecharFicha(), contatos.onLigar(p)),
    onResultado: (p: Prospect) => (fecharFicha(), contatos.onResultado(p)),
  };

  // O novo prospect nasce na minha carteira: se a lista está numa carteira alheia, volta para todas.
  const aposCriar = () =>
    atualizar({
      status: STATUS_PROSPECT.Novo,
      responsavelGuid: responsavelGuid && responsavelGuid !== admin?.adminGuid ? null : responsavelGuid,
      pagina: 1,
    });

  return (
    <>
      <PageHeader title="Prospecção" description="Sua carteira de empresas a conquistar: quem contatar hoje e o que vem depois." />
      <AcoesBar>
        <span />
        <Button onClick={() => setCriando(true)}>Novo prospect</Button>
      </AcoesBar>

      {resumo.isError ? (
        <ErrorState message={resumo.error.message} onRetry={() => resumo.refetch()} />
      ) : (
        <PlacarProspeccao resumo={resumo.data} />
      )}

      <AbasStatus ativa={status} onChange={(proxima) => atualizar({ status: proxima, pagina: 1 })} />

      <FiltrosProspeccao
        key={chaveFiltros}
        filtros={{ status, busca, uf, cidade, responsavelGuid }}
        onChange={atualizar}
        loteLabel={`Pegar próximos ${opcoes.data?.tamanhoLote ?? TAMANHO_LOTE_PADRAO}`}
        loteCarregando={pegarLote.isPending}
        onPegarLote={pegarProximos}
      />

      <div role="tabpanel" id={ID_PAINEL_PROSPECCAO} aria-labelledby={idAba(status)} aria-live="polite">
        {consulta.isError ? (
          <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
        ) : consulta.isPending ? (
          <Carregando aria-busy="true">
            <Skeleton height="96px" />
            <Skeleton height="96px" />
            <Skeleton height="96px" />
          </Carregando>
        ) : secoes.length === 0 ? (
          <ListaVazia
            status={status}
            filtros={{ busca, uf, cidade, responsavelGuid }}
            onTrocarAba={(proxima) => atualizar({ status: proxima, pagina: 1 })}
            onLimpar={limparFiltros}
            onVerDisponiveis={() => atualizar({ responsavelGuid: null, pagina: 1 })}
          />
        ) : (
          <>
            {secoes.map((secao) => (
              <GrupoProspects
                key={secao.chave}
                secao={secao}
                acoes={acoes}
                mostrarCarteira={!responsavelGuid}
                adicionandoId={adicionandoId}
              />
            ))}
            {pagina_ ? (
              <Pagination
                page={pagina_.page}
                pageSize={pagina_.pageSize}
                totalRecords={pagina_.totalRecords}
                totalPages={pagina_.totalPages}
                onPageChange={(p) => atualizar({ pagina: p })}
                onPageSizeChange={(tamanho) => atualizar({ tamanhoPagina: tamanho, pagina: 1 })}
              />
            ) : null}
          </>
        )}
      </div>

      <FormProspect open={criando} onClose={() => setCriando(false)} onCriado={aposCriar} />
      {ficha !== undefined ? <FichaProspectDrawer prospectId={ficha} onClose={fecharFicha} acoes={acoesFicha} /> : null}
      {dialogo?.tipo === "whatsapp" ? (
        <MensagemWhatsAppDialog
          prospect={dialogo.prospect}
          onClose={() => setDialogo(null)}
          onEnviada={(prospect) =>
            setDialogo({
              tipo: "resultado",
              prospect,
              canal: CANAL_PROSPECT.WhatsApp,
              resultadoInicial: RESULTADO_PROSPECT.AguardandoRetorno,
            })
          }
        />
      ) : null}
      {dialogo?.tipo === "resultado" ? (
        <RegistrarResultadoDialog
          key={dialogo.prospect.prospectId}
          prospect={dialogo.prospect}
          canal={dialogo.canal}
          resultadoInicial={dialogo.resultadoInicial}
          onClose={() => setDialogo(null)}
        />
      ) : null}
    </>
  );
}
