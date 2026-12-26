/**
 * Configuração lida do ambiente (.env).
 * Por enquanto todos os canais usam a tag padrão da conta; quando os tracking IDs
 * por canal entrarem, esta função passa a receber o canal.
 */
export function lerTagAmazon(env: NodeJS.ProcessEnv = process.env): string {
  const tag = env.AMAZON_TAG?.trim();
  if (!tag) {
    throw new Error("AMAZON_TAG não definida. Copie .env.example para .env e coloque a tag da sua conta.");
  }
  if (tag === "suatag-20") {
    throw new Error("AMAZON_TAG ainda está com o valor de exemplo. Coloque a tag real da sua conta no .env.");
  }
  return tag;
}
