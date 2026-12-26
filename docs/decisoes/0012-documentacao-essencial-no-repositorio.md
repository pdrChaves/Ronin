# 0012. Documentação essencial no repositório

**Status:** aceita · **Data:** 2026-12-25

## Contexto
Documentação que registra tudo vira ruído: humanos não leem e a IA perde contexto. Manter a versão completa em dois lugares (repositório e anotações pessoais) faz os dois divergirem.

## Decisão
O repositório é a fonte da verdade técnica e guarda só o que não se deduz do código:
- `AGENTS.md` (e `CLAUDE.md`, que o importa): comandos, convenções e regras;
- `docs/arquitetura.md`: módulos e fluxo;
- `docs/decisoes/`: ADRs;
- `docs/como-funciona/`: explicação didática de cada parte.

O resto fica no código, com comentários que explicam o porquê e `/** */` em tudo que é exportado.

## Consequências
- A documentação muda no mesmo PR que o código e passa pela mesma revisão.
- Anotações pessoais do projeto ficam fora do repositório e só apontam para cá.
