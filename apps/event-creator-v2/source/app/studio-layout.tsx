export type LayoutOptions = {maxCards:number;balance:boolean;gap:number;padding:number;fontScale:number;pages?:string[][]};
export const defaultLayout=(kind='post'):LayoutOptions=>({maxCards:4,balance:false,gap:kind==='story'?18:11,padding:kind==='story'?28:16,fontScale:1});
const bounded=(v:unknown,min:number,max:number,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
export function normalizeLayout(value:any,kind='post'):LayoutOptions {
 const d=defaultLayout(kind),s=value||{},seen=new Set<string>();
 const pages=Array.isArray(s.pages)?s.pages.slice(0,2000).filter(Array.isArray).map(p=>p.filter(id=>typeof id==='string'&&id&&!seen.has(id)&&(seen.add(id),true)).slice(0,6)).filter(p=>p.length):undefined;
 return {maxCards:Math.round(bounded(s.maxCards,1,6,d.maxCards)),balance:s.balance===true,gap:bounded(s.gap,4,32,d.gap),padding:bounded(s.padding,8,36,d.padding),fontScale:bounded(s.fontScale,.85,1.25,1),...(pages?.length?{pages}:{} )};
}
export function normalizeEventDesign(s:any){if(!s||typeof s!=='object')return undefined;const result:any={};if(s.mailWide===true)result.mailWide=true;if(typeof s.mailOrder==='number'&&Number.isFinite(s.mailOrder)&&s.mailOrder>=0)result.mailOrder=Math.floor(s.mailOrder);if(/^#[0-9a-f]{6}$/i.test(s.color))result.color=s.color;if(typeof s.titleSize==='number')result.titleSize=bounded(s.titleSize,14,44,21);if(typeof s.logoSize==='number')result.logoSize=bounded(s.logoSize,32,120,70);return Object.keys(result).length?result:undefined;}
export function normalizeStudioSettings(s:any){
 const layouts={post:normalizeLayout(s?.layouts?.post),story:normalizeLayout(s?.layouts?.story,'story')};
 const theme=['kurumsal','minimal','kampus'].includes(s?.theme)?s.theme:'kurumsal';
 const names=new Set<string>();
 const savedThemes=Array.isArray(s?.savedThemes)?s.savedThemes.slice(0,20).filter(t=>t&&typeof t.id==='string'&&typeof t.name==='string'&&!names.has(t.id)&&(names.add(t.id),true)).map(t=>({id:t.id.slice(0,100),name:t.name.slice(0,60),theme:['kurumsal','minimal','kampus'].includes(t.theme)?t.theme:'kurumsal',logoShape:t.logoShape==='square'?'square':'circle',layouts:{post:{...normalizeLayout(t.layouts?.post),pages:undefined},story:{...normalizeLayout(t.layouts?.story,'story'),pages:undefined}}})):[];
 return {theme,layouts,savedThemes};
}
export function canvasDesignStyle(settings:any,kind:string):Record<string,string|number>{const l=normalizeLayout(settings?.layouts?.[kind],kind);return {'--studio-gap':l.gap+'px','--studio-padding':l.padding+'px','--studio-type-scale':l.fontScale};}
const totalHeight=(items,heights,gap)=>items.reduce((n,e)=>n+(heights[e.id]||220),0)+Math.max(0,items.length-1)*gap;
export function packDesignedPages<T extends {id:string}>(grouped:[string,T[]][],heights:Record<string,number>,budget:number,gap:number,options:Partial<LayoutOptions>={}):T[][] {
 const max=options.maxCards||4,pages:T[][]=[];
 const pack=(items:T[],balance:boolean)=>{const out:T[][]=[];let row:T[]=[];for(const e of items){if(row.length&&(row.length>=max||totalHeight([...row,e],heights,gap)>budget)){out.push(row);row=[];}row.push(e);}if(row.length)out.push(row);
 if(balance)for(let i=out.length-1;i>0;i--){while(out[i-1].length>out[i].length+1){const next=[out[i-1].at(-1)!,...out[i]];if(next.length>max||totalHeight(next,heights,gap)>budget)break;out[i-1].pop();out[i]=next;}}return out;};
 for(const [,items] of grouped){const byId=new Map(items.map(e=>[e.id,e])),seen=new Set<string>();for(const ids of options.pages||[]){const manual=ids.filter(id=>byId.has(id)&&!seen.has(id)).map(id=>{seen.add(id);return byId.get(id)!;});pages.push(...pack(manual,false));}pages.push(...pack(items.filter(e=>!seen.has(e.id)),!!options.balance));}
 return pages.length?pages:[[]];
}
export function moveCardBetweenPages<T extends {id:string;date:string}>(pages:T[][],id:string,target:number,heights:Record<string,number>,budget:number,gap:number,maxCards:number,beforeId?:string){
 const item=pages.flat().find(e=>e.id===id),destination=pages[target];if(!item||!destination)return {error:'Etkinlik veya hedef sayfa bulunamadı.'};
 if(destination.some(e=>e.date!==item.date))return {error:'Farklı günlerin etkinlikleri aynı sayfada birleştirilemez.'};
 const next=pages.map(p=>p.filter(e=>e.id!==id)),position=beforeId?next[target].findIndex(e=>e.id===beforeId):-1;
 if(position<0)next[target].push(item);else next[target].splice(position,0,item);
 if(next[target].length>maxCards||totalHeight(next[target],heights,gap)>budget)return {error:'Bu sayfada yeterli alan yok. Kart sayısını, boşlukları veya yazı ölçeğini düzenleyin.'};
 return {pages:next.filter(p=>p.length)};
}
export const groupPageEvents=<T extends {date:string}>(items:T[])=>Object.entries(items.reduce<Record<string,T[]>>((a,e)=>{(a[e.date]??=[]).push(e);return a;},{})).sort(([a],[b])=>a.localeCompare(b));

// Mail prominence and ordering are independent of post/story pagination.
const mailStart=(s:string)=>{const m=String(s||'').match(/^(\d{1,2})[.:](\d{2})/);return m?Number(m[1])*60+Number(m[2]):9999;};
export function sortMailEvents<T extends {order?:number;time?:string;design?:{mailOrder?:number}}>(items:T[]):T[]{return [...items].sort((a,b)=>(a.design?.mailOrder??Infinity)-(b.design?.mailOrder??Infinity)||(a.order??Infinity)-(b.order??Infinity)||mailStart(a.time)-mailStart(b.time));}
export function buildMailRows<T extends {order?:number;time?:string;design?:{mailOrder?:number;mailWide?:boolean}}>(items:T[]):T[][]{
 const rows:T[][]=[];let current:T[]=[];
 const flush=()=>{if(current.length){rows.push(current);current=[];}};
 for(const item of sortMailEvents(items)){if(item.design?.mailWide){flush();rows.push([item]);}else{current.push(item);if(current.length===4)flush();}}
 flush();return rows;
}
export function reorderMailEvents<T extends {id:string;date:string;order?:number;time?:string;design?:{mailOrder?:number}}>(events:T[],id:string,action:'up'|'down'|'first'|'reset'|{beforeId:string}):T[]{
 const selected=events.find(e=>e.id===id);if(!selected)return events;
 const day=sortMailEvents(events.filter(e=>e.date===selected.date)),from=day.findIndex(e=>e.id===id);
 if(action==='reset')return events.map(e=>{if(e.date!==selected.date||e.design?.mailOrder===undefined)return e;const {mailOrder,...design}=e.design;return {...e,design:Object.keys(design).length?design:undefined};});
 let target=action==='first'?0:action==='up'?from-1:action==='down'?from+1:day.findIndex(e=>e.id===action.beforeId);
 if(target<0||target>=day.length||target===from)return events;
 const ordered=day.filter(e=>e.id!==id);
 if(typeof action==='object')target=ordered.findIndex(e=>e.id===action.beforeId);
 if(target<0)return events;ordered.splice(target,0,selected);
 const ranks=new Map(ordered.map((e,i)=>[e.id,i]));
 return events.map(e=>ranks.has(e.id)?{...e,design:{...e.design,mailOrder:ranks.get(e.id)}}:e);
}
