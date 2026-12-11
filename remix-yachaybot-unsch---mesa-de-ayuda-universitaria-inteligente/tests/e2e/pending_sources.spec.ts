import {test,expect} from '@playwright/test';
import {login} from './helpers';
import fs from 'node:fs/promises';
const examples=[
 {key:'unsch-tupa-2026',page:11,passage:'Información por Correo Electrónico — Monto - S/ 0.00',questions:['¿Cuánto pago para que me manden por correo electrónico la información pública que solicité a la UNSCH?','Quiero pedir información pública de la universidad por email, ¿me cobran por enviármela?']},
 {key:'unsch-calendario-presencial-2026-ii',page:3,passage:'10 AL 11 DE AGOSTO DEL 2026 | Matrícula regular',questions:['¿Qué días son las matrículas regulares del semestre presencial 2026-II?','Estoy en presencial, ¿cuándo me toca matricularme de forma regular para 2026-II?']},
];
test('TUPA y calendario: dos paráfrasis por fuente pendiente excluidas del portal',async({page})=>{
 const records:any[]=[];await login(page,'administrador');
 const docs=(await(await page.request.get('/api/admin/documents')).json()).data;
 for(const e of examples){
  const v=docs.find((d:any)=>d.stableKey===e.key).versions[0];
  expect(v.availableForChat).toBe(false);expect(v.generation.reviewed).toBe(0);
  await page.goto('/admin/documentos/'+v.id+'?page='+e.page);
  await expect(page.getByLabel('Página física',{exact:true})).toHaveValue(String(e.page));
  await expect(page.locator('.pdf-frame [role=status]')).toHaveCount(0);await expect(page.locator('.pdf-frame canvas')).toBeVisible();
  await page.screenshot({path:'evidence/second-increment/original-'+e.key+'.png',fullPage:true});
  records.push({...e,versionId:v.id,version:v.version,sha256:v.sha256,originalOpened:true,originalUrl:v.originalUrl+'#page='+e.page,expectedAfterHumanReview:e.passage,positiveRagTest:'PENDING: revisión integral, metadatos y publicación',observations:[]});
 }
 await page.getByRole('button',{name:'Cerrar sesión'}).click();await login(page);
 for(const record of records)for(const question of record.questions){
  await page.goto('/app/chat');await page.getByLabel('Tu pregunta',{exact:true}).fill(question);
  const response=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().includes('/api/'));
  await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();await response;
  await expect(page.getByText('Información insuficiente',{exact:true})).toBeVisible({timeout:90000});
  await expect(page.getByRole('button',{name:/Abrir cita/})).toHaveCount(0);
  const answer=await page.locator('.answer-content').last().innerText();
  expect(await page.locator('.chat-message').last().innerText()).toContain('Mis consultas');
  record.observations.push({question,answer,citations:[],expected:'NO_EVIDENCE; fuente pendiente excluida',result:'PASS',conversationUrl:page.url()});
 }
 await fs.writeFile('evidence/second-increment/pending-paraphrases.json',JSON.stringify({at:new Date(),records},null,2));
});
