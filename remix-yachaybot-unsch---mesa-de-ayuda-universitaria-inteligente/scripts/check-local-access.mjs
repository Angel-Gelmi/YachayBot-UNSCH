import 'dotenv/config';
import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
const results=[];
try {
  for(const [account,route] of [['administrador','/admin/documentos'],['estudiante','/app/dashboard'],['personal','/staff/dashboard']]) {
    const context=await browser.newContext();const page=await context.newPage();const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:3000/login');
    await page.getByLabel('Código Universitario o Correo').fill(account+'@yachay.local');
    await page.getByLabel('Contraseña',{exact:true}).fill(process.env.LOCAL_ACCOUNT_PASSWORD);
    await page.getByRole('button',{name:'Ingresar a la Plataforma'}).click();
    await page.waitForURL('**'+route);await page.getByRole('button',{name:'Cerrar sesión'}).waitFor();
    const health=await page.request.get('http://127.0.0.1:3000/api/health');
    results.push({role:account,route,login:true,health:health.status(),pageErrors:errors});
    if(errors.length||health.status()!==200)throw new Error('Fallo de acceso local para '+account);
    await context.close();
  }
  await fs.writeFile('evidence/first-increment/role-access.json',JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));
  console.log(JSON.stringify(results));
} finally {await browser.close();}
