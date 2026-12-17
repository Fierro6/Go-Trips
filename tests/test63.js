// Modo En viaje: «Tu próximo paso», «Mostrar dirección» a pantalla completa y montos rápidos del conversor
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const SP=require('os').tmpdir()+'/';
async function login(p){await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');const o=await p.$('[data-open="ejemplo"]');if(o)await o.click();await p.waitForTimeout(400)}
(async()=>{const b=await chromium.launch();const errs=[];
 // Antes del viaje: cuenta regresiva discreta
 {const p=await b.newPage({viewport:{width:380,height:760}});p.on('pageerror',e=>errs.push(e.message));await mock(p);await p.route(/wikipedia|nominatim|openstreetmap|translate\.googleapis|mymemory/,r=>r.fulfill({status:404,body:''}));
  await p.clock.setFixedTime(new Date('2027-03-20T10:00:00'));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);await login(p);
  await p.evaluate(()=>{window.__go.S.tab='hoy';window.__go.render()});
  console.log('antes del viaje:',await p.evaluate(()=>({cuenta:(document.querySelector('.daycard')||document.body).textContent.match(/Faltan \d+ días/)+'',tarjeta:!!document.querySelector('.nextstep'),primero:document.querySelector('.hoyv').firstElementChild.id})));await p.close()}
 const p=await b.newPage({viewport:{width:380,height:760}});p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let trq=[];await p.route(/wikipedia|nominatim|openstreetmap|mymemory/,r=>r.fulfill({status:404,body:''}));
 await p.route(/translate\.googleapis\.com/,r=>{const u=new URL(r.request().url()),tl=u.searchParams.get('tl'),q=u.searchParams.get('q');trq.push(tl+':'+q);
  const T={ja:{'Shibuya Sky':'渋谷スカイ'},en:{'Shibuya Sky':'Shibuya Sky'}};r.fulfill({contentType:'application/json',body:JSON.stringify([[[(T[tl]||{})[q]||q,q]]])})});
 await p.clock.setFixedTime(new Date('2027-04-09T13:00:00'));await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);await login(p);
 await p.evaluate(()=>{window.__go.S.tab='hoy';window.__go.render()});await p.waitForTimeout(300);
 const ns=()=>p.evaluate(()=>{const c=document.querySelector('.nextstep');return c&&{arriba:document.querySelector('.hoyv').firstElementChild.id,filas:[...c.querySelectorAll('.ns-row')].map(r=>r.querySelector('.ns-k').textContent+' | '+r.querySelector('.ns-n').textContent+' | '+[...r.querySelectorAll('.ns-b .btn')].map(x=>x.textContent||x.getAttribute('aria-label')).join(','))}});
 console.log('1 en viaje:',JSON.stringify(await ns(),null,1));
 await p.screenshot({path:SP+'t63a.png'});
 // al elegir otro día, la tarjeta sigue mostrando lo de hoy
 await p.click('[data-day="2027-04-12"]');await p.waitForTimeout(300);console.log('  otro día elegido, sigue:',(await ns()).filas[1].split(' | ')[1]);
 // si hay un vuelo antes, pasa a ser el próximo, con pase de embarque
 await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');t.flights=[{id:'fz1',airline:'JAL',num:'JL123',from:{code:'HND',city:'Tokio'},to:{code:'ITM',city:'Osaka'},dep:'2027-04-09T17:30',arr:'2027-04-09T18:40',docs:[{data:'data:image/png;base64,iVBORw0KGgo=',mime:'image/png',name:'pase'}]}];window.__go.render()});
 console.log('  con vuelo:',(await ns()).filas[1]);
 await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');t.flights=[];t.items.filter(i=>i.d==='2027-04-09').forEach(i=>i.visited=true);window.__go.render()});
 console.log('  todo visitado hoy → mañana:',(await ns()).filas.join(' // '));
 await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');t.items.forEach(i=>delete i.visited);window.__go.render()});
 // 2 Mostrar dirección: parada (traduce y guarda) y hotel
 await p.click('.nextstep .ns-row:last-child [data-addr]');await p.waitForTimeout(700);
 const av=await p.evaluate(()=>{const v=document.getElementById('docv');return{abierto:!v.hidden,fondo:getComputedStyle(v).backgroundColor,pide:(v.querySelector('.av-req')||{}).textContent,grande:v.querySelector('.av-n').textContent,tam:getComputedStyle(v.querySelector('.av-n')).fontSize,orig:(v.querySelector('.av-o')||{}).textContent.trim()}});
 const it=await p.evaluate(()=>{const i=window.__go.T.find(x=>x.id==='ejemplo').items.find(x=>/Shibuya Sky/.test(x.a));return{ja:i.ja,auto:i.jaAuto}});
 console.log('2 parada:',JSON.stringify(av),JSON.stringify(it),'pedidos',trq.join(' ; '));
 await p.screenshot({path:SP+'t63b.png'});
 await p.click('[data-avsize]');console.log('  más grande:',await p.evaluate(()=>getComputedStyle(document.querySelector('.av-n')).fontSize));
 console.log('  atrás cierra:',await p.evaluate(()=>window.goBack()&&document.getElementById('docv').hidden));
 // desde el menú ⋯ de una parada sin señal (Akihabara): nombre original sin errores
 await p.context().setOffline(true);await p.click('[data-day="2027-04-09"]');await p.waitForTimeout(200);
 const aid=await p.evaluate(()=>window.__go.T.find(x=>x.id==='ejemplo').items.find(x=>/Akihabara/.test(x.a)).id);
 await p.evaluate(id=>document.querySelector(`[data-more="${id}"]`)?document.querySelector(`[data-more="${id}"]`).click():null,aid);await p.waitForTimeout(200);
 const inSheet=await p.evaluate(()=>!!document.querySelector('#modal .sheet [data-addr]'));await p.click('#modal .sheet [data-addr]');await p.waitForTimeout(300);
 console.log('  menú ⋯ tiene «Mostrar dirección»:',inSheet,'| sin señal:',await p.evaluate(()=>document.querySelector('.av-n').textContent+' / '+document.querySelector('.av-miss').textContent));
 await p.click('[data-dvclose]');await p.context().setOffline(false);
 // hotel
 await p.evaluate(()=>{window.__go.S.tab='hoteles';window.__go.S.rtab='hoteles';window.__go.render()});const hid=await p.evaluate(()=>document.querySelector('[data-hotel]').dataset.hotel);
 await p.click(`[data-hotel="${hid}"]`);await p.waitForTimeout(200);await p.click('#modal [data-addr]');await p.waitForTimeout(300);
 console.log('  hotel:',await p.evaluate(()=>[...document.querySelectorAll('#docv .av-b p')].map(x=>x.textContent).join(' | ')));
 await p.screenshot({path:SP+'t63c.png'});await p.click('[data-dvclose]');
 // 3 montos rápidos
 await p.evaluate(()=>{window.__go.S.tab='gastos';window.__go.render()});await p.waitForTimeout(200);
 const q1=await p.evaluate(()=>[...document.querySelectorAll('.qamt')].map(x=>x.textContent));
 await p.click('[data-qamt="20"]');const r1=await p.evaluate(()=>[document.getElementById('usd').value,document.getElementById('loc').value]);
 await p.click('[data-convswap]');await p.waitForTimeout(300);const q2=await p.evaluate(()=>[...document.querySelectorAll('.qamt')].map(x=>x.textContent));
 await p.click('.qamt:nth-child(3)');const r2=await p.evaluate(()=>[document.getElementById('loc').value,document.getElementById('usd').value,document.querySelector('.qamt.on').textContent]);
 console.log('3 dólares:',q1.join(','),'→ 20 US$ =',r1[1],'| invertido:',q2.join(','),'→',r2[2],'=',r2[1],'US$');
 await p.screenshot({path:SP+'t63d.png'});
 await p.click('[data-convswap]');
 console.log('errors',errs);await b.close()})();
