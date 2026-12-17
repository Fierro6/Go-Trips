// Reservas con pestañas, accesos rápidos en Mi viaje, historial del traductor por viaje, links de Maps y mapa de cabecera en viajes de IA
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:380,height:760}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.route(/wikipedia|nominatim/,r=>r.fulfill({status:404,body:''}));
 await p.route(/arcgis|tile\.openstreetmap/,r=>r.fulfill({status:200,contentType:'image/png',body:fs.readFileSync(process.argv[3])}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
 // 1) Mi viaje sin accesos rápidos; Reservas con pestañas por encima de nada (las ventanas tapan la barra)
 await p.click('[data-tab=viaje]');await p.waitForTimeout(300);
 console.log('1 Mi viaje: accesos rápidos',await p.evaluate(()=>document.querySelectorAll('.qa,[data-rtab]').length),'| billetera',await p.evaluate(()=>!!document.getElementById('walletsec')));
 await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');t.wallet=[{id:'w1',n:'NH256 FUK → HND',type:'Vuelo',d:t.start},{id:'w2',n:'Voucher Toyoko',type:'Hotel'},{id:'w3',n:'teamLab',type:'Entrada'}];window.__go.save('trips',window.__go.T)});
 const seen={};for(const k of ['vuelos','hoteles','entradas']){await p.click('[data-tab=hoteles]');await p.click(`[data-rtab=${k}]`);await p.waitForTimeout(300);
  seen[k]=await p.evaluate(()=>({on:document.querySelector('.rtabs .on').dataset.rtab,h:[...document.querySelectorAll('.rpad h2.sec')].map(x=>x.textContent.replace(/\s+\d+$/,'')).join(','),w:[...document.querySelectorAll('.rpad .wal b')].map(x=>x.textContent).join(',')}))}
 console.log('  reservas:',JSON.stringify(seen));
 await p.click('.rpad .wal');await p.waitForTimeout(400);
 const cover=await p.evaluate(()=>{const r=document.querySelector('.rtabs').getBoundingClientRect(),el=document.elementFromPoint(r.left+r.width/2,Math.max(1,r.top+r.height/2));return el?!!el.closest('#modal'):null});
 console.log('  con una ventana abierta, la ventana queda arriba de las pestañas:',cover);await p.evaluate(()=>window.__go.closeM());
 await p.click('[data-rtab=vuelos]');await p.waitForTimeout(200);console.log('  pestaña vuelos:',await p.evaluate(()=>[...document.querySelectorAll('.rpad h2.sec')].map(x=>x.textContent).join(',')));
 // 2) historial del traductor por viaje
 await p.evaluate(()=>{localStorage.setItem('gonihon-tr',JSON.stringify([{kind:'Para mostrar',out:true,at:'1 abr',lines:[{ja:'これより大きいものはありますか？',romaji:'',es:'¿Hay más grande?'}]}]))});
 await p.reload();await p.waitForTimeout(1500);if(await p.$('[data-wgo]'))await p.click('[data-wgo]');if(await p.$('[data-open="ejemplo"]')){await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400)}await p.click('[data-tab=frases]');await p.waitForTimeout(300);
 const jpSeen=await p.evaluate(()=>document.getElementById('tr-r').textContent.includes('これより'));
 await p.evaluate(()=>{const g=window.__go,t0=g.T.find(x=>x.id==='ejemplo');
  const t={id:'dxb1',name:'Dubái',country:'AE',wallet:[],flights:[],start:'2027-03-01',end:'2027-03-03',budget:80,day:'2027-03-01',gastos:[],done:[],todo:[],imported:false,aiPlan:true,
   hotels:[{id:'hx',n:'Rove Downtown',city:'Dubái',country:'AE',addr:'Downtown',ci:'2027-03-01',co:'2027-03-03',lat:25.1915,lng:55.2796,geoAprox:true}],
   items:[{id:'ix1',d:'2027-03-01',t:'10:00 - 12:00',a:'Visita al Burj Khalifa',k:'Atracción',city:'Dubái',country:'AE',q:'Burj Khalifa, Dubái',lat:25.1972,lng:55.2744,geoAprox:true},
          {id:'ix2',d:'2027-03-01',t:'13:00 - 14:00',a:'Almuerzo en Dubai Mall',k:'Restaurante',city:'Dubái',country:'AE',lat:25.1985,lng:55.2796},
          {id:'ix3',d:'2027-03-01',t:'17:00 - 19:00',a:'Paseo por Dubai Marina: atardecer',k:'Atracción',city:'Dubái',country:'AE'}]};
  g.T.push(t);g.S.tripId='dxb1';g.S.tab='frases';g.render()});
 await p.waitForTimeout(300);const dx=await p.evaluate(()=>({ok:!!document.getElementById('tr-r'),txt:document.getElementById('tr-r').textContent.slice(0,40),prev:!!document.querySelector('#tr-r + details')}));
 console.log('2 traductor: japonés visible en Japón',jpSeen,'| en Dubái',JSON.stringify(dx));
 // 3) links de Maps + 4) mapa de cabecera
 await p.click('[data-tab=hoy]');await p.waitForTimeout(800);
 const links=[];for(const id of ['ix1','ix2','ix3']){await p.click(`[data-more="${id}"]`);await p.waitForTimeout(200);links.push(await p.evaluate(()=>decodeURIComponent(document.querySelector('#modal .sheet a').href.split('query=')[1])));await p.evaluate(()=>window.__go.closeM())}
 const hdr=await p.evaluate(()=>{const e=document.getElementById('dmapbg');return{on:e.classList.contains('on'),tiles:e.querySelectorAll('img').length,pins:e.querySelectorAll('.dpin').length,z:(e.querySelector('img')||{src:''}).src.split('/tile/')[1]}});
 await p.screenshot({path:'/tmp/claude-0/s/527891256346/scratchpad/t57c.png'});
 console.log('3 links Mapa:',links.join(' | '));console.log('4 cabecera:',JSON.stringify(hdr));
 // buildTrip guarda coordenadas y lugar de la IA
 const bt=await p.evaluate(()=>{const t=buildTrip({name:'X',country:'AE',start:'2027-03-01',end:'2027-03-02',hotels:[{n:'H',city:'Dubái',country:'AE',ci:'2027-03-01',co:'2027-03-02',lat:25.2,lng:55.27}],items:[{d:'2027-03-01',a:'Burj',place:'Burj Khalifa',city:'Dubái',lat:25.1972,lng:55.2744},{d:'2027-03-01',a:'Algo',lat:0,lng:0},{d:'2027-03-01',a:'Otro',lat:'abc',lng:999}]});return JSON.stringify([t.hotels[0].lat,t.hotels[0].geoAprox,...t.items.map(i=>[i.q||'',i.lat||'-'])])});
 console.log('5 buildTrip:',bt);
 console.log('errors',errs);await b.close()})();
