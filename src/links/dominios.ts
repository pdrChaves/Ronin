/**
 * Domínios que o gerador de link reconhece.
 * Explicação completa: docs/como-funciona/F1.1-gerador-de-link.md
 */

/** Encurtadores da própria Amazon. Só dá para saber o produto seguindo o redirecionamento. */
export const DOMINIOS_LINK_CURTO = ["amzn.to", "a.co", "link.amazon"] as const;

/** Domínio da loja brasileira. Só links daqui geram comissão na conta do Brasil. */
export const DOMINIO_AMAZON_BRASIL = "amazon.com.br";

function normalizarHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, "");
}

/** amzn.to, a.co e link.amazon (com ou sem "www."). */
export function ehLinkCurto(host: string): boolean {
  const h = normalizarHost(host).replace(/^www\./, "");
  return (DOMINIOS_LINK_CURTO as readonly string[]).includes(h);
}

/**
 * amazon.com.br ou um subdomínio dele (www., m.).
 * A comparação é pelo final exato do domínio, então "amazon.com.br.golpe.com"
 * e "falsaamazon.com.br" são recusados.
 */
export function ehAmazonBrasil(host: string): boolean {
  const h = normalizarHost(host);
  return h === DOMINIO_AMAZON_BRASIL || h.endsWith(`.${DOMINIO_AMAZON_BRASIL}`);
}
