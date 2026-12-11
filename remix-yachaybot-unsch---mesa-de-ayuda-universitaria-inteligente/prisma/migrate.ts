import { initDatabase, prisma } from '../server/db/prisma.js';

async function runMigration() {
  console.log('[Migration] Starting database migration...');
  await initDatabase();
  console.log('[Migration] Verifying tables and extensions...');
  const userCount = await prisma.user.count();
  const areaCount = await prisma.area.count();
  const docCount = await prisma.document.count();
  console.log(`[Migration] Success! Database is active. Users: ${userCount}, Areas: ${areaCount}, Documents: ${docCount}`);
  await prisma.$disconnect();
  setTimeout(() => process.exit(0), 100);
}

runMigration().catch((err) => {
  console.error('[Migration Error]', err);
  process.exit(1);
});
