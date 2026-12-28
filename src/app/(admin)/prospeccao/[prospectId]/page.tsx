import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = { title: "Prospect" };

// A ficha agora é um painel da própria tela de prospecção; o link antigo continua valendo.
export default async function ProspectPage({ params }: { params: Promise<{ prospectId: string }> }) {
  const { prospectId } = await params;
  const id = Number(prospectId);
  if (!Number.isInteger(id) || id <= 0) notFound();
  redirect(`/prospeccao?ficha=${id}`);
}
