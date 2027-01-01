import { describe, expect, it } from "vitest";
import { conferirSenha, gerarHashSenha } from "../../src/servidor/senha.js";

describe("senha do painel", () => {
  it("gera hash que confere com a senha certa e não com a errada", async () => {
    const hash = await gerarHashSenha("uma senha bem longa");
    expect(hash).toMatch(/^scrypt:\d+:\d+:\d+:[^:]+:[^:]+$/);
    expect(hash).not.toContain("$");
    expect(hash).not.toContain("uma senha bem longa");
    expect(await conferirSenha("uma senha bem longa", hash)).toBe(true);
    expect(await conferirSenha("uma senha bem longA", hash)).toBe(false);
  });

  it("cada hash tem sal próprio", async () => {
    const a = await gerarHashSenha("uma senha bem longa");
    const b = await gerarHashSenha("uma senha bem longa");
    expect(a).not.toBe(b);
  });

  it("recusa senha com menos de 8 caracteres", async () => {
    await expect(gerarHashSenha("1234567")).rejects.toThrow(/8 caracteres/);
  });

  it("aceita senha com exatamente 8 caracteres", async () => {
    const hash = await gerarHashSenha("abcd1234");
    expect(await conferirSenha("abcd1234", hash)).toBe(true);
  });

  it.each(["", "texto", "bcrypt:1:2:3:a:b", "scrypt:x:8:1:c2Fs:aGFzaA==", "scrypt:16384:8:1:c2Fs:", "scrypt$16384$8$1$c2Fs$aGFzaA=="])(
    "hash malformado nunca autentica: %j",
    async (hash) => {
      expect(await conferirSenha("qualquer senha", hash)).toBe(false);
    },
  );
});
