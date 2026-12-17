// Mis viajes: tarjetas con portada automática (Wikipedia, caché, respaldo editorial), sello y resumen; vuelo compacto en el día
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');const SP=require('os').tmpdir()+'/',IMG=process.env.COVERS||'/tmp/claude-0/s/527891256346/scratchpad/';
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.route(/wikipedia|nominatim|openstreetmap|arcgis/,r=>r.fulfill({status:404,body:''}));
 const W=[];let slow=null;const gate=new Promise(r=>slow=r);
 await p.route(/wikipedia\.org\/w\/api\.php/,async r=>{const u=new URL(r.request().url()),ti=u.searchParams.get('titles'),h=u.host;W.push(h.split('.')[0]+':'+ti);
  const M={'en:Mount Fuji':'https://upload.wikimedia.org/c1.jpg','es:Lisboa':'https://upload.wikimedia.org/c2.jpg','es:Japón':'https://upload.wikimedia.org/Flag_of_Japan.svg.png'};
  const src=M[h.split('.')[0]+':'+ti];r.fulfill({contentType:'application/json',body:JSON.stringify({query:{pages:{'1':src?{title:ti,thumbnail:{source:src}}:{title:ti}}}})})});
 await p.route(/upload\.wikimedia\.org\/(c\d)\.jpg/,async r=>{await gate;const n=/(c\d)\.jpg/.exec(r.request().url())[1];r.fulfill({contentType:'image/jpeg',body:fs.readFileSync(IMG+n+'.jpg')})});
 await p.goto('file://'+process.argv[2],{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);await p.click('[data-wgo]');await p.waitForTimeout(200);
 await p.evaluate(()=>{const g=window.__go;const mk=(id,name,country,city,start)=>({id,name,start,end:start.replace(/-\d\d$/,'-20'),day:start,country,items:[],hotels:city?[{id:'h'+id,n:'Hotel '+city,city,country,ci:start,co:start.replace(/-\d\d$/,'-20')}]:[],flights:[],wallet:[],gastos:[],todo:[],done:[],prep:[],budget:60,night:{}});
  g.T.push(mk('pt','Portugal','PT','Lisboa','2027-06-10'),mk('zz','Escapada','AE','','2027-07-01'));g.S.tripId=null;g.render()});
 await p.waitForTimeout(300);
 const st=()=>p.evaluate(()=>[...document.querySelectorAll('.trip.tc')].map(c=>{const bn=c.querySelector('.tc-ban'),im=bn.querySelector('img');return c.querySelector('h3').textContent.slice(0,10)+': '+[...bn.classList].filter(x=>x!=='tc-ban').join('+')+(im?' img('+(im.classList.contains('ok')?'cargada':'cargando')+')':'')}));
 console.log('mientras carga:',JSON.stringify(await st()));await p.screenshot({path:SP+'t65a.png'});
 slow();await p.waitForTimeout(1500);console.log('después:',JSON.stringify(await st()));console.log('consultas:',W.join(' ; '));
 const card=await p.evaluate(()=>{const c=document.querySelector('.trip.tc[data-open="ejemplo"]'),cs=getComputedStyle(c),bn=c.querySelector('.tc-ban'),stp=c.querySelector('.tc-stamp'),bd=c.querySelector('.tc-badge');const r1=bn.getBoundingClientRect(),r2=stp.getBoundingClientRect();
  return{radio:cs.borderRadius,fondo:cs.backgroundColor,alto:Math.round(r1.height),badge:bd.textContent,blur:getComputedStyle(bd).backdropFilter,sello_sobresale:Math.round(r2.bottom-r1.bottom),sub:(c.querySelector('.tc-sub')||{}).textContent,filas:[...c.querySelectorAll('.tc-row')].map(x=>x.textContent.trim())}});
 console.log('tarjeta:',JSON.stringify(card));
 await p.screenshot({path:SP+'t65b.png',fullPage:true});
 // caché: al volver a dibujar no se consulta de nuevo
 const n0=W.length;await p.evaluate(()=>window.__go.render());await p.waitForTimeout(600);console.log('consultas nuevas al re-dibujar:',W.length-n0);
 // viaje nuevo sin señal → respaldo editorial y sin guardar fallo
 await ctx.setOffline(true);await p.evaluate(()=>{const g=window.__go;g.T.push({id:'off',name:'Italia',start:'2027-09-01',end:'2027-09-09',day:'2027-09-01',country:'IT',items:[],hotels:[],flights:[],wallet:[],gastos:[],todo:[],done:[],prep:[],budget:60,night:{}});g.render()});await p.waitForTimeout(400);
 console.log('sin señal:',await p.evaluate(()=>[...document.querySelector('[data-cover="off"]').classList].join('+')+' guardado:'+JSON.stringify(Object.keys(JSON.parse(localStorage.getItem('gonihon-covers')||'{}')))));
 await ctx.setOffline(false);
 // mantener apretado → borrar; tocar → abrir
 await p.locator('.trip.tc[data-open="zz"]').scrollIntoViewIfNeeded();const bx=await p.locator('.trip.tc[data-open="zz"]').boundingBox();await p.mouse.move(bx.x+100,bx.y+60);await p.mouse.down();await p.waitForTimeout(900);await p.mouse.up();await p.waitForTimeout(200);
 console.log('apretado:',await p.evaluate(()=>!document.getElementById('modal').hidden&&document.getElementById('modal').textContent.replace(/\s+/g,' ').slice(0,60)));await p.evaluate(()=>window.__go.closeM());
 console.log('botones arriba:',await p.evaluate(()=>[...document.querySelectorAll('.toprow .btn')].map(x=>x.textContent.trim()).join(' | ')));
 // oscuro
 await p.evaluate(()=>{document.documentElement.dataset.look='dark'});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(600);await p.screenshot({path:SP+'t65c.png'});
 console.log('oscuro fondo:',await p.evaluate(()=>getComputedStyle(document.querySelector('.trip.tc')).backgroundColor));
 await p.evaluate(()=>{document.documentElement.dataset.look='light'});
 await p.click('.trip.tc[data-open="ejemplo"]');await p.waitForTimeout(400);console.log('abre:',await p.evaluate(()=>window.__go.S.tripId));
 // vuelos en el día: detallado y compacto
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='ejemplo');t.flights=[{id:'f1',airline:'Air Canada',num:'AC 1205',from:{code:'MIA',city:'Miami'},to:{code:'YUL',city:'Montreal',name:'Montréal–Trudeau International Airport'},dep:'2027-04-06T08:00',arr:'2027-04-06T11:47'},{id:'f2',airline:'Air Canada',num:'AC 5',from:{code:'YUL',city:'Montreal'},to:{code:'NRT',city:'Tokyo'},dep:'2027-04-06T13:05',arr:'2027-04-07T15:20',docs:[{data:'data:image/png;base64,iVBORw0KGgo=',mime:'image/png',name:'pase'}]}];t.day='2027-04-06';g.S.tab='hoy';g.S.hv='det';g.render()});
 await p.waitForTimeout(300);const fv=()=>p.evaluate(()=>[...document.querySelectorAll('li.fev')].map(l=>{const h=l.querySelector('h3,.ctx b'),r=l.getBoundingClientRect();return Math.round(r.height)+'px '+h.textContent+' ['+[...l.querySelectorAll('.ab,.crow')].map(x=>x.textContent.trim()).join(', ')+']'}));
 console.log('vuelos detallado:',JSON.stringify(await fv(),null,1));await p.evaluate(()=>document.querySelector('li.fev').scrollIntoView({block:'start'}));await p.screenshot({path:SP+'t65d.png'});
 await p.click('[data-hv="comp"]');await p.waitForTimeout(300);console.log('vuelos compacto:',JSON.stringify(await fv(),null,1));
 await p.evaluate(()=>document.querySelector('li.fev').scrollIntoView({block:'start'}));await p.screenshot({path:SP+'t65e.png'});
 await p.click('li.fev .crow');await p.waitForTimeout(200);console.log('compacto abre vuelo:',await p.evaluate(()=>!document.getElementById('modal').hidden));
 await p.evaluate(()=>{window.__go.closeM();window.__go.S.hv='det'});
 console.log('errors',errs);await b.close()})();
