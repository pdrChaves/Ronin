/**
 * Ponto de entrada do servidor: lê o .env, monta o app e escuta a porta.
 */
import { fileURLToPath } from "node:url";
import { criarApp } from "./app.js";
import { lerConfigServidor } from "./config.js";

const config = lerConfigServidor();
// Compilado (dist/app/servidor/iniciar.js), a tela fica em dist/web. Rodando o
// .ts direto (desenvolvimento), quem serve a tela é o Vite.
if (!config.pastaWeb && import.meta.url.endsWith(".js")) {
  config.pastaWeb = fileURLToPath(new URL("../../web", import.meta.url));
}
const app = await criarApp(config, { log: true });

const encerrar = async (sinal: string) => {
  app.log.info(`${sinal} recebido, encerrando.`);
  await app.close();
  process.exit(0);
};
process.on("SIGINT", () => void encerrar("SIGINT"));
process.on("SIGTERM", () => void encerrar("SIGTERM"));

await app.listen({ port: config.porta, host: config.host });
