/**
 * Fonte manual de produtos (modo Temporário): a pessoa informa link, título e,
 * opcionalmente, a URL da foto. Nada é buscado na página da Amazon, porque o
 * programa de Associados proíbe extrair dados por robô.
 */
import { gerarLinkAfiliado, type OpcoesGeracao } from "../links/index.js";
import { validarUrlImagem } from "./imagem.js";
import { limparTitulo } from "./titulo.js";
import type { ErroProduto, FonteDeProduto, ImagemProduto, ProdutoManual, ResultadoProduto } from "./tipos.js";

/** O que a pessoa cola no painel. */
export interface EntradaManual {
  /** Link da Amazon em qualquer formato aceito pelo F1.1 (longo, amzn.to, a.co, link.amazon). */
  link: string;
  titulo: string;
  /** Endereço da foto (m.media-amazon.com). Sem ele, o post sai sem foto. */
  imagemUrl?: string;
}

export interface OpcoesFonteManual extends OpcoesGeracao {
  /** Relógio, para os testes. */
  relogio?: () => Date;
}

/**
 * Cria a fonte manual. Valida título e imagem primeiro (sem rede) e devolve
 * todos os erros de uma vez, para o painel marcar cada campo. Só depois gera o
 * link, que pode precisar de rede para resolver link curto.
 */
export function criarFonteManual(opcoes: OpcoesFonteManual): FonteDeProduto<EntradaManual, ProdutoManual> {
  const relogio = opcoes.relogio ?? (() => new Date());

  return {
    nome: "manual",

    async obter(entrada: EntradaManual): Promise<ResultadoProduto<ProdutoManual>> {
      const agora = relogio();
      const erros: ErroProduto[] = [];

      const titulo = limparTitulo(entrada.titulo);
      if (!titulo.ok) erros.push({ campo: "titulo", codigo: "TITULO_INVALIDO", mensagem: titulo.mensagem });

      let imagem: ImagemProduto | undefined;
      if (entrada.imagemUrl?.trim()) {
        const r = validarUrlImagem(entrada.imagemUrl, agora);
        if (r.ok) imagem = r.imagem;
        else erros.push({ campo: "imagem", codigo: "IMAGEM_INVALIDA", mensagem: r.mensagem });
      }

      if (erros.length > 0 || !titulo.ok) return { ok: false, erros };

      const link = await gerarLinkAfiliado(entrada.link, opcoes);
      if (!link.ok) {
        return { ok: false, erros: [{ campo: "link", codigo: "LINK_INVALIDO", mensagem: link.mensagem }] };
      }

      const produto: ProdutoManual = {
        origem: "manual",
        asin: link.asin,
        link: link.link,
        titulo: titulo.titulo,
        obtidoEm: agora,
        ...(imagem ? { imagem } : {}),
      };
      return { ok: true, produto };
    },
  };
}
