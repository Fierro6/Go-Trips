const {chromium}=require('playwright');
const DB={rows:{},files:{},codes:{}};const U={id:'u-1',email:'m@x.com'};
async function mock(p,tag){await p.route('https://affosxbpirgxlmodptrv.supabase.co/**',async r=>{const req=r.request(),u=new URL(req.url()),path=u.pathname,m=req.method();
 const j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
 if(!req.headers()['apikey'])return j({msg:'no apikey'},401);
 if(path==='/auth/v1/otp')return j({});
 if(path==='/auth/v1/verify'){const b=JSON.parse(req.postData());return b.token==='123456'?j({access_token:'AT',refresh_token:'RT',expires_in:3600,user:U}):j({msg:'bad'},400)}
 if(path==='/auth/v1/signup')return j({id:'u1',email:'m@x.com',identities:[{}]});
 if(path==='/auth/v1/token'){const b=JSON.parse(req.postData()||'{}');if(b.password!==undefined)return b.password==='secreto1'?j({access_token:'AT',refresh_token:'RT',expires_in:3600,user:U}):j({error:'invalid_grant',error_description:'Invalid login credentials'},400);return j({access_token:'AT2',refresh_token:'RT2',expires_in:3600,user:U})}
 if(req.headers()['authorization']?.indexOf('Bearer AT')!==0)return j({msg:'unauth'},401);
 if(path==='/rest/v1/trips'&&m==='GET')return j(Object.values(DB.rows));
 if(path==='/rest/v1/trips'&&m==='POST'){const b=JSON.parse(req.postData());DB.rows[b.id]={...b};return r.fulfill({status:201,body:''})}
 if(path.startsWith('/storage/v1/object/photos/')&&m==='POST'){DB.files[path.replace('/storage/v1/object/photos/','')]=req.postDataBuffer();return j({Key:'x'})}
 if(path.startsWith('/storage/v1/object/authenticated/photos/')){const k=decodeURIComponent(path.replace('/storage/v1/object/authenticated/photos/',''));const f=DB.files[k]||DB.files[path.replace('/storage/v1/object/authenticated/photos/','')];return f?r.fulfill({status:200,contentType:'image/jpeg',body:f}):j({},404)}
 return j({msg:'?'+path},404)})}
(async()=>{const b=await chromium.launch();const errs=[];
 const p=await (await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p,'phone');
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
 console.log('gate', await p.isVisible('#fsbw'), await p.textContent('.wbody h1'));
 await p.screenshot({path:'g-new.png',fullPage:true});
 await p.fill('#sbw-e','m@x.com');await p.click('[data-wauth=in]');console.log('mail kept',await p.inputValue('#sbw-e'), await p.textContent('.wbody h1'));
 await p.fill('#sbw-p','malmal1');await p.click('#fsbw .wgo');await p.waitForTimeout(300);console.log('bad:',await p.textContent('#sbw-s'));
 await p.screenshot({path:'g-bad.png',fullPage:true});
 await p.fill('#sbw-p','secreto1');await p.click('#fsbw .wgo');await p.waitForTimeout(1500);
 console.log('after login gate?',await p.isVisible('#fsbw'),'wgo:',await p.textContent('.wgo'));
 await p.click('[data-wgo]');await p.click('[data-settings]');await p.waitForTimeout(200);console.log('settings:',(await p.textContent('#modal')).slice(0,120).replace(/\s+/g,' '));
 await p.click('[data-logout]');await p.waitForTimeout(400);
 const c=await p.$('[data-confirm]');if(c&&await c.isVisible())await c.click();await p.waitForTimeout(400);
 console.log('after logout gate',await p.isVisible('#fsbw'),await p.textContent('.wbody h1'));
 await p.click('[data-nocloud]');await p.waitForTimeout(200);console.log('skip ->',await p.isVisible('#fsbw'),await p.textContent('.wgo'));
 await p.reload();await p.waitForTimeout(400);console.log('reload gate',await p.isVisible('#fsbw'));
 console.log('errors',errs);await b.close()})();
