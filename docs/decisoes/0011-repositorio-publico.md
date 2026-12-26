# 0011. Repositório público

**Status:** aceita · **Data:** 2026-12-25

## Contexto
Proteção de branch em repositório privado só existe nos planos pagos do GitHub. Em repositório público ela é gratuita, assim como os minutos do Actions.

## Decisão
O repositório é público, com o nome Ronin.

## Consequências
- Qualquer pessoa pode ler o código e, na prática, copiá-lo, mesmo sem permissão.
- **Nada sensível entra no repositório:** segredos, tag, números de telefone, links de convite e nomes de canal ficam no `.env`. Sessão do WhatsApp e certificados estão no `.gitignore`.
- A varredura de segredos com bloqueio de push do GitHub fica ativada.
- Sem licença de uso: o `LICENSE` reserva todos os direitos. Ver o código não dá permissão para copiar ou rodar.
