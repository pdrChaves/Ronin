# 0010. CI com GitHub Actions

**Status:** aceita · **Data:** 2026-12-25

## Contexto
Sem verificação automática, código quebrado pode entrar em `main`.

## Decisão
Dois workflows em `.github/workflows/`:
- `ci.yml`: `npm ci`, `typecheck` e `test` em todo PR para `main` e em todo merge. É o status obrigatório da proteção de `main`.
- `pr-check.yml`: valida o nome da branch e o título do PR, e avisa (sem bloquear) quando `src/` muda sem mudança em documentação.

Runners do GitHub, não um runner próprio no notebook.

## Consequências
- O CI não usa segredos: os testes rodam com tag falsa e rede simulada.
- **CI verde não prova que funciona com a Amazon real.** Testes com a rede real (`npm run link`) continuam manuais.
- Runner próprio seria grátis, mas executaria código de PR na máquina de produção e dependeria dela ligada.
