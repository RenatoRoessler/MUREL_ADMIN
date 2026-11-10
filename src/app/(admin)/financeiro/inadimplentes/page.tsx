import type { Metadata } from "next";
import { InadimplentesView } from "@/components/financeiro/InadimplentesView";

export const metadata: Metadata = { title: "Inadimplentes" };

export default function InadimplentesPage() {
  return <InadimplentesView />;
}
