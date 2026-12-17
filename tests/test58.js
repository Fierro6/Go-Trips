// FAB que se achica al bajar, «Siguiente» del paso 2 sin tapar sugerencias, mensajes rotativos al generar y respaldo de fotos de Wikipedia
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:380,height:640}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(e.message));await mock(p);
 const wq=[];await p.route(/wikipedia/,r=>{const u=new URL(r.request().url()),l=u.hostname.slice(0,2),q=u.searchParams.get('gsrsearch')||u.searchParams.get('titles')||'';wq.push(l+':'+q);
  const hit=l==='en'&&/Kinkaku-ji Temple/.test(q);r.fulfill({contentType:'application/json',body:JSON.stringify(hit?{query:{pages:{1:{index:1,title:'Kinkaku-ji',fullurl:'https://en.wikipedia.org/wiki/Kinkaku-ji',thumbnail:{source:'https://upload.wikimedia.org/k.jpg'}}}}}:{query:{pages:{}}})})});
 await p.route(/upload\.wikimedia|arcgis|tile\.openstreetmap/,r=>r.fulfill({status:200,contentType:'image/png',body:fs.readFileSync(process.argv[3])}));
 await p.route(/nominatim/,r=>r.fulfill({status:404,body:''}));
 await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{await new Promise(o=>setTimeout(o,60000));r.fulfill({status:503,body:'{}'})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');
 // 2) asistente paso 2
 await p.click('[data-newtrip]');await p.waitForTimeout(300);for(let k=0;k<3;k++)await p.click('[data-wzdays="1"]');await p.click('[data-wz=next]');await p.waitForTimeout(300);
 await p.fill('#wz-q','a');await p.waitForTimeout(300);
 const s2=await p.evaluate(()=>{const f=document.querySelector('.wz-foot'),c=[...document.querySelectorAll('#wz-c .city')],fr=f.getBoundingClientRect();
  return{foco:document.activeElement.id,pie:getComputedStyle(f).display,cities:c.length,tapadas:c.filter(x=>{const r=x.getBoundingClientRect();return r.bottom>fr.top&&r.top<fr.bottom}).length}});
 await p.screenshot({path:'/tmp/claude-0/s/527891256346/scratchpad/t58a.png'});
 const c0=await p.$('#wz-c .city');await c0.click();await p.waitForTimeout(500);
 const nxv=await p.evaluate(()=>{const r=document.querySelector('.wz-next').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0&&!document.querySelector('.wz-next').disabled});
 console.log('2 paso 2:',JSON.stringify(s2),'| Siguiente visible tras elegir:',nxv);
 // 3) mensajes rotativos
 await p.click('[data-wz=next]');await p.waitForTimeout(250);
 await p.evaluate(()=>{const d=document.querySelector('[data-wzday]:not(.out):not([disabled])');d&&d.click()});await p.waitForTimeout(200);await p.click('[data-wz=next]');await p.waitForTimeout(250);
 await p.click('[data-wzwho=pareja]');await p.click('[data-wz=next]');await p.waitForTimeout(250);await p.click('[data-wz=next]');await p.waitForTimeout(250);await p.click('[data-wzbud=normal]');
 await p.click('[data-wz=gen]');await p.waitForTimeout(400);const m0=await p.textContent('#wz-rot');await p.waitForTimeout(11800);const m1=await p.textContent('#wz-rot');
 console.log('3 carga:',m0,'→',m1,'| puntos',await p.evaluate(()=>document.querySelectorAll('.wz-dots i').length));
 await p.screenshot({path:'/tmp/claude-0/s/527891256346/scratchpad/t58b.png'});
 await p.click('[data-wz=stopgen]');await p.waitForTimeout(300);await p.evaluate(()=>{window.__go.closeM()});
 // 4) fotos: «Visita al Templo Kinkaku-ji» falla en español y aparece con «Kinkaku-ji Temple» en inglés
 await p.evaluate(()=>{const g=window.__go;g.S.tripId='ejemplo';const t=g.T.find(x=>x.id==='ejemplo');t.items.push({id:'zk1',d:t.day,t:'09:00 - 10:00',a:'Visita al Templo Kinkaku-ji',k:'Atracción',city:'Kioto'});g.S.tab='hoy';g.render()});
 await p.waitForTimeout(2500);
 const img=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),i=t.items.find(x=>x.id==='zk1');return i.wimg&&i.wimg.u});
 console.log('4 foto:',img,'| búsquedas:',wq.filter(x=>/Kinkaku/i.test(x)).join(' ; '));
 // 1) FAB
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);const f0=await p.evaluate(()=>document.querySelector('.fab').getBoundingClientRect().width);
 for(let y=100;y<=700;y+=100){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(60)}await p.waitForTimeout(300);
 const f1=await p.evaluate(()=>({mini:document.querySelector('.fab').classList.contains('mini'),w:document.querySelector('.fab').getBoundingClientRect().width}));
 await p.screenshot({path:'/tmp/claude-0/s/527891256346/scratchpad/t58c.png'});
 await p.evaluate(()=>scrollTo(0,500));await p.waitForTimeout(300);const f2=await p.evaluate(()=>document.querySelector('.fab').classList.contains('mini'));
 await p.evaluate(()=>scrollTo(0,1e6));await p.waitForTimeout(300);
 const bot=await p.evaluate(()=>{const f=document.querySelector('.fab').getBoundingClientRect(),v=[...document.querySelectorAll('.hoyv .btn,.hoyv .ab')].pop().getBoundingClientRect();return Math.round(f.top-v.bottom)});
 console.log('1 FAB: ancho',Math.round(f0),'→',JSON.stringify(f1),'| al subir mini:',f2,'| margen último botón→FAB:',bot);
 console.log('errors',errs);await b.close()})();
