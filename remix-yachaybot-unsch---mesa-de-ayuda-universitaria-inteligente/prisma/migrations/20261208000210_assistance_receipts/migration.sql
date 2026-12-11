ALTER TABLE "Ticket" ADD COLUMN revision integer NOT NULL DEFAULT 0;
CREATE TABLE "CaseMutationReceipt"(id text PRIMARY KEY,"actorId" text NOT NULL REFERENCES "User"(id),"requestId" text NOT NULL,fingerprint text NOT NULL,result jsonb NOT NULL,UNIQUE("actorId","requestId"));
