import { onlyDigits } from "@/lib/format/digits";
import { STATUS_PROSPECT, type GrupoProspectTotal, type Prospect, type StatusProspect } from "@/types/admin";

const MS_DIA = 86_400_000;

// "yyyy-MM-dd" (ou o começo de um ISO) como data local à meia-noite. new Date("yyyy-MM-dd") seria UTC e
// mostraria o dia anterior em fuso negativo.
function dataLocal(valor: string): Date {
  const [ano, mes, dia] = valor.slice(0, 10).split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

/** Dias de calendário de hoje até a data (negativo = passou). */
export function diasAte(data: string, hoje: Date = new Date()): number {
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((dataLocal(data).getTime() - base.getTime()) / MS_DIA);
}

/** "yyyy-MM-dd" de hoje + n dias, no fuso local (valor de <input type="date">). */
export function isoEmDias(n: number, hoje: Date = new Date()): string {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type Quando = { texto: string; atrasado: boolean };

/** Quando acontece a próxima ação: "Atrasado há 2 dias", "Hoje às 14:30", "Amanhã" ou "sex., 02/01". */
export function quandoProximaAcao(data: string | null, hora: string | null, hoje: Date = new Date()): Quando | null {
  if (!data) return null;
  const dias = diasAte(data, hoje);
  if (dias < 0) return { texto: `Atrasado há ${-dias} ${dias === -1 ? "dia" : "dias"}`, atrasado: true };
  const dia =
    dias === 0
      ? "Hoje"
      : dias === 1
        ? "Amanhã"
        : dataLocal(data).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
  return { texto: hora ? `${dia} às ${hora}` : dia, atrasado: false };
}

/** "Último contato hoje / ontem / há N dias" ou "Ainda sem contato". */
export function textoUltimoContato(dataUltimaInteracao: string | null, hoje: Date = new Date()): string {
  if (!dataUltimaInteracao) return "Ainda sem contato";
  const dias = Math.max(0, -diasAte(dataUltimaInteracao, hoje));
  return `Último contato ${dias === 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`}`;
}

/** Link da conversa no WhatsApp (DDI 55). Sem telefone com DDD, não há link. */
export function whatsappUrl(telefone: string | null | undefined, mensagem: string): string | null {
  const digitos = onlyDigits(telefone);
  if (digitos.length !== 10 && digitos.length !== 11) return null;
  return `https://wa.me/55${digitos}?text=${encodeURIComponent(mensagem)}`;
}

export function telefoneUrl(telefone: string | null | undefined): string | null {
  const digitos = onlyDigits(telefone);
  return digitos ? `tel:+55${digitos}` : null;
}

/** Busca do endereço no Google Maps (abre o app no celular; não precisa de chave de API). */
export function mapaUrl(endereco: string, cidade: string | null, uf: string | null): string {
  const local = [cidade, uf].filter(Boolean).join(" - ");
  const consulta = [endereco, local].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

export type ContextoMensagem = { contato: string | null; empresa: string; cidade: string | null; remetente: string; respondeu: boolean };

export const MODELOS_MENSAGEM = ["Primeiro contato", "Retorno", "Confirmar visita", "Acompanhar teste"] as const;
export type ModeloMensagem = (typeof MODELOS_MENSAGEM)[number];

export function montarMensagem(modelo: ModeloMensagem, c: ContextoMensagem): string {
  const ola = `Olá${c.contato ? `, ${c.contato}` : ""}!`;
  const sou = `Aqui é ${c.remetente}, da Murel.`;
  switch (modelo) {
    case "Primeiro contato":
      return `${ola} ${sou} Fazemos um sistema para estacionamentos que funciona pelo celular: entrada, saída, caixa e mensalistas.\n\nEstamos apresentando${c.cidade ? ` em ${c.cidade}` : ""}, sem custo para conhecer. Posso passar no ${c.empresa} para mostrar em 15 minutos?`;
    case "Retorno":
      return `${ola} É ${c.remetente}, da Murel. ${c.respondeu ? "Conversamos" : "Tentei falar com você"} sobre o sistema para o ${c.empresa}. Qual o melhor dia desta semana para eu mostrar como funciona?`;
    case "Confirmar visita":
      return `${ola} Passando para confirmar nossa visita no ${c.empresa}. O horário continua bom para você?`;
    case "Acompanhar teste":
      return `${ola} Como está o uso da Murel no ${c.empresa}? Se algo estiver atrapalhando o dia a dia, me conta que eu ajudo.`;
  }
}

type SituacaoModelo = { emTeste: boolean; visitaMarcada: boolean; temHistorico: boolean };

/** Modelo pré-selecionado conforme a situação do prospect. */
export function modeloSugerido({ emTeste, visitaMarcada, temHistorico }: SituacaoModelo): ModeloMensagem {
  if (emTeste) return "Acompanhar teste";
  if (visitaMarcada) return "Confirmar visita";
  return temHistorico ? "Retorno" : "Primeiro contato";
}

export type Objecao = { titulo: string; resposta: string };

export const OBJECOES: readonly Objecao[] = [
  {
    titulo: "Já tenho sistema",
    resposta:
      "Pergunte o que ele mais usa e o que falta hoje. Mostre só esse ponto na Murel e proponha testar em paralelo, sem trocar nada.",
  },
  {
    titulo: "Preciso de impressora",
    resposta:
      "A Murel mostra o ticket na tela para o cliente, sem bobina nem manutenção. Pergunte em que situação o papel faz falta.",
  },
  {
    titulo: "Não quero mudar agora",
    resposta:
      'Pergunte o que tornaria a mudança difícil. Combine uma data para voltar e registre como "Falar depois".',
  },
];

// Nomes no plural, como aparecem no placar e nas abas. Convertido só existe no placar: o cadastro segue em Empresas.
export const ROTULO_STATUS: Record<StatusProspect, string> = {
  [STATUS_PROSPECT.Novo]: "Novos",
  [STATUS_PROSPECT.EmContato]: "Em Contato",
  [STATUS_PROSPECT.EmTeste]: "Em Teste",
  [STATUS_PROSPECT.Perdido]: "Perdidos",
  [STATUS_PROSPECT.NaoExiste]: "Não Existe",
  [STATUS_PROSPECT.Convertido]: "Convertidos",
};

export type SecaoProspects = { chave: string; titulo: string; total: number; itens: Prospect[] };

/**
 * Quebra a página em seções pela mudança de `grupo` (o servidor já entrega na ordem certa). O total vem de `grupos`
 * (todos os prospects do grupo, não só os da página). Status sem grupos vira uma seção só.
 */
export function agruparPorGrupo(
  itens: Prospect[],
  grupos: GrupoProspectTotal[],
  tituloUnico: string,
  totalUnico: number,
): SecaoProspects[] {
  if (itens.length === 0) return [];
  if (grupos.length === 0) return [{ chave: "todos", titulo: tituloUnico, total: totalUnico, itens }];
  const secoes: SecaoProspects[] = [];
  for (const item of itens) {
    const ultima = secoes.at(-1);
    const chave = String(item.grupo);
    if (ultima?.chave === chave) {
      ultima.itens.push(item);
      continue;
    }
    const info = grupos.find((g) => g.grupo === item.grupo);
    secoes.push({ chave, titulo: info?.descricao ?? tituloUnico, total: info?.quantidade ?? 1, itens: [item] });
  }
  return secoes;
}

/** O servidor não tem um campo para isso: "Aguardando retorno" aparece na descrição da próxima ação. */
export const aguardandoRetorno = (p: Pick<Prospect, "proximaAcaoDescricao">) =>
  p.proximaAcaoDescricao?.toLowerCase().includes("aguardando") ?? false;
