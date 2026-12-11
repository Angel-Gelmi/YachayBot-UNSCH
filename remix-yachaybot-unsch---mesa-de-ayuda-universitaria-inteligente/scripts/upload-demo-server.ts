import fs from 'node:fs/promises';
const run=JSON.parse(await fs.readFile('.runtime/upload-demo.json','utf8'));
Object.assign(process.env,{DATABASE_URL:run.databaseUrl,UPLOAD_DIR:run.uploadDir,PORT:String(run.port),NODE_ENV:'test',INSTALLATION_MODE:'INSTITUTIONAL',ACCEPTANCE_SKIP_BOOTSTRAP:'1',DISABLE_HMR:'true'});
await import('../server.js');
