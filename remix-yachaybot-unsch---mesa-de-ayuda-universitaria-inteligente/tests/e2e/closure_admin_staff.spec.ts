import {test,expect} from '@playwright/test';
test.skip(true,'Alcance de oficina retirado por CR-003; evidencia histórica conservada.');
import fs from 'node:fs/promises';
import {login} from './helpers';

test('Administración crea y desactiva un área; oficina cierra y estudiante conserva el hilo',async({browser})=>{
 const ctx=await browser.newContext();const page=await ctx.newPage();await login(page,'administrador');await page.goto('/admin/usuarios');
 const name='Área de ensayo '+Date.now();await page.getByLabel('Nombre del área',{exact:true}).fill(name);await page.getByLabel('Correo del área',{exact:true}).fill('ensayo@local.invalid');await page.getByRole('button',{name:'Crear área',exact:true}).click();
 await page.getByRole('button',{name:'Desactivar '+name,exact:true}).click();await expect(page.getByRole('button',{name:'Activar '+name,exact:true})).toBeVisible();
 await page.getByText('Últimos 100 eventos de auditoría',{exact:true}).click();await expect(page.getByText(/AREA_UPDATED/).first()).toBeVisible();
 const c=JSON.parse(await fs.readFile('evidence/assistance/case.json','utf8'));await page.getByRole('button',{name:'Cerrar sesión'}).click();await login(page,'personal2');await page.goto('/staff/tickets/'+c.ticketId);
 const close=page.getByRole('button',{name:'Cerrar atención',exact:true});if(await close.isEnabled()){await close.click();}await expect(close).toBeDisabled();await page.screenshot({path:'evidence/closure/office-closed.png',fullPage:true});
 await page.getByRole('button',{name:'Cerrar sesión'}).click();await login(page);await page.goto('/student/tickets/'+c.ticketId);await expect(page.getByText(c.officeReply,{exact:true})).toBeVisible();await expect(page.getByLabel('Atención de la oficina')).toContainText('Cerrada');await expect(page.locator('body')).not.toContainText('ENSAYO_INTERNO');
 await page.screenshot({path:'evidence/closure/student-closed.png',fullPage:true});await fs.writeFile('evidence/closure/area-close.json',JSON.stringify({at:new Date(),area:name,areaStatus:'INACTIVE',caseId:c.ticketId,caseStatus:'CLOSED',historyPreserved:true,observed:'PASS'},null,2));await ctx.close();
});
