# AGENTS.md — Regras do Repositório Kitnet Gui e Nicole

## Arquitetura
- Este projeto usa **Single Source of Truth (SSOT)**: `src/data/structure.ts` e `src/data/furniture.ts`.
- **NUNCA** altere dimensões ou posições diretamente em `Plan2D.tsx` ou `View3D.tsx`. Altere apenas os arquivos em `src/data/` (ou as regras em `src/core/layoutEngine.ts`).
- Todas as unidades em `src/data/` e `src/core/` são em **centímetros (cm)**.

## Regras de Edição
- Mantenha relações paramétricas (ex.: distância mesa-sofá, margem cadeira-bancada) em vez de coordenadas fixas.
- Não adicione sliders/formulários de edição na interface a menos que solicitado explicitamente.
- Sempre preserve a distinção visual entre medidas confirmadas (verde) e estimadas (cinza).

## Validação Obrigatória
Antes de concluir qualquer alteração, execute e garanta sucesso em:
1. `npm test` (validação de colisões AABB, limites de parede e folgas)
2. `npm run build` (checagem TypeScript strict + bundle Vite)

Sempre que terminar qualquer alteração, rode `npm run build` para manter o `dist/` atualizado; não é necessário verificar o resultado do build, apenas executá-lo.
