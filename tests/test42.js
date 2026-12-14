const {chromium}=require('playwright');const {mock,DB,A,B}=require('./mock2.js');const page=process.argv[2];
const errs=[];async function dev(b,email){const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(email+' '+e.message));await mock(p);await p.goto('file://'+page);await p.waitForTimeout(300);
 await p.fill('#sbw-e',email);await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1500);return p}
const ev=(p,f,a)=>p.evaluate(`(async()=>{const G=window.__go;const {S,syncNow,save,migrateTrip,render,closeM}=G;let TRIPS=G.T;const SYNC=G.SYNC;return (${f.toString()})(${JSON.stringify(a)})})()`);
(async()=>{const b=await chromium.launch();
 const pa=await dev(b,'matias@x.com');console.log('A trips on server',Object.keys(DB.trips));
 // A makes own trip "Corea" via data, sync
 await ev(pa,()=>{TRIPS.push(migrateTrip({id:'corea',name:'Corea 2027',start:'2027-05-01',end:'2027-05-03',country:'KR',items:[{id:'i1',d:'2027-05-01',t:'10:00',a:'Gyeongbokgung'}]}));render();return syncNow()});
 await pa.click('[data-wgo]');await pa.click('[data-open="corea"]');await pa.waitForTimeout(200);
 await pa.click('[data-tab=viaje]').catch(()=>{});await pa.click('[data-share]');await pa.waitForTimeout(200);
 await pa.click('[data-invite]');await pa.waitForTimeout(500);const ivt=await pa.textContent('#iv-s');console.log('invite:',ivt);const code=(ivt.match(/[A-Z0-9]{4}-[A-Z0-9]{4}/)||[])[0];
 const pb=await dev(b,'ana@x.com');await pb.click('[data-wgo]');await pb.click('[data-joinmodal]');await pb.fill('#jn-c',code.toLowerCase());await pb.click('#fjoin button');await pb.waitForTimeout(1500);
 console.log('B trip ids',await ev(pb,()=>TRIPS.map(t=>t.id+':'+t.name)),'open',await ev(pb,()=>S.tripId));
 // concurrent edits: A adds stop, B adds expense paid by B, both before syncing
 await ev(pa,()=>{const t=TRIPS.find(x=>x.id==='corea');t.items.push({id:'i2',d:'2027-05-02',t:'09:00',a:'Bukchon (A)'});save('trips',TRIPS)});
 await ev(pb,()=>{const t=TRIPS.find(x=>x.id.startsWith('corea@'));t.items.push({id:'i3',d:'2027-05-03',t:'12:00',a:'Myeongdong (B)'});t.gastos.push({id:1,d:'2027-05-01',y:100,cur:'USD',c:'Comida',n:'Cena',by:'22222222-2222-2222-2222-222222222222'});save('trips',TRIPS)});
 await ev(pa,()=>syncNow());await ev(pb,()=>syncNow());await ev(pa,()=>syncNow());
 const ia=await ev(pa,()=>TRIPS.find(x=>x.id==='corea').items.map(i=>i.a)),ib=await ev(pb,()=>TRIPS.find(x=>x.id.startsWith('corea@')).items.map(i=>i.a));
 console.log('A items',ia);console.log('B items',ib);console.log('server items',DB.trips[A+'|corea'].data.items.map(i=>i.a),'errs A/B:',await ev(pa,()=>SYNC.err),await ev(pb,()=>SYNC.err));
 // A adds expense paid by A, check split
 await ev(pa,()=>{const t=TRIPS.find(x=>x.id==='corea');t.gastos.push({id:2,d:'2027-05-01',y:40,cur:'USD',c:'Comida',n:'Taxi',by:'11111111-1111-1111-1111-111111111111'});return syncNow()});
 await ev(pa,()=>{closeM();S.tab='gastos';render()});await pa.waitForTimeout(200);
 console.log('split A:',(await pa.textContent('body')).match(/Cuentas entre ustedes.*?(Están a mano|\$[\d.,]+)(?=En dólares)/s)?.[0].replace(/\s+/g,' '));
 await pa.screenshot({path:'sp-a.png',fullPage:true});
 // family link
 await ev(pa,()=>{S.tab='viaje';render()});await pa.click('[data-share]');await pa.waitForTimeout(200);await pa.click('[data-famon]');await pa.waitForTimeout(600);
 const tok=await ev(pa,()=>TRIPS.find(x=>x.id==='corea').famLink);console.log('link token',!!tok,'server link days',DB.links[tok]&&DB.links[tok].data.days.length);
 await pa.screenshot({path:'sh-a.png',fullPage:true});
 // B edits → link updated by B
 await ev(pb,()=>syncNow());await ev(pb,()=>{const t=TRIPS.find(x=>x.id.startsWith('corea@'));t.items.push({id:'i4',d:'2027-05-03',t:'18:00',a:'N Seoul Tower (B)'});return syncNow()});
 console.log('link after B edit has tower:',JSON.stringify(DB.links[tok].data).includes('Seoul Tower'));
 // family page
 const pf=await (await b.newContext({viewport:{width:400,height:860}})).newPage();pf.on('pageerror',e=>errs.push('fam '+e.message));await mock(pf);await pf.goto('file://'+require('path').resolve(__dirname,'../docs/viaje.html')+'#'+tok);await pf.waitForTimeout(500);
 console.log('fam page:',(await pf.textContent('main')).replace(/\s+/g,' ').slice(0,200));await pf.screenshot({path:'fam.png',fullPage:true});
 // photos: B uploads photo to shared trip, A can fetch
 await ev(pb,async()=>{const t=TRIPS.find(x=>x.id.startsWith('corea@'));const bl=new Blob([new Uint8Array([255,216,255,1,2,3])],{type:'image/jpeg'});const a=await (await window.claude.use('assets')).upload(bl);t.items[0].photo={id:a.id};save('trips',TRIPS);return syncNow()});
 await ev(pa,()=>syncNow());const pid=await ev(pa,()=>TRIPS.find(x=>x.id==='corea').items[0].photo&&TRIPS.find(x=>x.id==='corea').items[0].photo.id);
 console.log('A gets B photo:',await ev(pa,async id=>{const b=await window.goCloudBlob(id);return b?b.size:null},pid));
 // kick B
 await ev(pa,()=>{closeM();render()});await pa.click('[data-share]');await pa.waitForTimeout(200);await pa.click('[data-kick]');await pa.waitForTimeout(500);
 await ev(pb,()=>syncNow());console.log('B after kick',await ev(pb,()=>TRIPS.map(t=>t.id)),'members',DB.members.length);
 console.log('errors',errs);await b.close()})();
