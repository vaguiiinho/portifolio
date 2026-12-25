-- Slug público e estável de cada projeto (/projetos/<slug>).
ALTER TABLE "projects" ADD COLUMN "slug" VARCHAR(100);

-- Preenche os projetos existentes a partir do título, sem acentos (mesma regra de ProjectSlug.fromTitle).
UPDATE "projects"
SET "slug" = COALESCE(
  NULLIF(
    TRIM(BOTH '-' FROM LEFT(
      TRIM(BOTH '-' FROM REGEXP_REPLACE(
        LOWER(TRANSLATE(
          "title",
          'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
          'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn'
        )),
        '[^a-z0-9]+', '-', 'g'
      )),
      80
    )),
    ''
  ),
  'projeto'
);

-- Títulos repetidos: o mais antigo fica com o slug limpo e os demais recebem um sufixo derivado do id.
UPDATE "projects" AS p
SET "slug" = p."slug" || '-' || LEFT(MD5(p."id"), 8)
FROM (
  SELECT "id", ROW_NUMBER() OVER (PARTITION BY "slug" ORDER BY "createdAt", "id") AS position
  FROM "projects"
) AS ranked
WHERE ranked."id" = p."id" AND ranked.position > 1;

ALTER TABLE "projects" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");
