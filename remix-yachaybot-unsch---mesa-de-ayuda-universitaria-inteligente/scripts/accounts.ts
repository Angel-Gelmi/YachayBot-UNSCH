import { initDatabase, closeDatabase } from '../server/db/prisma.js';
import { provisionLocalAccounts } from '../server/auth/local-accounts.js';
if (!process.env.LOCAL_ACCOUNT_PASSWORD) throw new Error('Definir LOCAL_ACCOUNT_PASSWORD para crear cuentas locales');
await initDatabase();
await provisionLocalAccounts(process.env.LOCAL_ACCOUNT_PASSWORD);
console.log('Administrador y consultante disponibles. No se crean oficinas ni se modifican cuentas existentes.');
await closeDatabase();

