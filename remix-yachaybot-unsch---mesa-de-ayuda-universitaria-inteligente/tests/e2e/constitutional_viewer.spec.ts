import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {login} from './helpers';
test('P15 visor TEST y original ficticio',async({page})=>{
 test.skip(process.env.CONSTITUTIONAL_BROWSER!=='1','Solo TEST aislado');
 const meta=JSON.parse(await fs.readFile('.runtime/constitutional-browser.json','utf8'));
 expect(meta.database).toMatch(/^yachay_test_/);expect((await(await page.request.get('/api/health')).json()).corpusKind).toBe('TEST');
 await login(page);await page.goto('/app/chat?conversationId='+meta.conversationId);await expect(page.getByText(/DEMOSTRACI/).first()).toBeVisible();
 await page.getByRole('button',{name:/Abrir cita/}).first().click();await expect(page.locator('.pdf-frame')).toHaveAttribute('data-render-state','READY');await expect(page.getByRole('dialog',{name:'Fuente de la respuesta'})).toContainText('P\u00e1gina f\u00edsica 1');await expect(page.getByRole('dialog',{name:'Fuente de la respuesta'})).toContainText('DEMOSTRACI\u00d3N');
 await page.screenshot({path:'evidence/closure/constitutional-viewer.png',fullPage:true});
 await fs.writeFile('evidence/closure/constitutional-viewer.json',JSON.stringify({at:new Date(),...meta,corpus:'TEST',physicalPage:1,observed:'PASS'},null,2));
});
