// Acciones de una parada sin repetir: tarjeta con Cómo ir · Nota · ⋯, y el menú ⋯ con Qué hay cerca, Ver en Maps, Editar y Borrar
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:380,height:760}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.route(/wikipedia|nominatim|arcgis|openstreetmap/,r=>r.fulfill({status:404,body:''}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
 const li=await p.$('.list > li.item:not(.hev) .acts1');
 console.log('tarjeta:',await li.evaluate(x=>[...x.children].map(c=>c.textContent.trim()||c.getAttribute('aria-label')).join(' · ')));
 await p.click('.list > li.item:not(.hev) [data-more]');await p.waitForTimeout(300);
 console.log('menú ⋯:',await p.evaluate(()=>[...document.querySelectorAll('#modal .sheet>*')].map(c=>c.textContent.trim()).join(' · ')));
 await p.click('#modal .sheet [data-askdel]');await p.waitForTimeout(300);console.log('borrar pide confirmación:',await p.evaluate(()=>document.querySelector('#modal h2').textContent));
 console.log('errors',errs);await b.close()})();
