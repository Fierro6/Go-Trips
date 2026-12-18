// Check-out/in ajustado al vuelo del día y menú ⋯ del hotel (cambiar hora, volver a la automática, mover de día)
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const SP=require('os').tmpdir()+'/';
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.route(/wikipedia|wikimedia|openverse|nominatim|openstreetmap|arcgis/,r=>r.fulfill({status:404,body:''}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1500);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);await p.click('[data-wgo]');await p.waitForTimeout(200);
 await p.evaluate(()=>{const g=window.__go;g.T.push({id:'dxb',name:'Dubái',start:'2027-05-09',end:'2027-05-12',day:'2027-05-12',country:'AE',items:[],
  hotels:[{id:'h1',n:'Premier Inn Dubai Al Jaddaf',city:'Dubái',country:'AE',ci:'2027-05-09',co:'2027-05-12',checkin:'15:00',checkout:'12:00'}],
  flights:[{id:'f0',airline:'Emirates',num:'EK 248',from:{code:'EZE',city:'Buenos Aires',country:'AR'},to:{code:'DXB',city:'Dubái',country:'AE'},dep:'2027-05-08T23:30',arr:'2027-05-09T21:05'},
   {id:'f1',airline:'Emirates',num:'EK 247',from:{code:'DXB',city:'Dubái',country:'AE'},to:{code:'EZE',city:'Buenos Aires',country:'AR'},dep:'2027-05-12T08:05',arr:'2027-05-12T21:05',conf:'BRS8EP'}],
  wallet:[],gastos:[],todo:[],done:[],prep:[],budget:60,night:{}});g.S.tripId='dxb';g.S.tab='hoy';g.S.hv='det';g.render()});
 await p.waitForTimeout(300);
 const day=()=>p.evaluate(()=>[...document.querySelectorAll('#view .list > li.item')].map(l=>l.querySelector('.time b').textContent+' '+(l.classList.contains('hev')?'HOTEL '+(l.querySelector('.txtag.sub,.ctx small')||{}).textContent+((l.querySelector('.hvadj')||{}).textContent?' ['+l.querySelector('.hvadj').textContent+']':''):'VUELO '+(l.querySelector('h3,.ctx b')||{}).textContent)));
 console.log('12 may:',JSON.stringify(await day()));console.log('  nota:',await p.evaluate(()=>document.querySelector('li.hev .hinfo').textContent));
 await p.screenshot({path:SP+'t67a.png'});
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='dxb');t.day='2027-05-09';g.render()});await p.waitForTimeout(200);
 console.log('9 may (llegada):',JSON.stringify(await day()));console.log('  nota:',await p.evaluate(()=>document.querySelector('li.hev .hinfo').textContent));
 // ⋯ → cambiar hora
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='dxb');t.day='2027-05-12';g.render()});await p.waitForTimeout(200);
 await p.click('li.hev [data-hevmore]');await p.waitForTimeout(200);
 console.log('menú ⋯:',await p.evaluate(()=>document.getElementById('hv-t').value+' | '+[...document.querySelectorAll('#modal .sheet button')].map(x=>x.textContent).join(' · ')));
 await p.screenshot({path:SP+'t67b.png'});
 await p.fill('#hv-t','03:45');await p.click('[data-hevset]');await p.waitForTimeout(200);console.log('hora tuya:',JSON.stringify(await day()));
 await p.click('li.hev [data-hevmore]');await p.click('[data-hevauto]');await p.waitForTimeout(200);console.log('automática otra vez:',JSON.stringify((await day())[0]));
 // mover el check-out a otro día
 await p.click('li.hev [data-hevmore]');await p.click('[data-hevday]');await p.waitForTimeout(200);
 console.log('días:',await p.evaluate(()=>[...document.querySelectorAll('[data-hevmv]')].map(x=>x.dataset.hevmv.split('|')[2].slice(5)+(x.disabled?'✗':'✓')).join(' ')));
 await p.click('[data-hevmv="h1|out|2027-05-11"]');await p.waitForTimeout(200);
 console.log('movido:',await p.evaluate(()=>window.__go.T.find(x=>x.id==='dxb').hotels[0].co),'| 12 may ahora:',JSON.stringify(await day()));
 await p.click('#toast button');await p.waitForTimeout(200);console.log('deshacer:',await p.evaluate(()=>window.__go.T.find(x=>x.id==='dxb').hotels[0].co));
 // compacta: la fila del hotel abre el menú
 await p.click('[data-hv="comp"]');await p.waitForTimeout(200);console.log('compacta:',JSON.stringify(await day()));
 await p.click('li.hev .crow');await p.waitForTimeout(200);console.log('  abre menú:',await p.evaluate(()=>!!document.getElementById('hv-t')));await p.evaluate(()=>window.__go.closeM());
 await p.evaluate(()=>{window.__go.S.hv='det'});
 console.log('errors',errs);await b.close()})();
