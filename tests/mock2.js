const A='11111111-1111-1111-1111-111111111111',B='22222222-2222-2222-2222-222222222222';
const USERS={'matias@x.com':{id:A,email:'matias@x.com'},'ana@x.com':{id:B,email:'ana@x.com'}};
const DB={trips:{},members:[],invites:{},links:{},files:{},log:[]};let tick=0;
const now=()=>new Date(Date.UTC(2026,11,10,20,0,0)+(++tick)*1000).toISOString().replace('Z','123+00:00');
const isMem=(uid,o,t)=>DB.members.some(m=>m.trip_owner===o&&m.trip_id===t&&m.member_id===uid);
const canPh=(uid,f)=>f===uid||DB.members.some(a=>(a.trip_owner===f&&a.member_id===uid)||(a.member_id===f&&a.trip_owner===uid)||(a.member_id===f&&DB.members.some(b=>b.trip_owner===a.trip_owner&&b.trip_id===a.trip_id&&b.member_id===uid)));
const eq=(u,k)=>{const v=u.searchParams.get(k);return v&&v.startsWith('eq.')?v.slice(3):null};
async function mock(p){await p.route('https://affosxbpirgxlmodptrv.supabase.co/**',async r=>{const req=r.request(),u=new URL(req.url()),path=u.pathname,m=req.method();
 const j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});const body=()=>JSON.parse(req.postData()||'{}');
 if(path==='/auth/v1/token'){const b=body();if(b.password!==undefined){const us=USERS[b.email];return us&&b.password==='secreto1'?j({access_token:'AT-'+us.id,refresh_token:'RT-'+us.id,expires_in:3600,user:us}):j({error_description:'Invalid login credentials'},400)}
  const id=String(b.refresh_token).slice(3);return j({access_token:'AT-'+id,refresh_token:'RT-'+id,expires_in:3600,user:Object.values(USERS).find(x=>x.id===id)})}
 if(path==='/rest/v1/rpc/get_trip_link'){const l=DB.links[body().tk];return j(l?{data:l.data,updated_at:l.updated_at}:null)}
 const au=req.headers()['authorization']||'';if(!au.startsWith('Bearer AT-'))return j({msg:'unauth'},401);const uid=au.slice(10);
 const K=(o,id)=>o+'|'+id;DB.log.push(m+' '+path+u.search);
 if(path==='/rest/v1/trips'){
  if(m==='GET')return j(Object.values(DB.trips).filter(x=>x.user_id===uid||isMem(uid,x.user_id,x.id)));
  if(m==='POST'){const b=body();if(b.user_id!==uid)return j({message:'new row violates row-level security policy'},403);if(DB.trips[K(b.user_id,b.id)])return j({message:'duplicate key'},409);const row={...b,updated_at:now()};DB.trips[K(b.user_id,b.id)]=row;return j([row],201)}
  if(m==='PATCH'){const o=eq(u,'user_id'),id=decodeURIComponent(eq(u,'id')||''),ua=u.searchParams.get('updated_at');const row=DB.trips[K(o,id)];
   if(!row||!(o===uid||isMem(uid,o,id)))return j([]);if(ua&&ua!=='eq.'+row.updated_at)return j([]);Object.assign(row,body(),{updated_at:now()});return j([row])}}
 if(path==='/rest/v1/trip_members'){
  if(m==='GET')return j(DB.members.filter(x=>x.trip_owner===uid||isMem(uid,x.trip_owner,x.trip_id)));
  if(m==='DELETE'){const o=eq(u,'trip_owner'),id=decodeURIComponent(eq(u,'trip_id')||''),mid=eq(u,'member_id');DB.members=DB.members.filter(x=>!(x.trip_owner===o&&x.trip_id===id&&x.member_id===mid&&(o===uid||mid===uid)));return r.fulfill({status:204,body:''})}}
 if(path==='/rest/v1/trip_invites'&&m==='POST'){const b=body();DB.invites[b.code]={...b,trip_owner:uid};return r.fulfill({status:201,body:''})}
 if(path==='/rest/v1/rpc/join_trip'){const c=String(body().c).toUpperCase().replace(/[^A-Z0-9]/g,''),inv=DB.invites[c];if(!inv)return j({message:'codigo invalido'},400);if(inv.trip_owner===uid)return j({message:'viaje propio'},400);
  const em=id=>Object.values(USERS).find(x=>x.id===id).email;if(!isMem(uid,inv.trip_owner,inv.trip_id))DB.members.push({trip_owner:inv.trip_owner,trip_id:inv.trip_id,member_id:uid,member_email:em(uid),owner_email:em(inv.trip_owner)});return j([{trip_owner:inv.trip_owner,trip_id:inv.trip_id}])}
 if(path==='/rest/v1/trip_links'){const tk=decodeURIComponent(eq(u,'token')||'');
  if(m==='POST'){const b=body();DB.links[b.token]={...b,trip_owner:uid,updated_at:now()};return r.fulfill({status:201,body:''})}
  if(m==='PATCH'){const l=DB.links[tk];if(l&&(l.trip_owner===uid||isMem(uid,l.trip_owner,l.trip_id))){Object.assign(l,body(),{updated_at:now()})}return r.fulfill({status:204,body:''})}
  if(m==='DELETE'){const l=DB.links[tk];if(l&&l.trip_owner===uid)delete DB.links[tk];return r.fulfill({status:204,body:''})}}
 if(path.startsWith('/storage/v1/object/photos/')&&m==='POST'){const k=decodeURIComponent(path.slice(26));if(k.split('/')[0]!==uid)return j({},403);DB.files[k]=req.postDataBuffer();return j({Key:k})}
 if(path.startsWith('/storage/v1/object/authenticated/photos/')){const k=decodeURIComponent(path.slice(40));if(!canPh(uid,k.split('/')[0]))return j({},400);const f=DB.files[k];return f?r.fulfill({status:200,contentType:'image/jpeg',body:f}):j({},400)}
 if(path==='/functions/v1/ai'||path==='/functions/v1/hyper-service'){const b=body();if(/QUOTA/.test(b.text))return j({code:'quota'},429);return j({text:b.json?JSON.stringify({ok:true,imgs:b.images.length,quick:b.quick}):'respuesta a: '+b.text,truncated:false})}
 if(path==='/auth/v1/logout')return r.fulfill({status:204,body:''});
 return j({msg:'?'+path},404)})}
module.exports={mock,DB,A,B};
