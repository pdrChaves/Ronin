/**
 * Teste manual do gerador de link, com a internet de verdade.
 *
 * Uso:
 *   npm run link -- "https://amzn.to/xxxx" "https://www.amazon.com.br/..."
 *
 * Lê a tag do .env (AMAZON_TAG).
 */
import { lerTagAmazon } from "../src/config.js";
import { gerarLinkAfiliado } from "../src/links/index.js";

const entradas = process.argv.slice(2);
if (entradas.length === 0) {
  console.error('Uso: npm run link -- "<link da Amazon>" ["<outro link>" ...]');
  process.exit(1);
}

const tag = lerTagAmazon();
let falhas = 0;

for (const entrada of entradas) {
  const r = await gerarLinkAfiliado(entrada, { tag });
  if (r.ok) {
    console.log(`OK    ${r.asin}  ${r.link}`);
    if (r.urlResolvida !== entrada) console.log(`      (resolvido de: ${r.urlResolvida})`);
  } else {
    falhas++;
    console.log(`ERRO  ${r.codigo}  ${r.mensagem}`);
    console.log(`      entrada: ${entrada}`);
  }
}

process.exit(falhas > 0 ? 1 : 0);
