"use client";

import { useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Mutado } from "@/components/ui/FiltrosBar";
import { truncar } from "@/lib/format/auditoria";

const Texto = styled.div`
  max-width: 48ch;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

type DetalheExpansivelProps = { texto: string | null | undefined; limite?: number; rotulo: string };

// Texto livre vindo da API: renderizado sempre como texto (nunca como HTML) e preservando quebras de linha.
export function DetalheExpansivel({ texto, limite = 120, rotulo }: DetalheExpansivelProps) {
  const [aberto, setAberto] = useState(false);
  if (!texto) return <Mutado>—</Mutado>;

  const { texto: curto, truncado } = truncar(texto, limite);

  return (
    <Texto>
      {aberto || !truncado ? texto : curto}
      {truncado ? (
        <Button variant="ghost" aria-expanded={aberto} aria-label={`${aberto ? "Ver menos" : "Ver mais"}: ${rotulo}`} onClick={() => setAberto((v) => !v)}>
          {aberto ? "Ver menos" : "Ver mais"}
        </Button>
      ) : null}
    </Texto>
  );
}
