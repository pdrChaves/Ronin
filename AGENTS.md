# Ronin: guia para agentes de IA

Leia este arquivo antes de mexer no código. Ele tem o mínimo para trabalhar sem quebrar nada; o resto está em `docs/`.

## O que é
Automação que publica ofertas da Amazon Brasil com link de afiliado numa comunidade do WhatsApp e num canal do Telegram. Um código só, dois modos:
- **Final:** coleta produtos pela Creators API e publica sem ação humana.
- **Temporário:** a pessoa cola o link num painel web, revisa o post e aprova. Também é o modo de reserva se o acesso à API cair.

Estado atual e próximos passos: `docs/arquitetura.md` (seção "Módulos").

## Comandos
| Comando | O que faz |
|---|---|
| `npm install` | instala as dependências |
| `npm run typecheck` | confere os tipos |
| `npm test` | roda os testes (Vitest) |
| `npm run link -- "<url>"` | gera o link de afiliado com a rede real (precisa do `.env`) |
| `npm run produto -- --link "<url>" [--titulo "<título>"] [--imagem "<url>"] [--baixar]` | monta o produto pela fonte manual, com a rede real; sem `--titulo`, mostra a sugestão de título |
| `npm run senha` | gera `PAINEL_SENHA_HASH` e `SESSAO_SEGREDO` para o `.env` |
| `npm run dev:servidor` | sobe o servidor do painel com recarga automática (precisa do `.env`) |

Rode `typecheck` e `test` antes de considerar qualquer mudança pronta. É o que o CI exige.

## Estrutura
```
src/config.ts        leitura do .env
src/links/           link da Amazon → ASIN → link com a tag de afiliado
src/produtos/        dados do produto (título, foto) e as fontes trocáveis (manual, API)
src/servidor/        servidor do painel (Fastify): login, sessão e rotas /api
scripts/             testes manuais com a rede real
tests/               testes automatizados, espelhando src/
docs/arquitetura.md  visão geral, módulos e fluxo
docs/decisoes/       ADRs: decisões e o porquê
docs/como-funciona/  explicação didática de cada parte
```

## Regras que não se quebram
1. **Todo link publicado passa por `gerarLinkAfiliado`** (`src/links`). Nunca montar link da Amazon à mão nem repassar a URL original.
2. **Segredos só no `.env`**, que fica fora do git: tag de afiliado, tokens, chaves de API. O repositório é público.
3. **Nada de dados pessoais no repositório:** números de telefone, links de convite, nomes de canal ou comunidade. Isso vai para o `.env`.
4. **Nunca baixar a página de produto da Amazon** no fluxo automático (captcha e bloqueio). Links curtos são resolvidos só pelo cabeçalho `Location`.
5. **O número pessoal do dono nunca é conectado à automação.** Só o número dedicado do bot.
6. **Não commitar sessão do WhatsApp** (`auth_info*/`) nem certificados (`*.pem`).
7. **Toda rota nova em `/api` exige sessão** por padrão. Rota pública só entrando na lista `ROTAS_PUBLICAS` de `src/servidor/app.ts`, com motivo.

## Código
- TypeScript estrito, ESM. Imports relativos com extensão `.js` (`import { x } from "./x.js"`).
- Nomes de funções, variáveis e mensagens em português.
- Toda função ou tipo exportado tem comentário `/** */` dizendo o que faz e, quando não for óbvio, **por quê**.
- Comentários explicam a intenção e as armadilhas, não repetem o código.
- Rede e relógio entram por parâmetro (ex.: `opcoes.fetch`), para os testes não dependerem da internet.
- Situação esperada (link ruim, produto sem estoque) volta como resultado `{ ok: false, ... }`. Exceção fica para erro de programa ou de configuração.

## Git e PRs
- `main` é protegida: tudo entra por PR, com CI verde e squash merge.
- Branch: `tipo/descricao-curta`, kebab-case, sem acento. Tipos: `feature`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`. Com card do Trello, comece pelo código: `feature/f1-2-coleta-de-dados`.
- Título do PR em Conventional Commits, em português: `feat(links): trata página intermediária do a.co`. Ele vira o commit em `main`.
- Um PR por card, ou por parte coerente de um card.

## Documentação
Documente só o que não dá para deduzir lendo o código:
- Decisão nova ou mudada → ADR em `docs/decisoes/` (copie o formato de um existente e atualize o índice).
- Módulo novo ou fluxo mudado → `docs/arquitetura.md`.
- Parte nova do sistema → arquivo em `docs/como-funciona/`.
- Comando, estrutura ou regra nova → este arquivo.
