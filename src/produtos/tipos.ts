/**
 * Formato do produto que o resto do sistema usa (template, fila, envio),
 * independente de onde os dados vieram.
 * Explicação completa: docs/como-funciona/F1.3-dados-do-produto.md
 */

/** Foto do produto: só o endereço, nunca o arquivo. Vale por 24h (regra do programa). */
export interface ImagemProduto {
  /** URL https de um domínio de imagens da Amazon. */
  url: string;
  /** Quando a URL foi informada. Passadas 24h, ela não pode mais ser usada. */
  obtidaEm: Date;
}

/** Campos comuns a qualquer fonte. */
interface ProdutoBase {
  asin: string;
  /** Link de afiliado já com a tag, gerado pelo F1.1. */
  link: string;
  /** Título como a Amazon mostra, só com espaços normalizados. */
  titulo: string;
  imagem?: ImagemProduto;
  obtidoEm: Date;
}

/**
 * Produto informado à mão (modo Temporário).
 * Não tem preço: o programa de Associados só permite preço vindo da API
 * (ADR 0014). Os campos `never` fazem o compilador recusar qualquer tentativa
 * de colocar preço aqui.
 */
export interface ProdutoManual extends ProdutoBase {
  origem: "manual";
  preco?: never;
}

/** Preço vindo da Creators API. Só pode ser exibido com o horário e o aviso. */
export interface PrecoApi {
  valor: number;
  /** Preço anterior informado pela API. Sem ele, o post não mostra "De". */
  anterior?: number;
  consultadoEm: Date;
}

/** Produto vindo da Creators API (modo Final, ainda não implementado). */
export interface ProdutoApi extends ProdutoBase {
  origem: "api";
  preco?: PrecoApi;
}

export type Produto = ProdutoManual | ProdutoApi;

/** Motivos de recusa. Detalhes em docs/como-funciona/F1.3-dados-do-produto.md. */
export type CodigoErroProduto = "LINK_INVALIDO" | "TITULO_INVALIDO" | "IMAGEM_INVALIDA";

/** Um problema num campo da entrada, com mensagem pronta para o painel. */
export interface ErroProduto {
  campo: "link" | "titulo" | "imagem";
  codigo: CodigoErroProduto;
  mensagem: string;
}

/**
 * Resultado de uma fonte. Entrada ruim é situação esperada, por isso volta
 * como { ok: false } com todos os erros de uma vez, e não como exceção.
 */
export type ResultadoProduto<P extends Produto = Produto> =
  | { ok: true; produto: P }
  | { ok: false; erros: ErroProduto[] };

/**
 * Contrato de toda fonte de produtos. Hoje: FonteManual. Depois: a fonte da
 * Creators API, com o mesmo contrato, para a troca entre os modos ser só
 * configuração (ADR 0001).
 */
export interface FonteDeProduto<Entrada, P extends Produto = Produto> {
  readonly nome: string;
  obter(entrada: Entrada): Promise<ResultadoProduto<P>>;
}
