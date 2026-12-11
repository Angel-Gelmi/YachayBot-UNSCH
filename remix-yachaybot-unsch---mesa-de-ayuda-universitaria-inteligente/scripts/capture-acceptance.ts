import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
import {verifySources} from '../server/documents/bootstrap.js';
import {config,capabilities} from '../server/config.js';
await initDatabase();
try{
 const documents=await prisma.document.findMany({where:{corpusKind:'OFFICIAL'},include:{versions:{include:{originalBlob:true,generations:{include:{pages:true}}}}},orderBy:{createdAt:'asc'}});
 const executions=await prisma.ragExecution.findMany({orderBy:{evaluatedAt:'desc'},take:12});
 const evidence={runId:'first-increment-'+crypto.randomUUID(),checkedAt:new Date().toISOString(),node:process.version,corpusKind:config.corpusKind,embeddingIdentity:config.embeddingIdentity,generationMode:config.geminiApiKey?'GEMINI':'EXTRACTIVE',capabilities:capabilities(),stored:await verifySources(true),
 documents:documents.map(d=>({id:d.id,title:d.title,stableKey:d.stableKey,versions:d.versions.map(v=>({id:v.id,label:v.version,sha256:v.originalBlob?.sha256,bytes:v.originalBlob?.byteLength,sourceUrl:v.sourceUrl,scope:v.scope,effectiveFrom:v.effectiveFrom,effectiveUntil:v.effectiveUntil,validityBasis:v.validityBasis,provenanceStatus:v.provenanceStatus,provenanceReviewedAt:v.provenanceReviewedAt,publicationStatus:v.publicationStatus,revision:v.revision,generations:v.generations.map(g=>({id:g.id,sequence:g.sequence,status:g.status,model:g.embeddingIdentity,total:g.pagesTotal,digital:g.pages.filter(p=>p.extractionStatus==='DIGITAL_EXTRACTED').length,ocr:g.pages.filter(p=>p.extractionStatus==='OCR_REQUIRED').length,pages:g.pages.map(p=>({physicalPage:p.physicalPage,extractionStatus:p.extractionStatus,reviewStatus:p.reviewStatus,reviewReason:p.reviewReason}))}))}))})),executions,
 citations:await prisma.answerCitation.findMany({orderBy:{message:{createdAt:'desc'}},take:12,select:{id:true,messageId:true,claimId:true,documentVersionId:true,pageStart:true,sectionTitle:true,excerpt:true,sha256:true,generationId:true,sourceUrlSnapshot:true,titleSnapshot:true,versionSnapshot:true}})};
 await fs.mkdir('evidence/first-increment',{recursive:true});await fs.writeFile('evidence/first-increment/runtime.json',JSON.stringify(evidence,null,2));console.log(JSON.stringify({runId:evidence.runId,stored:evidence.stored.every(r=>r.ok),documents:documents.length}));
}finally{await closeDatabase();}
