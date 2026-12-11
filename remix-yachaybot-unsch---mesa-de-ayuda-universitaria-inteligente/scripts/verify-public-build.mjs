import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

// Express exposes dist. Keep backend bundles, maps, credentials and source outside it.
const files=[];
async function walk(dir){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  assert(!entry.isSymbolicLink(),'No se admiten enlaces en la distribución pública: '+file);
  if(entry.isDirectory())await walk(file);else files.push(file);
 }
}
await walk('dist');
for(const file of files){
 const name=path.basename(file);
 assert(!name.startsWith('.')&&!/\.(?:cjs|map|ts|tsx|sql|sqlite|db|pem|key)$/i.test(name),
  'Archivo interno en la distribución pública: '+file);
 assert(!/^(?:package(?:-lock)?\.json|server\.[^/]+)$/i.test(name),
  'Archivo del servidor en la distribución pública: '+file);
}
await fs.access('dist/index.html');
await fs.access('build/server.cjs');
console.log(JSON.stringify({publicDirectory:'dist',serverEntry:'build/server.cjs',publicFiles:files.length,result:'PASS'}));
