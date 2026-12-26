# 0008. Tag padrão da conta; tracking IDs por canal depois

**Status:** aceita · **Data:** 2026-12-22

## Contexto
A Amazon permite um tracking ID por canal, o que separa os relatórios de vendas. A prioridade é ter o projeto funcionando corretamente o quanto antes.

## Decisão
Todos os links usam a tag padrão da conta de Associados, lida de `AMAZON_TAG` no `.env`. Tracking IDs por canal ficam como melhoria futura.

## Consequências
- A comissão é a mesma; só os relatórios não mostram de qual canal veio cada venda.
- A tag é configuração: quando os tracking IDs entrarem, `lerTagAmazon` passa a receber o canal e o resto não muda.
