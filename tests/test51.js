// PC: arrastrar con el mouse sin esperar y click derecho para borrar · Vuelo: cómo llegar al aeropuerto
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:1200,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let prompt='';await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{prompt=JSON.parse(r.request().postData()).text;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:JSON.stringify({options:[{title:'Recomendada',depart:'06:55',arrive:'08:05',minutes:70,fare:1370,steps:[{mode:'A pie',line:'Caminar',from:'Hotel',to:'Kiba',minutes:5},{mode:'Tren',line:'Keisei Skyliner',from:'Ueno',to:'Narita T1',minutes:60}]}],tip:''})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 const d=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),d=t.start;t.items=t.items.filter(i=>i.d!==d);
  t.items.push({id:'A',d,t:'13:00 - 14:00',a:'Almuerzo'},{id:'C',d,t:'17:15 - 18:00',a:'Templo'});t.day=d;window.__go.S.tab='hoy';window.__go.render();return d});
 const day=()=>p.evaluate(d=>window.__go.T.find(x=>x.id==='ejemplo').items.filter(i=>i.d===d).sort((a,b)=>a.t<b.t?-1:1).map(i=>i.id+' '+i.t).join(' | '),d);
 await p.waitForTimeout(200);await p.evaluate(()=>{document.querySelector('li[data-iid=A]').scrollIntoView();scrollBy(0,-20)});await p.waitForTimeout(100);const box=async id=>p.locator(`li[data-iid="${id}"] > div:last-child`).boundingBox();
 let a=await box('A'),c=await box('C');await p.mouse.move(a.x+200,a.y+40);await p.mouse.down();
 for(let k=1;k<=10;k++){await p.mouse.move(a.x+200,a.y+40+(c.y-a.y)*k/10);await p.waitForTimeout(15)}await p.mouse.up();await p.waitForTimeout(250);
 console.log('mouse sin esperar:',await day());await p.click('[data-undo]');await p.waitForTimeout(200);
 // un click común sobre un botón sigue funcionando
 await p.click('li[data-iid="C"] [data-more]');await p.waitForTimeout(150);console.log('click normal abre Más:',await p.isVisible('#modal'));await p.click('#modal [data-close]');
 // click derecho = borrar con confirmación
 c=await box('C');await p.mouse.click(c.x+200,c.y+30,{button:'right'});await p.waitForTimeout(150);console.log('click derecho:',(await p.textContent('#modal')).replace(/\s+/g,' ').slice(0,40));await p.click('#modal [data-close]');
 // vuelo de salida: cómo llegar al aeropuerto
 const fd=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');t.flights=[{id:'f1',airline:'JAL',num:'JL5',from:{code:'NRT',name:'Narita',city:'Tokio',country:'JP'},to:{code:'EZE',city:'Buenos Aires',country:'AR'},tFrom:'2',dep:'2027-04-20T11:05',arr:'2027-04-21T09:00'}];
  t.items=t.items.filter(i=>i.d!=='2027-04-20');t.items.push({id:'X',d:'2027-04-20',t:'06:00 - 06:30',a:'Desayuno Matsuya',city:'Tokio'});t.day='2027-04-20';window.__go.render();return t.day});
 await p.waitForTimeout(200);console.log('botón vuelo:',await p.textContent('li.fev .acts1'));
 await p.click('[data-route="Af1"]');await p.waitForTimeout(200);
 console.log('desde:',await p.inputValue('#fr-o'),'| hasta:',await p.inputValue('#fr-d'),'|',await p.textContent('#fr p.muted'));
 await p.click('#fr-go');await p.waitForTimeout(800);console.log('prompt:',prompt.split('\n').slice(3,5).join(' / ').slice(0,260));
 await p.click('[data-pick="o:0"]');await p.waitForTimeout(200);await p.click('#modal [data-close]');await p.waitForTimeout(150);
 console.log('día vuelo:',await p.evaluate(()=>window.__go.T.find(x=>x.id==='ejemplo').items.filter(i=>i.d==='2027-04-20').sort((a,b)=>a.t<b.t?-1:1).map(i=>i.t+' '+i.a).join(' | ')));
 console.log('guardada:',await p.textContent('li.fev .saved'));
 console.log('errors',errs);await b.close()})();
