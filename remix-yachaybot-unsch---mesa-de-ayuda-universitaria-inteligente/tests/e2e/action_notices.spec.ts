import {test,expect} from '@playwright/test';
import {login} from './helpers';
const ok=(data:any)=>({success:true,data});
for(const width of [390,1440])test('avisos de lote y cierre '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await login(page,'administrador');
 const items=[0,1,2].map(i=>({id:'notice-'+i,clientItemId:String(i),fileName:['recibido.pdf','duplicado.pdf','invalido.pdf'][i],status:'WAITING',idempotencyKey:'notice-'+i}));
 await page.route('**/api/admin/document-upload-batches',r=>r.fulfill({json:ok({id:'notice-batch',items})}));
 await page.route('**/api/admin/document-upload-batches/notice-batch',r=>r.fulfill({json:ok({id:'notice-batch',items})}));
 await page.route('**/api/admin/document-upload-items/*/file',async r=>{
  const i=Number(r.request().url().match(/notice-(\d)/)![1]);items[i].status=['RECEIVED','DUPLICATE','REJECTED'][i];
  await r.fulfill(i===2?{status:422,json:{success:false,error:{code:'INVALID_PDF',message:'El archivo no tiene cabecera PDF válida.'}}}:{json:ok({originalSaved:true,duplicate:i===1})});
 });
 await page.goto('/admin/documentos');await page.getByRole('button',{name:'Agregar PDF',exact:true}).click();
 await page.getByLabel('Archivos PDF',{exact:true}).setInputFiles(items.map(i=>({name:i.fileName,mimeType:'application/pdf',buffer:Buffer.from('doble de interfaz; no es una ingesta real')})));
 await page.getByRole('button',{name:'Agregar',exact:true}).click();
 const notices=page.locator('[data-sonner-toast]');
 await expect(notices.filter({hasText:'Guardado con éxito'})).toBeVisible();
 await expect(notices.filter({hasText:'Este PDF ya existe'})).toBeVisible();
 await expect(notices.filter({hasText:'No se pudo subir el PDF'})).toBeVisible();
 await expect(notices.filter({hasText:'No se pudo subir el PDF'})).toContainText('invalido.pdf');
 await expect(page.getByRole('button',{name:'Agregar',exact:true})).toHaveCount(0);
 await page.waitForTimeout(700); // Finish Sonner entrance/height transitions before the visual capture.
 await page.screenshot({path:(process.env.EVIDENCE_DIR||'evidence/action-notices')+'/batch-'+width+'.png'});
 await notices.filter({hasText:'No se pudo subir el PDF'}).getByRole('button',{name:'Cerrar aviso'}).click();
 await expect(notices.filter({hasText:'No se pudo subir el PDF'})).toHaveCount(0);
 await page.reload();await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);
 await expect(page.getByLabel('Resultado del lote')).toContainText('Rechazado');
});
test('metadatos: fallo cerrado y éxito solo tras confirmar servidor',async({page})=>{
 await login(page,'administrador');
 let saved=false;
 await page.route('**/api/admin/document-versions/notice-version',r=>r.fulfill({json:ok({id:'notice-version',title:'Ensayo de avisos',publicationStatus:'DRAFT',automaticEnabled:true,scope:'UNVERIFIED',pageCount:0,revision:0,originalSaved:true,originalUrl:'/none'})}));
 await page.route('**/api/admin/document-versions/notice-version/pages?summary=true',r=>r.fulfill({json:ok([])}));
 await page.route('**/api/admin/document-versions/notice-version/metadata',r=>r.fulfill(saved?{json:ok({})}:{status:422,json:{success:false,error:{message:'La URL debe corresponder al original oficial.'}}}));
 await page.goto('/admin/documentos/notice-version');await page.getByLabel('URL de la fuente oficial').fill('https://enlinea.unsch.edu.pe/documento.pdf');
 const save=page.getByRole('button',{name:'Guardar fuente oficial y continuar análisis'});await save.click();
 await expect(page.locator('[data-sonner-toast]')).toContainText('La URL debe corresponder');
 await expect(page.locator('[data-sonner-toast]').filter({hasText:'Guardado con éxito'})).toHaveCount(0);
 await page.getByRole('button',{name:'Cerrar aviso'}).click();await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);saved=true;await save.click();
 await expect(page.locator('[data-sonner-toast]')).toContainText('Guardado con éxito');
});
test('chat: fallo técnico no es éxito y parcialidad no es fallo',async({page})=>{
 await login(page);let status='TECHNICAL_ERROR';
 await page.route('**/api/chat/conversations',r=>r.fulfill({json:ok({id:'notice-chat'})}));
 await page.route('**/api/chat/conversations/notice-chat',r=>r.fulfill({json:ok({messages:[]})}));
 await page.route('**/api/chat/query',r=>r.fulfill({json:ok({userMessage:{id:'u-'+status,role:'USER',content:'Consulta de ensayo'},assistantMessage:{id:'a-'+status,role:'ASSISTANT',content:status==='TECHNICAL_ERROR'?'Fallo técnico de ensayo':'La parte respaldada se conserva; falta confirmar el resto.',answerStatus:status,supportLevel:'MEDIUM'}})}));
 await page.goto('/app/chat');await page.getByLabel('Tu pregunta',{exact:true}).fill('Consulta de ensayo');await page.getByRole('button',{name:'Enviar consulta'}).click();
 await expect(page.locator('[data-sonner-toast]')).toContainText('No se pudo completar la consulta');
 await expect(page.locator('[data-sonner-toast]').filter({hasText:'Respuesta lista'})).toHaveCount(0);
 await page.getByRole('button',{name:'Cerrar aviso'}).click();await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);status='PARTIAL';
 await page.getByLabel('Tu pregunta',{exact:true}).fill('Otra consulta de ensayo');await page.getByRole('button',{name:'Enviar consulta'}).click();
 await expect(page.locator('[data-sonner-toast]')).toContainText('Respuesta lista');await expect(page.locator('.answer-content').last()).toContainText('falta confirmar');
});
test('FUT real: respuesta y aviso sin alterar evidencia',async({page})=>{
 await login(page);await page.goto('/app/chat');await page.getByLabel('Tu pregunta',{exact:true}).fill('¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?');await page.getByRole('button',{name:'Enviar consulta'}).click();
 await expect(page.locator('.answer-content').last()).toContainText(/cuatro fotografías tamaño pasaporte/i,{timeout:90000});
 await expect(page.locator('[data-sonner-toast]')).toContainText('Respuesta lista');
 await page.getByRole('button',{name:/Abrir cita.*bachiller.*página 1/i}).first().click();
 await expect(page.getByRole('dialog',{name:'Fuente de la respuesta'})).toContainText('Página física 1');
 await page.screenshot({path:(process.env.EVIDENCE_DIR||'evidence/action-notices')+'/fut-real.png'});
});
