import type { Metadata } from "next";
import { CobrancasView } from "@/components/cobrancas/CobrancasView";

export const metadata: Metadata = { title: "Cobranças" };

export default function CobrancasPage() {
  return <CobrancasView />;
}
