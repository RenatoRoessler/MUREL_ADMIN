import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = { title: "Visão geral" };

export default function VisaoGeralPage() {
  return <DashboardView />;
}
