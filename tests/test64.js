// Pulido: EmptyState en vuelos, hoteles, entradas, gastos, diario y checklist; skeletons de fotos, mapas y lista de viajes; sin «Día por día» en Mi viaje
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const SP=require('os').tmpdir()+'/';
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:380,height:760}});p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let wikiGo=null;const wikiWait=new Promise(r=>wikiGo=r);
 await p.route(/wikipedia/,async r=>{await wikiWait;r.fulfill({status:404,body:''})});
 await p.route(/nominatim|openstreetmap|arcgis|translate\.googleapis|mymemory/,r=>r.fulfill({status:404,body:''}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);await p.click('[data-wgo]');await p.waitForTimeout(300);
 // viaje nuevo vacío
 await p.evaluate(()=>{const g=window.__go;const n={id:'vacio',name:'Lisboa',start:'2027-05-01',end:'2027-05-04',day:'2027-05-01',country:'PT',items:[],hotels:[],flights:[],wallet:[],gastos:[],todo:[],done:[],prep:[],budget:60,night:{}};g.T.push(n);g.S.tripId='vacio';g.S.tab='hoy';g.save&&g.save('trips',g.T);g.render()});
 await p.waitForTimeout(300);
 const es=()=>p.evaluate(()=>[...document.querySelectorAll('.es')].filter(x=>x.offsetParent).map(x=>x.querySelector('.es-t').textContent+' ['+[...x.querySelectorAll('.es-a .btn')].map(b=>b.textContent).join(' | ')+'] ic:'+!!x.querySelector('.es-ic svg')));
 console.log('Hoy:',JSON.stringify(await es()));
 await p.screenshot({path:SP+'t64a.png'});
 for(const r of ['vuelos','hoteles','entradas']){await p.evaluate(r=>{const g=window.__go;g.S.tab='hoteles';g.S.rtab=r;g.render()},r);await p.waitForTimeout(150);
  console.log('Reservas/'+r+':',JSON.stringify(await es()),'| botones sueltos arriba:',await p.evaluate(()=>[...document.querySelectorAll('#view .btns > .btn')].filter(x=>x.offsetParent&&!x.closest('.es')).map(x=>x.textContent).join(',')));
  if(r==='vuelos')await p.screenshot({path:SP+'t64b.png'})}
 await p.evaluate(()=>{const g=window.__go;g.S.rtab='vuelos';g.render()});await p.click('.es [data-addflight]');await p.waitForTimeout(200);console.log('  «+ Agregar primer vuelo» abre:',await p.evaluate(()=>!document.getElementById('modal').hidden&&document.querySelector('#modal h2').textContent));await p.evaluate(()=>window.__go.closeM());
 await p.evaluate(()=>{const g=window.__go;g.S.tab='gastos';g.render()});await p.waitForTimeout(150);
 console.log('Gastos:',JSON.stringify(await es()));await p.click('[data-esfocus="gy"]');await p.waitForTimeout(400);console.log('  foco en monto:',await p.evaluate(()=>document.activeElement.id));
 // diario y checklist (modales)
 await p.evaluate(()=>{const g=window.__go;g.S.tab='viaje';g.render()});await p.waitForTimeout(150);
 console.log('Mi viaje sin «Día por día»:',await p.evaluate(()=>!/Día por día/.test(document.getElementById('view').textContent)&&!document.querySelector('#view .daylink')));
 await p.click('[data-journal]');await p.waitForTimeout(200);console.log('Diario:',JSON.stringify(await es()));await p.screenshot({path:SP+'t64c.png'});
 await p.click('.es [data-esgo]');await p.waitForTimeout(200);console.log('  «Sumar un recuerdo» lleva a:',await p.evaluate(()=>window.__go.S.tab+' modal cerrado '+document.getElementById('modal').hidden));
 await p.evaluate(()=>{const g=window.__go;g.S.tab='viaje';g.render()});await p.click('[data-prep]');await p.waitForTimeout(200);console.log('Checklist:',JSON.stringify(await es()));
 await p.evaluate(()=>document.getElementById('pr-pass').value='');await p.click('.es [data-essubmit]');console.log('  «Armar con IA» sin pasaporte → foco:',await p.evaluate(()=>document.activeElement.id));
 await p.evaluate(()=>window.__go.closeM());
 // skeleton de fotos: parada nueva mientras se busca la foto
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='vacio');t.items.push({id:'s1',d:'2027-05-01',t:'10:00',a:'Torre de Belém',k:'Atracción'});g.S.tab='hoy';g.render()});
 await p.waitForTimeout(400);const sk1=await p.evaluate(()=>{const h=document.querySelector('.hero.ph');return h&&{sk:h.classList.contains('sk'),anim:getComputedStyle(h).animationName}});
 wikiGo();await p.waitForTimeout(1500);console.log('Foto buscándose:',JSON.stringify(sk1),'→ al terminar sin foto, sk:',await p.evaluate(()=>document.querySelector('.hero.ph').classList.contains('sk')));
 // imágenes cargando → con brillo hasta que cargan
 console.log('img sin cargar:',await p.evaluate(async()=>{const d=document.createElement('div');d.className='thumbs';d.innerHTML='<img id="ti" alt="">';document.body.append(d);const im=d.firstChild;const a=getComputedStyle(im).animationName;im.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';await new Promise(r=>setTimeout(r,200));const z=getComputedStyle(im).animationName;d.remove();return a+' → '+z}));
 // skeleton de la lista de viajes durante la sincronización
 console.log('Lista vacía sincronizando:',await p.evaluate(()=>{const g=window.__go;const keep=g.T.splice(0);g.SYNC.busy=true;g.S.tripId=null;g.render();const r={sk:document.querySelectorAll('.sk-trip').length,es:!!document.querySelector('.trips .es')};g.SYNC.busy=false;g.render();r.despues=document.querySelector('.trips .es .es-t').textContent;g.T.push(...keep);return r}));
 // modo oscuro: el skeleton usa los colores oscuros
 await p.evaluate(()=>{document.documentElement.dataset.look='dark';const g=window.__go;g.S.tripId='vacio';g.S.tab='hoteles';g.S.rtab='hoteles';g.render()});await p.waitForTimeout(200);
 await p.evaluate(()=>{document.getElementById('view').insertAdjacentHTML('afterbegin','<div class="trip sk-trip"><span class="sk sk-stamp"></span><span class="sk-lines"><i class="sk w40"></i><i class="sk w80"></i><i class="sk w60"></i></span></div>')});
 await p.screenshot({path:SP+'t64d.png'});
 console.log('errors',errs);await b.close()})();
