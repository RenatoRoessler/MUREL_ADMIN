"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { AcoesBar, FiltrosBar } from "@/components/ui/FiltrosBar";
import { Pagination } from "@/components/ui/Pagination";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useProspects } from "@/hooks/admin/useDados";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { UFS } from "@/lib/estados";
import { statusProspectInfo } from "@/lib/format/status";
import { prospectFiltrosSchema } from "@/lib/schemas/filtros";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";
import { FormProspect } from "./FormProspect";
import { ListaProspects } from "./ListaProspects";
import { MudarEtapaDialog } from "./MudarEtapaDialog";
import { QuadroProspects } from "./QuadroProspects";

// No quadro todas as etapas aparecem juntas, então busca-se uma página grande sem filtro de etapa.
const TAMANHO_QUADRO = 100;

export function ProspeccaoView() {
  const { filtros, atualizar, limpar } = useUrlFilters(prospectFiltrosSchema);
  const quadro = filtros.visao === "quadro";
  const consulta = useProspects(
    quadro
      ? { busca: filtros.busca, cidade: filtros.cidade, uf: filtros.uf, pagina: 1, tamanhoPagina: TAMANHO_QUADRO }
      : { busca: filtros.busca, status: filtros.status, cidade: filtros.cidade, uf: filtros.uf, pagina: filtros.pagina, tamanhoPagina: filtros.tamanhoPagina },
  );

  const [texto, setTexto] = useState(filtros.busca ?? "");
  const busca = useDebouncedValue(texto.trim(), 300);
  useEffect(() => {
    if (busca !== (filtros.busca ?? "")) atualizar({ busca });
  }, [busca, filtros.busca, atualizar]);

  const [textoCidade, setTextoCidade] = useState(filtros.cidade ?? "");
  const cidade = useDebouncedValue(textoCidade.trim(), 300);
  useEffect(() => {
    if (cidade !== (filtros.cidade ?? "")) atualizar({ cidade, pagina: 1 });
  }, [cidade, filtros.cidade, atualizar]);

  const [criando, setCriando] = useState(false);
  const [mudando, setMudando] = useState<Prospect | null>(null);
  const pagina = consulta.data;

  return (
    <>
      <PageHeader title="Prospecção" description="Empresas que estamos tentando conquistar, por etapa do funil." />
      <AcoesBar>
        <div role="group" aria-label="Visão">
          <Button variant={quadro ? "secondary" : "primary"} aria-pressed={!quadro} onClick={() => atualizar({ visao: "lista" })}>
            Lista
          </Button>{" "}
          <Button variant={quadro ? "primary" : "secondary"} aria-pressed={quadro} onClick={() => atualizar({ visao: "quadro" })}>
            Quadro
          </Button>
        </div>
        <Button onClick={() => setCriando(true)}>Novo prospect</Button>
      </AcoesBar>

      <FiltrosBar>
        <TextField label="Buscar" placeholder="Nome, contato ou CNPJ" value={texto} onChange={(e) => setTexto(e.target.value)} />
        {quadro ? null : (
          <SelectField
            label="Etapa"
            value={filtros.status ?? ""}
            onChange={(e) => atualizar({ status: e.target.value === "" ? undefined : Number(e.target.value) })}
          >
            <option value="">Todas</option>
            {Object.values(STATUS_PROSPECT).map((etapa) => (
              <option key={etapa} value={etapa}>
                {statusProspectInfo(etapa).label}
              </option>
            ))}
          </SelectField>
        )}
        <TextField label="Cidade" placeholder="Nome da cidade" value={textoCidade} onChange={(e) => setTextoCidade(e.target.value)} />
        <SelectField label="UF" value={filtros.uf ?? ""} onChange={(e) => atualizar({ uf: e.target.value === "" ? undefined : e.target.value, pagina: 1 })}>
          <option value="">Todas</option>
          {UFS.map((uf) => (
            <option key={uf} value={uf}>
              {uf}
            </option>
          ))}
        </SelectField>
        <Button
          variant="ghost"
          onClick={() => {
            setTexto("");
            setTextoCidade("");
            limpar();
          }}
        >
          Limpar filtros
        </Button>
      </FiltrosBar>

      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : quadro ? (
        <QuadroProspects prospects={pagina?.items ?? []} onMudarEtapa={setMudando} />
      ) : (
        <>
          <ListaProspects prospects={pagina?.items ?? []} loading={consulta.isPending} onMudarEtapa={setMudando} />
          {pagina ? (
            <Pagination
              page={pagina.page}
              pageSize={pagina.pageSize}
              totalRecords={pagina.totalRecords}
              totalPages={pagina.totalPages}
              onPageChange={(p) => atualizar({ pagina: p })}
              onPageSizeChange={(tamanhoPagina) => atualizar({ tamanhoPagina, pagina: 1 })}
            />
          ) : null}
        </>
      )}

      <FormProspect open={criando} onClose={() => setCriando(false)} />
      <MudarEtapaDialog prospect={mudando} onClose={() => setMudando(null)} />
    </>
  );
}
