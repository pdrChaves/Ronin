import { describe, expect, it } from "vitest";
import { lerTagAmazon } from "../../src/config.js";
import { ehAmazonBrasil, ehLinkCurto, extrairAsin } from "../../src/links/index.js";

describe("extrairAsin", () => {
  it("não confunde pedaço de palavra com /dp/", () => {
    expect(extrairAsin(new URL("https://www.amazon.com.br/adp/B0ABCDEF12"))).toBeNull();
  });

  it("exige exatamente 10 caracteres", () => {
    expect(extrairAsin(new URL("https://www.amazon.com.br/dp/B0ABCDEF1"))).toBeNull();
    expect(extrairAsin(new URL("https://www.amazon.com.br/dp/B0ABCDEF123"))).toBeNull();
  });

  it("ignora ASIN que só aparece na query string", () => {
    expect(extrairAsin(new URL("https://www.amazon.com.br/s?k=B0ABCDEF12"))).toBeNull();
  });
});

describe("domínios", () => {
  it("reconhece a Amazon Brasil e subdomínios", () => {
    expect(ehAmazonBrasil("amazon.com.br")).toBe(true);
    expect(ehAmazonBrasil("WWW.AMAZON.COM.BR")).toBe(true);
    expect(ehAmazonBrasil("m.amazon.com.br")).toBe(true);
  });

  it("recusa imitações", () => {
    expect(ehAmazonBrasil("falsaamazon.com.br")).toBe(false);
    expect(ehAmazonBrasil("amazon.com.br.golpe.com")).toBe(false);
    expect(ehAmazonBrasil("amazon.com")).toBe(false);
  });

  it("reconhece os encurtadores", () => {
    expect(ehLinkCurto("amzn.to")).toBe(true);
    expect(ehLinkCurto("a.co")).toBe(true);
    expect(ehLinkCurto("link.amazon")).toBe(true);
    expect(ehLinkCurto("bit.ly")).toBe(false);
  });
});

describe("lerTagAmazon", () => {
  it("lê do ambiente", () => {
    expect(lerTagAmazon({ AMAZON_TAG: " minhatag-20 " })).toBe("minhatag-20");
  });

  it("acusa .env ausente ou com valor de exemplo", () => {
    expect(() => lerTagAmazon({})).toThrow(/AMAZON_TAG não definida/);
    expect(() => lerTagAmazon({ AMAZON_TAG: "suatag-20" })).toThrow(/valor de exemplo/);
  });
});
