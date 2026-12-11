ALTER TABLE "DocumentVersion" ADD COLUMN "scopeDetails" JSONB;
ALTER TABLE "Ticket" ADD COLUMN "topicKey" TEXT, ADD COLUMN "assistanceOriginMessageId" TEXT;
ALTER TABLE "AnswerCitation" ADD COLUMN "evidenceStatus" TEXT NOT NULL DEFAULT 'VERIFIED';
UPDATE "AnswerCitation" SET "evidenceStatus"='HISTORICAL_UNVERIFIED' WHERE "originalBlobId" IS NULL;
ALTER TABLE "DocumentPage" ADD CONSTRAINT "positive_physical_page" CHECK("physicalPage">0);
ALTER TABLE "IndexGeneration" ADD CONSTRAINT "positive_sequence" CHECK(sequence>0);
CREATE FUNCTION preserve_original_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.sha256<>OLD.sha256 OR NEW."byteLength"<>OLD."byteLength" OR NEW."storageKey"<>OLD."storageKey" THEN RAISE EXCEPTION 'Original identity is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER immutable_original BEFORE UPDATE ON "OriginalBlob" FOR EACH ROW EXECUTE FUNCTION preserve_original_identity();
