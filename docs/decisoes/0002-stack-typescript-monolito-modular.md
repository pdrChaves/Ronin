# 0002. Stack TypeScript em monólito modular

**Status:** aceita · **Data:** 2026-12-19

## Contexto
O gateway do WhatsApp mais viável é do ecossistema Node. O projeto precisa de painel web, fila com agendamento e banco, e roda inicialmente numa máquina modesta.

## Decisão
| Peça | Escolha |
|---|---|
| Linguagem | TypeScript (Node) |
| Backend | Fastify: API do painel e jobs no mesmo processo |
| Painel | React + Vite, servido pelo backend |
| Banco | PostgreSQL |
| Fila e agendamento | pg-boss (fila dentro do Postgres, sem Redis) |
| WhatsApp | Baileys ([0003](0003-whatsapp-com-baileys-direto.md)) |
| Telegram | Bot API com grammY |
| Texto | Claude API (Haiku) com saída estruturada validada por Zod |
| Deploy | Docker Compose + Caddy (HTTPS) |

## Consequências
- Uma linguagem para backend e painel; o Postgres faz banco e fila; um `docker compose up` sobe tudo.
- Descartados: n8n (o painel teria de ser feito à parte, e deduplicação, pontuação e fallback ficam difíceis de versionar e testar) e Python/FastAPI (dois runtimes para manter).
