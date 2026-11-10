"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { AcoesBar, Mutado } from "@/components/ui/FiltrosBar";
import { Pagination } from "@/components/ui/Pagination";
import { useCobrancas } from "@/hooks/admin/useDados";
import { errosDeIntervalo, filtrosParaParams, type AcaoCobranca, type FiltrosCobranca } from "@/lib/cobrancas";
import { TAMANHO_PAGINA_PADRAO } from "@/lib/schemas/comuns";
import type { Cobranca } from "@/types/admin";
import { AcaoCobrancaDialog } from "./AcaoCobrancaDialog";
import { BaixaCobrancaDialog } from "./BaixaCobrancaDialog";
import { FiltrosCobrancas } from "./FiltrosCobrancas";
import { LancarCobrancaDialog } from "./LancarCobrancaDialog";
import { TabelaCobrancas } from "./TabelaCobrancas";

type Patch = Record<string, string | number | boolean | null | undefined>;

type CobrancasListaProps = {
  filtros: FiltrosCobranca;
  onChange: (patch: Patch) => void;
  onLimpar: () => void;
  // Na ficha da empresa a empresa é fixa: some o filtro e o lançamento já vem preenchido.
  empresaFixa?: string;
};

// Lista de cobranças com filtros, ações e paginação. Quem a usa decide onde os filtros vivem (URL ou estado local).
export function CobrancasLista({ filtros, onChange, onLimpar, empresaFixa }: CobrancasListaProps) {
  const efetivos = empresaFixa ? { ...filtros, empresaGuid: empresaFixa } : filtros;
  const erros = errosDeIntervalo(efetivos);
  const intervaloValido = Object.keys(erros).length === 0;
  const consulta = useCobrancas(filtrosParaParams(efetivos), intervaloValido);

  const [lancando, setLancando] = useState(false);
  const [alvo, setAlvo] = useState<{ acao: AcaoCobranca; cobranca: Cobranca } | null>(null);

  const pagina = consulta.data;

  return (
    <>
      <FiltrosCobrancas filtros={efetivos} onChange={onChange} onLimpar={onLimpar} ocultarEmpresa={Boolean(empresaFixa)} erros={erros} />
      <AcoesBar>
        <Mutado>
          {pagina ? `${pagina.totalRecords} ${pagina.totalRecords === 1 ? "cobrança" : "cobranças"}` : " "}
        </Mutado>
        <Button onClick={() => setLancando(true)}>Lançar cobrança</Button>
      </AcoesBar>

      {!intervaloValido ? (
        <Mutado>Corrija o período dos filtros para ver as cobranças.</Mutado>
      ) : consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : (
        <>
          <TabelaCobrancas
            cobrancas={pagina?.items ?? []}
            loading={consulta.isPending}
            ocultarEmpresa={Boolean(empresaFixa)}
            onAcao={(acao, cobranca) => setAlvo({ acao, cobranca })}
          />
          {pagina ? (
            <Pagination
              page={pagina.page}
              pageSize={pagina.pageSize || TAMANHO_PAGINA_PADRAO}
              totalRecords={pagina.totalRecords}
              totalPages={pagina.totalPages}
              onPageChange={(p) => onChange({ pagina: p })}
              onPageSizeChange={(tamanhoPagina) => onChange({ tamanhoPagina, pagina: 1 })}
            />
          ) : null}
        </>
      )}

      <LancarCobrancaDialog open={lancando} onClose={() => setLancando(false)} empresaGuid={empresaFixa} />
      <BaixaCobrancaDialog cobranca={alvo?.acao === "baixar" ? alvo.cobranca : null} onClose={() => setAlvo(null)} />
      <AcaoCobrancaDialog
        acao={alvo && alvo.acao !== "baixar" ? alvo.acao : null}
        cobranca={alvo && alvo.acao !== "baixar" ? alvo.cobranca : null}
        onClose={() => setAlvo(null)}
      />
    </>
  );
}
