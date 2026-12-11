-- CreateEnum
CREATE TYPE "ProvenanceStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "corpusKind" TEXT NOT NULL DEFAULT 'TEST',
ADD COLUMN     "issuer" TEXT,
ADD COLUMN     "stableKey" TEXT;

-- AlterTable
ALTER TABLE "DocumentVersion" ADD COLUMN     "officialPublicationUrl" TEXT,
ADD COLUMN     "originalBlobId" TEXT,
ADD COLUMN     "provenanceReviewedAt" TIMESTAMP(3),
ADD COLUMN     "provenanceReviewedBy" TEXT,
ADD COLUMN     "provenanceStatus" "ProvenanceStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "publicationStatus" TEXT NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "publishedBy" TEXT,
ADD COLUMN     "revision" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "scope" TEXT NOT NULL DEFAULT 'UNVERIFIED',
ADD COLUMN     "sourceUrl" TEXT,
ADD COLUMN     "validityBasis" TEXT,
ALTER COLUMN "effectiveFrom" DROP NOT NULL,
ALTER COLUMN "effectiveFrom" DROP DEFAULT;

-- AlterTable
ALTER TABLE "DocumentChunk" ADD COLUMN     "embeddingIdentity" TEXT,
ADD COLUMN     "endOffset" INTEGER,
ADD COLUMN     "generationId" TEXT,
ADD COLUMN     "pageId" TEXT,
ADD COLUMN     "startOffset" INTEGER;

-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "archivedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ChatMessage" ADD COLUMN     "answerStatus" TEXT,
ADD COLUMN     "executionId" TEXT,
ADD COLUMN     "requestId" TEXT;

-- AlterTable
ALTER TABLE "AnswerCitation" ADD COLUMN     "claimId" TEXT,
ADD COLUMN     "endOffset" INTEGER,
ADD COLUMN     "generationId" TEXT,
ADD COLUMN     "originalBlobId" TEXT,
ADD COLUMN     "pageId" TEXT,
ADD COLUMN     "sha256" TEXT,
ADD COLUMN     "sourceUrlSnapshot" TEXT,
ADD COLUMN     "startOffset" INTEGER,
ADD COLUMN     "titleSnapshot" TEXT,
ADD COLUMN     "versionSnapshot" TEXT;

-- CreateTable
CREATE TABLE "OriginalBlob" (
    "id" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "byteLength" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "physicalPageCount" INTEGER NOT NULL,
    "integrityStatus" TEXT NOT NULL DEFAULT 'OK',

    CONSTRAINT "OriginalBlob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IndexGeneration" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "extractorVersion" TEXT NOT NULL DEFAULT 'pdfjs',
    "embeddingIdentity" TEXT NOT NULL,
    "dimensions" INTEGER NOT NULL DEFAULT 768,
    "pagesTotal" INTEGER NOT NULL,
    "textRevisionHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readyAt" TIMESTAMP(3),

    CONSTRAINT "IndexGeneration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentPage" (
    "id" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "physicalPage" INTEGER NOT NULL,
    "printedLabel" TEXT,
    "width" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "height" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rotation" INTEGER NOT NULL DEFAULT 0,
    "rawText" TEXT NOT NULL DEFAULT '',
    "reviewedText" TEXT,
    "textHash" TEXT,
    "wordBoxes" JSONB,
    "structuredRows" JSONB,
    "extractionMethod" TEXT,
    "extractionStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "error" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewReason" TEXT,
    "revision" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DocumentPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentPublication" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "activatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activatedBy" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,

    CONSTRAINT "DocumentPublication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessingJob" (
    "id" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "attempt" INTEGER NOT NULL DEFAULT 0,
    "leaseOwner" TEXT,
    "leaseExpiresAt" TIMESTAMP(3),
    "heartbeatAt" TIMESTAMP(3),
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcessingJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadBatch" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadItem" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "clientItemId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "expectedBytes" INTEGER NOT NULL,
    "requestedMetadata" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'WAITING',
    "versionId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "requestFingerprint" TEXT,
    "receivedAt" TIMESTAMP(3),
    "errorCode" TEXT,
    "errorDetail" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UploadItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceImport" (
    "id" TEXT NOT NULL,
    "manifestKey" TEXT NOT NULL,
    "expectedHash" TEXT NOT NULL,
    "versionId" TEXT,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SourceImport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnswerClaim" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "supported" BOOLEAN NOT NULL,

    CONSTRAINT "AnswerClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RagExecution" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "corpusKind" TEXT NOT NULL,
    "evaluatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "scope" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "retrieved" JSONB NOT NULL,
    "resultStatus" TEXT NOT NULL,
    "details" JSONB NOT NULL,

    CONSTRAINT "RagExecution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Outbox" (
    "id" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveredAt" TIMESTAMP(3),

    CONSTRAINT "Outbox_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OriginalBlob_sha256_key" ON "OriginalBlob"("sha256");

-- CreateIndex
CREATE UNIQUE INDEX "OriginalBlob_storageKey_key" ON "OriginalBlob"("storageKey");

-- CreateIndex
CREATE UNIQUE INDEX "IndexGeneration_versionId_sequence_key" ON "IndexGeneration"("versionId", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentPage_generationId_physicalPage_key" ON "DocumentPage"("generationId", "physicalPage");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentPublication_idempotencyKey_key" ON "DocumentPublication"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentPublication_documentId_scopeKey_key" ON "DocumentPublication"("documentId", "scopeKey");

-- CreateIndex
CREATE UNIQUE INDEX "ProcessingJob_generationId_key" ON "ProcessingJob"("generationId");

-- CreateIndex
CREATE UNIQUE INDEX "UploadItem_actorId_idempotencyKey_key" ON "UploadItem"("actorId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "UploadItem_batchId_clientItemId_key" ON "UploadItem"("batchId", "clientItemId");

-- CreateIndex
CREATE UNIQUE INDEX "SourceImport_manifestKey_expectedHash_key" ON "SourceImport"("manifestKey", "expectedHash");

-- CreateIndex
CREATE UNIQUE INDEX "Document_stableKey_key" ON "Document"("stableKey");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentVersion_documentId_version_key" ON "DocumentVersion"("documentId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "ChatMessage_conversationId_requestId_role_key" ON "ChatMessage"("conversationId", "requestId", "role");

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_originalBlobId_fkey" FOREIGN KEY ("originalBlobId") REFERENCES "OriginalBlob"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentChunk" ADD CONSTRAINT "DocumentChunk_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "IndexGeneration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentChunk" ADD CONSTRAINT "DocumentChunk_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "DocumentPage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnswerCitation" ADD CONSTRAINT "AnswerCitation_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "AnswerClaim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IndexGeneration" ADD CONSTRAINT "IndexGeneration_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentPage" ADD CONSTRAINT "DocumentPage_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "IndexGeneration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentPublication" ADD CONSTRAINT "DocumentPublication_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentPublication" ADD CONSTRAINT "DocumentPublication_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "IndexGeneration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcessingJob" ADD CONSTRAINT "ProcessingJob_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "IndexGeneration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadItem" ADD CONSTRAINT "UploadItem_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "UploadBatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadItem" ADD CONSTRAINT "UploadItem_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourceImport" ADD CONSTRAINT "SourceImport_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnswerClaim" ADD CONSTRAINT "AnswerClaim_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "ChatMessage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
