-- Preserve IDs while disambiguating historical labels before the unique constraint.
WITH duplicates AS (SELECT id, row_number() OVER(PARTITION BY "documentId",version ORDER BY "createdAt",id) n FROM "DocumentVersion")
UPDATE "DocumentVersion" v SET version=v.version || '-legacy-' || v.id FROM duplicates d WHERE v.id=d.id AND d.n>1;
