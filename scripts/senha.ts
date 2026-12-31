/**
 * Gera as linhas do .env para o login do painel:
 *   PAINEL_SENHA_HASH  (hash da senha digitada; a senha em si não é gravada)
 *   SESSAO_SEGREDO     (segredo aleatório que assina o cookie de sessão)
 *
 * Uso: npm run senha
 * A senha é pedida duas vezes e não aparece na tela nem fica no histórico do terminal.
 */
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline";
import { gerarHashSenha, SENHA_MIN } from "../src/servidor/senha.js";

/** Lê a resposta sem mostrar o que é digitado (terminal) ou linha a linha (entrada redirecionada). */
let linhas: AsyncIterator<string> | undefined;
async function perguntarOculto(pergunta: string): Promise<string> {
  process.stdout.write(pergunta);
  if (!process.stdin.isTTY) {
    linhas ??= createInterface({ input: process.stdin, terminal: false })[Symbol.asyncIterator]();
    const { value } = await linhas.next();
    process.stdout.write("\n");
    return value ?? "";
  }
  return new Promise((resolve) => {
    let resposta = "";
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding("utf8");
    const aoDigitar = (tecla: string) => {
      for (const caractere of tecla) {
        if (caractere === "\r" || caractere === "\n") {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.off("data", aoDigitar);
          process.stdout.write("\n");
          resolve(resposta);
          return;
        }
        if (caractere === "\u0003") process.exit(130); // Ctrl+C
        if (caractere === "\u007f" || caractere === "\b") resposta = resposta.slice(0, -1);
        else resposta += caractere;
      }
    };
    process.stdin.on("data", aoDigitar);
  });
}

const senha = await perguntarOculto(`Senha do painel (mínimo ${SENHA_MIN} caracteres): `);
const confirmacao = await perguntarOculto("Repita a senha: ");
if (senha !== confirmacao) {
  console.error("ERRO  As senhas não são iguais.");
  process.exit(1);
}

try {
  const hash = await gerarHashSenha(senha);
  const segredo = randomBytes(48).toString("base64url");
  console.log("\nCole estas duas linhas no .env (substituindo as que já existirem):\n");
  console.log(`PAINEL_SENHA_HASH=${hash}`);
  console.log(`SESSAO_SEGREDO=${segredo}`);
} catch (erro) {
  console.error(`ERRO  ${(erro as Error).message}`);
  process.exit(1);
}
