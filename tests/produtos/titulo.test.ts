import { describe, expect, it } from "vitest";
import { limparTitulo, sugerirTitulo, TITULO_MAX } from "../../src/produtos/index.js";

describe("limparTitulo", () => {
  it("mantém o título como veio, só normalizando espaços", () => {
    const r = limparTitulo("  GameSir Nova Lite   Controle\nBluetooth\t e Sem Fio  ");
    expect(r).toEqual({ ok: true, titulo: "GameSir Nova Lite Controle Bluetooth e Sem Fio" });
  });

  it("troca espaço não separável por espaço comum", () => {
    expect(limparTitulo("Mouse\u00a0Gamer")).toEqual({ ok: true, titulo: "Mouse Gamer" });
  });

  it.each([
    ["Amazon.com.br: Mouse Gamer Logitech", "Mouse Gamer Logitech"],
    ["amazon.com.br | Mouse Gamer Logitech", "Mouse Gamer Logitech"],
    ["Mouse Gamer Logitech | Amazon.com.br", "Mouse Gamer Logitech"],
  ])("tira prefixo e sufixo da aba do navegador: %s", (entrada, esperado) => {
    expect(limparTitulo(entrada)).toEqual({ ok: true, titulo: esperado });
  });

  it("não encurta nem reescreve título longo dentro do limite", () => {
    const longo = "Teclado ".repeat(50).trim();
    expect(limparTitulo(longo)).toEqual({ ok: true, titulo: longo });
  });

  it("normaliza acentos para NFC", () => {
    const decomposto = "Controle sem fio Pro".normalize("NFD") + " e\u0301";
    const r = limparTitulo(decomposto);
    expect(r.ok && r.titulo).toBe("Controle sem fio Pro é");
  });

  it.each(["", "   ", "ab", "Amazon.com.br: "])("recusa título vazio ou curto: %j", (entrada) => {
    expect(limparTitulo(entrada).ok).toBe(false);
  });

  it("recusa título acima do limite", () => {
    const r = limparTitulo("x".repeat(TITULO_MAX + 1));
    expect(r.ok).toBe(false);
  });
});

describe("sugerirTitulo", () => {
  it.each([
    [
      "https://www.amazon.com.br/GameSir-Controle-Bluetooth-Nintendo-Anti-Drift/dp/B0D5BCR8KT?tag=x-20&linkCode=as4",
      "GameSir Controle Bluetooth Nintendo Anti Drift",
    ],
    ["https://www.amazon.com.br/Teclado-Mec%C3%A2nico-Redragon/dp/B0ABCDEF12", "Teclado Mecânico Redragon"],
    ["https://www.amazon.com.br/Mouse_Gamer--Logitech/dp/B0ABCDEF12/ref=sr_1_1", "Mouse Gamer Logitech"],
  ])("extrai o nome resumido da URL: %s", (url, esperado) => {
    expect(sugerirTitulo(url)).toBe(esperado);
  });

  it.each([
    ["sem nome antes do /dp/", "https://www.amazon.com.br/dp/B0D5BCR8KT"],
    ["URL com idioma", "https://www.amazon.com.br/-/en/dp/B0D5BCR8KT"],
    ["formato gp/product", "https://www.amazon.com.br/gp/product/B0D5BCR8KT"],
    ["não é URL", "GameSir Nova Lite"],
    ["trecho só com números", "https://www.amazon.com.br/123/dp/B0D5BCR8KT"],
  ])("não sugere nada quando %s", (_, url) => {
    expect(sugerirTitulo(url)).toBeUndefined();
  });
});
