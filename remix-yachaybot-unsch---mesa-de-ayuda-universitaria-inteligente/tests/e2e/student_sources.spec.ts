import {test,expect} from '@playwright/test';
import {login} from './helpers';
import fs from 'node:fs/promises';
test.describe('Estudiante: respuesta y original verificable',()=>{
 for(const width of [1440,768,390])test('P03/P04/P05/P12/P16 '+width+' px',async({page})=>{
  await page.setViewportSize({width,height:1000});await login(page);await page.goto('/app/chat');await expect(page.getByText('¿Qué necesitas consultar?',{exact:true})).toBeVisible();
  const question=page.getByLabel('Tu pregunta',{exact:true});await question.fill('¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?');await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();
  await expect(page.getByText('Respaldo alto',{exact:true})).toBeVisible({timeout:90000});await expect(page.locator('.answer-content').last()).toContainText('Cuatro fotografías tamaño pasaporte.');
  await question.fill('Borrador conservado antes de abrir la fuente');
  const citation=page.getByRole('button',{name:/Abrir cita FUT de bachiller, página 1, Inciso d/}).first();await citation.focus();const scrollBefore=await citation.evaluate(el=>{const positions=[];for(let p=el.parentElement;p;p=p.parentElement)positions.push(p.scrollTop);return positions;});await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByText('Página física 1 · Inciso d',{exact:true})).toBeVisible();
  await expect(page.locator('.pdf-frame [role=status]')).toHaveCount(0);await expect(page.locator('.pdf-frame canvas')).toBeVisible();await expect(page.locator('.pdf-frame [role=alert]')).toHaveCount(0);
  await expect(page.getByRole('blockquote')).toContainText('Cuatro (04) fotografías tamaño pasaporte');
  await fs.mkdir(process.env.EVIDENCE_DIR||'evidence/first-increment',{recursive:true});await page.locator('.pdf-frame canvas').screenshot({path:(process.env.EVIDENCE_DIR||'evidence/first-increment')+'/canvas-'+width+'.png'});
  await page.screenshot({path:(process.env.EVIDENCE_DIR||'evidence/first-increment')+'/cita-fut-'+width+'.png',fullPage:width>=768});
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(citation).toBeFocused();await expect(question).toHaveValue('Borrador conservado antes de abrir la fuente');if(width<768)expect(await citation.evaluate(el=>{const positions=[];for(let p=el.parentElement;p;p=p.parentElement)positions.push(p.scrollTop);return positions;})).toEqual(scrollBefore);
  // A second independently generated citation, then recovery of the original after a network failure.
  await question.fill('¿Cuántas fotos pide el FUT de bachiller y cuánto cuesta tomarlas en un local?');await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();await expect(page.getByText('Respaldo medio',{exact:true})).toBeVisible({timeout:90000});
  await page.route('**/api/document-versions/*/original',route=>route.abort());await page.getByRole('button',{name:/Abrir cita/}).last().click();await expect(page.getByRole('button',{name:'Reintentar fuente'})).toBeVisible();await page.unroute('**/api/document-versions/*/original');await page.getByRole('button',{name:'Reintentar fuente'}).click();await expect(page.locator('.pdf-frame [role=status]')).toHaveCount(0);await expect(page.locator('.pdf-frame [role=alert]')).toHaveCount(0);await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('.pdf-frame canvas')).toBeVisible();await page.getByRole('button',{name:'Volver a la consulta'}).click();
  await question.fill('¿Cuál es el estado de mi expediente de bachiller?');await page.getByRole('button',{name:'Enviar consulta',exact:true}).click();await expect(page.getByText('Información insuficiente',{exact:true})).toBeVisible();await expect(page.locator('.chat-message').last()).toContainText('Mis consultas');
  const url=page.url();await question.fill('Borrador tras recarga');await page.reload();await expect(question).toHaveValue('Borrador tras recarga');await expect(page.getByRole('button',{name:/Abrir cita/})).toHaveCount(2);expect(page.url()).toBe(url);
  // Layout-only stress: alter visible text, never the official corpus or citation metadata.
  await page.locator('.citation-list strong').first().evaluate(el=>{el.textContent='Título institucional muy extenso de comprobación visual — '+ 'ReferenciaDocumental'.repeat(30);});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);expect(overflow).toBe(false);
 });
});
