"use client";

import { usePathname } from "next/navigation";
import { AbasNav } from "@/components/ui/AbasNav";

const ABAS = [
  { href: "/financeiro/inadimplentes", label: "Inadimplentes" },
  { href: "/financeiro/recebimentos", label: "Recebimentos" },
  { href: "/financeiro/previsao", label: "Previsão" },
] as const;

export function FinanceiroAbas() {
  const pathname = usePathname();
  return (
    <AbasNav
      label="Seções do financeiro"
      itens={ABAS.map((aba) => ({ ...aba, ativa: pathname.startsWith(aba.href) }))}
    />
  );
}
