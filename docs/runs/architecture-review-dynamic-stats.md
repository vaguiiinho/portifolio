# Run: revisão de arquitetura + métricas dinâmicas

Branch: `refactor/architecture-review-dynamic-stats` · Data: 2026-12-20

## Agentes
- Orquestrador (Opus): diagnóstico, módulo `stats` (backend + frontend), `trust proxy`, integração e2e.
- `backend-dev`: use cases de auth/config/contact/projects sem NestJS, erros de domínio, lint/typecheck, `architecture.spec`.
- `reviewer`: rodada única, aprovado sem 🔴. Aplicado: linha singleton de stats criada na migração.

## Diagnóstico
- "Cases publicados" e "Visitas rastreadas" eram estáticos: `stats.projectsCount`/`visitors` só mudavam via `PUT /stats` (admin), e nada os incrementava. Com a API fora do ar, o hero mostrava números inventados ("50+ projetos", "30+ clientes").
- Todos os use cases importavam `@nestjs/common`, violando o isolamento da camada de aplicação.
- Sem `trust proxy` atrás do nginx, o rate limit (login/contato) era global para todos os usuários.
- Incremento de eventos fazia read-modify-write (perdia contagens sob concorrência).

## Decisões / divergências aceitas
- `projectsCount` é derivado de `projects` (porta `IPublishedProjectsCounter`); a coluna foi removida (migração `20261220120000_derive_stats_projects_count`).
- Visitas: `POST /stats/visits` (204, rate limit 10/min/IP), 1 por sessão do navegador, sem contar `/admin` e `/login`.
- `POST /stats/events` passou a responder 204 sem payload (antes devolvia todas as métricas).
- `UniqueEntityId` (UUID v4) **não** foi introduzido: linhas antigas podem ter ids `cuid` (default do schema); validação estrita quebraria a leitura. Follow-up.
- "Project not found" em update/delete passou de 500 para 404.

## Follow-ups
- Erros de validação de domínio (`Error` puro) viram 500; criar `DomainValidationError` → 400 (DTOs já barram hoje).
- Visitas podem ser infladas em até 10/min/IP; rate limit em memória, por instância e sem limpeza.
- "Cases publicados" conta todos os projetos; se surgir rascunho/publicado, filtrar no contador.
- `UniqueEntityId` com estratégia para ids legados.
- `docker-compose.prod.yml` publica o Postgres em `5432` no host.
- `test/app.e2e-spec.ts` exige banco real (scaffold "Hello World"); remover ou mover para testcontainers.
- CI do backend não roda `lint`/`typecheck`/e2e; cobertura global baixa (~22%, inclui código gerado).
- "Anos de experiência" ainda é uma constante no frontend; mover para `Config`.

## Estado final
- Backend: `npm test` 38 suítes / 144 testes PASS · `typecheck` PASS · `eslint` PASS · `build` PASS · e2e auth 11/11 PASS.
- Frontend: `lint` PASS · `tsc` PASS · `build` PASS.
