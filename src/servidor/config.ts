/**
 * Configuração do servidor do painel, lida do ambiente (.env).
 */

export interface ConfigServidor {
  /** Hash da senha do painel, gerado por `npm run senha`. */
  senhaHash: string;
  /** Segredo que assina o cookie de sessão. Trocar o segredo derruba todas as sessões. */
  segredoSessao: string;
  porta: number;
  /** 127.0.0.1 rodando direto; 0.0.0.0 dentro do container. */
  host: string;
  /** Cookie só por HTTPS. Ligado em produção (o Tailscale Serve entrega HTTPS). */
  cookieSeguro: boolean;
  /** Pasta com a tela já compilada pelo Vite. Ausente em desenvolvimento e nos testes. */
  pastaWeb?: string;
}

export const SEGREDO_MIN = 32;

/** Lê e valida a configuração. Erro de configuração para o servidor na hora, com mensagem clara. */
export function lerConfigServidor(env: NodeJS.ProcessEnv = process.env): ConfigServidor {
  const senhaHash = env.PAINEL_SENHA_HASH?.trim();
  if (!senhaHash?.startsWith("scrypt:")) {
    throw new Error("PAINEL_SENHA_HASH não definida ou inválida. Rode `npm run senha` e cole a linha no .env.");
  }
  const segredoSessao = env.SESSAO_SEGREDO?.trim() ?? "";
  if (segredoSessao.length < SEGREDO_MIN) {
    throw new Error(
      `SESSAO_SEGREDO precisa ter pelo menos ${SEGREDO_MIN} caracteres. \`npm run senha\` também gera um segredo.`,
    );
  }
  const porta = Number(env.PORTA ?? 3000);
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) throw new Error(`PORTA inválida: ${env.PORTA}`);

  const pastaWeb = env.PASTA_WEB?.trim();
  return {
    senhaHash,
    segredoSessao,
    porta,
    host: env.HOST?.trim() || "127.0.0.1",
    cookieSeguro: env.NODE_ENV === "production",
    ...(pastaWeb ? { pastaWeb } : {}),
  };
}
