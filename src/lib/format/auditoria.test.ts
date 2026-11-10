import { describe, expect, it } from "vitest";
import { lerDetalhe, resumirDetalhe, rotuloDaAcao, truncar } from "./auditoria";

describe("rotuloDaAcao", () => {
  it("usa o rótulo conhecido", () => {
    expect(rotuloDaAcao("registrar-interacao-prospect")).toBe("Interação registrada (prospect)");
  });

  it("nomeia as outras ações observadas", () => {
    expect(rotuloDaAcao("cadastrar-prospect")).toBe("Prospect cadastrado");
    expect(rotuloDaAcao("alterar-prospect")).toBe("Prospect alterado");
    expect(rotuloDaAcao("conceder-cortesia")).toBe("Cortesia concedida");
  });

  it("código desconhecido vira texto legível, sem quebrar", () => {
    expect(rotuloDaAcao("estender-trial")).toBe("Estender trial");
    expect(rotuloDaAcao("cancelar_cobranca")).toBe("Cancelar cobranca");
    expect(rotuloDaAcao("")).toBe("—");
  });
});

describe("detalhe", () => {
  // Formato observado na API real.
  const real = '{"antes":null,"depois":{"ProspectInteracaoId":3}}';

  it("lê antes e depois", () => {
    expect(lerDetalhe(real)).toEqual({ antes: null, depois: { ProspectInteracaoId: 3 } });
  });

  it("resume só o que existe", () => {
    expect(resumirDetalhe(real)).toBe('Depois: {"ProspectInteracaoId":3}');
    expect(resumirDetalhe('{"antes":{"a":1},"depois":{"a":2}}')).toBe('Antes: {"a":1} · Depois: {"a":2}');
  });

  it("texto livre ou JSON de outro formato passa como veio", () => {
    expect(resumirDetalhe("alterado manualmente")).toBe("alterado manualmente");
    expect(resumirDetalhe('{"x":1}')).toBe('{"x":1}');
    expect(lerDetalhe("{quebrado")).toBeNull();
  });

  it("vazio vira traço", () => {
    expect(resumirDetalhe(null)).toBe("—");
    expect(resumirDetalhe("")).toBe("—");
  });
});

describe("truncar", () => {
  it("só corta acima do limite", () => {
    expect(truncar("curto", 10)).toEqual({ texto: "curto", truncado: false });
    expect(truncar("abcdefghijk", 5)).toEqual({ texto: "abcde…", truncado: true });
  });
});
