import type { Metadata } from "next";
import { VerificarCodigoForm } from "@/components/auth/VerificarCodigoForm";

export const metadata: Metadata = { title: "Verificação em duas etapas" };

export default function VerificarCodigoPage() {
  return <VerificarCodigoForm />;
}
