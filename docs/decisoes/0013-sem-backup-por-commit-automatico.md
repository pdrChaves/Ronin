# 0013. Sem backup do código por commit automático

**Status:** aceita · **Data:** 2026-12-25

## Contexto
Foi avaliado um script noturno que commitaria e enviaria as alterações pendentes.

## Decisão
Descartado. O código vai para o GitHub pelo fluxo normal de branches e PRs.

## Consequências
- Commit automático gravaria trabalho pela metade e brigaria com o fluxo de PRs.
- O que não está no git (banco, sessão do WhatsApp, `.env`) continua coberto pelo `pg_dump` diário da [0007](0007-fase-1-no-notebook.md). A sessão do WhatsApp e o `.env` não têm backup: perder a sessão obriga a reconectar pelo QR code.
