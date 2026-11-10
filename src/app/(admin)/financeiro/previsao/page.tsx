import type { Metadata } from "next";
import { PrevisaoView } from "@/components/financeiro/PrevisaoView";

export const metadata: Metadata = { title: "Previsão" };

export default function PrevisaoPage() {
  return <PrevisaoView />;
}
