import 'dotenv/config';
import pg from 'pg';import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';
const runId='yachay_test_upload_'+crypto.randomUUID().replaceAll('-','');
const source=process.env.DATABASE_URL!;const target=new URL(source);target.pathname='/'+runId;
const admin=new URL(source);admin.pathname='/postgres';const conn=new pg.Client({connectionString:admin.toString()});await conn.connect();await conn.query('CREATE DATABASE "'+runId+'"');await conn.end();
const dir=path.resolve('.data',runId),dump=path.resolve('.runtime',runId+'.dump');await fs.mkdir(dir,{recursive:true});
execFileSync('.runtime/postgres/bin/pg_dump.exe',['--format=custom','--file',dump,source],{windowsHide:true});
execFileSync('.runtime/postgres/bin/pg_restore.exe',['--no-owner','--dbname',target.toString(),dump],{windowsHide:true});
const isolated=new pg.Client({connectionString:target.toString()});await isolated.connect();
try{
 const name=(await isolated.query('SELECT current_database() AS name')).rows[0].name;if(name!==runId||!name.startsWith('yachay_test_upload_'))throw new Error('No es base aislada');
 await isolated.query('BEGIN');
 await isolated.query('CREATE TEMP TABLE removed_versions AS SELECT v.id FROM "DocumentVersion" v JOIN "Document" d ON d.id=v."documentId" WHERE d."stableKey" IS DISTINCT FROM \'unsch-fut-bachiller\'');
 // Only this newly created acceptance database is reduced to the existing FUT.
 for(const sql of [
  'DELETE FROM "AnswerCitation" WHERE "documentVersionId" IN (SELECT id FROM removed_versions)',
  'DELETE FROM "PassageValidation" WHERE "generationId" IN (SELECT id FROM "IndexGeneration" WHERE "versionId" IN (SELECT id FROM removed_versions))',
  'DELETE FROM "AutomaticEdition" WHERE "versionId" IN (SELECT id FROM removed_versions)',
  'DELETE FROM "SourceImport" WHERE "versionId" IN (SELECT id FROM removed_versions)',
  'UPDATE "UploadItem" SET "versionId"=NULL WHERE "versionId" IN (SELECT id FROM removed_versions)',
  'DELETE FROM "DocumentChunk" WHERE "documentVersionId" IN (SELECT id FROM removed_versions)',
  'DELETE FROM "ProcessingJob" WHERE "generationId" IN (SELECT id FROM "IndexGeneration" WHERE "versionId" IN (SELECT id FROM removed_versions))',
  'DELETE FROM "DocumentPage" WHERE "generationId" IN (SELECT id FROM "IndexGeneration" WHERE "versionId" IN (SELECT id FROM removed_versions))',
  'DELETE FROM "IndexGeneration" WHERE "versionId" IN (SELECT id FROM removed_versions)',
  'DELETE FROM "DocumentVersion" WHERE id IN (SELECT id FROM removed_versions)',
  'DELETE FROM "Document" WHERE "stableKey" IS DISTINCT FROM \'unsch-fut-bachiller\'',
  'DELETE FROM "OriginalBlob" WHERE id NOT IN (SELECT "originalBlobId" FROM "DocumentVersion" WHERE "originalBlobId" IS NOT NULL)',
  'DELETE FROM "Session"'
 ])await isolated.query(sql);
 const blob=(await isolated.query('SELECT * FROM "OriginalBlob"')).rows[0];const destination=path.join(dir,blob.sha256+'.pdf');await fs.copyFile(blob.storageKey,destination);
 // Relocate a byte-identical backup ONLY inside this guarded, fresh clone.
 await isolated.query('ALTER TABLE "OriginalBlob" DISABLE TRIGGER USER');
 await isolated.query('UPDATE "OriginalBlob" SET "storageKey"=$1',[destination]);
 await isolated.query('ALTER TABLE "OriginalBlob" ENABLE TRIGGER USER');
 await isolated.query('UPDATE "DocumentVersion" SET "filePath"=$1',[destination]);await isolated.query('COMMIT');
 const publications=(await isolated.query('SELECT * FROM "DocumentPublication"')).rows;
 const result={runId,databaseUrl:target.toString(),uploadDir:dir,port:3002,publications,initialDocuments:1,calendarInitiallyAbsent:true};
 await fs.writeFile('.runtime/auto-upload-demo.json',JSON.stringify(result,null,2));await fs.mkdir('evidence/auto-passages/upload',{recursive:true});
 await fs.writeFile('evidence/auto-passages/upload/setup.json',JSON.stringify({...result,databaseUrl:undefined},null,2));console.log(JSON.stringify({runId,port:3002,initialDocuments:1,calendarInitiallyAbsent:true}));
}finally{await isolated.end();}
