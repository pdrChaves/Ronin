import { describe, expect, it } from "vitest";
import {
  baixarImagemEmMemoria,
  ErroImagem,
  imagemValida,
  TAMANHO_MAX_IMAGEM,
  VALIDADE_IMAGEM_MS,
  validarUrlImagem,
  type ImagemProduto,
} from "../../src/produtos/index.js";

const AGORA = new Date("2026-12-28T12:00:00Z");
const URL_OK = "https://m.media-amazon.com/images/I/61Xyz12AbcL._AC_SL1500_.jpg";

describe("validarUrlImagem", () => {
  it.each([
    URL_OK,
    "https://m.media-amazon.com/images/I/61Xyz12AbcL.png",
    "https://images-na.ssl-images-amazon.com/images/I/61Xyz12AbcL.jpg",
    "  https://m.media-amazon.com/images/I/61Xyz12AbcL._AC_UY218_.webp  ",
  ])("aceita foto da Amazon: %s", (url) => {
    const r = validarUrlImagem(url, AGORA);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.imagem.obtidaEm).toEqual(AGORA);
  });

  it.each([
    ["texto sem URL", "foto do controle"],
    ["http sem s", "http://m.media-amazon.com/images/I/61Xyz12AbcL.jpg"],
    ["domínio de fora", "https://imgur.com/images/I/61Xyz12AbcL.jpg"],
    ["domínio que imita", "https://m.media-amazon.com.golpe.com/images/I/a.jpg"],
    ["página em vez de foto", "https://m.media-amazon.com/images/I/pagina.html"],
    ["fora de /images/", "https://m.media-amazon.com/outra/a.jpg"],
    ["página do produto", "https://www.amazon.com.br/dp/B0D5BCR8KT"],
  ])("recusa %s", (_, url) => {
    expect(validarUrlImagem(url, AGORA).ok).toBe(false);
  });
});

describe("validarUrlImagem: endereço normal", () => {
  it.each([
    [
      "https://m.media-amazon.com/images/W/BW_MEDIAX_AVIF_MEASUREMENT_1306696-T4/images/I/41g2KI67lqL._AC_SL1000_.jpg",
      "https://m.media-amazon.com/images/I/41g2KI67lqL._AC_SL1000_.jpg",
    ],
    [
      "https://m.media-amazon.com/images/I/41g2KI67lqL._AC_SL1000_.jpg?foo=1#x",
      "https://m.media-amazon.com/images/I/41g2KI67lqL._AC_SL1000_.jpg",
    ],
    [
      "https://M.MEDIA-AMAZON.COM/images/I/41g2KI67lqL.jpg",
      "https://m.media-amazon.com/images/I/41g2KI67lqL.jpg",
    ],
  ])("normaliza %s", (entrada, esperado) => {
    const r = validarUrlImagem(entrada, AGORA);
    expect(r.ok && r.imagem.url).toBe(esperado);
  });

  it("recusa endereço de teste que não termina em foto", () => {
    const url = "https://m.media-amazon.com/images/W/BW_MEDIAX/images/I/pagina.html";
    expect(validarUrlImagem(url, AGORA).ok).toBe(false);
  });
});

describe("imagemValida (24h)", () => {
  const imagem: ImagemProduto = { url: URL_OK, obtidaEm: AGORA };
  it("vale logo depois de informada", () => expect(imagemValida(imagem, AGORA)).toBe(true));
  it("vale até 1 ms antes de 24h", () =>
    expect(imagemValida(imagem, new Date(AGORA.getTime() + VALIDADE_IMAGEM_MS - 1))).toBe(true));
  it("vence com 24h", () => expect(imagemValida(imagem, new Date(AGORA.getTime() + VALIDADE_IMAGEM_MS))).toBe(false));
  it("recusa data no futuro", () => expect(imagemValida(imagem, new Date(AGORA.getTime() - 1))).toBe(false));
});

describe("baixarImagemEmMemoria", () => {
  const imagem: ImagemProduto = { url: URL_OK, obtidaEm: AGORA };
  const resposta = (corpo: Uint8Array<ArrayBuffer>, headers: Record<string, string>, status = 200) =>
    (async () => new Response(corpo, { status, headers })) as unknown as typeof fetch;

  it("devolve os bytes e o tipo, sem gravar nada", async () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff]);
    const r = await baixarImagemEmMemoria(imagem, {
      agora: AGORA,
      fetch: resposta(bytes, { "content-type": "image/jpeg" }),
    });
    expect(r.tipo).toBe("image/jpeg");
    expect([...r.dados]).toEqual([...bytes]);
  });

  it("não baixa URL vencida", async () => {
    let chamou = false;
    const fetchEspiao = (async () => {
      chamou = true;
      return new Response();
    }) as unknown as typeof fetch;
    await expect(
      baixarImagemEmMemoria(imagem, { agora: new Date(AGORA.getTime() + VALIDADE_IMAGEM_MS), fetch: fetchEspiao }),
    ).rejects.toBeInstanceOf(ErroImagem);
    expect(chamou).toBe(false);
  });

  it("recusa resposta que não é imagem", async () => {
    await expect(
      baixarImagemEmMemoria(imagem, { agora: AGORA, fetch: resposta(new Uint8Array(1), { "content-type": "text/html" }) }),
    ).rejects.toThrow(/não devolveu uma imagem/);
  });

  it("recusa HTTP de erro", async () => {
    await expect(
      baixarImagemEmMemoria(imagem, { agora: AGORA, fetch: resposta(new Uint8Array(0), {}, 404) }),
    ).rejects.toThrow(/HTTP 404/);
  });

  it("recusa arquivo grande demais", async () => {
    const grande = new Uint8Array(TAMANHO_MAX_IMAGEM + 1);
    await expect(
      baixarImagemEmMemoria(imagem, { agora: AGORA, fetch: resposta(grande, { "content-type": "image/jpeg" }) }),
    ).rejects.toThrow(/grande demais/);
  });

  it("transforma erro de rede em ErroImagem", async () => {
    const falha = (async () => {
      throw new Error("ECONNRESET");
    }) as unknown as typeof fetch;
    await expect(baixarImagemEmMemoria(imagem, { agora: AGORA, fetch: falha })).rejects.toBeInstanceOf(ErroImagem);
  });
});
