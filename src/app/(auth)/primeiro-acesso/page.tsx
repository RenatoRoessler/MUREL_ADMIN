import type { Metadata } from "next";
import { PrimeiroAcessoForm } from "@/components/auth/PrimeiroAcessoForm";

export const metadata: Metadata = { title: "Primeiro acesso" };

export default function PrimeiroAcessoPage() {
  return <PrimeiroAcessoForm />;
}
