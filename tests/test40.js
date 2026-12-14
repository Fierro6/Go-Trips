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
 const ctx=await b.newContext({viewport:{width:400,height:860},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await mock(p,'phone');
 await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
 await p.fill('#sbw-e','m@x.com');await p.click('[data-wauth=in]');await p.click('[data-sbforgot]');await p.waitForTimeout(300);console.log('forgot:',await p.textContent('#sbw-s'));
 await p.click('[data-nocloud]');await p.click('[data-wgo]');await p.click('[data-open="ejemplo"]');await p.waitForTimeout(200);
 await p.click('[data-tab=hoy]').catch(()=>{});
 const sh=await p.$('[data-share]');if(!sh){await p.click('[data-tab=viaje]').catch(()=>{});}
 await p.click('[data-share]');await p.waitForTimeout(200);await p.screenshot({path:'s-modal.png'});
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.click('[data-savepdf]')]);await dl.saveAs('out.pdf');await p.waitForTimeout(300);
 console.log('save msg:',await p.textContent('#sh-s'));
 const [dl2]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.click('[data-sharepdf]')]);console.log('share fallback file',dl2.suggestedFilename());await p.waitForTimeout(300);console.log('share msg:',await p.textContent('#sh-s'));
 console.log('errors',errs);await b.close()})();
