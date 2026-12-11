import {it,expect} from 'vitest';
import pg from 'pg';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
it('T038 migración conserva hilo válido, crea uno por caso antiguo y proyecta solo mensajes públicos una vez',async()=>{
 expect(new URL(process.env.DATABASE_URL!).pathname).toMatch(/^\/yachay_test_/);const db=new pg.Client({connectionString:process.env.DATABASE_URL});await db.connect();
 try{
 await db.query('CREATE EXTENSION IF NOT EXISTS vector');const names=(await fs.readdir('prisma/migrations')).sort();const target='20261208000200_atenciones';
 for(const n of names.filter(n=>n<target))await db.query(await fs.readFile('prisma/migrations/'+n+'/migration.sql','utf8'));
 await db.query(`INSERT INTO "User"(id,name,email,"universityCode","passwordHash",role,"updatedAt") VALUES ('s','Estudiante','s@local.invalid','s','fixture','STUDENT',now()),('s2','Otro','s2@local.invalid','s2','fixture','STUDENT',now()),('p','Oficina','p@local.invalid','p','fixture','STAFF',now()); INSERT INTO "Area"(id,name,"contactEmail","updatedAt") VALUES('a','Área','area@local.invalid',now()); INSERT INTO "Conversation"(id,"userId",title,"updatedAt") VALUES ('valid','s','Hilo conservado',now()); INSERT INTO "Ticket"(id,code,"studentId","areaId","sourceConversationId",category,subject,description,"updatedAt") VALUES ('old','O','s','a',null,'GENERAL','Sin hilo','Antes de migrar',now()),('linked','L','s','a','valid','GENERAL','Con hilo','Antes de migrar',now()),('bad','B','s2','a','valid','GENERAL','Vínculo ajeno','Antes de migrar',now()); INSERT INTO "TicketMessage"(id,"ticketId","authorId",message,"isInternal") VALUES ('public','old','p','Respuesta histórica pública',false),('private','old','p','SECRETO_HISTORICO',true),('linked-message','linked','s','Mensaje del estudiante',false);`);
 const sql=await fs.readFile('prisma/migrations/'+target+'/migration.sql','utf8');await db.query(sql);
 const cases=(await db.query('SELECT id,"sourceConversationId" FROM "Ticket" ORDER BY id')).rows;expect(cases).toEqual([{id:'bad',sourceConversationId:'legacy-bad'},{id:'linked',sourceConversationId:'valid'},{id:'old',sourceConversationId:'legacy-old'}]);
 const messages=(await db.query('SELECT role,content,"originKey" FROM "ChatMessage" ORDER BY content')).rows;expect(messages).toHaveLength(2);expect(JSON.stringify(messages)).not.toContain('SECRETO_HISTORICO');expect(messages.some(m=>m.role==='STAFF')).toBe(true);
 await db.query(sql.slice(sql.lastIndexOf('INSERT INTO "ChatMessage"')));expect((await db.query('SELECT count(*) FROM "ChatMessage"')).rows[0].count).toBe('2');
 await expect(db.query('UPDATE "Ticket" SET "sourceConversationId"=\'valid\' WHERE id=\'bad\'')).rejects.toMatchObject({code:'23503'});
 await db.query('UPDATE "Ticket" SET "areaId"=null WHERE id=\'old\'');
 await db.query('CREATE TABLE "AppMigration"(name text PRIMARY KEY,checksum text NOT NULL,"appliedAt" timestamptz NOT NULL DEFAULT now())');
 for(const n of names)await db.query('INSERT INTO "AppMigration"(name,checksum)VALUES($1,$2)',[n,crypto.createHash('sha256').update(await fs.readFile('prisma/migrations/'+n+'/migration.sql','utf8')).digest('hex')]);
 for(const n of names.filter(n=>n>target))await db.query(await fs.readFile('prisma/migrations/'+n+'/migration.sql','utf8'));
 const {migrate}=await import('../db/prisma.js');await migrate();await migrate();expect((await db.query('SELECT count(*) FROM "ChatMessage"')).rows[0].count).toBe('2');
 }finally{await db.end();}
});
