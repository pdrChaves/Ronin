# 0014. Preço no post: Temporário sem preço, Final com preço da API

**Status:** aceita · **Data:** 2026-12-26

## Contexto
As regras do Programa de Associados da Amazon Brasil só permitem exibir preço quando o link que o mostra é servido pela própria Amazon, ou quando o dado vem da API (Creators API) seguindo as regras dela. O modo Temporário não tem acesso à API. Um preço lido na página e digitado à mão fica fora da letra da regra, mesmo correto. Um "De / Por" digitado pode ainda afirmar um desconto que não existe. Quebrar as regras pode encerrar a conta e reter comissões, e sem conta não há Creators API.

## Decisão
- **Modo Temporário:** o post não mostra preço. Leva título, gancho, o link de afiliado e uma chamada para ver o preço na Amazon. A foto segue o [ADR 0015](0015-foto-do-produto.md).
- **Modo Final:** o post mostra o preço vindo da Creators API, sempre com o horário da consulta e o aviso: "Os preços e a disponibilidade dos produtos estão corretos na data/horário indicados e poderão sofrer alterações." "De" só com o preço anterior informado pela API.

## Consequências
- O Temporário converte menos do que grupos que mostram preço, em troca de ficar dentro da regra até a API ser liberada.
- O template (F1.4) tem duas variantes: sem preço e com preço da API.
- Nenhum módulo extrai dados da página da Amazon (ver [0003](0003-whatsapp-com-baileys-direto.md) para o envio e `AGENTS.md`, regra 4).
