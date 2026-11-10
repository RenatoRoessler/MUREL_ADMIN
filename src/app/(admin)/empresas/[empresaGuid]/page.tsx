import type { Metadata } from "next";
import { FichaEmpresa } from "@/components/empresas/FichaEmpresa";

export const metadata: Metadata = { title: "Empresa" };

export default async function EmpresaPage({ params }: { params: Promise<{ empresaGuid: string }> }) {
  const { empresaGuid } = await params;
  return <FichaEmpresa empresaGuid={empresaGuid} />;
}
