const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);await p.click('[data-nocloud]');await p.click('[data-wgo]');
 await p.click('[data-newtrip]');await p.waitForTimeout(200);
 await p.click('[data-wzdays="1"]');await p.click('[data-wz=next]');await p.fill('#wz-q','dub');await p.waitForTimeout(100);
 const opts=await p.$$eval('[data-wzcity]',o=>o.map(x=>x.textContent).filter(t=>/Emiratos/.test(t)));console.log('option:',opts);
 await p.evaluate(()=>{const G=window.__go;G.T.push(G.migrateTrip({id:'dxb',name:'Dubái',start:'2027-02-01',end:'2027-02-04',country:'AE',items:[{id:'a',d:'2027-02-01',t:'18:00',a:'Burj Khalifa'}]}));G.closeM();G.S.welcome=false;G.S.tripId='dxb';G.render()});
 await p.waitForTimeout(300);await p.screenshot({path:'dxb.png',fullPage:true});
 for(const tab of ['frases','gastos','viaje']){await p.evaluate(t=>{window.__go.S.tab=t;window.__go.render()},tab);await p.waitForTimeout(150)}
 await p.evaluate(()=>{window.__go.S.tab='frases';window.__go.render()});await p.waitForTimeout(200);console.log('frases tab:',(await p.textContent('main')).replace(/\s+/g,' ').slice(0,300));
 console.log('errors',errs);await b.close()})();
