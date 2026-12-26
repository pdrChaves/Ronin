# 0001. Dois modos (Final e Temporário) num código só

**Status:** aceita · **Data:** 2026-12-09

## Contexto
A Creators API da Amazon só libera acesso depois de vendas já feitas e corta o acesso quando as vendas param. Sem a API não há coleta automática de produtos.

## Decisão
Um sistema com dois modos:
- **Final:** coleta pela Creators API, gera texto e imagem e publica sem ação humana.
- **Temporário:** a pessoa cola o link num painel web, vê o preview do post de cada canal, aprova e o post entra na fila. O painel mostra o status dos canais (com QR code para reconectar o WhatsApp) e o histórico de envios.

O Final detecta a perda de acesso e volta para o Temporário, avisando.

## Consequências
- O Temporário gera as primeiras vendas que liberam a API e segura a operação se ela cair.
- Os modos mudam só a fonte do produto e a aprovação. É configuração, não dois sistemas (ver [0002](0002-stack-typescript-monolito-modular.md)).
