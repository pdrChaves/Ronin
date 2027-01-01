# 0016. Login do painel com senha única e acesso pelo Tailscale Serve

**Status:** aceita · **Data:** 2026-12-31

## Contexto
O painel do modo Temporário tem um único usuário (o dono do projeto) e roda no notebook (ADR 0007). Ele precisa abrir no celular, fora de casa, sem expor o notebook na internet e sem gastar com domínio ou certificado. Um sistema de usuários com banco seria peso morto para uma pessoa só.

## Decisão
- **Acesso pela rede:** o servidor escuta só em `127.0.0.1`. O **Tailscale Serve** (`tailscale serve --bg localhost:3000`) publica o painel apenas para os aparelhos da conta Tailscale do dono, em `https://<aparelho>.<tailnet>.ts.net`, com certificado válido. Nenhuma porta é aberta no roteador.
- **Login no app, como segunda camada:**
  - senha única; o `.env` guarda só o hash (`scrypt`, nativo do Node), gerado por `npm run senha`, no formato `scrypt:N:r:p:sal:hash` (sem `$`, que o shell e o Docker Compose tentariam expandir);
  - sessão num cookie assinado (HMAC com `SESSAO_SEGREDO`) com a validade de 7 dias, `HttpOnly`, `SameSite=Strict` e `Secure` em produção;
  - 5 tentativas de login a cada 15 minutos;
  - toda rota `/api` exige sessão, menos `/api/saude` e `/api/login`;
  - a API só aceita JSON, o que, junto com `SameSite=Strict`, barra formulários vindos de outros sites.

## Consequências
- Sem banco de usuários e sem dependência nativa (nada para compilar no Windows).
- Sem autenticação em duas etapas; a proteção principal é o painel não estar na internet.
- Não dá para derrubar uma sessão específica: trocar o `SESSAO_SEGREDO` derruba todas.
- Senha mínima de 8 caracteres (antes 12, reduzida em 2027-01-01). Basta porque só os aparelhos do Tailscale chegam ao login e ele aceita 5 tentativas a cada 15 minutos. Vale mais a senha não ser usada em outro serviço do que ser longa. **Se o painel ficar exposto fora do Tailscale, voltar a exigir senha mais longa.**
- Senha esquecida: gerar outro hash com `npm run senha`.
- Na VPS, o Tailscale continua funcionando igual; o Caddy só entra se o painel precisar ficar fora do Tailscale.
