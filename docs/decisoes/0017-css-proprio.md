# 0017. CSS próprio na tela do painel

**Status:** aceita · **Data:** 2026-12-31

## Contexto
O painel é um piloto com um desenvolvedor, poucas telas e nenhum investimento em infraestrutura. As opções eram CSS próprio ou um framework como Tailwind.

## Decisão
CSS próprio, num arquivo só (`web/src/estilos.css`), com as cores e espaçamentos em variáveis CSS, tema claro e escuro seguindo o sistema e layout pensado primeiro para o celular.

## Consequências
- Nenhuma dependência de CSS, e o HTML fica limpo.
- O desenvolvedor pratica CSS de verdade.
- Cada componente novo precisa de estilo escrito à mão, o que fica lento se o painel crescer muito.
- **Revisar** se o painel passar de umas 10 telas ou ganhar mais pessoas mexendo nele: aí um framework como Tailwind pode compensar.
- Nada de estilo inline (`style={{...}}`): a Content-Security-Policy do servidor só permite estilos vindos de arquivos do próprio painel.
