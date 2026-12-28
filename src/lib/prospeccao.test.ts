import { describe, expect, it } from "vitest";
import type { GrupoProspectTotal, Prospect } from "@/types/admin";
import {
  agruparPorGrupo,
  aguardandoRetorno,
  diasAte,
  isoEmDias,
  mapaUrl,
  modeloSugerido,
  montarMensagem,
  quandoProximaAcao,
  telefoneUrl,
  textoUltimoContato,
  whatsappUrl,
} from "./prospeccao";

const hoje = new Date(2026, 11, 27, 23, 30); // 27/12/2026, à noite: não pode virar o dia por fuso

describe("datas", () => {
  it("conta dias de calendário a partir de hoje, sem erro de fuso", () => {
    expect(diasAte("2026-12-27", hoje)).toBe(0);
    expect(diasAte("2026-12-28", hoje)).toBe(1);
    expect(diasAte("2026-12-26", hoje)).toBe(-1);
    expect(diasAte("2026-12-27T08:00:00", hoje)).toBe(0);
  });

  it("soma dias ao dia local, virando mês e ano", () => {
    expect(isoEmDias(0, hoje)).toBe("2026-12-27");
    expect(isoEmDias(7, hoje)).toBe("2027-01-03");
    expect(isoEmDias(-1, hoje)).toBe("2026-12-26");
  });

  it("descreve a próxima ação", () => {
    expect(quandoProximaAcao(null, null, hoje)).toBeNull();
    expect(quandoProximaAcao("2026-12-25", null, hoje)).toEqual({ texto: "Atrasado há 2 dias", atrasado: true });
    expect(quandoProximaAcao("2026-12-26", null, hoje)).toEqual({ texto: "Atrasado há 1 dia", atrasado: true });
    expect(quandoProximaAcao("2026-12-27", "14:30", hoje)).toEqual({ texto: "Hoje às 14:30", atrasado: false });
    expect(quandoProximaAcao("2026-12-28", null, hoje)?.texto).toBe("Amanhã");
    expect(quandoProximaAcao("2027-01-02", null, hoje)?.texto).toMatch(/02\/01/);
  });

  it("descreve o último contato", () => {
    expect(textoUltimoContato(null, hoje)).toBe("Ainda sem contato");
    expect(textoUltimoContato("2026-12-27T08:00:00", hoje)).toBe("Último contato hoje");
    expect(textoUltimoContato("2026-12-26T10:00:00", hoje)).toBe("Último contato ontem");
    expect(textoUltimoContato("2026-12-21T09:03:58", hoje)).toBe("Último contato há 6 dias");
  });
});

describe("links", () => {
  it("monta o link do WhatsApp com DDI 55 e texto codificado", () => {
    expect(whatsappUrl("19995607089", "Olá! Tudo bem?")).toBe(
      "https://wa.me/5519995607089?text=Ol%C3%A1!%20Tudo%20bem%3F",
    );
    expect(whatsappUrl("(19) 3289-2110", "x")).toContain("wa.me/551932892110");
  });

  it("sem telefone com DDD não há link", () => {
    expect(whatsappUrl(null, "x")).toBeNull();
    expect(whatsappUrl("12345", "x")).toBeNull();
    expect(telefoneUrl(null)).toBeNull();
    expect(telefoneUrl("19995607089")).toBe("tel:+5519995607089");
  });

  it("monta a busca do Google Maps com endereço, cidade e UF", () => {
    const url = mapaUrl("Rua Sete, 10", "Indaiatuba", "SP");
    expect(url).toContain("api=1&query=");
    expect(decodeURIComponent(url)).toContain("Rua Sete, 10, Indaiatuba - SP");
  });
});

describe("mensagens", () => {
  const c = { contato: "Marcos", empresa: "Pátio Bela Rua", cidade: "Indaiatuba", remetente: "Renato", respondeu: true };

  it("personaliza cada modelo", () => {
    expect(montarMensagem("Primeiro contato", c)).toContain("Olá, Marcos! Aqui é Renato, da Murel.");
    expect(montarMensagem("Primeiro contato", c)).toContain("em Indaiatuba");
    expect(montarMensagem("Retorno", c)).toContain("Conversamos sobre o sistema para o Pátio Bela Rua");
    expect(montarMensagem("Retorno", { ...c, respondeu: false })).toContain("Tentei falar com você");
    expect(montarMensagem("Confirmar visita", c)).toContain("confirmar nossa visita no Pátio Bela Rua");
    expect(montarMensagem("Acompanhar teste", c)).toContain("uso da Murel no Pátio Bela Rua");
  });

  it("sem contato nem cidade, a mensagem continua correta", () => {
    const m = montarMensagem("Primeiro contato", { ...c, contato: null, cidade: null });
    expect(m.startsWith("Olá! Aqui é Renato")).toBe(true);
    expect(m).toContain("Estamos apresentando, sem custo");
  });

  it("sugere o modelo pela situação", () => {
    expect(modeloSugerido({ emTeste: true, visitaMarcada: false, temHistorico: true })).toBe("Acompanhar teste");
    expect(modeloSugerido({ emTeste: false, visitaMarcada: true, temHistorico: true })).toBe("Confirmar visita");
    expect(modeloSugerido({ emTeste: false, visitaMarcada: false, temHistorico: true })).toBe("Retorno");
    expect(modeloSugerido({ emTeste: false, visitaMarcada: false, temHistorico: false })).toBe("Primeiro contato");
  });
});

describe("agruparPorGrupo", () => {
  const item = (prospectId: number, grupo: number) => ({ prospectId, grupo }) as Prospect;
  const grupos = [
    { grupo: 4, descricao: "Atrasados", quantidade: 12 },
    { grupo: 5, descricao: "Para hoje", quantidade: 3 },
  ];

  it("quebra a página quando o grupo muda e usa o total do servidor", () => {
    const secoes = agruparPorGrupo([item(1, 4), item(2, 4), item(3, 5)], grupos as GrupoProspectTotal[], "Em Contato", 15);
    expect(secoes.map((s) => [s.titulo, s.total, s.itens.length])).toEqual([
      ["Atrasados", 12, 2],
      ["Para hoje", 3, 1],
    ]);
  });

  it("status sem grupos vira uma seção só, com o total geral", () => {
    const secoes = agruparPorGrupo([item(1, 0)], [], "Perdidos", 6);
    expect(secoes).toEqual([{ chave: "todos", titulo: "Perdidos", total: 6, itens: [item(1, 0)] }]);
  });

  it("página vazia não gera seções", () => {
    expect(agruparPorGrupo([], grupos as GrupoProspectTotal[], "x", 0)).toEqual([]);
  });

  it("detecta 'Aguardando retorno' na próxima ação", () => {
    expect(aguardandoRetorno({ proximaAcaoDescricao: "Aguardando retorno" })).toBe(true);
    expect(aguardandoRetorno({ proximaAcaoDescricao: "Retornar contato" })).toBe(false);
    expect(aguardandoRetorno({ proximaAcaoDescricao: null })).toBe(false);
  });
});
