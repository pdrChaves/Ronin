# 0006. Número do dono separado do número do bot

**Status:** aceita · **Data:** 2026-12-19

## Contexto
Como o WhatsApp é automatizado por gateway não oficial ([0003](0003-whatsapp-com-baileys-direto.md)), o número conectado pode ser banido. Se o mesmo número cria a comunidade e roda o bot, um ban leva a comunidade junto.

## Decisão
- **Número do dono:** cria e administra a comunidade, uso só manual, **nunca conectado à automação**.
- **Número do bot:** chip pré-pago dedicado, conectado ao Baileys como aparelho vinculado. É admin da comunidade e só envia.
- **Número reserva:** só antes do envio rodar sem supervisão (Fase 2) ou se o do bot for banido.

Substitui a decisão anterior, que previa três chips dedicados e nenhum número pessoal.

## Consequências
- Gasto mínimo no começo: um chip.
- Se o bot for banido, a comunidade sobrevive; troca-se só a sessão.
- Membros da comunidade veem o contato dos admins, então o número do dono fica exposto a desconhecidos.
