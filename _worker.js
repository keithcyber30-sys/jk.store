const json=o=>new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const get=async(env,k,d)=>(await env.STORE.get(k,'json'))||d;
async function isAdmin(req,env){const t=(req.headers.get('Authorization')||'').slice(7);if(!t)return false;
 const r=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(t));if(!r.ok)return false;const p=await r.json();
 return !!env.ADMIN_EMAIL&&p.aud===env.GOOGLE_CLIENT_ID&&p.email===env.ADMIN_EMAIL&&String(p.email_verified)==='true'}
export default{async fetch(req,env,ctx){
 const u=new URL(req.url),p=u.pathname,m=req.method;
 if(!p.startsWith('/api/')&&!p.startsWith('/file/'))return env.ASSETS.fetch(req);
 if(!env.STORE)return new Response('Add the STORE KV binding',{status:500});
 if(p.startsWith('/file/')){
  const {value,metadata}=await env.STORE.getWithMetadata('f:'+p.slice(6),'arrayBuffer');if(!value)return new Response('Not found',{status:404});
  const type=metadata?.type||'application/octet-stream';
  const h={'Content-Type':type,'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
  if(u.searchParams.has('dl')||!/^(image\/(png|jpe?g|webp|gif)|audio\/|video\/)/.test(type))h['Content-Disposition']=`attachment; filename*=UTF-8''${encodeURIComponent(metadata?.name||'download')}`;
  const r=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('Range')||'');
  if(r){const a=+r[1],b=Math.min(r[2]?+r[2]:value.byteLength-1,value.byteLength-1);h['Content-Range']=`bytes ${a}-${b}/${value.byteLength}`;return new Response(value.slice(a,b+1),{status:206,headers:h})}
  return new Response(value,{headers:h})}
 if(m==='GET'&&p==='/api/data')return json(await get(env,'data',{items:[],config:{}}));
 if(m==='GET'&&p==='/api/setup')return json({clientId:env.GOOGLE_CLIENT_ID||''});
 if(m==='GET'&&p==='/api/dl'){const id=u.searchParams.get('id'),d=await get(env,'data',{items:[]}),i=d.items.find(x=>x.id===id);
  if(!i||!/^(\/file\/|https:\/\/)/.test(i.url))return new Response('Not found',{status:404});
  ctx.waitUntil(get(env,'counts',{}).then(c=>{c[id]=(c[id]||0)+1;return env.STORE.put('counts',JSON.stringify(c))}).catch(()=>{}));
  return Response.redirect(new URL(i.url+(i.url.startsWith('/file/')?'?dl=1':''),u).href,302)}
 if(!await isAdmin(req,env))return new Response('Not allowed',{status:401});
 if(p==='/api/me')return json({ok:true});
 if(p==='/api/stats')return json(await get(env,'counts',{}));
 if(p==='/api/data'&&m==='PUT'){const d=await req.json();await env.STORE.put('data',JSON.stringify(d));return json({ok:true})}
 if(p==='/api/file'&&m==='PUT'){const body=await req.arrayBuffer();if(body.byteLength>25*1024*1024)return new Response('Over 25 MB',{status:413});
  const key=crypto.randomUUID();await env.STORE.put('f:'+key,body,{metadata:{type:req.headers.get('Content-Type'),name:(u.searchParams.get('name')||'download').slice(0,150)}});return json({url:'/file/'+key})}
 if(p==='/api/file'&&m==='DELETE'){await env.STORE.delete('f:'+u.searchParams.get('key'));return json({ok:true})}
 return new Response('Not found',{status:404});
}};
