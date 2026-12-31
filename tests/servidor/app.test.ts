import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { criarApp, LOGIN_MAX_TENTATIVAS } from "../../src/servidor/app.js";
import type { ConfigServidor } from "../../src/servidor/config.js";
import { gerarHashSenha } from "../../src/servidor/senha.js";
import { DURACAO_SESSAO_MS, NOME_COOKIE } from "../../src/servidor/sessao.js";

const SENHA = "senha de teste comprida";
const AGORA = new Date("2026-12-31T12:00:00Z");
let config: ConfigServidor;
let app: FastifyInstance | undefined;

beforeAll(async () => {
  config = {
    senhaHash: await gerarHashSenha(SENHA),
    segredoSessao: "s".repeat(40),
    porta: 3000,
    host: "127.0.0.1",
    cookieSeguro: true,
  };
});

afterEach(async () => {
  await app?.close();
  app = undefined;
});

async function montar(extra: Partial<ConfigServidor> = {}, relogio = () => AGORA) {
  app = await criarApp({ ...config, ...extra }, { relogio });
  return app;
}

async function logar(a: FastifyInstance, senha = SENHA) {
  return a.inject({ method: "POST", url: "/api/login", payload: { senha } });
}

function cookieDe(resposta: { cookies: { name: string; value: string }[] }) {
  const c = resposta.cookies.find((x) => x.name === NOME_COOKIE);
  return c ? `${NOME_COOKIE}=${c.value}` : "";
}

describe("servidor do painel", () => {
  it("/api/saude é pública", async () => {
    const r = await (await montar()).inject({ url: "/api/saude" });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ ok: true });
  });

  it("rota protegida sem sessão devolve 401", async () => {
    const r = await (await montar()).inject({ url: "/api/sessao" });
    expect(r.statusCode).toBe(401);
  });

  it("senha errada devolve 401 e não abre sessão", async () => {
    const r = await logar(await montar(), "senha errada qualquer");
    expect(r.statusCode).toBe(401);
    expect(cookieDe(r)).toBe("");
  });

  it("senha certa abre sessão com cookie protegido", async () => {
    const a = await montar();
    const r = await logar(a);
    expect(r.statusCode).toBe(200);
    const c = r.cookies.find((x) => x.name === NOME_COOKIE);
    expect(c).toMatchObject({ httpOnly: true, sameSite: "Strict", secure: true, path: "/" });
    const sessao = await a.inject({ url: "/api/sessao", headers: { cookie: cookieDe(r) } });
    expect(sessao.statusCode).toBe(200);
    expect(sessao.json()).toEqual({ autenticado: true });
  });

  it("sessão vence depois de 7 dias", async () => {
    let agora = AGORA;
    const a = await montar({}, () => agora);
    const cookie = cookieDe(await logar(a));
    agora = new Date(AGORA.getTime() + DURACAO_SESSAO_MS - 1000);
    expect((await a.inject({ url: "/api/sessao", headers: { cookie } })).statusCode).toBe(200);
    agora = new Date(AGORA.getTime() + DURACAO_SESSAO_MS + 1000);
    expect((await a.inject({ url: "/api/sessao", headers: { cookie } })).statusCode).toBe(401);
  });

  it("cookie adulterado não vale", async () => {
    const a = await montar();
    const forjado = `${NOME_COOKIE}=${encodeURIComponent(String(AGORA.getTime() + 10 ** 12))}.assinaturafalsa`;
    expect((await a.inject({ url: "/api/sessao", headers: { cookie: forjado } })).statusCode).toBe(401);
  });

  it("cookie assinado com outro segredo não vale", async () => {
    const outro = await criarApp({ ...config, segredoSessao: "o".repeat(40) }, { relogio: () => AGORA });
    const cookie = cookieDe(await logar(outro));
    await outro.close();
    const a = await montar();
    expect((await a.inject({ url: "/api/sessao", headers: { cookie } })).statusCode).toBe(401);
  });

  it(`bloqueia o login depois de ${LOGIN_MAX_TENTATIVAS} tentativas`, async () => {
    const a = await montar();
    for (let i = 0; i < LOGIN_MAX_TENTATIVAS; i++) {
      expect((await logar(a, "errada errada errada")).statusCode).toBe(401);
    }
    const bloqueado = await logar(a);
    expect(bloqueado.statusCode).toBe(429);
  });

  it("logout apaga o cookie", async () => {
    const a = await montar();
    const cookie = cookieDe(await logar(a));
    const r = await a.inject({ method: "POST", url: "/api/logout", headers: { cookie } });
    expect(r.statusCode).toBe(200);
    const apagado = r.cookies.find((x) => x.name === NOME_COOKIE);
    expect(apagado?.value).toBe("");
  });

  it("login só aceita JSON (formulário de outro site é recusado)", async () => {
    const r = await (await montar()).inject({
      method: "POST",
      url: "/api/login",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      payload: `senha=${encodeURIComponent(SENHA)}`,
    });
    expect(r.statusCode).toBe(415);
  });

  it("login sem senha devolve 400", async () => {
    const r = await (await montar()).inject({ method: "POST", url: "/api/login", payload: {} });
    expect(r.statusCode).toBe(400);
  });

  it("manda cabeçalhos de segurança", async () => {
    const r = await (await montar()).inject({ url: "/api/saude" });
    expect(r.headers["x-frame-options"]).toBe("DENY");
    expect(r.headers["x-content-type-options"]).toBe("nosniff");
    expect(r.headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  });

  describe("com a tela compilada", () => {
    let pastaWeb: string;
    beforeAll(() => {
      pastaWeb = mkdtempSync(path.join(tmpdir(), "ronin-web-"));
      writeFileSync(path.join(pastaWeb, "index.html"), "<!doctype html><title>Ronin</title>");
      writeFileSync(path.join(pastaWeb, "app.js"), "console.log('ok')");
    });

    it("serve arquivos da tela sem exigir sessão", async () => {
      const r = await (await montar({ pastaWeb })).inject({ url: "/app.js" });
      expect(r.statusCode).toBe(200);
      expect(r.body).toContain("console.log");
    });

    it("rotas da tela devolvem o index.html", async () => {
      const r = await (await montar({ pastaWeb })).inject({ url: "/fila" });
      expect(r.statusCode).toBe(200);
      expect(r.headers["content-type"]).toContain("text/html");
      expect(r.body).toContain("<title>Ronin</title>");
    });

    it("rota de API inexistente devolve 404 em JSON, não a tela", async () => {
      const a = await montar({ pastaWeb });
      const cookie = cookieDe(await logar(a));
      const r = await a.inject({ url: "/api/nao-existe", headers: { cookie } });
      expect(r.statusCode).toBe(404);
      expect(r.json()).toEqual({ erro: "Não encontrado." });
    });
  });

  it("sem a tela compilada, rota desconhecida é 404", async () => {
    const r = await (await montar()).inject({ url: "/fila" });
    expect(r.statusCode).toBe(404);
  });
});
