import { describe, expect, it } from "vitest";
import { lerConfigServidor } from "../../src/servidor/config.js";

const BASE = { PAINEL_SENHA_HASH: "scrypt:32768:8:1:c2Fs:aGFzaA==", SESSAO_SEGREDO: "x".repeat(40) };

describe("lerConfigServidor", () => {
  it("usa padrões seguros", () => {
    expect(lerConfigServidor(BASE)).toMatchObject({ porta: 3000, host: "127.0.0.1", cookieSeguro: false });
  });

  it("liga o cookie seguro em produção", () => {
    expect(lerConfigServidor({ ...BASE, NODE_ENV: "production" }).cookieSeguro).toBe(true);
  });

  it("lê porta, host e pasta da tela", () => {
    expect(lerConfigServidor({ ...BASE, PORTA: "8080", HOST: "0.0.0.0", PASTA_WEB: "dist/web" })).toMatchObject({
      porta: 8080,
      host: "0.0.0.0",
      pastaWeb: "dist/web",
    });
  });

  it.each([
    ["sem hash", { SESSAO_SEGREDO: "x".repeat(40) }, /PAINEL_SENHA_HASH/],
    ["hash em outro formato", { ...BASE, PAINEL_SENHA_HASH: "senha123" }, /PAINEL_SENHA_HASH/],
    ["segredo curto", { ...BASE, SESSAO_SEGREDO: "curto" }, /SESSAO_SEGREDO/],
    ["porta inválida", { ...BASE, PORTA: "abc" }, /PORTA/],
  ])("recusa %s", (_, env, erro) => {
    expect(() => lerConfigServidor(env)).toThrow(erro);
  });
});
