import { describe, expect, expectTypeOf, it } from "vitest";
import { criarFonteManual, type Produto, type ProdutoManual } from "../../src/produtos/index.js";
import { criarFetchFalso } from "../links/fetch-falso.js";

const TAG = "minhatag-20";
const AGORA = new Date("2026-12-28T12:00:00Z");
const LINK_LONGO = "https://www.amazon.com.br/GameSir-Controle/dp/B0D5BCR8KT?tag=outroafiliado-20&ref_=x";
const FOTO = "https://m.media-amazon.com/images/I/61Xyz12AbcL._AC_SL1500_.jpg";

const { fetchFalso, chamadas } = criarFetchFalso({
  "https://amzn.to/4gbtjNd": { status: 301, location: "https://www.amazon.com.br/dp/B0D5BCR8KT?tag=x-20" },
});
const fonte = criarFonteManual({ tag: TAG, fetch: fetchFalso, relogio: () => AGORA });

describe("criarFonteManual", () => {
  it("monta o produto com link de afiliado, título limpo e foto", async () => {
    const r = await fonte.obter({ link: LINK_LONGO, titulo: "  GameSir Nova Lite\nControle ", imagemUrl: FOTO });
    expect(r).toEqual({
      ok: true,
      produto: {
        origem: "manual",
        asin: "B0D5BCR8KT",
        link: `https://www.amazon.com.br/dp/B0D5BCR8KT?tag=${TAG}`,
        titulo: "GameSir Nova Lite Controle",
        imagem: { url: FOTO, obtidaEm: AGORA },
        obtidoEm: AGORA,
      },
    });
  });

  it("aceita link curto", async () => {
    const r = await fonte.obter({ link: "https://amzn.to/4gbtjNd", titulo: "GameSir Nova Lite" });
    expect(r.ok && r.produto.asin).toBe("B0D5BCR8KT");
  });

  it("sem foto, o produto sai sem o campo imagem", async () => {
    const r = await fonte.obter({ link: LINK_LONGO, titulo: "GameSir Nova Lite", imagemUrl: "   " });
    expect(r.ok && "imagem" in r.produto).toBe(false);
  });

  it("devolve os erros de título e imagem juntos, sem acessar a rede", async () => {
    const antes = chamadas.length;
    const r = await fonte.obter({ link: "https://amzn.to/4gbtjNd", titulo: "", imagemUrl: "https://imgur.com/a.jpg" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erros.map((e) => e.campo)).toEqual(["titulo", "imagem"]);
    expect(chamadas.length).toBe(antes);
  });

  it("recusa link que não é da Amazon Brasil", async () => {
    const r = await fonte.obter({ link: "https://www.amazon.com/dp/B0D5BCR8KT", titulo: "GameSir Nova Lite" });
    expect(r).toMatchObject({ ok: false, erros: [{ campo: "link", codigo: "LINK_INVALIDO" }] });
  });

  it("recusa tag inválida como erro de configuração", async () => {
    const quebrada = criarFonteManual({ tag: "tag com espaço", relogio: () => AGORA });
    await expect(quebrada.obter({ link: LINK_LONGO, titulo: "GameSir Nova Lite" })).rejects.toThrow();
  });
});

describe("produto manual não tem preço (ADR 0014)", () => {
  it("o tipo não aceita preço", () => {
    expectTypeOf<ProdutoManual["preco"]>().toEqualTypeOf<undefined>();
    const semPreco: ProdutoManual = { origem: "manual", asin: "B0D5BCR8KT", link: "x", titulo: "x", obtidoEm: AGORA };
    // @ts-expect-error preço só existe em produto da API
    const comPreco: ProdutoManual = { ...semPreco, preco: { valor: 10, consultadoEm: AGORA } };
    expect(comPreco).toBeDefined();
  });

  it("só produto da API pode ter preço", () => {
    const precoDe = (p: Produto) => (p.origem === "api" ? p.preco : undefined);
    expectTypeOf(precoDe).returns.toEqualTypeOf<import("../../src/produtos/index.js").PrecoApi | undefined>();
    expect(precoDe({ origem: "manual", asin: "B0D5BCR8KT", link: "x", titulo: "x", obtidoEm: AGORA })).toBeUndefined();
  });
});
