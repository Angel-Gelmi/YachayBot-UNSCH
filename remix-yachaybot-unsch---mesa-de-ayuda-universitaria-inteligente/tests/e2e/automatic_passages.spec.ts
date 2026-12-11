import {test,expect} from '@playwright/test';import fs from 'node:fs/promises';import crypto from 'node:crypto';import {login} from './helpers';import {positiveCases} from './auto_cases';
test('CR-002 diez respuestas y diez originales desde portal, más duda/ausencia/parcialidad',async({page})=>{
 test.skip(process.env.AUTO_PASSAGES_ACCEPTANCE!=='1','Requiere cinco originales procesados');test.setTimeout(600000);await page.setViewportSize({width:1440,height:1100});await login(page);
 const dir=process.env.CORPUS_EVIDENCE_DIR||'evidence/auto-passages/browser';await fs.mkdir(dir,{recursive:true});const results:any[]=[];const external:string[]=[];page.on('request',r=>{if(!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/))external.push(r.url());});
 for(const c of positiveCases){
  await page.goto('/app/chat');await page.getByLabel('Tu pregunta',{exact:true}).fill(c.question);
  const response=page.waitForResponse(r=>r.url().endsWith('/api/chat/query')&&r.request().method()==='POST');await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();const body=(await(await response).json()).data;const a=body.assistantMessage;
  results.push({...c,observed:a.content,status:a.answerStatus,citations:a.citations,conversationUrl:page.url()});await fs.writeFile(dir+'/results.json',JSON.stringify({results,externalBrowserRequests:external},null,2));
  expect(a.content.toLowerCase()).toContain(c.expected.toLowerCase());expect(a.citations.length).toBeGreaterThan(0);expect(a.citations[0].pageStart).toBe(c.page);expect(a.citations[0].titleSnapshot).toBe(c.document);
  await page.getByRole('button',{name:/Abrir cita/}).first().click();await expect(page.getByRole('dialog')).toBeVisible();const canvas=page.locator('.pdf-frame canvas');await expect(canvas).toBeVisible();await expect.poll(async()=>canvas.evaluate((el:any)=>el.height),{timeout:60000}).toBeGreaterThan(300);await expect(page.locator('.pdf-frame [role=status]')).toHaveCount(0);await expect(page.locator('.pdf-frame [role=alert]')).toHaveCount(0);
  const cite=(await(await page.request.get('/api/citations/'+a.citations[0].id)).json()).data;const original=await page.request.get(cite.originalUrl);expect(original.status()).toBe(200);expect(crypto.createHash('sha256').update(await original.body()).digest('hex')).toBe(cite.sha256);
  await expect(page.locator('.pdf-frame')).toHaveAttribute('data-render-state','READY');results[results.length-1].opened={page:cite.physicalPage,version:cite.version,sha256:cite.sha256,quote:cite.quote,rendered:true};await page.screenshot({path:dir+'/'+c.key+'.png',fullPage:true});await fs.writeFile(dir+'/results.json',JSON.stringify({results,externalBrowserRequests:external},null,2));
 }
 const difficult=[
  {key:'ambigua',q:'Según el calendario presencial 2026-II, ¿qué fechas indica para las solicitudes de exoneración?',expected:'sin conector',status:'NO_EVIDENCE'},
  {key:'sin-cobertura',q:'¿Cuál es el estado de mi expediente de bachiller?',expected:'No hay evidencia suficiente',status:'NO_EVIDENCE'},
  {key:'parcial',q:'¿Cuántas fotos pide el FUT de bachiller y cuánto cuesta tomarlas en un local?',expected:'queda por confirmar',status:'PARTIAL'},
  {key:'vigencia',q:'¿Qué regla del calendario está vigente hoy para la matrícula extemporánea?',expected:'vigente y aplicable',status:'NO_EVIDENCE'},
 ];
 const hard:any[]=[];for(const c of difficult){await page.goto('/app/chat');await page.getByLabel('Tu pregunta',{exact:true}).fill(c.q);const wait=page.waitForResponse(r=>r.url().endsWith('/api/chat/query')&&r.request().method()==='POST');await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();const a=(await(await wait).json()).data.assistantMessage;hard.push({...c,observed:a.content,actualStatus:a.answerStatus,citations:a.citations});await fs.writeFile(dir+'/difficult.json',JSON.stringify(hard,null,2));expect(a.content).toContain(c.expected);expect(a.answerStatus).toBe(c.status);await page.screenshot({path:dir+'/'+c.key+'.png',fullPage:true});}
});
