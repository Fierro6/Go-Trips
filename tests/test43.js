const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 // before login: no key
 await p.click('[data-nocloud]');
 console.log('no login:',await p.evaluate(async()=>{try{await (await window.claude.use('sample'))('hola')}catch(e){return e.code}}));
 await p.click('[data-wgo]');await p.click('[data-settings]');await p.fill('#sb-e','matias@x.com');await p.fill('#sb-p','secreto1');await p.click('#fsb1 button.main');await p.waitForTimeout(1200);
 console.log(await p.evaluate(async()=>{const s=await window.claude.use('sample');const a=await s('hola');const bl=new Blob([new Uint8Array([1,2,3])],{type:'image/png'});const j=await s.json('dame json',{images:[bl],modelTier:'quick'});let q;try{await s('QUOTA')}catch(e){q=e.code}return [a.text,JSON.stringify(j),q]}));
 await p.evaluate(()=>window.__go.closeM());await p.click('[data-settings]');await p.waitForTimeout(200);console.log('card:',(await p.textContent('#modal')).match(/Importar, rutas[^.]*\.[^.]*\./)[0]);
 console.log('errors',errs);await b.close()})();
