/**
 * Extração do ASIN (código de 10 caracteres que identifica o produto na Amazon).
 * Explicação completa: docs/como-funciona/F1.1-gerador-de-link.md
 */

/**
 * Trechos de caminho em que a Amazon coloca o ASIN:
 *  /dp/ASIN                  página do produto (o mais comum)
 *  /gp/product/ASIN          links antigos e de e-mail
 *  /gp/aw/d/ASIN             versão mobile
 *  /exec/obidos/ASIN/ASIN    links muito antigos
 *  /o/ASIN/ASIN              links legados
 *  /product-reviews/ASIN     página de avaliações do produto
 *  /gp/offer-listing/ASIN    lista de vendedores do produto
 *
 * O ASIN precisa terminar em "/" ou no fim do caminho, para não pegar
 * pedaço de uma palavra maior.
 */
const PADRAO_ASIN =
  /(?:^|\/)(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/ASIN|o\/ASIN|product-reviews|gp\/offer-listing)\/([A-Z0-9]{10})(?=\/|$)/i;

/** Retorna o ASIN em maiúsculas, ou null se a URL não for de um produto. */
export function extrairAsin(url: URL): string | null {
  let caminho = url.pathname;
  try {
    caminho = decodeURIComponent(caminho);
  } catch {
    // caminho com "%" malformado: segue com o texto cru
  }
  const achado = PADRAO_ASIN.exec(caminho);
  return achado?.[1] ? achado[1].toUpperCase() : null;
}
