import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {login} from './helpers';

test('Cloudflare HTTPS: sesión, respuesta FUT, cita y límites de evidencia',async({page,baseURL})=>{
 test.skip(process.env.PUBLIC_TUNNEL_ACCEPTANCE!=='1','Requiere túnel público autorizado');
 test.setTimeout(240000);expect(baseURL).toMatch(/^https:\/\//);
 const dir=process.env.EVIDENCE_DIR||'evidence/deployment/browser';await fs.mkdir(dir,{recursive:true});
 await page.setViewportSize({width:1440,height:1100});await login(page);
 const cookies=await page.context().cookies();const session=cookies.find(c=>c.name==='yachay_session');expect(session?.secure).toBe(true);expect(session?.httpOnly).toBe(true);
 await page.goto('/app/chat');await page.getByLabel('Tu pregunta',{exact:true}).fill('¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?');
 const pending=page.waitForResponse(r=>r.url().endsWith('/api/chat/query')&&r.request().method()==='POST');await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();
 const response=await pending;expect(response.status()).toBe(200);const a=(await response.json()).data.assistantMessage;
 expect(a.content).toContain('Cuatro fotografías tamaño pasaporte');expect(a.suggestCreateTicket).toBe(false);
 await page.getByRole('button',{name:/Abrir cita FUT de bachiller, página 1, Inciso d/}).first().click();
 await expect(page.locator('.pdf-frame')).toHaveAttribute('data-render-state','READY',{timeout:90000});
 await expect(page.getByText('Página física 1 · Inciso d',{exact:true})).toBeVisible();
 await page.screenshot({path:dir+'/public-fut-citation.png',fullPage:true});
 const cite=(await(await page.request.get('/api/citations/'+a.citations[0].id)).json()).data;
 const original=await page.request.get(cite.originalUrl);expect(original.status()).toBe(200);expect(crypto.createHash('sha256').update(await original.body()).digest('hex')).toBe(cite.sha256);
 await page.getByRole('button',{name:'Volver a la consulta'}).click();
 const cases=[{q:'¿Cuántas fotos pide el FUT de bachiller y cuánto cuesta tomarlas en un local?',status:'PARTIAL'},{q:'Según el calendario presencial 2026-II, ¿qué fechas indica para las solicitudes de exoneración?',status:'NO_EVIDENCE'},{q:'¿Cuál es el estado de mi expediente de bachiller?',status:'NO_EVIDENCE'}];const observed=[];
 for(const c of cases){await page.getByLabel('Tu pregunta',{exact:true}).fill(c.q);const wait=page.waitForResponse(r=>r.url().endsWith('/api/chat/query'));await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();const result=(await(await wait).json()).data.assistantMessage;expect(result.answerStatus).toBe(c.status);expect(result.suggestCreateTicket).toBe(false);observed.push({question:c.q,status:result.answerStatus,answer:result.content});}
 expect((await page.request.get('/api/admin/documents')).status()).toBe(403);
 await fs.writeFile(dir+'/student.json',JSON.stringify({at:new Date(),baseURL,cookie:{secure:session?.secure,httpOnly:session?.httpOnly},answer:a.content,citation:cite,observed},null,2));
});

test('Cloudflare HTTPS: administrador abre los cinco originales íntegros',async({page,baseURL})=>{
 test.skip(process.env.PUBLIC_TUNNEL_ACCEPTANCE!=='1','Requiere túnel público autorizado');test.setTimeout(600000);
 const oldLogin=await page.request.post('/api/auth/login',{data:{identifier:'administrador@yachay.local',password:process.env.LOCAL_ACCOUNT_PASSWORD}});expect(oldLogin.status()).toBe(401);
 const internal=await page.request.get('/server.cjs');expect(internal.headers()['content-type']).toContain('text/html');expect(await internal.text()).not.toContain('startServer');
 await login(page,'administrador');await page.goto('/admin/documentos');await expect(page.getByRole('button',{name:'Agregar PDF',exact:true})).toBeVisible();
 const docs=(await(await page.request.get('/api/admin/documents',{timeout:60000})).json()).data;expect(docs).toHaveLength(5);const results=[];
 for(const d of docs){const v=d.versions[0];expect(v.availableForChat).toBe(true);expect(v.originalSaved).toBe(true);const pdf=await page.request.get(v.originalUrl,{timeout:180000});expect(pdf.status()).toBe(200);const bytes=await pdf.body();const hash=crypto.createHash('sha256').update(bytes).digest('hex');expect(hash).toBe(v.sha256);results.push({title:d.title,versionId:v.id,sha256:hash,bytes:bytes.length,availableForChat:v.availableForChat});}
 const dir=process.env.EVIDENCE_DIR||'evidence/deployment/browser';await fs.mkdir(dir,{recursive:true});await fs.writeFile(dir+'/originals.json',JSON.stringify({at:new Date(),baseURL,results},null,2));await page.screenshot({path:dir+'/public-admin-documents.png',fullPage:true});
});
