/**
 * Foto do produto (decisão do ADR 0015).
 *
 * O projeto guarda só o endereço da imagem, por no máximo 24h, e baixa o
 * arquivo apenas na hora do envio, em memória. Nada é gravado em disco ou no
 * banco, e a imagem nunca é alterada (sem marca d'água, sem recorte): são as
 * condições do programa de Associados para usar imagens da Amazon.
 */
import type { ImagemProduto } from "./tipos.js";

/** Por quanto tempo uma URL de imagem pode ser usada depois de informada. */
export const VALIDADE_IMAGEM_MS = 24 * 60 * 60 * 1000;

/** Tamanho máximo aceito no download. Fotos de produto têm bem menos que isso. */
export const TAMANHO_MAX_IMAGEM = 5 * 1024 * 1024;

/** Domínios de onde a Amazon serve as fotos de produto. */
const DOMINIOS_IMAGEM = ["m.media-amazon.com", "images-na.ssl-images-amazon.com"];
const EXTENSAO_IMAGEM = /\.(jpe?g|png|webp|gif)$/i;
// Endereços de teste da Amazon, como /images/W/BW_MEDIAX_AVIF_MEASUREMENT_.../images/I/xxx.jpg,
// podem entregar a foto em AVIF. O trecho depois do último /images/I/ é o endereço normal.
const MARCA_IMAGEM_NORMAL = "/images/I/";

export type ResultadoImagem = { ok: true; imagem: ImagemProduto } | { ok: false; mensagem: string };

/**
 * Aceita só URL https de um domínio de imagens da Amazon, em /images/, com
 * extensão de imagem. Assim o envio nunca baixa nada de fora da Amazon nem
 * uma página no lugar de uma foto.
 *
 * Normaliza endereços de teste (/images/W/.../images/I/xxx.jpg) para o endereço
 * normal da mesma foto (/images/I/xxx.jpg) e descarta a query string. A foto é a
 * mesma; só se escolhe o endereço que entrega JPG.
 */
export function validarUrlImagem(texto: string, agora: Date): ResultadoImagem {
  const recusa = (mensagem: string): ResultadoImagem => ({ ok: false, mensagem });
  let url: URL;
  try {
    url = new URL(texto.trim());
  } catch {
    return recusa("O endereço da imagem não é uma URL válida.");
  }
  if (url.protocol !== "https:") return recusa("O endereço da imagem precisa começar com https://.");
  if (!DOMINIOS_IMAGEM.includes(url.hostname.toLowerCase())) {
    return recusa(
      "A imagem precisa ser da Amazon (m.media-amazon.com). Na página do produto, clique com o botão direito na foto e use \"Copiar endereço da imagem\".",
    );
  }
  const marca = url.pathname.lastIndexOf(MARCA_IMAGEM_NORMAL);
  if (marca > 0) url.pathname = url.pathname.slice(marca);
  url.search = "";
  url.hash = "";
  if (!url.pathname.startsWith("/images/") || !EXTENSAO_IMAGEM.test(url.pathname)) {
    return recusa("Esse endereço não é de uma foto (precisa terminar em .jpg, .png, .webp ou .gif).");
  }
  return { ok: true, imagem: { url: url.toString(), obtidaEm: agora } };
}

/** A URL ainda está dentro das 24h permitidas? */
export function imagemValida(imagem: ImagemProduto, agora: Date): boolean {
  const idade = agora.getTime() - imagem.obtidaEm.getTime();
  return idade >= 0 && idade < VALIDADE_IMAGEM_MS;
}

/** Falha ao baixar a foto na hora do envio. */
export class ErroImagem extends Error {
  override name = "ErroImagem";
}

export interface OpcoesDownloadImagem {
  /** Troca o fetch nos testes. */
  fetch?: typeof fetch;
  /** Relógio, para os testes. */
  agora?: Date;
  timeoutMs?: number;
}

/**
 * Baixa a foto para enviar como mensagem de foto. Devolve o arquivo em memória;
 * quem chama envia e descarta. Recusa URL vencida, resposta que não é imagem e
 * arquivo grande demais.
 *
 * Usa o User-Agent padrão do Node: o projeto não se passa por navegador para
 * buscar imagens.
 */
export async function baixarImagemEmMemoria(
  imagem: ImagemProduto,
  opcoes: OpcoesDownloadImagem = {},
): Promise<{ dados: Uint8Array; tipo: string }> {
  const agora = opcoes.agora ?? new Date();
  if (!imagemValida(imagem, agora)) {
    throw new ErroImagem("A URL da imagem passou de 24h. Informe a imagem de novo.");
  }
  const busca = opcoes.fetch ?? fetch;
  let resposta: Response;
  try {
    resposta = await busca(imagem.url, { signal: AbortSignal.timeout(opcoes.timeoutMs ?? 10_000) });
  } catch (erro) {
    throw new ErroImagem(`Não foi possível baixar a imagem: ${(erro as Error).message}`);
  }
  if (!resposta.ok) throw new ErroImagem(`A imagem não está disponível (HTTP ${resposta.status}).`);

  const tipo = resposta.headers.get("content-type") ?? "";
  if (!tipo.startsWith("image/")) throw new ErroImagem(`O endereço não devolveu uma imagem (${tipo || "sem tipo"}).`);
  const declarado = Number(resposta.headers.get("content-length") ?? 0);
  if (declarado > TAMANHO_MAX_IMAGEM) throw new ErroImagem("A imagem é grande demais (máximo de 5 MB).");

  const dados = new Uint8Array(await resposta.arrayBuffer());
  if (dados.byteLength > TAMANHO_MAX_IMAGEM) throw new ErroImagem("A imagem é grande demais (máximo de 5 MB).");
  return { dados, tipo };
}
