# 0003. WhatsApp com Baileys direto

**Status:** aceita · **Data:** 2026-12-19

## Contexto
O WhatsApp não tem API oficial viável para publicar em comunidades. A opção mais comum, a Evolution API, passou a exigir ativação num servidor de licenças a partir da v2.4.0.

## Decisão
O envio usa a biblioteca Baileys dentro do próprio backend, isolada atrás de uma interface `Canal`, a mesma usada pelo Telegram.

## Consequências
- Sem dependência de um servidor de licenças externo justo na peça mais frágil do projeto.
- Gateway não oficial: há risco de banimento do número. Por isso o número do bot é dedicado ([0006](0006-numero-do-dono-separado-do-bot.md)).
- A Evolution é construída sobre o Baileys; trocar depois é mudar só a implementação de `Canal`.
