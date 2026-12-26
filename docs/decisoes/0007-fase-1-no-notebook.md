# 0007. Fase 1 no notebook; VPS só com retorno

**Status:** aceita · **Data:** 2026-12-19

## Contexto
O projeto ainda é incerto, e a ideia é não gastar antes das primeiras vendas. O maior custo mensal são os chips, não o servidor.

## Decisão
Na Fase 1 tudo roda num notebook ligado 24/7:
- sem suspensão com a tampa fechada; reinícios automáticos do sistema pausados;
- Docker iniciando com o sistema; containers com `restart: unless-stopped`;
- acesso remoto ao painel por Tailscale, sem abrir porta no roteador;
- `pg_dump` diário do banco para uma pasta sincronizada na nuvem.

A migração para uma VPS acontece quando o retorno compensar.

## Consequências
- Migrar é copiar o projeto, restaurar o `pg_dump` e reconectar o WhatsApp pelo QR code. O Compose é o mesmo.
- Queda de energia ou internet em casa derruba os envios.
