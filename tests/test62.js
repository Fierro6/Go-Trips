// Adjuntos (foto/QR y PDF) en vuelos, hoteles y billetera con visor a pantalla completa; hora local en vuelos; modo sin conexión
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');
const SP=require('os').tmpdir()+'/',FX=__dirname+'/fixtures/',PJ=process.env.PDFJS||'/tmp/claude-0/s/527891256346/scratchpad/pj/package/build/';
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:380,height:760}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.route(/wikipedia|nominatim|arcgis|openstreetmap/,r=>r.fulfill({status:404,body:''}));
 await p.route(/cdnjs.*pdf\.min\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(PJ+'pdf.min.js')}));
 await p.route(/cdnjs.*pdf\.worker\.min\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(PJ+'pdf.worker.min.js')}));
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
 await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='ejemplo');t.flights=[{id:'fz1',airline:'ANA',num:'NH256',from:{code:'FUK',city:'Fukuoka'},to:{code:'HND',city:'Tokio'},dep:'2027-04-30T08:00',arr:'2027-04-30T09:35'}];
  t.wallet=[{id:'wz1',type:'Entrada',n:'teamLab',photo:null}];g.S.tab='hoteles';g.S.rtab='vuelos';g.render()});
 await p.waitForTimeout(300);
 // 2) hora local
 console.log('2 hora local en tarjeta:',await p.evaluate(()=>[...document.querySelectorAll('.fl .tzl')].map(x=>x.textContent).join(' | ')));
 // 1) adjuntar foto al vuelo
 await p.click('[data-flight=fz1]');await p.waitForTimeout(300);
 console.log('  detalle:',await p.evaluate(()=>[...document.querySelectorAll('#modal .tzl')].map(x=>x.textContent).join(' | ')+' · '+[...document.querySelectorAll('#modal .dl dd')].slice(0,1).map(x=>x.textContent).join('')));
 await p.setInputFiles('#modal [data-docadd="f|fz1"]',{name:'pase NH256.png',mimeType:'image/png',buffer:fs.readFileSync(FX+'qr.png')});await p.waitForTimeout(800);
 const fdoc=await p.evaluate(async()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),d=t.flights[0].docs[0];const bl=await window.goBlob(d.id);return{d:JSON.stringify(d),blob:bl&&bl.size,thumbs:document.querySelectorAll('#modal .doc:not(.add)').length}});
 console.log('1 vuelo adjunto:',JSON.stringify(fdoc));
 await p.evaluate(()=>window.__go.closeM());await p.waitForTimeout(200);
 await p.click('.qrb[data-docv^="f|fz1"]');await p.waitForTimeout(600);
 const v1=await p.evaluate(()=>{const v=document.getElementById('docv'),im=v.querySelector('.dv-img');return{abierto:!v.hidden,fondo:getComputedStyle(v).backgroundColor,img:im&&im.naturalWidth,titulo:v.querySelector('.dv-t').textContent}});
 await p.screenshot({path:SP+'t62a.png'});
 await p.click('[data-dvzoom]');const z=await p.evaluate(()=>document.querySelector('.dv-img').classList.contains('z'));
 await p.click('[data-dvclose]');console.log('  visor:',JSON.stringify(v1),'| zoom',z,'| cerrado',await p.evaluate(()=>document.getElementById('docv').hidden));
 // PDF en hotel
 await p.click('[data-rtab=hoteles]');await p.waitForTimeout(200);const hid=await p.evaluate(()=>document.querySelector('[data-hotel]').dataset.hotel);
 await p.click(`[data-hotel="${hid}"]`);await p.waitForTimeout(300);
 await p.setInputFiles(`#modal [data-docadd="h|${hid}"]`,{name:'voucher.pdf',mimeType:'application/pdf',buffer:fs.readFileSync(FX+'doc.pdf')});await p.waitForTimeout(800);
 await p.click(`#modal [data-docv="h|${hid}|0"]`);await p.waitForTimeout(2500);
 console.log('  PDF hotel: páginas',await p.evaluate(()=>document.querySelectorAll('#docv canvas.dv-page').length),'| atrás cierra el visor:',await p.evaluate(()=>window.goBack()&&document.getElementById('docv').hidden));
 await p.screenshot({path:SP+'t62b.png'});await p.evaluate(()=>window.__go.closeM());
 // billetera
 await p.click('[data-rtab=entradas]');await p.waitForTimeout(200);await p.click('[data-showw=wz1]');await p.waitForTimeout(300);
 await p.setInputFiles('#modal [data-docadd="w|wz1"]',{name:'QR teamLab.png',mimeType:'image/png',buffer:fs.readFileSync(FX+'qr.png')});await p.waitForTimeout(800);
 console.log('  billetera: botón QR',await p.evaluate(()=>!!document.querySelector('#modal .qrbig')));await p.evaluate(()=>window.__go.closeM());await p.evaluate(()=>window.__go.render());
 console.log('  lista billetera chip:',await p.evaluate(()=>document.querySelector('.wal .walqr')&&document.querySelector('.wal .walqr').textContent));
 // 3) sin conexión
 await ctx.setOffline(true);await p.waitForTimeout(300);
 const off=await p.evaluate(()=>{const b=document.getElementById('offbar');return{visible:b&&!b.hidden,texto:b&&b.textContent}});
 await p.click('[data-rtab=vuelos]');await p.click('.qrb');await p.waitForTimeout(600);const offImg=await p.evaluate(()=>document.querySelector('#docv .dv-img').naturalWidth);await p.click('[data-dvclose]');
 await p.screenshot({path:SP+'t62c.png'});
 await ctx.setOffline(false);await p.waitForTimeout(300);
 console.log('3 sin conexión:',JSON.stringify(off),'| QR sin red:',offImg,'| al volver la red, aviso oculto:',await p.evaluate(()=>document.getElementById('offbar').hidden));
 console.log('errors',errs);await b.close()})();
