import {beforeAll,describe,expect,it} from 'vitest';
import pg from 'pg';
import fs from 'node:fs/promises';
import {initDatabase,prisma,closeDatabase} from '../db/prisma.js';
describe('Migración de copia heredada sobre PostgreSQL',()=>{
 beforeAll(async()=>{
  const db=new pg.Client({connectionString:process.env.DATABASE_URL,options:'-c timezone=UTC'});await db.connect();
  await db.query('CREATE EXTENSION IF NOT EXISTS vector');await db.query(await fs.readFile('prisma/migrations/20260318000000_init/migration.sql','utf8'));
  await db.query(`INSERT INTO "User"(id,name,email,"universityCode","passwordHash",role,"updatedAt") VALUES ('legacy-user','Legacy','legacy@test.invalid','LEGACY','unused','STUDENT',now());
  INSERT INTO "Document"(id,title,category,"updatedAt") VALUES ('legacy-doc','Demo antigua','FORM',now());
  INSERT INTO "DocumentVersion"(id,"documentId",version,"filePath","fileName","mimeType","fileSize","uploadedById") VALUES ('legacy-v1','legacy-doc','v1','unavailable.pdf','old.pdf','application/pdf',1,'legacy-user'),('legacy-v2','legacy-doc','v1','unavailable2.pdf','old.pdf','application/pdf',1,'legacy-user');
  INSERT INTO "DocumentChunk"(id,"documentVersionId","chunkIndex",content,"pageStart","pageEnd") VALUES ('legacy-chunk','legacy-v1',0,'Demo antigua',1,1);
  INSERT INTO "Conversation"(id,"userId",title,"updatedAt") VALUES ('legacy-conv','legacy-user','Consulta previa',now());
  INSERT INTO "ChatMessage"(id,"conversationId",role,content,"followUpQuestions") VALUES ('legacy-message','legacy-conv','ASSISTANT','Respuesta previa','{}');
  INSERT INTO "AnswerCitation"(id,"messageId","documentVersionId","documentChunkId","pageStart","pageEnd",excerpt,position) VALUES ('legacy-cite','legacy-message','legacy-v1','legacy-chunk',1,1,'Demo antigua',1);`);
  await db.end();await initDatabase();
 });
 it('conserva IDs, usuarios, mensajes y citas; excluye demo y rotula historia no verificada',async()=>{
  expect((await prisma.user.findUniqueOrThrow({where:{id:'legacy-user'}})).email).toBe('legacy@test.invalid');
  expect(await prisma.documentVersion.count()).toBe(2);expect((await prisma.document.findUniqueOrThrow({where:{id:'legacy-doc'}})).corpusKind).toBe('TEST');
  expect((await prisma.chatMessage.findUniqueOrThrow({where:{id:'legacy-message'}})).content).toBe('Respuesta previa');expect((await prisma.answerCitation.findUniqueOrThrow({where:{id:'legacy-cite'}})).evidenceStatus).toBe('HISTORICAL_UNVERIFIED');
  expect((await prisma.documentVersion.findUniqueOrThrow({where:{id:'legacy-v2'}})).version).toContain('legacy');
 });
 it('reinicio y segunda ejecución conservan datos',async()=>{
  const before=await prisma.answerCitation.findMany();await closeDatabase();await initDatabase();expect(await prisma.answerCitation.findMany()).toEqual(before);
  const migrations=await prisma.$queryRawUnsafe<any[]>('SELECT name FROM "AppMigration"');expect(new Set(migrations.map(m=>m.name)).size).toBe(migrations.length);
 });
});
