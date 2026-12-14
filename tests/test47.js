// La IA falla con «saturado» y la app reintenta sola hasta que funciona; cerrar la ventana cancela
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let calls=0,failAll=false;await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{calls++;
  if(failAll||calls<=3)return r.fulfill({status:502,contentType:'application/json',body:JSON.stringify({code:'upstream_error'})});
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:JSON.stringify({options:[{title:'Recomendada',minutes:20,fare:0,steps:[{mode:'Metro',line:'Ginza Line',from:'A',to:'B',minutes:20}]}],tip:''})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 const g=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');const i=t.items.find(x=>/Canal City/.test(x.a));t.day=i.d;window.__go.S.tab='hoy';window.__go.render();return i.id});
 await p.waitForTimeout(200);await p.click(`li [data-route="${g}"]`);await p.waitForTimeout(200);
 await p.click('#fr-go');await p.waitForTimeout(4000);console.log('mientras:',await p.textContent('#fr-s'));await p.waitForTimeout(14000);
 console.log('calls:',calls,'| result:',(await p.textContent('#fr-r')).replace(/\s+/g,' ').slice(0,60));
 failAll=true;calls=0;await p.click('#fr-go');await p.waitForTimeout(9000);const c1=calls;
 await p.click('#fr [data-close]');await p.waitForTimeout(12000);console.log('intentos antes de cerrar:',c1,'| después de cerrar:',calls);
 console.log('errors',errs);await b.close()})();
