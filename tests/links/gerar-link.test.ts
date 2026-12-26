import { describe, expect, it } from "vitest";
import { gerarLinkAfiliado, lerEntrada, montarLinkAfiliado, validarTag } from "../../src/links/index.js";
import { criarFetchFalso } from "./fetch-falso.js";

const TAG = "minhatag-20";
const esperado = (asin: string) => `https://www.amazon.com.br/dp/${asin}?tag=${TAG}`;

// Links curtos simulados (a resposta real vem da Amazon; aqui só imitamos o redirecionamento).
const { fetchFalso, chamadas } = criarFetchFalso({
  "https://amzn.to/3AbCdEf": {
    status: 301,
    location: "https://www.amazon.com.br/dp/B0SHORT001?tag=outroafiliado-20&linkCode=sl1&linkId=abc123",
  },
  "https://a.co/d/7xYz123": { status: 301, location: "https://www.amazon.com.br/d/7xYz123" },
  "https://www.amazon.com.br/d/7xYz123": { status: 302, location: "/dp/B0SHORT002?ref_=cm_sw_r_apan" },
  "https://link.amazon/B0jbHLvT1": {
    status: 302,
    location: "https://www.amazon.com.br/Teclado-Mecanico-Exemplo/dp/B0SHORT003/ref=cm_sw_r_cp_ud?tag=grupoofertas-20",
  },
  "https://a.co/d/doisSaltos": { status: 301, location: "https://amzn.to/segundoSalto" },
  "https://amzn.to/segundoSalto": { status: 301, location: "https://www.amazon.com.br/dp/B0SHORT004?tag=outroafiliado-20" },
});

/** As 20 URLs do critério do card: todas devem sair com a tag certa e sem tag de terceiro. */
const CASOS_VALIDOS: Array<[descricao: string, entrada: string, asin: string]> = [
  ["/dp/ simples", "https://www.amazon.com.br/dp/B0ABCDEF12", "B0ABCDEF12"],
  [
    "URL longa com nome do produto, ref e busca",
    "https://www.amazon.com.br/Mouse-Gamer-Exemplo-RGB/dp/B0ABCDEF12/ref=sr_1_3?crid=2XYZ&keywords=mouse+gamer&qid=1734567890&sprefix=mouse&sr=8-3",
    "B0ABCDEF12",
  ],
  [
    "tag de outro afiliado na URL",
    "https://www.amazon.com.br/dp/B0ABCDEF12?tag=outroafiliado-20&linkCode=ll1&linkId=999&language=pt_BR&ref_=as_li_ss_tl",
    "B0ABCDEF12",
  ],
  ["/gp/product/", "https://www.amazon.com.br/gp/product/B0GPPROD01?psc=1", "B0GPPROD01"],
  ["mobile /gp/aw/d/", "https://www.amazon.com.br/gp/aw/d/B0MOBILE01/ref=ox_sc_act_image_1", "B0MOBILE01"],
  ["sem www", "https://amazon.com.br/dp/B0SEMWWW01", "B0SEMWWW01"],
  ["subdomínio mobile m.", "https://m.amazon.com.br/dp/B0MSUBDO01", "B0MSUBDO01"],
  ["prefixo de idioma /-/en/", "https://www.amazon.com.br/-/en/dp/B0IDIOMA01", "B0IDIOMA01"],
  ["ASIN em minúsculas", "https://www.amazon.com.br/dp/b0minusc01", "B0MINUSC01"],
  ["livro com ASIN só de números (ISBN-10)", "https://www.amazon.com.br/Livro-Exemplo/dp/8500000001", "8500000001"],
  ["variação de cor (th=1&psc=1)", "https://www.amazon.com.br/dp/B0VARIAC01?th=1&psc=1", "B0VARIAC01"],
  ["/exec/obidos/ASIN/ antigo", "https://www.amazon.com.br/exec/obidos/ASIN/B0OBIDOS01/", "B0OBIDOS01"],
  ["/product-reviews/", "https://www.amazon.com.br/product-reviews/B0REVIEW01/ref=cm_cr_dp_d_show_all_btm", "B0REVIEW01"],
  ["com âncora #", "https://www.amazon.com.br/dp/B0ANCORA01#customerReviews", "B0ANCORA01"],
  ["sem protocolo", "amazon.com.br/dp/B0SEMPRO01", "B0SEMPRO01"],
  ["link no meio do texto", "Olha essa oferta: https://www.amazon.com.br/dp/B0NOTEXT01. Corre!", "B0NOTEXT01"],
  ["link curto amzn.to com tag de outro", "https://amzn.to/3AbCdEf", "B0SHORT001"],
  ["link curto link.amazon (formato dos grupos)", "https://link.amazon/B0jbHLvT1", "B0SHORT003"],
  ["link curto com dois saltos entre encurtadores", "https://a.co/d/doisSaltos", "B0SHORT004"],
  ["link curto a.co do app (passa por /d/ da Amazon, Location relativo)", "https://a.co/d/7xYz123", "B0SHORT002"],
];

