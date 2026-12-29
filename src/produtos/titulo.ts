/**
 * Limpeza do título colado pelo usuário.
 *
 * A regra do programa proíbe modificar conteúdo da Amazon, então aqui só se
 * mexe na forma (espaços, quebras de linha, prefixo da aba do navegador), nunca
 * no texto. Encurtar ou reescrever fica para o gancho (F1.5), que é texto nosso.
 */

/** Limites do título aceito. Títulos da Amazon costumam ter até ~200 caracteres. */
export const TITULO_MIN = 3;
export const TITULO_MAX = 500;

// "Amazon.com.br: " aparece quando o título vem da aba do navegador.
const PREFIXO_AMAZON = /^amazon\.com\.br\s*[:|\-–]\s*/i;
// " | Amazon.com.br" no fim, mesmo caso.
const SUFIXO_AMAZON = /\s*[|\-–]\s*amazon\.com\.br\s*$/i;

export type ResultadoTitulo = { ok: true; titulo: string } | { ok: false; mensagem: string };

/**
 * Normaliza o título: Unicode em NFC, qualquer sequência de espaços (inclusive
 * quebras de linha e espaço não separável) vira um espaço, sem prefixo ou
 * sufixo "Amazon.com.br". Recusa título vazio, curto demais ou longo demais.
 */
export function limparTitulo(texto: string): ResultadoTitulo {
  const titulo = texto
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    .trim()
    .replace(PREFIXO_AMAZON, "")
    .replace(SUFIXO_AMAZON, "")
    .trim();

  if (titulo.length < TITULO_MIN) {
    return { ok: false, mensagem: "Informe o título do produto, como aparece na Amazon." };
  }
  if (titulo.length > TITULO_MAX) {
    return {
      ok: false,
      mensagem: `Título com ${titulo.length} caracteres; o máximo é ${TITULO_MAX}. Confira se não colou a descrição junto.`,
    };
  }
  return { ok: true, titulo };
}

/**
 * Sugestão de título a partir da URL do produto, para pré-preencher o painel.
 *
 * A Amazon costuma pôr uma versão resumida do nome antes de /dp/
 * (amazon.com.br/GameSir-Controle-Bluetooth/dp/B0...). O trecho vem do
 * redirecionamento que o F1.1 já lê, então não há acesso à página do produto.
 *
 * É só sugestão: o trecho vem cortado e sem acentos, e a pessoa confirma o
 * título final. Devolve undefined quando a URL não traz nome.
 */
export function sugerirTitulo(url: string | URL): string | undefined {
  let caminho: string;
  try {
    caminho = new URL(url).pathname;
  } catch {
    return undefined;
  }
  const partes = caminho.split("/").filter(Boolean);
  const indiceDp = partes.findIndex((p) => p.toLowerCase() === "dp");
  if (indiceDp < 1) return undefined;

  let trecho = partes[indiceDp - 1] ?? "";
  try {
    trecho = decodeURIComponent(trecho);
  } catch {
    // trecho com % solto: usa como veio
  }
  const sugestao = trecho.replace(/[-_+]+/g, " ").replace(/\s+/g, " ").trim();
  // "-" sozinho aparece em URLs com idioma (/-/en/dp/...): não é nome.
  return sugestao.length >= TITULO_MIN && /\p{L}/u.test(sugestao) ? sugestao : undefined;
}
