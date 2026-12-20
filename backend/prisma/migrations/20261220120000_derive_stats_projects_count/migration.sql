-- "Cases publicados" is now derived from the projects table at read time.
ALTER TABLE "stats" DROP COLUMN "projectsCount";

-- Guarantee the singleton row so concurrent first increments never race on insert.
INSERT INTO "stats" ("id", "visitors", "events", "updatedAt")
VALUES ('1', 0, '{}', NOW())
ON CONFLICT ("id") DO NOTHING;
