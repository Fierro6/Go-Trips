// Asistente de viaje nuevo (6 pasos): duración, destino, fecha, compañeros, intereses, presupuesto → IA arma el itinerario
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 let prompt='';await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',async r=>{prompt=JSON.parse(r.request().postData()).text;await new Promise(x=>setTimeout(x,400));
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:JSON.stringify({name:'Roma en pareja',country:'IT',start:'2027-05-03',end:'2027-05-05',
   hotels:[{n:'Hotel Artemide',city:'Roma',country:'IT',addr:'Via Nazionale 22',ci:'2027-05-03',co:'2027-05-06',usd:600,note:'Sugerido por la IA: reservalo vos'}],
   items:[{d:'2027-05-03',t:'10:00 - 12:30',a:'Coliseo y Foro Romano',k:'Atracción',city:'Roma',tr:'Metro B Colosseo',c:'€18'},{d:'2027-05-03',t:'13:00 - 14:00',a:'Almuerzo en Monti',k:'Restaurante',city:'Roma'},{d:'2027-05-04',t:'09:00 - 12:00',a:'Museos Vaticanos',k:'Atracción',city:'Roma'}],todo:[{n:'Entradas Vaticano',c:'€20',w:'2 semanas antes'}]})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.waitForTimeout(200);await p.click('[data-newtrip]');await p.waitForTimeout(150);
 console.log('paso 1, siguiente deshabilitado:',await p.isDisabled('[data-wz=next]'));
 for(let i=0;i<3;i++)await p.click('[data-wzdays="1"]');await p.click('[data-wz=next]');
 await p.fill('#wz-q','roma');await p.waitForTimeout(100);await p.click('[data-wzcity="Roma|IT"]');
 console.log('color del país:',await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--shu').trim()));await p.click('[data-wz=next]');
 await p.evaluate(()=>{});for(let i=0;i<24;i++){if(await p.$('[data-wzday="2027-05-03"]:not(.out)'))break;await p.click('[data-wzmon="1"]')}await p.click('[data-wzday="2027-05-03"]:not(.out)');
 console.log('rango:',await p.textContent('.cal + p'));await p.click('[data-wz=next]');
 await p.click('[data-wzwho=pareja]');await p.click('[data-wz=next]');
 await p.$eval('[data-wzint=food]',e=>{e.value=4;e.dispatchEvent(new Event('input',{bubbles:true}))});console.log('etiqueta:',await p.textContent('#wzl-food'));await p.click('[data-wz=next]');
 console.log('generar deshabilitado sin presupuesto:',await p.isDisabled('[data-wz=gen]'));await p.click('[data-wzbud=normal]');
 await p.click('[data-wz=back]');console.log('volver mantiene interés:',await p.textContent('#wzl-food'));await p.click('[data-wz=next]');
 await p.click('[data-wz=gen]');await p.waitForTimeout(150);console.log('esperando:',(await p.textContent('.wz-wait h2')));await p.waitForTimeout(900);
 console.log('prompt:',['Destino: Roma, Italia','2027-05-03 al 2027-05-05','Pareja','Gastronomía: Me encanta','Presupuesto: Normal'].map(x=>prompt.includes(x)));
 console.log('viaje:',await p.evaluate(()=>{const t=window.__go.T.find(x=>x.name==='Roma en pareja');return t&&[t.start,t.end,t.country,t.items.length,t.hotels.length,t.prefs.who,window.__go.S.tab].join(' | ')}));
 console.log('errors',errs);await b.close()})();
