import {test,expect} from '@playwright/test';import {login} from './helpers';import fs from 'node:fs/promises';import crypto from 'node:crypto';
test('Continuación de la misma carga tras reinicio: terminado, revisión pendiente, duplicado conserva páginas',async({page})=>{
 test.skip(process.env.UPLOAD_DEMO!=='1','Solo aceptación aislada');test.setTimeout(420000);
 const dir='evidence/automatic-upload';await login(page,'administrador');await page.setViewportSize({width:1440,height:1000});
 const docs=(await(await page.request.get('/api/admin/documents')).json()).data;expect(docs).toHaveLength(2);const v=docs.find((d:any)=>d.title==='Calendario presencial reajustado 2026-II').versions[0];
 await page.goto('/admin/documentos/'+v.id);await expect(page.locator('.sources-heading p')).toContainText('Análisis terminado · 6 páginas pendientes de cotejo',{timeout:60000});
 const finished=(await(await page.request.get('/api/admin/document-versions/'+v.id)).json()).data;
 expect(finished.generation.extracted).toBe(6);expect(finished.generation.ocrExtracted).toBe(6);expect(finished.generation.failed).toBe(0);expect(finished.generation.reviewed).toBe(0);expect(finished.availableForChat).toBe(false);expect(finished.provenanceStatus).toBe('PENDING');
 await page.getByText('Páginas pendientes de cotejo (6)',{exact:true}).click();await expect(page.getByRole('button',{name:'Publicar versión revisada',exact:true})).toBeDisabled();await page.screenshot({path:dir+'/05-terminado-pendiente.png',fullPage:true});
 const before=(await(await page.request.get('/api/admin/document-versions/'+v.id+'/pages')).json()).data;
 await page.reload();await expect(page.locator('.sources-heading p')).toContainText('Análisis terminado · 6 páginas pendientes de cotejo');
 await page.goto('/admin/documentos');await page.getByRole('button',{name:'Agregar PDF',exact:true}).click();await page.getByLabel('Archivos PDF',{exact:true}).setInputFiles({name:'copia-calendario.pdf',mimeType:'application/pdf',buffer:await fs.readFile('../docs/fuentes-oficiales-unsch/calendario-presencial-2026-ii.pdf')});await page.getByRole('button',{name:'Agregar',exact:true}).click();await expect(page.getByText('Ya existía: se conserva la misma versión')).toBeVisible();await page.reload();await expect(page.getByText('Ya existía: se conserva la misma versión')).toBeVisible();
 const after=(await(await page.request.get('/api/admin/document-versions/'+v.id+'/pages')).json()).data;expect(after.map((p:any)=>[p.id,p.textHash,p.revision])).toEqual(before.map((p:any)=>[p.id,p.textHash,p.revision]));
 const finalDocs=(await(await page.request.get('/api/admin/documents')).json()).data;expect(finalDocs.flatMap((d:any)=>d.versions)).toHaveLength(2);
 const original=await page.request.get(v.originalUrl);const sha256=crypto.createHash('sha256').update(await original.body()).digest('hex');expect(sha256).toBe('a63fc7a153286564f34a56428165ece8583e76f777e6062792a66ad1c18138c7');
 await page.screenshot({path:dir+'/06-duplicado-conserva.png',fullPage:true});
 await fs.writeFile(dir+'/observed.json',JSON.stringify({at:new Date(),finished,originalSha256:sha256,duplicate:{versionId:v.id,totalVersions:2,pagesUnchanged:true},reviewPages:after.map((p:any)=>({page:p.physicalPage,status:p.reviewStatus,reason:p.reviewReason,textHash:p.textHash})),humanApprovals:0,continuation:'Misma carga recibida por interfaz; primera espera 180 s venció durante ensayo de reinicio. Se verifica final sin repetir OCR.'},null,2));
});
