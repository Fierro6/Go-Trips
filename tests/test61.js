// Itinerario: vista compacta, visitado, mover a otro día y conectores entre paradas
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:380,height:900}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.route(/wikipedia|nominatim|arcgis|openstreetmap/,r=>r.fulfill({status:404,body:''}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
 const d=await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='ejemplo');t.day=t.start;t.items=t.items.filter(i=>i.d!==t.day);const d=t.day;
  t.items.push({id:'v1',d,t:'09:00 - 10:30',a:'Templo Senso-ji',k:'Atracción',lat:35.7148,lng:139.7967},{id:'v2',d,t:'11:00 - 12:00',a:'Tokyo Skytree',k:'Atracción',lat:35.7101,lng:139.8107},{id:'v3',d,t:'13:00 - 14:00',a:'Almuerzo en Ginza',k:'Restaurante',lat:35.6717,lng:139.765,geoAprox:true},{id:'v4',d,t:'15:00 - 16:00',a:'Museo sin ubicar',k:'Atracción'});
  g.S.tab='hoy';g.render();return d});
 await p.waitForTimeout(300);
 // 4) conectores
 const cs=await p.evaluate(()=>[...document.querySelectorAll('.list .conn a')].map(a=>a.textContent.trim()+' → '+decodeURIComponent(a.href).replace('https://www.google.com/maps/dir/?api=1&','')));
 console.log('4 conectores:\n  '+cs.join('\n  '));
 // 2) visitado
 await p.click('[data-vis=v1]');await p.waitForTimeout(200);
 const vis=await p.evaluate(()=>{const li=document.querySelector('[data-iid=v1]'),t=window.__go.T.find(x=>x.id==='ejemplo');return{guardado:t.items.find(i=>i.id==='v1').visited,clase:li.classList.contains('visited'),opac:getComputedStyle(li.lastElementChild).opacity,tachado:getComputedStyle(li.querySelector('h3')).textDecorationLine,barra:document.querySelector('.hvn').textContent}});
 const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('gonihon-trips')).find(x=>x.id==='ejemplo').items.find(i=>i.id==='v1').visited);
 console.log('2 visitado:',JSON.stringify(vis),'| en el viaje guardado:',stored);
 // 1) vista compacta
 await p.click('[data-hv=comp]');await p.waitForTimeout(200);
 const cmp=await p.evaluate(()=>({filas:[...document.querySelectorAll('.list.cmp .item[data-iid]')].map(li=>li.querySelector('.time b').textContent+' '+li.querySelector('.ctx b').textContent+' ('+li.querySelector('.ctx small').textContent+')'+(li.classList.contains('visited')?' ✓':'')),fotos:document.querySelectorAll('.list .hero').length,alto:Math.round(document.querySelector('.list').getBoundingClientRect().height),pref:localStorage.getItem('gonihon-hv')}));
 console.log('1 compacta:',JSON.stringify(cmp));
 await p.click('[data-hv=det]');await p.waitForTimeout(200);console.log('  detallada alto:',await p.evaluate(()=>Math.round(document.querySelector('.list').getBoundingClientRect().height)));
 // 3) mover a otro día
 await p.click('[data-more=v2]');await p.waitForTimeout(200);await p.click('#modal [data-mvpick=v2]');await p.waitForTimeout(200);
 const opts=await p.evaluate(()=>[...document.querySelectorAll('#modal [data-mvday]')].length);
 const target=await p.evaluate(()=>document.querySelectorAll('#modal [data-mvday]:not([disabled])')[1].dataset.mvday);
 await p.click(`#modal [data-mvday="${target}"]`);await p.waitForTimeout(300);
 const mv=await p.evaluate(id=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),i=t.items.find(x=>x.id==='v2');return{d:i.d,datos:i.a+' '+i.t+' '+i.lat,toast:document.getElementById('toast').textContent,enLista:!!document.querySelector('[data-iid=v2]')}},'v2');
 console.log('3 mover: días',opts,'| →',target.split('|')[1],JSON.stringify(mv));
 await p.click('#toast [data-undo]');await p.waitForTimeout(200);console.log('  deshacer:',await p.evaluate(()=>window.__go.T.find(x=>x.id==='ejemplo').items.find(x=>x.id==='v2').d),'(debe ser',d+')');
 console.log('errors',errs);await b.close()})();
