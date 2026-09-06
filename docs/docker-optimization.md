# Docker Optimization

## Estado anterior

Projeto convencional com frontend Next.js, backend NestJS/Prisma, PostgreSQL 17 Alpine e Nginx. O Web copiava `.next` e todo `node_modules`; a API copiava dependências de desenvolvimento. Os containers usavam nomes genéricos e o banco publicava 5432.

Baseline reconstruído: Web 1,06 GB e API 1,01 GB.

## Problemas encontrados

- Next.js sem standalone e runtime com devDependencies. Impacto alto em disco/build; risco baixo.
- API com 965 pacotes de build no runtime e pacote `npm` duplicado como dependência. Impacto alto em disco e superfície; risco médio.
- Web/API como root. Impacto de segurança; risco médio na API por uploads.
- Postgres publicado e nomes `nginx`, `web`, `api`, `postgres` incompatíveis com múltiplos projetos no mesmo host. Impacto alto de segurança/operação; risco baixo.
- Sem limites e rotação. Impacto em estabilidade/disco; risco baixo.
- Migration e seed executados em todo startup. O seed do administrador usa upsert e é necessário à demonstração; foi preservado, com custo de scrypt no startup documentado.

## Alterações realizadas

Standalone no Web, dependências somente de produção na API, remoção do pacote `npm` redundante, `USER node`, permissões do volume de upload, nomes `portfolio-*`, banco sem porta pública, limites e logs rotacionados.

## Dockerfiles

O Web copia apenas standalone, static, public e healthcheck. A API separa dependencies/build/production-dependencies/runtime e mantém somente `dist`, Prisma, migrations, seed e healthcheck. Histórico final: 20 layers Web e 21 API.

## Docker Compose

Quatro containers. O bind existente `/postgres-data` foi mantido para evitar migração ou perda de dados. A declaração de volume nomeado que não era usada foi removida.

## CPU e memória

| Container | RAM observada em idle | Limite RAM | CPU limite | Heap Node |
| --- | ---: | ---: | ---: | ---: |
| Web | 52,0 MiB | 320 MiB | 0,50 | 224 MiB |
| API | 63,1 MiB | 300 MiB | 0,50 | 192 MiB |
| Postgres | 23,3 MiB | 320 MiB | 0,50 | n/a |
| Nginx | 7,0 MiB | 64 MiB | 0,25 | n/a |

## Next.js

`output: "standalone"` foi habilitado e o servidor standalone respondeu pelo Nginx.

## Node/NestJS

A API instalou 229 pacotes de produção em vez de transportar os 965 pacotes do estágio de build. TypeScript, Nest CLI, Jest, ESLint e testes não entram no runtime.

## Prisma

Prisma 7, client gerado em caminho customizado, migrations e seed foram validados. O seed idempotente permanece no startup para preparar o administrador.

## Workers

Não há worker neste projeto.

## Logs

Todos os serviços usam `json-file`, 10 MB por arquivo e três arquivos.

## Healthchecks

Web, API e Postgres ficaram saudáveis; `/` e `/api/health` responderam via Nginx.

## Segurança

Web/API usam `node`; Postgres não publica 5432; nomes não colidem. Secrets continuam fora das imagens por `.dockerignore` e `env_file`.

## ARM64

Status: **SIM**, com validação nativa pendente. Node 22 Alpine, Postgres 17 Alpine e Nginx têm manifests arm64. O Prisma é gerado na arquitetura do build e não há binding nativo adicional identificado.

## Imagens

| Serviço | Antes | Depois | Redução |
| --- | ---: | ---: | ---: |
| Web | 1,06 GB | 306 MB | 71,1% |
| API | 1,01 GB | 731 MB | 27,6% |

Conteúdo OCI final: Web 73,8 MB e API 156,8 MB.

## Resultado do build

Compose config, builds, migration, seed, healthchecks, rotas HTTP, usuário e logs foram validados. Sem OOM/restart.

## Pontos pendentes

- Separar seed do startup se houver um processo de bootstrap/deploy confiável.
- Considerar Nginx global para eliminar proxies duplicados.
- Tratar as vulnerabilidades reportadas por `npm audit` em tarefa separada e testada.
