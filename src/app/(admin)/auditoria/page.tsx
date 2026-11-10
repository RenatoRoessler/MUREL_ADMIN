import type { Metadata } from "next";
import { AuditoriaView } from "@/components/auditoria/AuditoriaView";

export const metadata: Metadata = { title: "Auditoria" };

export default function AuditoriaPage() {
  return <AuditoriaView />;
}
