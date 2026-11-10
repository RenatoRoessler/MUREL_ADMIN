import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FichaProspect } from "@/components/prospeccao/FichaProspect";

export const metadata: Metadata = { title: "Prospect" };

export default async function ProspectPage({ params }: { params: Promise<{ prospectId: string }> }) {
  const { prospectId } = await params;
  const id = Number(prospectId);
  // O id da rota é inteiro; qualquer outra coisa nem chega a consultar a API.
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <FichaProspect prospectId={id} />;
}
