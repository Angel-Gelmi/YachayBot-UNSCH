import fs from 'node:fs';import path from 'node:path';
// Record destinations only: no document body, credentials or query text.
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(input:any,init?:any)=>{
 const url=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url);
 const local=['127.0.0.1','localhost','::1'].includes(url.hostname);
 if(!local){const dir=path.resolve('evidence/auto-passages');fs.mkdirSync(dir,{recursive:true});fs.appendFileSync(path.join(dir,'external-requests.ndjson'),JSON.stringify({at:new Date(),host:url.hostname,path:url.pathname,purpose:url.hostname.endsWith('unsch.edu.pe')?'OFFICIAL_PROVENANCE':'EXTERNAL',method:init?.method||'GET'})+'\n');}
 return nativeFetch(input,init);
};
