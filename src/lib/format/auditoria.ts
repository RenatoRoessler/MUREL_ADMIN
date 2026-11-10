// Rótulos das ações de auditoria observadas na API real. Códigos novos (verbo-substantivo em kebab-case)
// caem num rótulo derivado do próprio código, então a tela nunca quebra por uma ação desconhecida.
const ROTULOS: Record<string, string> = {
  "registrar-interacao-prospect": "Interação registrada (prospect)",
  "cadastrar-prospect": "Prospect cadastrado",
  "alterar-prospect": "Prospect alterado",
  "conceder-cortesia": "Cortesia concedida",
};

export function rotuloDaAcao(acao: string): string {
  if (ROTULOS[acao]) return ROTULOS[acao];
  const texto = acao.replace(/[-_]+/g, " ").trim();
  return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "—";
}

export type DetalheAuditoria = { antes: unknown; depois: unknown };

// O `detalhe` vem como texto JSON no formato {"antes": ..., "depois": ...}. Qualquer outra coisa é texto livre.
export function lerDetalhe(detalhe: string | null | undefined): DetalheAuditoria | null {
  if (!detalhe) return null;
  try {
    const bruto: unknown = JSON.parse(detalhe);
    if (typeof bruto === "object" && bruto !== null && ("antes" in bruto || "depois" in bruto)) {
      return { antes: "antes" in bruto ? bruto.antes : null, depois: "depois" in bruto ? bruto.depois : null };
    }
  } catch {
    // Não é JSON: o chamador mostra o texto como veio.
  }
  return null;
}

export function resumirDetalhe(detalhe: string | null | undefined): string {
  if (!detalhe) return "—";
  const lido = lerDetalhe(detalhe);
  if (!lido) return detalhe;
  const partes: string[] = [];
  if (lido.antes !== null) partes.push(`Antes: ${JSON.stringify(lido.antes)}`);
  if (lido.depois !== null) partes.push(`Depois: ${JSON.stringify(lido.depois)}`);
  return partes.join(" · ") || "—";
}

export function truncar(texto: string, limite: number): { texto: string; truncado: boolean } {
  if (texto.length <= limite) return { texto, truncado: false };
  return { texto: `${texto.slice(0, limite).trimEnd()}…`, truncado: true };
}
