"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { z } from "zod";
import { buildQuery, parseFilters } from "@/lib/urlFilters";

// Filtros e página vivem na URL: dá para compartilhar o link e voltar da ficha para a mesma lista.
// Exige <Suspense> acima (useSearchParams) por causa do cacheComponents.
export function useUrlFilters<S extends z.ZodType>(schema: S) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filtros = useMemo(() => parseFilters(schema, new URLSearchParams(searchParams)), [schema, searchParams]);

  const atualizar = useCallback(
    (patch: Record<string, string | number | boolean | null | undefined>) => {
      const query = buildQuery(new URLSearchParams(searchParams), patch);
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname, searchParams],
  );

  const limpar = useCallback(() => router.replace(pathname), [router, pathname]);

  return { filtros, atualizar, limpar };
}
