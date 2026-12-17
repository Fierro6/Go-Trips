// Fotos de paradas en cascada: Wikipedia → Commons → Openverse → ilustración por categoría; imageQuery de la IA; caché
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');const SP=require('os').tmpdir()+'/',IMG=process.env.COVERS||'/tmp/claude-0/s/527891256346/scratchpad/';
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 const L=[];await p.route(/nominatim|openstreetmap|arcgis|translate|mymemory/,r=>r.fulfill({status:404,body:''}));
 await p.route(/wikipedia\.org\/w\/api\.php/,r=>{const u=new URL(r.request().url()),q=u.searchParams.get('gsrsearch')||u.searchParams.get('titles')||'',h=u.host.split('.')[0];L.push('wiki-'+h+':'+q);
  const hit=/Laguna de los Tres/.test(q)?{'1':{title:'Laguna de los Tres',index:1,fullurl:'https://es.wikipedia.org/wiki/Laguna_de_los_Tres',thumbnail:{source:'https://upload.wikimedia.org/laguna.jpg'}}}:{};r.fulfill({contentType:'application/json',body:JSON.stringify({query:{pages:hit}})})});
 await p.route(/commons\.wikimedia\.org\/w\/api\.php/,r=>{const q=new URL(r.request().url()).searchParams.get('gsrsearch');L.push('commons:'+q);
  const pages=/Chorrillo/.test(q)?{'1':{title:'File:Chorrillo map.png',index:1,imageinfo:[{url:'https://upload.wikimedia.org/map.png',thumburl:'https://upload.wikimedia.org/map.png',mime:'image/png',width:900,height:900}]},'2':{title:'File:Chorrillo del Salto.jpg',index:2,imageinfo:[{url:'https://upload.wikimedia.org/chorrillo.jpg',thumburl:'https://upload.wikimedia.org/chorrillo_960.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:Chorrillo_del_Salto.jpg',mime:'image/jpeg',width:1600,height:1000}]}}:{};
  r.fulfill({contentType:'application/json',body:JSON.stringify({query:{pages}})})});
 await p.route(/api\.openverse\.org/,r=>{const q=new URL(r.request().url()).searchParams.get('q');L.push('openverse:'+q);
  const res=/coffee/.test(q)?[{url:'https://live.staticflickr.com/rota.jpg',thumbnail:'https://api.openverse.org/v1/images/x/thumb/',title:'cafe'},{url:'https://live.staticflickr.com/cafe.jpg',foreign_landing_url:'https://flickr.com/cafe',title:'Cozy cafe'}]:[];r.fulfill({contentType:'application/json',body:JSON.stringify({results:res})})});
 await p.route(/upload\.wikimedia\.org|live\.staticflickr\.com\/cafe/,r=>r.fulfill({contentType:'image/jpeg',body:fs.readFileSync(IMG+'c1.jpg')}));
 await p.route(/live\.staticflickr\.com\/rota|openverse\.org\/v1\/images\/x\/thumb/,r=>r.fulfill({status:404,body:''}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);await p.click('[data-wgo]');await p.waitForTimeout(200);
 // los prompts piden imageQuery y buildTrip lo guarda
 const bt=await p.evaluate(()=>{const j={name:'Patagonia',country:'AR',start:'2027-06-10',end:'2027-06-12',hotels:[{n:'Rancho Grande Hostel',city:'El Chaltén',country:'AR',ci:'2027-06-10',co:'2027-06-12'}],items:[
  {d:'2027-06-10',t:'09:00 - 12:00',a:'Caminata corta al Chorrillo del Salto',k:'Atracción',city:'El Chaltén',imageQuery:'Chorrillo del Salto El Chaltén'},
  {d:'2027-06-10',t:'13:00 - 18:00',a:'Trekking a la Laguna de los Tres',k:'Atracción',city:'El Chaltén',imageQuery:'Laguna de los Tres El Chaltén'},
  {d:'2027-06-10',t:'18:30 - 19:30',a:'Café caliente y merienda reparadora',k:'Café',city:'El Chaltén',imageQuery:'hot coffee waffle cozy cafe'},
  {d:'2027-06-10',t:'20:00 - 21:00',a:'Mirador escondido del pueblo',k:'Atracción',city:'El Chaltén'},
  {d:'2027-06-10',t:'21:30 - 22:30',a:'Cena de cordero',k:'Restaurante',city:'El Chaltén',imageQuery:'lamb roast patagonia dinner'}]};
  const t=buildTrip(j);t.id='pat';window.__go.T.push(t);window.__go.S.tripId='pat';window.__go.S.tab='hoy';window.__go.S.hv='det';t.day='2027-06-10';window.__go.render();
  const html=document.documentElement.outerHTML;return{iq:t.items.map(i=>i.iq||'(sin)'),prompts:(html.match(/"imageQuery":"búsqueda para la foto/g)||[]).length}});
 console.log('IA:',JSON.stringify(bt));
 await p.waitForTimeout(4000);
 const res=await p.evaluate(()=>window.__go.T.find(x=>x.id==='pat').items.map(i=>i.a.slice(0,26)+' → '+(i.wimg?(i.wimg.u?i.wimg.s+' '+i.wimg.u.split('/').pop():'sin foto'):'—')));
 console.log('resultado:',JSON.stringify(res,null,1));
 console.log('orden de consultas:\n  '+L.join('\n  '));
 const heros=await p.evaluate(()=>[...document.querySelectorAll('li.item .hero')].map(h=>h.classList.contains('ph')?'ilustración '+(h.querySelector('.art')?'sí':'no'):'foto '+(h.querySelector('.cred')||{}).textContent));
 console.log('tarjetas:',JSON.stringify(heros));
 await p.evaluate(()=>document.querySelector('li.item .hero').scrollIntoView({block:'start'}));await p.screenshot({path:SP+'t66a.png'});
 await p.evaluate(()=>[...document.querySelectorAll('li.item .hero')][3].scrollIntoView({block:'start'}));await p.screenshot({path:SP+'t66b.png'});
 // caché: re-dibujar y volver a correr no consulta de nuevo
 const n0=L.length;await p.evaluate(()=>{window.__go.render()});await p.waitForTimeout(1500);console.log('consultas nuevas al re-dibujar:',L.length-n0);
 // parada vieja (sin foto con la búsqueda vieja) se reintenta con la cascada; sin señal → ilustración y nada guardado
 await ctx.setOffline(true);await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='pat');t.items.push({id:'old',d:'2027-06-10',t:'23:00',a:'Paseo nocturno por el río de las Vueltas',k:'Atracción',wimg:{q:'x',u:'',p:'',v:2}});window.__go.render()});await p.waitForTimeout(800);
 console.log('sin señal:',await p.evaluate(()=>{const i=window.__go.T.find(x=>x.id==='pat').items.find(x=>x.id==='old'),h=document.querySelector('.hero[data-wimg="old"]');return 'v'+i.wimg.v+' '+(h&&h.querySelector('.art')?'ilustración':'?')}));
 await ctx.setOffline(false);await p.evaluate(()=>window.__go.render());await p.waitForTimeout(2500);
 console.log('con señal otra vez:',await p.evaluate(()=>{const i=window.__go.T.find(x=>x.id==='pat').items.find(x=>x.id==='old');return 'v'+i.wimg.v+' '+(i.wimg.u||'sin foto')}));
 await p.evaluate(()=>document.documentElement.dataset.look='dark');await p.waitForTimeout(800);await p.evaluate(()=>[...document.querySelectorAll('li.item .hero')][3].scrollIntoView({block:'start'}));await p.waitForTimeout(400);await p.screenshot({path:SP+'t66c.png'});
 console.log('errors',errs);await b.close()})();
