import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
await initDatabase();try{
 const pages=await prisma.documentPage.findMany({where:{generation:{version:{document:{stableKey:'unsch-tupa-2026'}}}},orderBy:{physicalPage:'asc'}});
 for(const p of pages.filter(p=>p.physicalPage>6&&p.physicalPage<30))console.log(JSON.stringify({page:p.physicalPage,text:p.rawText.slice(0,5000)}));
}finally{await closeDatabase();}
