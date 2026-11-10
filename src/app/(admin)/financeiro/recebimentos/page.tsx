import type { Metadata } from "next";
import { RecebimentosView } from "@/components/financeiro/RecebimentosView";

export const metadata: Metadata = { title: "Recebimentos" };

export default function RecebimentosPage() {
  return <RecebimentosView />;
}
