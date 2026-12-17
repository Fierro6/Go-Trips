// Día a día: cada lugar busca su foto en Wikipedia (o usa la que indicó la IA) y la muestra grande arriba, con los datos abajo
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:400,height:860}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 const tile=fs.existsSync(process.argv[3]||'')?fs.readFileSync(process.argv[3]):Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
 await p.route(/server\.arcgisonline\.com|upload\.wikimedia\.org/,r=>r.fulfill({status:200,contentType:'image/png',body:tile}));
 await p.route(/nominatim/,r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
 const asked=[];await p.route(/wikipedia\.org\/w\/api\.php/,r=>{const u=new URL(r.request().url());asked.push(u.hostname.slice(0,2)+':'+(u.searchParams.get('titles')||u.searchParams.get('gsrsearch')));
  const q=(u.searchParams.get('titles')||u.searchParams.get('gsrsearch')||'');let pages={};
  if(/Kinkaku/i.test(q))pages={1:{index:1,title:'Kinkaku-ji',fullurl:'https://en.wikipedia.org/wiki/Kinkaku-ji',thumbnail:{source:'https://upload.wikimedia.org/k.jpg'}}};
  else if(/Ichiran/i.test(q))pages={1:{index:1,title:'Ramen',thumbnail:{source:'https://upload.wikimedia.org/ramen.jpg'}}};// no coincide el nombre: no se usa
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({query:{pages}})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='ejemplo'),d=t.items[5].d;t.day=d;
  t.items=t.items.filter(i=>i.d!==d);t.items.push({id:'zw1',d,t:'09:00 - 10:30',a:'Pabellón Dorado',wk:'Kinkaku-ji',k:'Atracción',city:'Kioto'},{id:'zw2',d,t:'12:00 - 13:00',a:'Almuerzo en Ichiran',k:'Restaurante',city:'Kioto'},{id:'zw3',d,t:'14:00 - 14:30',a:'Metro a Gion',k:'Transporte',city:'Kioto',tr:'Metro'},{id:'zw4',d,t:'15:00 - 15:40',a:'Tren a Nara',k:'Atracción',city:'Kioto'});
  g.S.tab='hoy';g.render()});
 await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>[...document.querySelectorAll('.list .item[data-iid]')].map(li=>{const h=li.querySelector('.hero'),im=h&&h.querySelector('img');
  const hb=h&&h.getBoundingClientRect(),tb=li.querySelector('h3').getBoundingClientRect();return li.dataset.iid+':'+(h?(im?'foto '+im.src.split('/').pop()+' '+Math.round(hb.width)+'x'+Math.round(hb.height)+(tb.top>=hb.bottom?' datos abajo':' DATOS ARRIBA'):'sin foto (ícono)'):(li.querySelector('.thumb,img')?'CON FOTO':'transporte sin foto'))}));
 console.log(info.join(' | '));console.log('consultas:',asked.join(' ; '));
 const it=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo');return [t.items.find(i=>i.id==='zw1').wimg]});console.log('guardado:',JSON.stringify(it));
 await p.screenshot({path:'hero1.png'});
 await p.click('.item[data-iid="zw1"] .hero');await p.waitForTimeout(300);console.log('modal:',(await p.textContent('#modal')).replace(/\s+/g,' ').slice(0,140));
 await p.click('[data-wimgdel="zw1"]');await p.waitForTimeout(300);console.log('después de quitar:',await p.$eval('.item[data-iid="zw1"] .hero',e=>e.className));
 // al volver a abrir no vuelve a buscar
 const n=asked.length;await p.evaluate(()=>window.__go.render());await p.waitForTimeout(800);console.log('consultas nuevas al re-dibujar:',asked.length-n);
 console.log('errors',errs);await b.close()})();
