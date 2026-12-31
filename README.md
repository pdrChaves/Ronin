# Ronin

Publicação automática de ofertas com link de afiliado em canais de mensagens.

- Visão geral e módulos: [`docs/arquitetura.md`](docs/arquitetura.md)
- Decisões: [`docs/decisoes/`](docs/decisoes/README.md)
- Como cada parte funciona: [`docs/como-funciona/`](docs/como-funciona/README.md)
- Para agentes de IA: [`AGENTS.md`](AGENTS.md)

## Requisitos
- Node.js 20.6 ou mais novo

## Primeiros passos
```
npm install
copy .env.example .env      (Windows; no Linux/macOS: cp .env.example .env)
```
Preencha o `.env`. Ele nunca vai para o git.

## Comandos
| Comando | O que faz |
|---|---|
| `npm test` | roda os testes |
| `npm run typecheck` | confere os tipos |
| `npm run link -- "<link>"` | gera o link de afiliado a partir de um link de produto, com a rede real |
| `npm run senha` | gera a senha do painel para o `.env` |
| `npm run dev` | painel em desenvolvimento: http://localhost:5173 |
| `docker compose up -d --build` | painel em produção, em container |

## Contribuindo
Tudo entra em `main` por PR, com o CI verde. Padrão de branches, commits e PRs: [`AGENTS.md`](AGENTS.md#git-e-prs).
