// Etiquetas de traslado por modo (en orden del recorrido) y hotel compacto con su etiqueta
const errs0=[];const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:380,height:1500}})).newPage();await mock(p);
 await p.route(/wikipedia|nominatim|arcgis|openstreetmap/,r=>r.fulfill({status:404,body:''}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='ejemplo'),d=t.hotels.map(h=>h.ci).sort()[0];
  t.items.push({id:'q1',d,t:'18:30 - 18:45',a:'Caminata al izakaya',k:'Transporte',tr:'A pie por Kiba'},{id:'q2',d,t:'21:00 - 21:30',a:'Taxi al hotel',k:'Transporte',tr:'Taxi'},{id:'q3',d,t:'22:00 - 22:40',a:'Bus nocturno a Shibuya',k:'Transporte',tr:'Toei Bus'});t.day=d;g.S.tab='hoy';g.render()});
 await p.waitForTimeout(500);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 console.log(await p.evaluate(()=>[...document.querySelectorAll('.item.tx')].map(x=>[...x.querySelectorAll('.txtag')].map(y=>y.textContent).join('+')+' | '+x.querySelector('h3').textContent.slice(0,30)).join('\n')));
 console.log('errors',errs);await b.close()})();
