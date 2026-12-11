/** Public RAG entry point. Evidence persistence and ownership are mandatory. */
export {runQuery} from './query.js';
export {composeAnswer} from './answer.js';
import {retrieve} from './repository.js';
export async function searchDocumentChunks(query:string,limit=5,_category?:string){const r=await retrieve(query,{limit});return r.chunks.map(chunk=>({chunk,score:chunk.score}));}
/** @deprecated Unowned legacy answers cannot create verifiable citations. */
export async function answerQueryWithRag(_prompt:string,_history:any[]=[],_category?:string):Promise<any>{throw new Error('Use runQuery con sesión, conversación y requestId.');}
/** @deprecated Text-only ingestion has no original or physical-page provenance. */
export async function processDocumentVersionText(_id:string,_text:string,_title:string,_category:string):Promise<number>{throw new Error('Suba el PDF original y revise su generación antes de indexar.');}
