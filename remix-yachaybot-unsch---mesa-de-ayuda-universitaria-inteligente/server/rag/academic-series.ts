// A series number is an evidence constraint, not just another similarity token.
export function academicSeries(query:string){
 return query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/\b(?:serie|semestre)\s+(\d{3})\b/)?.[1];
}
export function matchesAcademicSeries(query:string,text:string){
 const series=academicSeries(query);
 return !series||new RegExp('\\b(?:serie|semestre)\\s+'+series+'\\b','i').test(text);
}
