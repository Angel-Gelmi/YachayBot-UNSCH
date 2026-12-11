export const VALIDATOR_VERSION='local-passages/1.3.0';
export function canonical(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9.,/]+/g,' ').trim();}
// Preserve association/order: the same amounts assigned in a different sequence are not agreement.
export function criticalValues(s:string){return s.match(/\d+(?:[.,]\d+)?/g)||[];}
export function ambiguousDate(text:string,boxes:any[]=[]){
 const matches=(s:string)=>/\d{1,2}\s+de\s+[a-z]+\s+\d{1,2}\s+de\s+[a-z]+/i.test(canonical(s));
 // Preserve the left date column independently of interleaved activity OCR.
 const left=boxes.filter(b=>b.x+b.w/2<.30).sort((a,b)=>a.start-b.start).map(b=>b.text).join(' ');
 return matches(text)||matches(left);
}
export function compareReadings(first:string,second:string){
 const a=new Set(canonical(first).split(/\s+/).filter(w=>w.length>2)),b=new Set(canonical(second).split(/\s+/).filter(w=>w.length>2));
 const overlap=[...a].filter(w=>b.has(w)).length/Math.max(a.size,b.size,1);
 const digitsMatch=JSON.stringify(criticalValues(first))===JSON.stringify(criticalValues(second));
 const qualifiers=(s:string)=>(canonical(s).match(/\b(no|sin|habiles|calendario|soles|gratuita|gratuito)\b/g)||[]).sort().join('|');
 const qualifiersMatch=qualifiers(first)===qualifiers(second);
 const ambiguous=ambiguousDate(first);
 return {overlap,digitsMatch,qualifiersMatch,ambiguous,valid:overlap>=.87&&digitsMatch&&qualifiersMatch&&!ambiguous,
 reason:ambiguous?'Dos fechas sin conector: no se puede confirmar si forman un intervalo.':!digitsMatch?'Las lecturas independientes discrepan en cifras, fechas o numeración.':!qualifiersMatch?'Las lecturas discrepan en negaciones, unidades o calificadores críticos.':overlap<.87?'Las lecturas independientes discrepan en texto o contexto.':'Lecturas coincidentes, cifras y contexto conservados.'};
}
