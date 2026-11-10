"use client";

import { useCallback, useMemo, useState } from "react";
import type { z } from "zod";
import { buildQuery, parseFilters } from "@/lib/urlFilters";

// Mesma interface do useUrlFilters, mas em memória: para listas dentro de uma tela que já usa a URL (ex.: aba da ficha).
export function useFiltrosLocais<S extends z.ZodType>(schema: S) {
  const [query, setQuery] = useState("");

  const filtros = useMemo(() => parseFilters(schema, new URLSearchParams(query)), [schema, query]);

  const atualizar = useCallback(
    (patch: Record<string, string | number | boolean | null | undefined>) =>
      setQuery((atual) => buildQuery(new URLSearchParams(atual), patch)),
    [],
  );

  const limpar = useCallback(() => setQuery(""), []);

  return { filtros, atualizar, limpar };
}
