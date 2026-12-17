// Arreglos Android: mapa progresivo, cámara+galería, traducción con respaldo MyMemory, Escuchar (TTS) y ⇄ del conversor
const {chromium}=require('playwright');const {mock}=require('./mock2.js');const fs=require('fs');
const LF=process.env.LEAFLET||'/tmp/claude-0/s/527891256346/scratchpad/lf/package/dist/';
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:380,height:760}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(e.message));const logs=[];p.on('console',m=>{if(m.type()==='error')logs.push(m.text().slice(0,90))});await mock(p);
 await p.route(/wikipedia|arcgis|tile\.openstreetmap/,r=>r.fulfill({status:200,contentType:'image/png',body:fs.readFileSync(process.argv[3])}));
 await p.route(/cdnjs.*leaflet.*\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(LF+'leaflet.js')}));
 await p.route(/cdnjs.*leaflet.*\.css$/,r=>r.fulfill({contentType:'text/css',body:fs.readFileSync(LF+'leaflet.css')}));
 let nq=0;await p.route(/nominatim/,async r=>{nq++;await new Promise(o=>setTimeout(o,150));r.fulfill({contentType:'application/json',body:JSON.stringify([{lat:String(35.6+nq*0.004),lon:String(139.7+nq*0.004)}])})});
 let gtxOK=true;await p.route(/translate\.googleapis/,r=>gtxOK?r.fulfill({contentType:'application/json',body:JSON.stringify([[['これより大きいものはありますか？','¿Hay más grande?',null,null,10],[null,null,'Kore yori ōkii mono wa arimasu ka?']],null,'es'])}):r.fulfill({status:302,headers:{location:'https://www.google.com/sorry/'},body:''}));
 await p.route(/google\.com\/sorry/,r=>r.fulfill({contentType:'text/html',body:'<html>captcha</html>'}));
 await p.route(/mymemory/,r=>{const u=new URL(r.request().url());r.fulfill({contentType:'application/json',body:JSON.stringify({responseStatus:200,responseData:{translatedText:u.searchParams.get('q')==='Gracias'?'ありがとう':'[MM] x'}})})});
 await p.route('https://affosxbpirgxlmodptrv.supabase.co/functions/v1/**',r=>{const t=r.request().postData()||'';
  if(t.includes('Traducí'))return r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'overloaded'})});
  r.fulfill({contentType:'application/json',body:JSON.stringify({text:JSON.stringify({places:[]})})})});
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(1600);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
 // 1) mapa progresivo
 const n=await p.evaluate(()=>{const g=window.__go,t=g.T.find(x=>x.id==='ejemplo');let c=0;t.items.forEach(i=>{if(i.d===t.day){i.lat=null;i.lng=null;delete i.geoFail;c++}});(t.hotels||[]).forEach(h=>{h.lat=null;h.lng=null;delete h.geoFail});g.save('trips',g.T);g.render();return c});
 await p.click('[data-daymap]');await p.waitForTimeout(700);
 const early=await p.evaluate(()=>({map:!!document.querySelector('#dmap .leaflet-container, #dmap.leaflet-container'),pins:document.querySelectorAll('#dmap .mk').length,prog:!document.getElementById('dm-p').hidden,txt:document.getElementById('dm-pt').textContent}));
 await p.waitForTimeout(900);const mid=await p.evaluate(()=>document.querySelectorAll('#dmap .mk').length);
 await p.screenshot({path:'/tmp/claude-0/s/527891256346/scratchpad/t56map.png'});
 for(let k=0;k<60&&!(await p.evaluate(()=>document.getElementById('dm-p').hidden));k++)await p.waitForTimeout(300);
 const end=await p.evaluate(()=>({pins:document.querySelectorAll('#dmap .mk').length,prog:!document.getElementById('dm-p').hidden,st:document.getElementById('dm-s').textContent}));
 console.log('1 mapa: items',n,'| al abrir',JSON.stringify(early),'| luego pines',mid,'| final',JSON.stringify(end));
 await p.click('#modal [data-close]');await p.waitForTimeout(300);
 // 2) cámara + galería
 await p.click('[data-tab=frases]');await p.waitForTimeout(300);
 const box0=await p.evaluate(()=>document.getElementById('trx-box').hidden);const pick=await p.evaluate(()=>[...document.querySelectorAll('.trpick input')].map(i=>i.id+':'+i.accept+':'+(i.getAttribute('capture')||'-')));
 await p.setInputFiles('#trx-cam',{name:'menu.png',mimeType:'image/png',buffer:fs.readFileSync(process.argv[3])});await p.waitForTimeout(200);
 const prev=await p.evaluate(()=>({has:document.querySelector('.drop').classList.contains('has'),img:!!document.querySelector('#trx-v img'),txt:document.querySelector('#trx-v b').textContent}));
 console.log('2 foto: caja oculta al inicio',box0,'| inputs',pick.join(' '),'| vista previa',JSON.stringify(prev));
 // 3) traducción con IA saturada → MyMemory
 await p.fill('#tr-t','¿Dónde está la estación?');await p.click('[data-trtext]');await p.waitForTimeout(1500);
 console.log('3 traducción:',await p.evaluate(()=>[...document.querySelectorAll('#tr-r .tr-line')].map(x=>x.textContent).join(' | ').slice(0,160)),'| consola:',logs.filter(x=>/Traducción/.test(x)).length?'error logueado':'sin log');
 gtxOK=false;await p.fill('#tr-t','Gracias');await p.click('[data-trtext]');await p.waitForTimeout(1500);
 console.log('3b sin Google:',await p.evaluate(()=>document.querySelector('#tr-r .tr-line').textContent.slice(0,120)));
 const box=await p.evaluate(()=>({caja:!document.getElementById('trx-box').hidden}));console.log('2b caja tras foto:',JSON.stringify(box));
 // 4) Escuchar: web y nativo simulado
 await p.click('[data-say="0"]');await p.waitForTimeout(300);
 await p.evaluate(()=>{window.__tts=[];window.Capacitor=Object.assign(window.Capacitor||{},{isNativePlatform:()=>true,isPluginAvailable:n=>n==='TextToSpeech',registerPlugin:n=>({stop:async()=>{__tts.push('stop')},isLanguageSupported:async o=>{__tts.push('lang:'+o.lang);return{supported:true}},speak:async o=>{__tts.push('speak:'+o.lang+':'+o.text)},openInstall:async()=>{}})})});
 await p.click('[data-say="0"]');await p.waitForTimeout(300);
 await p.evaluate(()=>{window.Capacitor.registerPlugin=n=>({stop:async()=>{},isLanguageSupported:async()=>({supported:false}),speak:async()=>{},openInstall:async()=>{__tts.push('install')}})});
 await p.click('[data-say="0"]');await p.waitForTimeout(400);const nv=await p.evaluate(()=>document.querySelector('#modal:not([hidden]) h2')?.textContent);
 await p.click('[data-ttsinst]');await p.waitForTimeout(200);
 console.log('4 tts nativo:',await p.evaluate(()=>__tts.join(' ')),'| sin voz:',nv);
 await p.evaluate(()=>{delete window.Capacitor.isNativePlatform});
 // 5) ⇄ conversor
 await p.click('[data-tab=gastos]');await p.waitForTimeout(300);
 const ord=()=>p.evaluate(()=>[...document.querySelectorAll('#convw > *')].map(x=>x.dataset.cf||'⇄').join(' ')+' usd='+document.getElementById('usd').value+' loc='+document.getElementById('loc').value);
 const o1=await ord();await p.click('[data-convswap]');await p.waitForTimeout(350);const o2=await ord();const rot=await p.evaluate(()=>getComputedStyle(document.querySelector('.swapi svg')).transform);
 await p.fill('#loc','1000');await p.waitForTimeout(50);const o3=await ord();
 await p.screenshot({path:'/tmp/claude-0/s/527891256346/scratchpad/t56conv.png'});
 await p.click('[data-tab=hoy]');await p.click('[data-tab=gastos]');await p.waitForTimeout(200);const o4=await ord();
 console.log('5 swap:',o1,'→',o2,'| rot',rot,'| escribir local',o3,'| tras volver',o4);
 console.log('errors',errs);await b.close()})();
