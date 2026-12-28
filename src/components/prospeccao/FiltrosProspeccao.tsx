"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FiltrosBar } from "@/components/ui/FiltrosBar";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useLocalidadesProspeccao, useResponsaveisProspeccao } from "@/hooks/admin/useDados";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { NOMES_UF, type Uf } from "@/lib/estados";
import { STATUS_PROSPECT, type LocalidadeProspeccao, type StatusProspect } from "@/types/admin";

export type FiltrosAtuais = {
  status: StatusProspect;
  busca?: string;
  uf?: string;
  cidade?: string;
  responsavelGuid?: string;
};

type FiltrosProspeccaoProps = {
  filtros: FiltrosAtuais;
  onChange: (patch: Record<string, string | number | null | undefined>) => void;
  loteLabel: string;
  loteCarregando?: boolean;
  onPegarLote: () => void;
};

const numero = (n: number) => n.toLocaleString("pt-BR");
const nomeUf = (uf: string) => NOMES_UF[uf as Uf] ?? uf;

// Estado ou cidade escolhido que já não tem cadastro na aba continua na lista (com 0) para não sumir da tela.
function comSelecionado(itens: LocalidadeProspeccao[], selecionado: string | undefined, chave: "uf" | "cidade") {
  if (!selecionado || itens.some((i) => i[chave] === selecionado)) return itens;
  return [...itens, { uf: selecionado, cidade: selecionado, quantidade: 0 }];
}

export function FiltrosProspeccao({ filtros, onChange, loteLabel, loteCarregando, onPegarLote }: FiltrosProspeccaoProps) {
  const { status, uf, cidade, responsavelGuid } = filtros;
  const responsaveis = useResponsaveisProspeccao();
  const estados = useLocalidadesProspeccao({ status, responsavelGuid });
  const cidades = useLocalidadesProspeccao({ status, responsavelGuid, uf }, Boolean(uf));

  const [texto, setTexto] = useState(filtros.busca ?? "");
  const busca = useDebouncedValue(texto.trim(), 300);
  useEffect(() => {
    if (busca !== (filtros.busca ?? "")) onChange({ busca, pagina: 1 });
  }, [busca, filtros.busca, onChange]);
  // O texto só nasce da URL: para limpar por fora, quem usa o componente troca a `key` dele.

  const listaUf = comSelecionado(estados.data?.itens ?? [], uf, "uf");
  const listaCidade = comSelecionado(cidades.data?.itens ?? [], cidade, "cidade");
  const logado = responsaveis.data?.find((r) => r.logado);
  const outros = responsaveis.data?.filter((r) => !r.logado) ?? [];
  const mostraLote = status === STATUS_PROSPECT.Novo && !responsavelGuid;

  return (
    <FiltrosBar>
      <TextField
        label="Buscar"
        type="search"
        placeholder="Nome, contato ou telefone"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <SelectField
        label="Estado"
        value={uf ?? ""}
        onChange={(e) => onChange({ uf: e.target.value || null, cidade: null, pagina: 1 })}
      >
        <option value="">Todos os estados ({numero(estados.data?.total ?? 0)})</option>
        {listaUf.map((item) => (
          <option key={item.uf} value={item.uf}>
            {nomeUf(item.uf)} ({numero(item.quantidade)})
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Cidade"
        value={cidade ?? ""}
        disabled={!uf}
        onChange={(e) => onChange({ cidade: e.target.value || null, pagina: 1 })}
      >
        <option value="">{uf ? `Todas as cidades (${numero(cidades.data?.total ?? 0)})` : "Escolha o estado"}</option>
        {listaCidade.map((item) => (
          <option key={`${item.uf}-${item.cidade}`} value={item.cidade ?? ""}>
            {item.cidade ?? "Sem cidade"} ({numero(item.quantidade)})
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Carteira"
        value={responsavelGuid ?? ""}
        onChange={(e) => onChange({ responsavelGuid: e.target.value || null, pagina: 1 })}
      >
        <option value="">Todas as carteiras</option>
        {logado ? <option value={logado.adminGuid}>Minha carteira</option> : null}
        {outros.map((r) => (
          <option key={r.adminGuid} value={r.adminGuid}>
            Carteira de {r.nome}
          </option>
        ))}
      </SelectField>
      {mostraLote ? (
        <Button loading={loteCarregando} onClick={onPegarLote}>
          {loteLabel}
        </Button>
      ) : null}
    </FiltrosBar>
  );
}
