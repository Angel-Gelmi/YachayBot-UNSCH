ALTER TABLE "IndexGeneration" ADD COLUMN "basePublicationRevision" integer NOT NULL DEFAULT 0;
ALTER TABLE "IndexGeneration" ADD COLUMN "reviewedVersionRevision" integer NOT NULL DEFAULT 0;
UPDATE "IndexGeneration" g SET "reviewedVersionRevision"=v.revision FROM "DocumentVersion" v WHERE g."versionId"=v.id;
CREATE TABLE "PublicationReceipt" (
 id text PRIMARY KEY, "idempotencyKey" text NOT NULL UNIQUE, "actorId" text NOT NULL,
 "versionId" text NOT NULL REFERENCES "DocumentVersion"(id) ON DELETE RESTRICT,
 "generationId" text NOT NULL REFERENCES "IndexGeneration"(id) ON DELETE RESTRICT,
 "publicationId" text NOT NULL, "publicationRevision" integer NOT NULL,
 "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "PublicationReceipt" (id,"idempotencyKey","actorId","versionId","generationId","publicationId","publicationRevision")
SELECT id,"idempotencyKey","activatedBy","versionId","generationId",id,revision FROM "DocumentPublication";
