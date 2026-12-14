// Elegir una ruta: se sale a la hora que recomienda; si se llega tarde, el lugar se corre (conserva su duración) y lo que sigue se acomoda
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let prompt='';await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{prompt=JSON.parse(r.request().postData()).text;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:JSON.stringify({options:[
   {title:'Recomendada',depart:'17:10',arrive:'18:02',minutes:52,fare:200,steps:[{mode:'A pie',line:'Caminar',from:'Hotel',to:'Ginza',minutes:7},{mode:'Metro',line:'Ginza Line',from:'Ginza',to:'Ueno',minutes:45}]},
   {title:'Más barata',depart:'17:20',arrive:'18:40',minutes:80,fare:0,steps:[{mode:'Bus',line:'Toei 01',from:'Hotel',to:'Ueno',minutes:80}]}],tip:''})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 const d=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),d=t.start;t.items=t.items.filter(i=>i.d!==d);
  t.items.push({id:'M',d,t:'18:00 - 19:06',a:'Museo',k:'Atracción'},{id:'C',d,t:'19:30 - 20:30',a:'Cena',k:'Restaurante'},{id:'B',d,t:'21:00 - 22:00',a:'Bar',k:'Otro'});t.day=d;window.__go.S.tab='hoy';window.__go.render();return d});
 const day=()=>p.evaluate(d=>window.__go.T.find(x=>x.id==='ejemplo').items.filter(i=>i.d===d).sort((a,b)=>a.t<b.t?-1:1).map(i=>i.t+' '+i.a).join(' | '),d);
 await p.waitForTimeout(200);await p.click('li [data-route="M"]');await p.waitForTimeout(150);await p.fill('#fr-o','Hotel Ginza');await p.click('#fr-go');await p.waitForTimeout(800);
 console.log('prompt pide salida/llegada:',prompt.includes('"depart":"HH:MM"'));
 console.log('opción:',(await p.textContent('#fr-r .opt')).replace(/\s+/g,' ').slice(0,60));
 await p.click('[data-pick="o:0"]');await p.waitForTimeout(200);console.log('msg:',await p.textContent('#fr-s'));console.log('día 1:',await day());
 await p.click('[data-pick="o:1"]');await p.waitForTimeout(200);console.log('día 2:',await day());
 await p.click('[data-pick="o:0"]');await p.waitForTimeout(200);console.log('día 3:',await day());
 console.log('errors',errs);await b.close()})();
