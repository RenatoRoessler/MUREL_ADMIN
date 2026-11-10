import type { Metadata } from "next";
import { TrialsView } from "@/components/trials/TrialsView";

export const metadata: Metadata = { title: "Trials" };

export default function TrialsPage() {
  return <TrialsView />;
}
