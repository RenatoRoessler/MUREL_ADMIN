import type { Metadata } from "next";
import { ConfigurarDoisFatoresForm } from "@/components/auth/ConfigurarDoisFatoresForm";

export const metadata: Metadata = { title: "Configurar verificação em duas etapas" };

export default function ConfigurarDoisFatoresPage() {
  return <ConfigurarDoisFatoresForm />;
}
