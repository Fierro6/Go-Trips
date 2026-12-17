// Día a día: mapa de la ciudad de fondo (abre Google Maps) y tarjeta con la fecha · sesión iniciada abre en «Mis viajes»
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:400,height:860}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 const tile=fs.existsSync(process.argv[3]||'')?fs.readFileSync(process.argv[3]):Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
 let tiles=0,geo=0;await p.route(/server\.arcgisonline\.com/,r=>{tiles++;r.fulfill({status:200,contentType:'image/png',body:tile})});
 await p.route(/nominatim\.openstreetmap\.org/,r=>{geo++;r.fulfill({status:200,contentType:'application/json',body:'[{"lat":"36.146","lon":"137.252"}]'})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),i=t.items.find(x=>/Miyagawa/.test(x.a))||t.items[40];t.day=i.d;window.__go.S.tab='hoy';window.__go.render()});
 await p.waitForTimeout(2200);
 console.log('mapa:',tiles,'baldosas,',geo,'búsqueda | link:',await p.getAttribute('#dmapbg','href'));
 console.log('título:',await p.textContent('.daycard h1'),'| tamaño:',await p.$eval('.daycard h1',e=>getComputedStyle(e).fontSize));
 await p.screenshot({path:'map1.png'});
 // al reabrir con la sesión iniciada: directo a «Mis viajes»
 await p.reload();await p.waitForTimeout(800);console.log('bienvenida visible:',await p.isVisible('#welcome'),'| mis viajes:',(await p.textContent('#band')).includes('Mis viajes'));
 console.log('errors',errs);await b.close()})();
