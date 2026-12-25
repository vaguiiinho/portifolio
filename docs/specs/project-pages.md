# Página por projeto (`/projetos/[slug]`)

## Objetivo
Cada case tem um endereço próprio, compartilhável e indexável. Antes, os detalhes só abriam em um modal.

## Regras
- `ProjectSlug` (VO): letras minúsculas, números e hífens; até 100 caracteres.
- O slug nasce do título na criação do projeto. Se já existir, recebe `-2`, `-3`...
- O slug **não muda** quando o título é editado, para não quebrar links compartilhados.
- O slug não é editável no admin nesta versão.

## Contratos
- `FindProjectBySlug`: `{ slug }` → `ProjectResult`; slug inexistente ou malformado → `NotFoundError` (404).
- `GET /projects/slug/:slug` (público). As demais respostas de projeto passam a incluir `slug`.
- Coluna `projects.slug` única e obrigatória; a migração preenche os projetos existentes.

## Critérios de aceite
- `/projetos/<slug>` responde 200 com título, descrição, canonical e imagem de compartilhamento do projeto.
- Slug inexistente responde 404.
- Os cards são links reais; demo e código ficam visíveis sem hover (toque e teclado).
- O sitemap lista os projetos e continua respondendo com a API fora do ar.
- Edição e exclusão de projetos continuam no `/admin`.

## Rollback
A versão 1.0.9 lê e edita projetos com o schema novo, mas não cria: ela não preenche `slug`.
