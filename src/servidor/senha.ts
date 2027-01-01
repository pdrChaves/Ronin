/**
 * Hash da senha do painel com scrypt, que já vem no Node (sem dependência nativa).
 *
 * O .env guarda só o hash, nunca a senha. Formato:
 *   scrypt:<N>:<r>:<p>:<sal em base64>:<hash em base64>
 * Os parâmetros ficam no próprio texto para dar para endurecer o custo no
 * futuro sem invalidar hashes antigos. O separador é ":" e não "$" porque o
 * shell e o Docker Compose tentam expandir "$" ao ler o .env.
 */
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, type ScryptOptions } from "node:crypto";

const scrypt = (senha: string, sal: Buffer, tamanho: number, opcoes: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) =>
    scryptCallback(senha, sal, tamanho, opcoes, (erro, chave) => (erro ? reject(erro) : resolve(chave))),
  );

/** Custo padrão: N=2^15, r=8, p=1 (~32 MB de memória por tentativa). */
const PADRAO = { N: 2 ** 15, r: 8, p: 1 };
const TAMANHO_HASH = 64;
const TAMANHO_SAL = 16;
/** scrypt recusa N alto sem aumentar o limite de memória. */
const MEMORIA_MAX = 128 * 1024 * 1024;

/**
 * Senha mínima aceita na geração do hash. 8 basta porque o painel só é
 * alcançável pelo Tailscale e o login aceita 5 tentativas a cada 15 minutos
 * (ADR 0016). Se o painel ficar exposto fora do Tailscale, rever este valor.
 */
export const SENHA_MIN = 8;

/** Gera o hash de uma senha nova. Recusa senha curta. */
export async function gerarHashSenha(senha: string): Promise<string> {
  if (senha.length < SENHA_MIN) throw new Error(`A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`);
  const sal = randomBytes(TAMANHO_SAL);
  const hash = await scrypt(senha, sal, TAMANHO_HASH, { ...PADRAO, maxmem: MEMORIA_MAX });
  return ["scrypt", PADRAO.N, PADRAO.r, PADRAO.p, sal.toString("base64"), hash.toString("base64")].join(":");
}

/**
 * Confere a senha contra o hash guardado. Comparação em tempo constante, para
 * o tempo de resposta não revelar quanto da senha está certo. Hash malformado
 * nunca autentica.
 */
export async function conferirSenha(senha: string, hashGuardado: string): Promise<boolean> {
  const partes = hashGuardado.split(":");
  if (partes.length !== 6 || partes[0] !== "scrypt") return false;
  const [, n, r, p, salB64, hashB64] = partes;
  const N = Number(n);
  const R = Number(r);
  const P = Number(p);
  if (![N, R, P].every((v) => Number.isInteger(v) && v > 0)) return false;

  const esperado = Buffer.from(hashB64 ?? "", "base64");
  if (esperado.length === 0) return false;
  try {
    const obtido = await scrypt(senha, Buffer.from(salB64 ?? "", "base64"), esperado.length, {
      N,
      r: R,
      p: P,
      maxmem: MEMORIA_MAX,
    });
    return timingSafeEqual(obtido, esperado);
  } catch {
    return false;
  }
}
