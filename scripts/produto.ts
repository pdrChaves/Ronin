/**
 * Teste manual da fonte de produto, com a internet de verdade, até o painel (F1.8) existir.
 *
 * Uso:
 *   npm run produto -- --link "https://amzn.to/xxxx" --titulo "Nome do produto" [--imagem "https://m.media-amazon.com/images/I/....jpg"] [--baixar]
 *
 * Sem --titulo, mostra a sugestão de título tirada da URL do produto e para.
 * --foto é sinônimo de --imagem.
 * --baixar testa o download da foto (em memória; nada é gravado).
 * Lê a tag do .env (AMAZON_TAG).
 */
import { parseArgs } from "node:util";
import { lerTagAmazon } from "../src/config.js";
import { gerarLinkAfiliado } from "../src/links/index.js";
import { baixarImagemEmMemoria, criarFonteManual, sugerirTitulo } from "../src/produtos/index.js";

const USO = 'Uso: npm run produto -- --link "<link>" [--titulo "<título>"] [--imagem "<url da foto>"] [--baixar]';

let values;
try {
  ({ values } = parseArgs({
    options: {
      link: { type: "string" },
      titulo: { type: "string" },
      imagem: { type: "string" },
      foto: { type: "string" },
      baixar: { type: "boolean", default: false },
    },
  }));
} catch (erro) {
  const opcao = /'([^']+)'/.exec((erro as Error).message)?.[1];
  console.error(opcao ? `ERRO  opção desconhecida: ${opcao}` : `ERRO  ${(erro as Error).message}`);
  console.error(USO);
  process.exit(1);
}

if (!values.link) {
  console.error(USO);
  process.exit(1);
}
const imagemUrl = values.imagem ?? values.foto;

const tag = lerTagAmazon();

if (!values.titulo) {
  const link = await gerarLinkAfiliado(values.link, { tag });
  if (!link.ok) {
    console.log(`ERRO  link: ${link.mensagem}`);
    process.exit(1);
  }
  const sugestao = sugerirTitulo(link.urlResolvida);
  console.log(`SUGESTÃO  ${sugestao ?? "(a URL não traz o nome do produto)"}`);
  console.log("          Confira na Amazon e rode de novo com --titulo.");
  process.exit(1);
}

const fonte = criarFonteManual({ tag });
const r = await fonte.obter({ link: values.link, titulo: values.titulo, imagemUrl });

if (!r.ok) {
  for (const erro of r.erros) console.log(`ERRO  ${erro.campo}: ${erro.mensagem}`);
  process.exit(1);
}

const { produto } = r;
console.log(`OK    ${produto.asin}`);
console.log(`      título: ${produto.titulo}`);
console.log(`      link:   ${produto.link}`);
console.log(`      foto:   ${produto.imagem?.url ?? "(sem foto)"}`);

if (values.baixar && produto.imagem) {
  const { dados, tipo } = await baixarImagemEmMemoria(produto.imagem);
  console.log(`      download: ${tipo}, ${(dados.byteLength / 1024).toFixed(0)} KB (só em memória)`);
}
