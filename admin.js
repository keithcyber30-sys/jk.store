let token='';const box=$('#admin');
const say=m=>{const p=$('#msg');if(p)p.textContent=m};
const shell=h=>{box.innerHTML=h+'<p id="msg" role="status"></p><button data-close>Close</button>';if(!box.open)box.showModal()};
async function api(path,opt={}){const r=await fetch('/api/'+path,{...opt,headers:{Authorization:'Bearer '+token,...opt.headers}});if(!r.ok)throw Error(await r.text());return r.json()}
async function fingerprint(){const rnd=()=>crypto.getRandomValues(new Uint8Array(32));const saved=localStorage.getItem('jk-key');
 if(saved)return navigator.credentials.get({publicKey:{challenge:rnd(),userVerification:'required',allowCredentials:[{type:'public-key',id:Uint8Array.from(atob(saved),c=>c.charCodeAt(0))}]}});
 const k=await navigator.credentials.create({publicKey:{challenge:rnd(),rp:{name:'JK Store'},user:{id:rnd(),name:'admin',displayName:'Admin'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'}}});
 localStorage.setItem('jk-key',btoa(String.fromCharCode(...new Uint8Array(k.rawId))))}
$('#dots').onclick=async()=>{
 shell('<h2>Sign in</h2><div id="g"></div>');
 const {clientId}=await(await fetch('/api/setup')).json();
 if(!clientId)return say('Set GOOGLE_CLIENT_ID in Cloudflare first.');
 const start=()=>{google.accounts.id.initialize({client_id:clientId,callback:async r=>{token=r.credential;try{await api('me');shell('<h2>Fingerprint</h2><button id="fp" class="on">Unlock</button>');$('#fp').onclick=async()=>{try{await fingerprint();panel()}catch{say('Fingerprint check failed.')}}}catch{token='';say('This account is not the admin.')}}});google.accounts.id.renderButton($('#g'),{theme:'filled_black'})};
 if(window.google)return start();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=start;document.head.append(s)};
const F={title:'Headline',tag:'Tagline',accent:'Accent colour',bg:'Background colour',client:'AdSense publisher ID (ca-pub-…)',slot_top:'Top ad slot',slot_feed:'Feed ad slot',slot_bottom:'Bottom ad slot',admobApp:'AdMob app ID',admobInterstitial:'AdMob interstitial ID'};
async function panel(edit={}){
 const counts=await api('stats'),c=data.config;
 shell(`<h2>${edit.id?'Edit item':'Add item'}</h2><form id="it"><input name="title" placeholder="Title" required value="${esc(edit.title)}"><select name="cat">${CATS.slice(1).map(x=>`<option ${x===edit.cat?'selected':''}>${x}</option>`).join('')}</select><textarea name="desc" placeholder="Description">${esc(edit.desc)}</textarea><input name="url" placeholder="Link (or choose a file)" value="${esc(edit.url)}"><input name="file" type="file"><label>App icon (picture)<input name="icon" type="file" accept="image/png,image/jpeg,image/webp"></label><button class="on">Save item</button></form>
 <h2>Items and downloads</h2>${data.items.map(i=>`<div class="row"><span>${esc(i.title)}: ${counts[i.id]||0}</span><button data-edit="${i.id}">Edit</button><button data-del="${i.id}">Remove</button></div>`).join('')||'<p>No items yet.</p>'}
 <h2>Look and ads</h2><form id="cf">${Object.entries(F).map(([k,l])=>`<label>${l}<input name="${k}" value="${esc(c[k]||(k==='accent'?'#39e600':k==='bg'?'#050705':''))}" ${k==='accent'||k==='bg'?'type="color"':''}></label>`).join('')}<label><input type="checkbox" name="adsOn" style="width:auto" ${c.adsOn?'checked':''}> Show ads</label><br><button class="on">Save settings</button></form>`);
 const save=async()=>{await api('data',{method:'PUT',body:JSON.stringify(data)});apply();await panel();say('Saved.')};
 $('#it').onsubmit=async e=>{e.preventDefault();try{const f=new FormData(e.target),file=f.get('file');let url=f.get('url').trim();
  if(file.size){if(file.size>25*1024*1024)return say('Over 25 MB. Paste a link instead.');say('Uploading…');url=(await api('file?name='+encodeURIComponent(file.name),{method:'PUT',headers:{'Content-Type':file.type||'application/octet-stream'},body:file})).url}
  let icon=edit.icon||'';const pic=f.get('icon');
  if(pic.size){if(pic.size>2*1024*1024)return say('Icon is over 2 MB.');say('Uploading icon…');icon=(await api('file?name='+encodeURIComponent(pic.name),{method:'PUT',headers:{'Content-Type':pic.type},body:pic})).url}
  const item={id:edit.id||crypto.randomUUID(),title:f.get('title'),cat:f.get('cat'),desc:f.get('desc'),url,icon};
  const n=data.items.findIndex(x=>x.id===item.id);n<0?data.items.unshift(item):data.items[n]=item;await save()}catch(err){say(err.message)}};
 $('#cf').onsubmit=async e=>{e.preventDefault();try{const o=Object.fromEntries(new FormData(e.target));o.adsOn=!!o.adsOn;data.config=o;await save()}catch(err){say(err.message)}};
 box.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>panel(data.items.find(x=>x.id===b.dataset.edit)));
 box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(b.textContent!=='Tap again'){b.textContent='Tap again';return}
  const i=data.items.find(x=>x.id===b.dataset.del);try{if(i.url.startsWith('/file/'))await api('file?key='+encodeURIComponent(i.url.slice(6)),{method:'DELETE'});data.items=data.items.filter(x=>x!==i);await save()}catch(err){say(err.message)}});
}
