import type { Metadata } from "next";
import { ProspeccaoView } from "@/components/prospeccao/ProspeccaoView";

export const metadata: Metadata = { title: "Prospecção" };

export default function ProspeccaoPage() {
  return <ProspeccaoView />;
}
