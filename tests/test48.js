// Paradas del día: deslizar a la izquierda para borrar (con confirmación) y mantener apretado + arrastrar para mover de horario
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:400,height:860}})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
 await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
 await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 // un día con tres paradas de horarios conocidos
 const ids=await p.evaluate(()=>{const t=window.__go.T.find(x=>x.id==='ejemplo'),d=t.start;t.items=t.items.filter(i=>i.d!==d);
  t.items.push({id:'A',d,t:'13:00 - 14:00',a:'Almuerzo'},{id:'B',d,t:'15:00 - 16:00',a:'Tren a Kioto',k:'Transporte'},{id:'C',d,t:'17:15 - 18:00',a:'Templo'},{id:'D',d,t:'18:30 - 19:30',a:'Cena'},{id:'E',d,t:'21:00 - 22:00',a:'Bar'});t.day=d;window.__go.S.tab='hoy';window.__go.render();return d});
 await p.waitForTimeout(200);
 const day=()=>p.evaluate(d=>window.__go.T.find(x=>x.id==='ejemplo').items.filter(i=>i.d===d).sort((a,b)=>a.t<b.t?-1:1).map(i=>i.id+' '+i.t).join(' | '),ids);
 const box=async id=>(await p.locator(`li[data-iid="${id}"] > div:last-child`).boundingBox());
 await p.evaluate(()=>scrollTo(0,document.querySelector('li[data-iid="A"]').getBoundingClientRect().top+scrollY-120));await p.waitForTimeout(100);
 // 1) arrastrar A sobre C
 let a=await box('A'),c=await box('C');await p.mouse.move(a.x+a.width/2,a.y+40);await p.mouse.down();await p.waitForTimeout(650);
 for(let k=1;k<=10;k++){await p.mouse.move(a.x+a.width/2,a.y+40+(c.y-a.y)*k/10);await p.waitForTimeout(20)}
 console.log('target marcado:',await p.locator('li[data-iid="C"]').getAttribute('class'));await p.screenshot({path:'dg1.png'});
 await p.mouse.up();await p.waitForTimeout(250);console.log('después de mover:',await day());console.log('toast:',await p.textContent('#toast'));
 await p.click('[data-undo]');await p.waitForTimeout(200);console.log('deshacer:',await day());
 // 2) deslizar B a la izquierda y borrar
 let bb=await box('B');await p.mouse.move(bb.x+bb.width-30,bb.y+40);await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(bb.x+bb.width-30-k*14,bb.y+42);await p.waitForTimeout(15)}await p.mouse.up();await p.waitForTimeout(250);
 console.log('abierto:',(await p.locator('li[data-iid="B"]').getAttribute('class')).includes('swopen'));await p.screenshot({path:'dg2.png'});
 await p.click('li[data-iid="B"] .swdel');await p.waitForTimeout(200);console.log('pregunta:',(await p.textContent('#modal')).replace(/\s+/g,' ').slice(0,180));await p.screenshot({path:'dg3.png'});
 await p.click('[data-delitemok]');await p.waitForTimeout(200);console.log('después de borrar:',await day());
 console.log('errors',errs);await b.close()})();
