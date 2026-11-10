import type { Metadata } from "next";
import { DefinirSenhaForm } from "@/components/auth/DefinirSenhaForm";

export const metadata: Metadata = {
  title: "Definir senha",
  // O link do e-mail leva um token na URL: não deve vazar por Referer para outros sites.
  referrer: "no-referrer",
};

export default function DefinirSenhaPage() {
  return <DefinirSenhaForm />;
}
