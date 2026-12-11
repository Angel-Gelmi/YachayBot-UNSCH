import { bootstrapSources, verifySources } from '../server/documents/bootstrap.js';
import { initDatabase, closeDatabase } from '../server/db/prisma.js';
const stored = process.argv.includes('--stored');
const bootstrap = process.argv.includes('bootstrap');
try {
  if (bootstrap || stored) await initDatabase();
  const results: any[] = bootstrap ? await bootstrapSources() : await verifySources(stored);
  if(bootstrap&&stored){const checks=await verifySources(true);results.push(...checks);}
  console.log(JSON.stringify(results, null, 2));
  process.exitCode = results.every(r => r.ok) ? 0 : 1;
} catch (error) { console.error(error); process.exitCode = 1; }
finally { await closeDatabase(); }

