import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";

export default function NotFound() {
  return (
    <>
      <PageHeader title="Página não encontrada" description="O endereço não existe ou foi removido." />
      <Link href="/">Voltar à visão geral</Link>
    </>
  );
}
