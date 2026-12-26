/**
 * Resolução de links curtos da Amazon (amzn.to, a.co, link.amazon).
 * Explicação completa: docs/como-funciona/F1.1-gerador-de-link.md
 */
import { extrairAsin } from "./asin.js";
import { ehAmazonBrasil, ehLinkCurto } from "./dominios.js";

/** Ajustes da resolução. Os padrões servem para produção; os testes trocam o fetch. */
export interface OpcoesResolucao {
  /** Permite trocar o fetch nos testes. Padrão: fetch global do Node. */
  fetch?: typeof fetch;
  /** Quantos redirecionamentos seguir no máximo. Padrão: 5. */
  maxRedirecionamentos?: number;
  /** Tempo máximo de cada requisição, em ms. Padrão: 8000. */
  timeoutMs?: number;
}

/**
 * Falha ao resolver um link curto: não redirecionou, entrou em loop ou estava fora do ar.
 * Quem chama (gerarLinkAfiliado) transforma em recusa FALHA_LINK_CURTO.
 */
export class ErroLinkCurto extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroLinkCurto";
  }
}

const CABECALHOS = {
  // Alguns encurtadores respondem diferente para clientes sem User-Agent.
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
};

/**
 * Segue os redirecionamentos de um link curto lendo só o cabeçalho Location.
 *
 * Para assim que chega numa URL da Amazon Brasil que já tem ASIN. Por isso o
 * sistema nunca baixa a página do produto: a Amazon costuma bloquear ou pedir
 * captcha para robôs que fazem isso, mas não para quem só segue redirecionamentos.
 *
 * Exceção: links do app (a.co) às vezes passam por uma página intermediária da
 * própria Amazon ("/d/..."), sem ASIN. Nesse caso o sistema segue mais um salto,
 * ainda lendo só o cabeçalho.
 */
export async function resolverLinkCurto(url: URL, opcoes: OpcoesResolucao = {}): Promise<URL> {
  const doFetch = opcoes.fetch ?? fetch;
  const max = opcoes.maxRedirecionamentos ?? 5;
  const timeoutMs = opcoes.timeoutMs ?? 8000;

  let atual = url;
  for (let salto = 0; salto < max; salto++) {
    const precisaSeguir =
      ehLinkCurto(atual.hostname) || (salto > 0 && ehAmazonBrasil(atual.hostname) && !extrairAsin(atual));
    if (!precisaSeguir) return atual;

    let resposta: Response;
    try {
      resposta = await doFetch(atual, {
        method: "GET",
        redirect: "manual",
        headers: CABECALHOS,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (erro) {
      throw new ErroLinkCurto(`Não foi possível abrir o link curto (${(erro as Error).message}).`);
    }
    // Não precisamos do corpo; libera a conexão.
    await resposta.body?.cancel().catch(() => undefined);

    const destino = resposta.headers.get("location");
    const redirecionou = resposta.status >= 300 && resposta.status < 400 && destino;
    if (!redirecionou) {
      // Página intermediária da Amazon que não redireciona: devolve como está e
      // quem chamou recusa por falta de ASIN.
      if (ehAmazonBrasil(atual.hostname)) return atual;
      throw new ErroLinkCurto(`O link curto não redirecionou para nenhum produto (HTTP ${resposta.status}).`);
    }
    // Location pode vir relativo ("/dp/..."); resolve contra a URL atual.
    atual = new URL(destino, atual);
  }

  const terminouEmProduto = ehAmazonBrasil(atual.hostname) && extrairAsin(atual);
  const terminouForaDaAmazon = !ehLinkCurto(atual.hostname) && !ehAmazonBrasil(atual.hostname);
  if (!terminouEmProduto && !terminouForaDaAmazon) {
    throw new ErroLinkCurto(`O link curto passou de ${max} redirecionamentos.`);
  }
  return atual;
}
