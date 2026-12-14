// «Esta noche dormís en»: cómo llegar al hotel desde la última parada del día
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let prompt='';await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{prompt=JSON.parse(r.request().postData()).text;
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:JSON.stringify({options:[{title:'Recomendada',depart:'21:35',arrive:'22:30',minutes:55,fare:480,steps:[{mode:'A pie',line:'Caminar',from:'Chinatown',to:'Motomachi-Chukagai',minutes:5},{mode:'Tren',line:'Minatomirai Line',from:'Motomachi-Chukagai',to:'Shibuya',minutes:40},{mode:'A pie',line:'Caminar',from:'Shibuya',to:'Hotel',minutes:10}]},{title:'Taxi',depart:'20:00',arrive:'20:45',minutes:45,fare:12000,steps:[{mode:'Taxi',line:'Taxi',from:'Chinatown',to:'Hotel',minutes:45}]}],tip:''})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 const d=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),i=t.items.find(x=>/Chinatown de Yokohama/.test(x.a));t.day=i.d;window.__go.S.tab='hoy';window.__go.render();return i.d});
 await p.waitForTimeout(200);console.log('tarjeta hotel:',(await p.textContent('.hotel-tonight')).replace(/\s+/g,' '));
 await p.click(`[data-route="H${d}"]`);await p.waitForTimeout(200);
 console.log('desde:',await p.inputValue('#fr-o'),'| hasta:',await p.inputValue('#fr-d'),'|',await p.textContent('#fr p.muted'));
 await p.click('#fr-go');await p.waitForTimeout(800);console.log('prompt:',prompt.split('\n').slice(1,5).join(' / '));
 await p.click('[data-pick="o:0"]');await p.waitForTimeout(200);console.log('msg:',await p.textContent('#fr-s'));
 console.log('día:',await p.evaluate(d=>window.__go.T.find(x=>x.id==='ejemplo').items.filter(i=>i.d===d).sort((a,b)=>a.t<b.t?-1:1).map(i=>i.t+' '+i.a.slice(0,40)).join(' | '),d));
 await p.click('[data-close]');await p.waitForTimeout(200);console.log('guardada:',await p.textContent('.hotel-tonight .saved'));
 console.log('errors',errs);await b.close()})();