describe("gerarLinkAfiliado: 20 URLs válidas", () => {
  it.each(CASOS_VALIDOS)("%s", async (_descricao, entrada, asin) => {
    const r = await gerarLinkAfiliado(entrada, { tag: TAG, fetch: fetchFalso });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.asin).toBe(asin);
    expect(r.link).toBe(esperado(asin));
    // Critério do card: nenhuma tag de terceiro sobra.
    expect(r.link).not.toMatch(/outroafiliado|grupoofertas|linkCode|linkId|ref/);
    expect(new URL(r.link).searchParams.getAll("tag")).toEqual([TAG]);
  });

  it("nunca faz requisição para a página de um produto", () => {
    expect(chamadas.length).toBeGreaterThan(0);
    for (const url of chamadas) expect(new URL(url).pathname).not.toMatch(/\/dp\//);
  });

  it("link curto sem protocolo", async () => {
    const r = await gerarLinkAfiliado("amzn.to/3AbCdEf", { tag: TAG, fetch: fetchFalso });
    expect(r).toMatchObject({ ok: true, link: esperado("B0SHORT001") });
  });
});

describe("gerarLinkAfiliado: entradas recusadas", () => {
  const recusas: Array<[descricao: string, entrada: string, codigo: string]> = [
    ["Amazon dos EUA", "https://www.amazon.com/dp/B0ABCDEF12", "NAO_E_AMAZON_BRASIL"],
    ["domínio falso imitando a Amazon", "https://amazon.com.br.golpe.com/dp/B0ABCDEF12", "NAO_E_AMAZON_BRASIL"],
    ["outro site", "https://www.mercadolivre.com.br/produto/MLB123", "NAO_E_AMAZON_BRASIL"],
    ["página de busca", "https://www.amazon.com.br/s?k=mouse+gamer", "SEM_ASIN"],
    ["loja de marca", "https://www.amazon.com.br/stores/Exemplo/page/ABC-123", "SEM_ASIN"],
    ["texto sem link", "olá, tudo bem?", "ENTRADA_INVALIDA"],
    ["vazio", "   ", "ENTRADA_INVALIDA"],
  ];

  it.each(recusas)("%s", async (_descricao, entrada, codigo) => {
    const r = await gerarLinkAfiliado(entrada, { tag: TAG, fetch: fetchFalso });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.codigo).toBe(codigo);
    expect(r.mensagem.length).toBeGreaterThan(0);
  });

  it("link curto que não redireciona", async () => {
    const { fetchFalso: f } = criarFetchFalso({ "https://amzn.to/quebrado": { status: 404 } });
    const r = await gerarLinkAfiliado("https://amzn.to/quebrado", { tag: TAG, fetch: f });
    expect(r).toMatchObject({ ok: false, codigo: "FALHA_LINK_CURTO" });
  });

  it("link curto em loop de redirecionamento", async () => {
    const { fetchFalso: f } = criarFetchFalso({
      "https://amzn.to/loopA": { status: 301, location: "https://amzn.to/loopB" },
      "https://amzn.to/loopB": { status: 301, location: "https://amzn.to/loopA" },
    });
    const r = await gerarLinkAfiliado("https://amzn.to/loopA", { tag: TAG, fetch: f, maxRedirecionamentos: 5 });
    expect(r).toMatchObject({ ok: false, codigo: "FALHA_LINK_CURTO" });
  });

  it("link curto fora do ar (erro de rede)", async () => {
    const f = (async () => {
      throw new TypeError("fetch failed");
    }) as typeof fetch;
    const r = await gerarLinkAfiliado("https://a.co/d/semRede", { tag: TAG, fetch: f });
    expect(r).toMatchObject({ ok: false, codigo: "FALHA_LINK_CURTO" });
  });
});

describe("partes do gerador", () => {
  it("montarLinkAfiliado monta só com ASIN e tag", () => {
    expect(montarLinkAfiliado("b0abcdef12", TAG)).toBe(esperado("B0ABCDEF12"));
  });

  it("validarTag recusa tag vazia ou com espaço", () => {
    expect(() => validarTag("")).toThrow();
    expect(() => validarTag("minha tag-20")).toThrow();
    expect(validarTag("  minhatag-20 ")).toBe(TAG);
  });

  it("lerEntrada tira pontuação do fim da frase", () => {
    expect(lerEntrada("veja https://www.amazon.com.br/dp/B0ABCDEF12!")?.toString()).toBe(
      "https://www.amazon.com.br/dp/B0ABCDEF12",
    );
  });
});
