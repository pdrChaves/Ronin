/**
 * Vite: compila a tela (React) para dist/web, que o Fastify serve em produção.
 * Em desenvolvimento, `npm run dev` sobe o Vite na porta 5173 e repassa /api
 * para o servidor na porta 3000.
 */
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const raiz = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: raiz,
  plugins: [react()],
  build: {
    outDir: fileURLToPath(new URL("../dist/web", import.meta.url)),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:3000" },
  },
});
