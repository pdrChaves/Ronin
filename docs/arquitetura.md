# Arquitetura

## Visão geral
Um monólito em TypeScript: um processo Node com a API do painel, os jobs e os envios. Os dois modos usam o mesmo código e mudam só a **fonte do produto** e se há **aprovação humana**:

| | Final | Temporário |
|---|---|---|
| Fonte do produto | Creators API | link colado no painel |
| Aprovação | automática | revisão no painel |
| Quando | depois das vendas mínimas exigidas pela API | início, e reserva se a API cair |

O modo Final detecta a perda de acesso à API, volta para o Temporário e avisa.

## Fluxo de uma oferta
```
fonte (painel ou Creators API)
  → links: ASIN + link de afiliado               src/links
  → dados do produto: título e foto             src/produtos
  → texto do post: Claude API                    (planejado)
  → fila e agendamento: pg-boss                  (planejado)
  → canais: WhatsApp (Baileys), Telegram (grammY) (planejado)
```

## Módulos
| Módulo | Estado | O que faz | Detalhes |
|---|---|---|---|
| `src/config.ts` | pronto | lê e valida o `.env` | — |
| `src/links` | pronto | qualquer link de produto da Amazon Brasil vira `https://www.amazon.com.br/dp/{ASIN}?tag={TAG}` | [F1.1](como-funciona/F1.1-gerador-de-link.md) |
| `src/produtos` | pronto (fonte manual) | título e foto informados à mão; sem preço no modo Temporário. A fonte da Creators API entra com o mesmo contrato | [F1.3](como-funciona/F1.3-dados-do-produto.md) |
| texto | planejado | legenda do post com saída estruturada | — |
| fila | planejado | agenda envios e evita repetir produto | — |
| canais | planejado | interface `Canal` com uma implementação por app | [ADR 0003](decisoes/0003-whatsapp-com-baileys-direto.md) |
| `src/servidor` | pronto (base) | Fastify: login com senha única, sessão por cookie assinado, rotas `/api` protegidas e entrega da tela compilada | [F1.7](como-funciona/F1.7-painel-base.md) |
| `web/` | pronto (base) | tela do painel em React + Vite + React Router, CSS próprio, login e menu responsivo; páginas preenchidas no F1.8 a F1.10 | [F1.7](como-funciona/F1.7-painel-base.md) |

## Onde roda
Na Fase 1, num notebook ligado 24/7, com Docker Compose (`compose.yaml`), e acesso pelos seus aparelhos via Tailscale Serve ([ADR 0016](decisoes/0016-login-senha-unica-e-tailscale.md)). Ele migra para uma VPS quando houver retorno ([ADR 0007](decisoes/0007-fase-1-no-notebook.md)). O Compose é o mesmo nos dois lugares.

## Stack
Resumo em [ADR 0002](decisoes/0002-stack-typescript-monolito-modular.md).
