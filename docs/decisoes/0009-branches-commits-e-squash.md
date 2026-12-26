# 0009. Branches por tipo, Conventional Commits e squash merge

**Status:** aceita · **Data:** 2026-12-25

## Contexto
O desenvolvimento é guiado por cards no Trello e precisa de histórico legível, para humanos e para IA.

## Decisão
- `main` só recebe PR, com CI verde ([0010](0010-ci-com-github-actions.md)).
- Branch `tipo/descricao-curta`, kebab-case, sem acento. Tipos: `feature`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`.
- Título do PR em Conventional Commits, em português.
- **Squash merge:** cada PR vira um commit em `main` com o título do PR.

## Consequências
- O histórico de `main` lista um commit por entrega e serve de changelog.
- Até mudança pequena exige branch e PR. Sem exceções, porque regra com exceção não pega.
