import {keyOf,canonicalTime} from './studio-model';
export const importFields={club:'Kulüp',title:'Etkinlik adı',date:'Tarih',time:'Saat',location:'Mekân',campus:'Yerleşke',speaker:'Konuşmacılar',endDate:'Bitiş tarihi'};
const value=(e,k)=>k==='time'?(canonicalTime(e[k]||'')||e[k]||''):String(e[k]||'').trim();
const titleKey=e=>keyOf(e.club)+'|'+keyOf(e.title);
export function compareEventLists(current:any[],incoming:any[],overrides:Record<string,string>={}){
 const assigned=new Map<string,any>(),used=new Set<string>();
 for(const e of incoming)if(Object.prototype.hasOwnProperty.call(overrides,e.id)){const old=current.find(x=>x.id===overrides[e.id]);assigned.set(e.id,old||null);if(old)used.add(old.id);}
 for(const getKey of [e=>titleKey(e)+'|'+e.date,titleKey,e=>keyOf(e.club)+'|'+e.date+'|'+value(e,'time')]){
  const oldMap=new Map<string,any[]>(),newMap=new Map<string,any[]>();
  for(const e of current)if(!used.has(e.id)){const k=getKey(e);oldMap.set(k,[...(oldMap.get(k)||[]),e]);}
  for(const e of incoming)if(!assigned.has(e.id)){const k=getKey(e);newMap.set(k,[...(newMap.get(k)||[]),e]);}
  for(const [k,list] of newMap)if(list.length===1&&oldMap.get(k)?.length===1){const old=oldMap.get(k)[0];assigned.set(list[0].id,old);used.add(old.id);}
 }
 const rows=incoming.map(e=>{const previous=assigned.get(e.id),changes=previous?Object.keys(importFields).filter(k=>value(e,k)!==value(previous,k)):[];return {incoming:e,previous,changes,status:previous?(changes.length?'changed':'unchanged'):'added',ambiguous:!previous&&current.some(x=>titleKey(x)===titleKey(e))};});
 return {rows,missing:current.filter(e=>!used.has(e.id)),added:rows.filter(r=>r.status==='added').length,changed:rows.filter(r=>r.status==='changed').length,unchanged:rows.filter(r=>r.status==='unchanged').length};
}
export function mergeEventLists(comparison:any,{removeMissing=false,skipChanges=[] as string[]}={}){
 const result=comparison.rows.map(({incoming,previous,status})=>{if(!previous)return incoming;if(status==='unchanged'||skipChanges.includes(incoming.id))return previous;const fields=Object.fromEntries(Object.keys(importFields).map(k=>[k,incoming[k]||'']));return {...previous,...fields,id:previous.id};});
 return removeMissing?result:[...result,...comparison.missing];
}
