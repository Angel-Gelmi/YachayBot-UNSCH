import {it,expect} from 'vitest';
import {initDatabase,prisma} from '../db/prisma.js';
import {provisionLocalAccounts} from '../auth/local-accounts.js';
it('CR-003 instalación nueva crea solo administrador y consultante; repetir conserva cuentas y credenciales',async()=>{
 await initDatabase();await provisionLocalAccounts('Local-initial-2026!');
 const before=await prisma.user.findMany({orderBy:{email:'asc'}});
 expect(before.map(u=>u.role)).toEqual(['ADMIN','STUDENT']);
 expect(await prisma.area.count()).toBe(0);
 await provisionLocalAccounts('Different-must-not-replace-2026!');
 expect(await prisma.user.findMany({orderBy:{email:'asc'}})).toEqual(before);
 expect(await prisma.staffProfile.count()).toBe(0);
});
