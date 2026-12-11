import {test,expect} from '@playwright/test';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {login} from './helpers';
test('P01/P02: cinco originales abribles con hash y estado real',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await login(page,'administrador');await page.goto('/admin/documentos');await expect(page.getByRole('link',{name:'Abrir original',exact:true})).toHaveCount(5);
 const inventory=JSON.parse(await fs.readFile('../specs/001-consultar-con-fuentes/source-inventory.json','utf8'));
 const response=await page.request.get('/api/admin/documents');const docs=(await response.json()).data;
 for(const entry of inventory.entries){const v=docs.find((d:any)=>d.stableKey===entry.stableKey).versions[0];const original=await page.request.get(v.originalUrl);expect(original.status()).toBe(200);const bytes=await original.body();expect(bytes.length).toBe(entry.byteLength);expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe(entry.sha256);expect(v.originalSaved).toBe(true);}
 await page.reload();await expect(page.getByRole('link',{name:'Abrir original',exact:true})).toHaveCount(5);await page.screenshot({path:(process.env.EVIDENCE_DIR||'evidence/first-increment')+'/catalog-final.png',fullPage:true});
});
test('P06: duplicado renombrado e inválido mantienen resultado al recargar; nueva versión disponible',async({page})=>{
 await login(page,'administrador');await page.goto('/admin/documentos');await page.getByRole('button',{name:'Agregar PDF',exact:true}).click();
 await page.getByLabel('Archivos PDF',{exact:true}).setInputFiles([{name:'copia-renombrada.pdf',mimeType:'application/pdf',buffer:await fs.readFile('../docs/fuentes-oficiales-unsch/fut-bachiller.pdf')},{name:'invalido.pdf',mimeType:'application/pdf',buffer:Buffer.from('no PDF')}]);
 await page.getByRole('button',{name:'Agregar',exact:true}).click();await expect(page.getByText('Ya existía: se conserva la misma versión')).toBeVisible();await expect(page.getByText(/Rechazado · El archivo no tiene cabecera/)).toBeVisible();const batchUrl=page.url();await page.reload();expect(page.url()).toBe(batchUrl);await expect(page.getByText('Ya existía: se conserva la misma versión')).toBeVisible();await expect(page.getByText(/Rechazado · El archivo no tiene cabecera/)).toBeVisible();await page.screenshot({path:(process.env.EVIDENCE_DIR||'evidence/first-increment')+'/batch-reloaded.png',fullPage:true});
 await page.getByRole('button',{name:'Subir nueva versión',exact:true}).first().click();await page.getByLabel('Archivos PDF',{exact:true}).setInputFiles(path.resolve('../docs/fuentes-oficiales-unsch/fut-bachiller.pdf'));await expect(page.getByRole('combobox',{name:'Destino',exact:true})).not.toHaveValue('');
});
