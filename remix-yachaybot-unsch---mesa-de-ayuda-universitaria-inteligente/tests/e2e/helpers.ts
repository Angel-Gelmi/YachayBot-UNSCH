import {Page,expect} from '@playwright/test';
export async function login(page:Page,role='estudiante'){
 await page.goto('/login');await page.getByLabel('Código Universitario o Correo').fill(role+'@yachay.local');await page.getByLabel('Contraseña',{exact:true}).fill(process.env['LOCAL_PASSWORD_'+role.toUpperCase()]||process.env.LOCAL_ACCOUNT_PASSWORD!);await page.getByRole('button',{name:'Ingresar a la Plataforma'}).click();await expect(page.getByRole('button',{name:'Cerrar sesión'})).toBeVisible();
}
