# 0004. Telegram replica o WhatsApp

**Status:** aceita · **Data:** 2026-12-09

## Contexto
O Telegram tem Bot API oficial, sem risco de banimento, e é mais simples de automatizar.

## Decisão
Toda oferta publicada no WhatsApp também vai para um **canal** do Telegram (só admins publicam), com foto, legenda formatada e botão para o produto. O bot fica como admin do canal. Uma falha num canal não trava o outro.

## Consequências
- Alcance extra e plano B se o número do WhatsApp cair.
- A tag de afiliado por canal ficou para depois ([0008](0008-tag-padrao-da-conta.md)).
