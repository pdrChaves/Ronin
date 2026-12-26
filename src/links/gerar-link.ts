/**
 * Gerador de link de afiliado: qualquer link de produto da Amazon Brasil
 * vira https://www.amazon.com.br/dp/{ASIN}?tag={TAG}.
 * Explicação completa: docs/como-funciona/F1.1-gerador-de-link.md
 */
import { extrairAsin } from "./asin.js";
import { ehAmazonBrasil, ehLinkCurto } from "./dominios.js";
import { ErroLinkCurto, resolverLinkCurto, type OpcoesResolucao } from "./resolver.js";

/** Motivos de recusa de um link. Detalhes na tabela de docs/como-funciona/F1.1-gerador-de-link.md. */
export type CodigoErroLink =
  | "ENTRADA_INVALIDA"
  | "NAO_E_AMAZON_BRASIL"
  | "SEM_ASIN"
  | "FALHA_LINK_CURTO";

/**
 * Resultado da geração. Link ruim é situação esperada (alguém colou o link errado),
 * por isso volta como { ok: false } em vez de exceção.
 */
export type ResultadoLink =
  | { ok: true; asin: string; link: string; urlOriginal: string; urlResolvida: string }
  | { ok: false; codigo: CodigoErroLink; mensagem: string; urlOriginal: string };

/** Tag de afiliado mais os ajustes da resolução de links curtos. */
export interface OpcoesGeracao extends OpcoesResolucao {
  /** Tag de afiliado (hoje a tag padrão da conta). */
  tag: string;
}

const PADRAO_TAG = /^[A-Za-z0-9][A-Za-z0-9-]*[A-Za-z0-9]$/;

/** Tag com letras, números e hífen, sem espaços. Erro aqui é de configuração, não do link. */
export function validarTag(tag: string): string {
  const limpa = tag.trim();
  if (!PADRAO_TAG.test(limpa)) {
    throw new Error(`Tag de afiliado inválida: "${tag}". Confira AMAZON_TAG no .env.`);
  }
  return limpa;
}

/** Monta o link final só com ASIN e tag. Nada da URL original é reaproveitado. */
export function montarLinkAfiliado(asin: string, tag: string): string {
  const link = new URL(`https://www.amazon.com.br/dp/${asin.toUpperCase()}`);
  link.searchParams.set("tag", validarTag(tag));
  return link.toString();
}

/**
 * Acha a URL dentro do texto colado. Aceita:
 *  - URL completa ("https://...")
 *  - URL no meio de uma frase ("olha essa: https://... corre")
 *  - domínio sem protocolo ("amazon.com.br/dp/...", "amzn.to/...")
 */
export function lerEntrada(texto: string): URL | null {
  const limpo = texto.trim();
  if (!limpo) return null;

  const comProtocolo = /https?:\/\/[^\s<>"']+/i.exec(limpo)?.[0];
  const semProtocolo = /(?:^|\s)((?:[\w-]+\.)*(?:amazon\.com\.br|amzn\.to|a\.co|link\.amazon)\/[^\s<>"']*)/i.exec(limpo)?.[1];
  const candidato = comProtocolo ?? (semProtocolo ? `https://${semProtocolo}` : null);
  if (!candidato) return null;

  try {
    // Pontuação colada no fim da frase não faz parte do link.
    return new URL(candidato.replace(/[).,;!?]+$/, ""));
  } catch {
    return null;
  }
}

/** Gera o link de afiliado ou devolve o motivo da recusa, com mensagem pronta para o painel. */
export async function gerarLinkAfiliado(entrada: string, opcoes: OpcoesGeracao): Promise<ResultadoLink> {
  const tag = validarTag(opcoes.tag);
  const falha = (codigo: CodigoErroLink, mensagem: string): ResultadoLink => ({
    ok: false,
    codigo,
    mensagem,
    urlOriginal: entrada,
  });

  const url = lerEntrada(entrada);
  if (!url) return falha("ENTRADA_INVALIDA", "Não encontrei um link no texto colado.");

  let resolvida = url;
  if (ehLinkCurto(url.hostname)) {
    try {
      resolvida = await resolverLinkCurto(url, opcoes);
    } catch (erro) {
      if (erro instanceof ErroLinkCurto) return falha("FALHA_LINK_CURTO", erro.message);
      throw erro;
    }
  }

  if (!ehAmazonBrasil(resolvida.hostname)) {
    return falha("NAO_E_AMAZON_BRASIL", `O link não é da Amazon Brasil (${resolvida.hostname}). Só links da amazon.com.br geram comissão.`);
  }

  const asin = extrairAsin(resolvida);
  if (!asin) {
    return falha("SEM_ASIN", "O link não é de um produto (busca, loja ou página de promoção não têm ASIN).");
  }

  return {
    ok: true,
    asin,
    link: montarLinkAfiliado(asin, tag),
    urlOriginal: entrada,
    urlResolvida: resolvida.toString(),
  };
}
