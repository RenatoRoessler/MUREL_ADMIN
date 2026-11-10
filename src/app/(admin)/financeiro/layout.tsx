import type { ReactNode } from "react";
import { FinanceiroAbas } from "@/components/financeiro/FinanceiroAbas";
import { PageHeader } from "@/components/layout/PageHeader";

export default function FinanceiroLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="Financeiro" description="Inadimplência, recebimentos e previsão de receita." />
      <FinanceiroAbas />
      {children}
    </>
  );
}
