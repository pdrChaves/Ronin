/**
 * Servidor do painel (Fastify). Monta tudo e devolve a instância sem escutar
 * porta, para os testes usarem `app.inject()` sem rede.
 * Explicação: docs/como-funciona/F1.7-painel-base.md
 */
import { existsSync } from "node:fs";
import path from "node:path";
import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import type { ConfigServidor } from "./config.js";
import { conferirSenha } from "./senha.js";
import { abrirSessao, fecharSessao, sessaoValida } from "./sessao.js";

/** Rotas da API que não exigem sessão. */
const ROTAS_PUBLICAS = new Set(["/api/saude", "/api/login"]);

/** Limite de tentativas de login. */
export const LOGIN_MAX_TENTATIVAS = 5;
export const LOGIN_JANELA = "15 minutes";

export interface OpcoesApp {
  /** Relógio, para os testes. */
  relogio?: () => Date;
  /** Log do Fastify. Desligado nos testes. */
  log?: boolean;
}

export async function criarApp(config: ConfigServidor, opcoes: OpcoesApp = {}): Promise<FastifyInstance> {
  const relogio = opcoes.relogio ?? (() => new Date());
  const cookieOpcoes = { seguro: config.cookieSeguro };

  const app = Fastify({
    logger: opcoes.log ?? false,
    // O Tailscale Serve repassa as requisições a partir do próprio computador.
    trustProxy: "127.0.0.1",
    bodyLimit: 64 * 1024,
  });

  await app.register(cookie, { secret: config.segredoSessao });
  // global: false → o limite vale só nas rotas que pedem (o login).
  await app.register(rateLimit, { global: false });

  // Cabeçalhos de segurança em todas as respostas.
  app.addHook("onSend", async (_req, resposta) => {
    resposta.header("X-Content-Type-Options", "nosniff");
    resposta.header("X-Frame-Options", "DENY");
    resposta.header("Referrer-Policy", "no-referrer");
    resposta.header(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' https://m.media-amazon.com https://images-na.ssl-images-amazon.com data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'",
    );
  });

  // Toda rota /api, menos as públicas, exige sessão.
  app.addHook("onRequest", async (requisicao, resposta) => {
    const rota = requisicao.url.split("?")[0] ?? "";
    if (!rota.startsWith("/api/") || ROTAS_PUBLICAS.has(rota)) return;
    if (!sessaoValida(requisicao, relogio())) {
      return resposta.code(401).send({ erro: "Faça login para continuar." });
    }
  });

  app.get("/api/saude", async () => ({ ok: true }));

  app.post<{ Body: { senha?: unknown } }>(
    "/api/login",
    {
      config: { rateLimit: { max: LOGIN_MAX_TENTATIVAS, timeWindow: LOGIN_JANELA } },
      schema: {
        body: {
          type: "object",
          required: ["senha"],
          properties: { senha: { type: "string", maxLength: 1024 } },
        },
      },
    },
    async (requisicao, resposta) => {
      const senha = requisicao.body.senha as string;
      if (!(await conferirSenha(senha, config.senhaHash))) {
        return resposta.code(401).send({ erro: "Senha incorreta." });
      }
      abrirSessao(resposta, relogio(), cookieOpcoes);
      return { ok: true };
    },
  );

  app.post("/api/logout", async (_req, resposta) => {
    fecharSessao(resposta, cookieOpcoes);
    return { ok: true };
  });

  app.get("/api/sessao", async () => ({ autenticado: true }));

  // Tela compilada pelo Vite, servida pelo próprio Fastify em produção.
  const pastaWeb = config.pastaWeb ? path.resolve(config.pastaWeb) : undefined;
  const temTela = pastaWeb !== undefined && existsSync(path.join(pastaWeb, "index.html"));
  if (temTela) {
    await app.register(fastifyStatic, { root: pastaWeb, wildcard: false });
  }

  app.setNotFoundHandler(async (requisicao, resposta) => {
    // Rotas da tela (/fila, /historico...) são do React Router: devolve o index.html.
    if (temTela && requisicao.method === "GET" && !requisicao.url.startsWith("/api/")) {
      return resposta.type("text/html").sendFile("index.html");
    }
    return resposta.code(404).send({ erro: "Não encontrado." });
  });

  return app;
}
