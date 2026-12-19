const ts=require('typescript'),fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),cache={};
function moduleLoad(name){if(cache[name])return cache[name];const code=ts.transpileModule(fs.readFileSync(require('node:path').join(__dirname,'../app',name+'.tsx'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;const sandbox={require:p=>p.startsWith('./')?moduleLoad(p.slice(2)):require(p),exports:{}};vm.runInNewContext(code,sandbox);return cache[name]=sandbox.exports;}
const c=moduleLoad('studio-core'),t=moduleLoad('studio-tools');
const logos={avr斯:'unused',avrupatipogrencileribirligikulubu:'avrupa',tipogrencileribirligikulubu:'tip',genclikkulubu:'genclik',projegelistirmevegenclikkulubu:'proje',uskudarbilisimkulubu:'bilisim'};
assert.equal(c.resolveLogo('Tıp Öğrencileri Birliği Kulübü',logos).src,'tip');assert.equal(c.resolveLogo('Proje Geliştirme ve Gençlik Kulübü',logos).src,'proje');assert.equal(c.resolveLogo('Bilişim Kulübü',logos).src,'bilisim');assert.equal(c.resolveLogo('Fizyoterapi ve Protez Ortez Kulübü',logos).status,'missing');assert.equal(c.resolveLogo('Gençlik',logos).status,'review');
const events=[{id:'a'},{id:'b'},{id:'c'}],pages=c.packPages([['d',events]],{a:500,b:500,c:200},800,20);assert.equal(pages.length,2);assert.equal(pages[1].length,2);assert.equal(pages.flat().length,3);
const projects=[{events,logos,background:'data:image/png;xxx',settings:{logoShape:'square'}},{events,logos,background:'data:image/png;xxx',settings:{logoShape:'circle'}}];const packed=c.packHistory(projects);assert.equal(packed.assets.filter(x=>x==='data:image/png;xxx').length,1);assert.equal(c.readHistory(packed)[0].logos.tipogrencileribirligikulubu,'tip');assert.equal(c.readHistory(projects).length,2);
assert.equal(t.parseCalendar('19.10.2026'),'2026-10-19');assert.equal(t.parseCalendar(46314),'2026-10-19');const ok={club:'Dans',title:'Etkinlik',date:'2026-10-19',time:'18.30 - 20.00',location:'Çevrimiçi',campus:'Zoom'};assert.equal(t.rowIssues(ok).length,0);assert.ok(t.rowIssues({...ok,time:'20.00 - 18.00'}).includes('Bitiş saati başlangıçtan sonra olmalı'));assert.ok(t.rowIssues({...ok,date:'2026-02-31'}).length);console.log('16 logo, pagination, history, date and time assertions passed');
const m=moduleLoad('studio-model');
assert.equal(m.canonicalTime('9.00 - 10:30'),'09:00–10:30');assert.equal(m.canonicalTime('24:00'),'');assert.equal(m.canonicalTime('12:61'),'');
assert.equal(m.duplicateKey({...ok,time:'9.00'}),m.duplicateKey({...ok,time:'09:00'}));
assert.equal(t.rowIssues({...ok,time:'23:00 - 01:00',endDate:'2026-10-20'}).length,0);
assert.ok(t.rowIssues({...ok,endDate:'2026-10-18'}).includes('Bitiş tarihi geçersiz'));
const rows=[{...ok,id:'1',campus:'Merkez'},{...ok,id:'2',club:'Bilişim',campus:'Merkez'},{...ok,id:'3',club:'Bilişim',date:'2026-10-20',campus:'Merkez'}];
const visible=m.filterEvents(rows,'','2026-10-19','Bilişim');assert.equal(visible.length,1);const selected=new Set(visible.map(e=>e.id)),replaced=rows.map(e=>selected.has(e.id)?{...e,campus:'Güney'}:e);assert.equal(replaced[0].campus,'Merkez');assert.equal(replaced[1].campus,'Güney');assert.equal(replaced[2].campus,'Merkez');
assert.equal(m.campusText('NP'),'NP Sağlık Yerleşkesi');assert.equal(m.campusText('Sağlık Yerleşkesi'),'NP Sağlık Yerleşkesi');assert.equal(m.campusText('Kurum Dışı'),'Diğer');assert.equal(m.campusText('online'),'Çevrimiçi');
const checked=m.validateProject({events:[{...ok,id:'same'},{...ok,id:'same'}],logos:{ok:'/apps/logo.png',bad:'javascript:alert(1)'},settings:{logoShape:'other',shareDraft:{key:'old',texts:{caption:'Korunan taslak'}}}});assert.equal(checked.project.events.length,2);assert.notEqual(checked.project.events[0].id,checked.project.events[1].id);assert.equal(checked.project.logos.bad,undefined);assert.equal(checked.project.settings.logoShape,'circle');assert.equal(checked.project.settings.shareDraft.texts.caption,'Korunan taslak');assert.equal(checked.warnings.length,2);
assert.throws(()=>m.validateProject({events:[{...ok,id:'1',date:'2026-02-31'}]}));assert.throws(()=>m.validateProject({events:rows,background:'https://untrusted/image.png'}));
assert.equal(m.validateProject({events:Array.from({length:2000},(_,i)=>({...ok,id:String(i)}))}).project.events.length,2000);assert.throws(()=>m.validateProject({events:Array(2001).fill(ok)}));
const round=c.readHistory(c.packHistory([checked.project]));assert.equal(round[0].settings.shareDraft.texts.caption,'Korunan taslak');assert.equal(round[0].events.length,2);
console.log('27 additional normalization, scoped edit, overnight, schema, backup and 2000-row assertions passed');
assert.equal(m.projectSignature({events:rows,logos:{b:'2',a:'1'},settings:{logoShape:'circle'},savedAt:'old'}),m.projectSignature({settings:{shareDraft:{texts:{},key:''},logoShape:'circle'},logos:{a:'1',b:'2'},events:rows,savedAt:'new',writer:'other'}));assert.notEqual(m.projectSignature({events:rows}),m.projectSignature({events:replaced}));console.log('2 cross-tab content comparison assertions passed');
const settingsCheck=m.validateProject({events:rows,settings:{pushTitleLimit:-2,pushBodyLimit:'bad',pushLink:'javascript:alert(1)',trimLogos:'false',importReport:{sheet:'Pelin',rows:[{line:2,included:true}]}}}).project.settings;assert.equal(settingsCheck.pushTitleLimit,60);assert.equal(settingsCheck.pushBodyLimit,180);assert.equal(settingsCheck.pushLink,'');assert.equal(settingsCheck.trimLogos,false);assert.equal(settingsCheck.importReport.sheet,'Pelin');console.log('5 settings and import report assertions passed');
const library=moduleLoad('logo-library');
const legacy={events:[{...ok,id:'old',logoOverride:'invalid-old-override'}],logos:{old:'old-logo'},background:'',settings:{logoShape:'square'}};
const migrated=library.migrateLogoLibrary(legacy);
assert.equal(Object.keys(migrated.logos).length,0);
assert.equal(migrated.events[0].logoOverride,undefined);
assert.equal(migrated.events[0].title,ok.title);
assert.equal(migrated.settings.logoShape,'square');
assert.equal(library.migrateLogoLibrary(migrated),migrated);
assert.equal(m.validateProject(migrated).project.settings.logoLibraryVersion,library.LOGO_LIBRARY_VERSION);
const csv=fs.readFileSync(require('node:path').join(__dirname,'../public/logo-eslestirme-tablosu.csv'),'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/).slice(1),libraryLogos={};
assert.equal(csv.length,97);
for(const line of csv){const comma=line.indexOf(','),file=line.slice(0,comma),name=line.slice(comma+1);const data=fs.readFileSync(require('node:path').join(__dirname,'../public/logos',file));assert.equal(data.readUInt32BE(16),512);assert.equal(data.readUInt32BE(20),512);libraryLogos[c.clubKey(name)]='/logos/'+file;}
assert.equal(Object.keys(libraryLogos).length,97);
for(const line of csv)assert.equal(c.resolveLogo(line.slice(line.indexOf(',')+1),libraryLogos).status,'exact');
assert.ok(c.resolveLogo('Avrupa Tıp Öğrencileri Birliği Kulübü',libraryLogos).src);
assert.ok(c.resolveLogo('Üsküdar Çeviri Kulübü',libraryLogos).src);
assert.ok(c.resolveLogo('İlk ve Acil Yardım',libraryLogos).src);
console.log('97 PNG dimensions, club matches and one-time logo memory migration passed');

const customLogo='data:image/png;base64,custom';
const officialKey=c.clubKey('Kızılay Kulübü');
const historicalKey=c.clubKey('Üsküdar Bilişim Kulübü');
const customProject={...legacy,events:[{...ok,id:'historical',club:'Üsküdar Bilişim Kulübü',logoOverride:customLogo}],logos:{[officialKey]:customLogo,[historicalKey]:customLogo}};
const retained=library.migrateLogoLibrary(customProject);
assert.equal(retained.logos[officialKey],undefined);
assert.equal(retained.logos[historicalKey],customLogo);
assert.equal(retained.events[0].logoOverride,customLogo);
const recovered=library.migrateLogoLibrary({...customProject,logos:{},events:customProject.events.map(({logoOverride,...e})=>e)},[customProject]);
assert.equal(recovered.logos[historicalKey],customLogo);
assert.equal(recovered.events[0].logoOverride,customLogo);
assert.equal(recovered.events[0].title,ok.title);
console.log('6 historical custom-logo preservation and recovery assertions passed');

const {fitSummaryLogos}=moduleLoad('summary-logos');
for(const [width,height] of [[274,206],[274,396],[274,154],[180,110]]) {
  let previousSize=Infinity;
  for(let count=1;count<=2000;count++) {
    const layout=fitSummaryLogos(count,width,height),rows=Math.ceil(count/layout.columns);
    assert.ok(layout.size>0);
    assert.ok(layout.columns*layout.size+(layout.columns-1)*layout.gap<=width+0.001);
    assert.ok(rows*layout.size+(rows-1)*layout.gap<=height+0.001);
    assert.ok(layout.size<=previousSize+0.001);
    previousSize=layout.size;
  }
}
assert.equal(fitSummaryLogos(12,274,206).columns,4);
assert.equal(fitSummaryLogos(0,274,206).size,0);
console.log('Daily summary fit passed for 1–2000 logos in post, story, holiday and compact areas');

// Custom mail headings survive backup/history validation and return to automatic mode.
const mailProject=m.validateProject({events:rows,settings:{mailTitle:'21–27 Aralık 2026 Haftalık Etkinlik Programı'}}).project;
assert.equal(m.validateProject(c.readHistory(c.packHistory([mailProject]))[0]).project.settings.mailTitle,mailProject.settings.mailTitle);
assert.equal(m.validateProject({events:rows,settings:{mailTitle:42}}).project.settings.mailTitle,undefined);
assert.equal(m.validateProject({events:rows,settings:{mailTitle:''}}).project.settings.mailTitle,'');
assert.equal(m.projectSignature({events:rows,settings:{}}),m.projectSignature({events:rows,settings:{mailTitle:undefined}}));
console.log('4 custom mail heading persistence, validation and automatic reset assertions passed');
