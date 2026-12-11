-- Additive migration: preserve immutable documents, citations and historical cases.
ALTER TYPE "MessageRole" RENAME TO "MessageRole_old";
CREATE TYPE "MessageRole" AS ENUM ('USER','ASSISTANT','SYSTEM','STAFF');
ALTER TABLE "ChatMessage" ALTER COLUMN role TYPE "MessageRole" USING role::text::"MessageRole";
DROP TYPE "MessageRole_old";
ALTER TABLE "Ticket" ALTER COLUMN "areaId" DROP NOT NULL;
ALTER TABLE "Ticket" ADD COLUMN "evidenceContext" jsonb;
ALTER TABLE "ChatMessage" ADD COLUMN "originKey" text UNIQUE, ADD COLUMN "authorName" text, ADD COLUMN "officeName" text, ADD COLUMN "evidenceContext" jsonb;
ALTER TABLE "Notification" ADD COLUMN "originKey" text UNIQUE;
CREATE TABLE "AssistanceRequest" ("id" text PRIMARY KEY,"studentId" text NOT NULL REFERENCES "User"(id),"requestKey" text NOT NULL,"fingerprint" text NOT NULL,"ticketId" text NOT NULL REFERENCES "Ticket"(id), UNIQUE("studentId","requestKey"));
INSERT INTO "Conversation" (id,"userId",title,category,"createdAt","updatedAt")
SELECT 'legacy-'||t.id,t."studentId",t.subject,t.category,t."createdAt",t."updatedAt" FROM "Ticket" t
WHERE NOT EXISTS (SELECT 1 FROM "Conversation" c WHERE c.id=t."sourceConversationId" AND c."userId"=t."studentId") ON CONFLICT DO NOTHING;
UPDATE "Ticket" t SET "sourceConversationId"='legacy-'||t.id WHERE NOT EXISTS(SELECT 1 FROM "Conversation" c WHERE c.id=t."sourceConversationId" AND c."userId"=t."studentId");
UPDATE "Ticket" SET "topicKey"='legacy:'||id WHERE "topicKey" IS NULL;
WITH duplicates AS (SELECT id,row_number() OVER(PARTITION BY "studentId","sourceConversationId","topicKey" ORDER BY "createdAt",id) n FROM "Ticket" WHERE status<>'CLOSED')
UPDATE "Ticket" t SET "topicKey"=t."topicKey"||':legacy:'||t.id FROM duplicates d WHERE d.id=t.id AND d.n>1;
CREATE UNIQUE INDEX "Ticket_one_open_topic" ON "Ticket"("studentId","sourceConversationId","topicKey") WHERE status<>'CLOSED';
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_id_userId_key" UNIQUE(id,"userId");
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_conversation_owner_fkey" FOREIGN KEY("sourceConversationId","studentId") REFERENCES "Conversation"(id,"userId") ON DELETE RESTRICT;
INSERT INTO "ChatMessage"(id,"conversationId",role,content,"followUpQuestions","createdAt","originKey","authorName","officeName")
SELECT 'public-'||m.id,t."sourceConversationId",CASE WHEN u.role='STUDENT' THEN 'USER'::"MessageRole" ELSE 'STAFF'::"MessageRole" END,m.message,ARRAY[]::text[],m."createdAt",'ticket-message:'||m.id,u.name,a.name
FROM "TicketMessage" m JOIN "Ticket" t ON t.id=m."ticketId" JOIN "User" u ON u.id=m."authorId" LEFT JOIN "Area" a ON a.id=t."areaId" WHERE NOT m."isInternal" ON CONFLICT("originKey") DO NOTHING;
