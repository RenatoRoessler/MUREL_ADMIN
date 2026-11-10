// Códigos 1 a 4 vêm do cadastro de adesão do GIPE. O 5 foi observado na empresa conveniada da base real
// ("empresa conveniada 1") e é inferido como "Conveniada"; confirmar com o back.
const ROTULOS: Record<number, string> = {
  1: "Estacionamento",
  2: "Lava-rápido",
  3: "Valet",
  4: "Estacionamento + Lava-rápido",
  5: "Conveniada",
};

export function tipoEmpresaLabel(tipo: number): string {
  return ROTULOS[tipo] ?? `Tipo ${tipo}`;
}
