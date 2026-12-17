// Splash animado (una vez por apertura), modo de movimiento reducido y transiciones (día, pestaña, panel)
const {chromium}=require('playwright');const {mock}=require('./mock2.js');
(async()=>{const b=await chromium.launch();const errs=[];
 for(const rm of ['no-preference','reduce']){const ctx=await b.newContext({viewport:{width:380,height:760},reducedMotion:rm});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p);
  await p.route(/nominatim|wikipedia|arcgis/,r=>r.fulfill({status:404,body:''}));
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(250);
  const mid=await p.evaluate(()=>{const s=document.getElementById('splash');return s?{rm:s.classList.contains('rm'),bg:getComputedStyle(s).backgroundColor}:null});
  await p.waitForTimeout(1400);const gone=!(await p.$('#splash'));
  await p.reload();await p.waitForTimeout(150);const again=!!(await p.$('#splash'));
  console.log(rm+': splash',JSON.stringify(mid),'| se va:',gone,'| al recargar vuelve:',again);
  await p.fill('#sbw-e','matias@x.com');await p.click('[data-wauth=in]');await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1200);
  await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(400);
  const kf=()=>p.evaluate(()=>document.getAnimations().map(a=>{const k=a.effect.getKeyframes();return (a.effect.target.id||String(a.effect.target.className).split(' ')[0])+':'+(k.some(x=>x.transform&&x.transform!=='none'&&x.transform!=='translateY(0)'&&x.transform!=='translateY(0px)')?'mueve':'funde')+':'+a.effect.getTiming().duration}).slice(0,4).join(' '));
  await p.click('.chip.on + .chip');await p.waitForTimeout(30);console.log('  día:',await kf());await p.waitForTimeout(500);
  await p.click('[data-tab=viaje]');await p.waitForTimeout(30);console.log('  pestaña:',await kf());await p.waitForTimeout(400);
  await p.click('[data-prep]');await p.waitForTimeout(30);console.log('  panel:',await kf());
  await ctx.close()}
 console.log('errors',errs);await b.close()})();
