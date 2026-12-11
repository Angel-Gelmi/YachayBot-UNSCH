CREATE TABLE "AutomaticEdition" (
 "generationId" text PRIMARY KEY REFERENCES "IndexGeneration"(id) ON DELETE RESTRICT,
 "versionId" text NOT NULL REFERENCES "DocumentVersion"(id) ON DELETE RESTRICT,
 status text NOT NULL DEFAULT 'VALIDATING', method text NOT NULL,
 "systemActor" text NOT NULL DEFAULT 'SYSTEM_PASSAGE_VALIDATOR',
 provenance jsonb NOT NULL DEFAULT '{}', "pagesClassified" integer NOT NULL DEFAULT 0,
 "createdAt" timestamptz NOT NULL DEFAULT now(), "completedAt" timestamptz,
 error text
);
CREATE TABLE "PassageValidation" (
 id text PRIMARY KEY, "generationId" text NOT NULL REFERENCES "AutomaticEdition"("generationId") ON DELETE RESTRICT,
 "pageId" text NOT NULL REFERENCES "DocumentPage"(id) ON DELETE RESTRICT,
 "physicalPage" integer NOT NULL, "cacheKey" text NOT NULL UNIQUE,
 "sourceHash" text NOT NULL, content text NOT NULL, context text NOT NULL DEFAULT '', section text,
 boxes jsonb NOT NULL DEFAULT '[]', status text NOT NULL CHECK(status IN ('AUTO_VALIDATED','DOUBTFUL','HUMAN_HISTORICAL','EXCLUDED')),
 reason text NOT NULL, method text NOT NULL, "systemActor" text NOT NULL,
 evidence jsonb NOT NULL DEFAULT '{}', "chunkId" text UNIQUE REFERENCES "DocumentChunk"(id) ON DELETE RESTRICT,
 "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "PassageValidation_generation_status" ON "PassageValidation"("generationId",status);
CREATE INDEX "AutomaticEdition_version" ON "AutomaticEdition"("versionId");
