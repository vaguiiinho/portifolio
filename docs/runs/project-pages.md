# Run: página por projeto

Branch: `feat/project-pages` · Data: 2026-12-25 · Spec: `docs/specs/project-pages.md`

## Agentes
- Orquestrador: spec, arquitetura, tela, implementação e verificação. `planner`, `architect`, `ui-designer`, devs e `tester` não foram acionados, porque o contexto já estava levantado.
- `reviewer`: rodada única, aprovado sem 🔴. Aplicado: 404 para slug malformado, anel de foco e nomes acessíveis nos cards.

## Decisões
- Slug persistido em vez de derivado do título (estabilidade dos links).
- O modal de detalhes ficou só no `/admin`; a galeria pública virou Server Component.
- `resolveMediaUrl` usa sempre a URL pública. Antes, o HTML gerado no servidor apontava as capas para `http://portfolio-api:3001`.
- `frontend/Dockerfile`: `.next` pertence ao usuário `node`, para gravar o cache de imagens.

## Estado final
- Backend: 40 suítes / 165 testes, 12 e2e de auth e projetos, eslint, typecheck e build PASS.
- Frontend: eslint, `tsc` e build PASS (sem testes automatizados).
- Migração aplicada em Postgres 17 com dados no schema antigo (acentos, títulos repetidos, só símbolos); sem diferença para o `schema.prisma`.
- Telas conferidas em 360px e 1280px.

## Entregas anteriores no mesmo dia (PRs #5 e #6, versões 1.0.8 e 1.0.9)
- Next.js 16.5.3, NestJS 11.2.15, Prisma 7.10.1; `npm audit --omit=dev` zerado.
- `overrides` em `backend/package.json`: o Prisma 7.10.1 fixa `effect` e `mysql2` vulneráveis. Remover quando houver um 7.x corrigido ou na migração para o 8.
- Domínio público, imagens de compartilhamento (502), `robots.txt` e `sitemap.xml`.

## Follow-ups
- Testes automatizados no frontend; e2e do backend no CI.
- Duas criações simultâneas com o mesmo título: a segunda responde 500 (índice único); tratar como conflito ou tentar de novo.
- Telas próprias de 404 e erro (`not-found.tsx`, `error.tsx`).
- Majors das ferramentas de desenvolvimento do backend (10 alertas moderados).
