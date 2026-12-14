// Transporte: cómo llegar a la estación (tramo 1) y qué línea tomar (tramo 2)
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let prompt='';await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{prompt=JSON.parse(r.request().postData()).text;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:JSON.stringify({s1:'Shin-Osaka',s2:'Hakata',options:[{title:'Recomendada',minutes:18,fare:240,steps:[{mode:'A pie',line:'Caminar',from:'Hotel',to:'Umeda',minutes:5},{mode:'Metro',line:'Midosuji Line',from:'Umeda',to:'Shin-Osaka',minutes:7}]}],ride:[{title:'Recomendada',minutes:150,fare:15600,jrpass:'parcial',steps:[{mode:'Shinkansen',line:'Sakura',from:'Shin-Osaka',to:'Hakata',minutes:150}]}],tip:'Seguí los carteles azules de Shinkansen.'})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 const g=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');const i=t.items.find(x=>/Sakura desde Shin-Osaka/.test(x.a));t.day=i.d;window.__go.S.tab='hoy';window.__go.render();return i.id});
 await p.waitForTimeout(200);console.log('facts:',(await p.textContent(`[data-route="${g}"] >> xpath=ancestor::li`)).replace(/\s+/g,' ').slice(0,260));
 await p.click(`li [data-route="${g}"]`);await p.waitForTimeout(200);
 console.log('stations:',await p.inputValue('#fr-s1'),'|',await p.inputValue('#fr-s2'),'| map2:',await p.getAttribute('#fr-maps2','href'));
 await p.click('#fr-go');await p.waitForTimeout(800);
 console.log('prompt ok:',prompt.includes('"ride"')&&prompt.includes('Estación de salida: Shin-Osaka'));
 console.log('modal:',(await p.textContent('#fr-r')).replace(/\s+/g,' ').slice(0,300));
 await p.screenshot({path:'tx1.png',fullPage:true});
 // elegir la ruta a la estación y la del tren: cada tramo queda como parada de Transporte
 await p.click('[data-pick="o:0"]');await p.waitForTimeout(200);console.log('pick status:',await p.textContent('#fr-s'));
 await p.click('[data-pick="r:0"]');await p.waitForTimeout(200);await p.click('[data-pick="o:0"]');await p.waitForTimeout(200);
 const day=await p.evaluate(id=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),d=t.items.find(x=>x.id===id).d;return t.items.filter(i=>i.d===d).sort((a,b)=>(a.t||'99')<(b.t||'99')?-1:1).map(i=>(i.t||'-')+' | '+i.a+' | '+(i.tip||'').slice(0,90))},g);
 console.log('day:\n  '+day.join('\n  '));console.log('picked btn:',await p.textContent('[data-pick="r:0"]'));
 await p.screenshot({path:'tx3.png',fullPage:true});await p.click('[data-close]');await p.waitForTimeout(200);
 console.log('saved:',(await p.textContent(`li:has([data-route="${g}"])`)).replace(/\s+/g,' ').slice(0,200));
 // nueva parada de transporte: campos de estación
 await p.click('[data-fab]');await p.waitForTimeout(150);await p.click('[data-add="Atracción"]');await p.waitForTimeout(150);
 console.log('hidden for Atracción:',await p.isHidden('#fi-st'));await p.selectOption('#fi-k','Transporte');console.log('visible for Transporte:',await p.isVisible('#fi-s1'));
 await p.fill('#fi-a','Tren a Nara');await p.fill('#fi-s1','Kioto');await p.fill('#fi-s2','Nara');await p.screenshot({path:'tx2.png',fullPage:true});await p.click('#fi button.main');await p.waitForTimeout(200);
 console.log('saved item:',await p.evaluate(()=>{const i=window.__go.T.find(x=>x.id==='ejemplo').items.find(x=>x.a==='Tren a Nara');return i&&i.k+'|'+i.s1+'|'+i.s2}));
 console.log('errors',errs);await b.close()})();
