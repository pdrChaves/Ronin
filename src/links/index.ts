export { extrairAsin } from "./asin.js";
export { DOMINIO_AMAZON_BRASIL, DOMINIOS_LINK_CURTO, ehAmazonBrasil, ehLinkCurto } from "./dominios.js";
export {
  gerarLinkAfiliado,
  lerEntrada,
  montarLinkAfiliado,
  validarTag,
  type CodigoErroLink,
  type OpcoesGeracao,
  type ResultadoLink,
} from "./gerar-link.js";
export { ErroLinkCurto, resolverLinkCurto, type OpcoesResolucao } from "./resolver.js";
