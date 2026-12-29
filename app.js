const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CATS=['All','Projects','Pictures','Videos','Sounds','Upcoming'];
let data={items:[],config:{}},cat='All';
function media(i){const u=esc(i.url);if(!u)return'';
 if(i.cat==='Pictures')return`<img src="${u}" alt="${esc(i.title)}" loading="lazy">`;
 if(i.cat==='Videos')return`<video src="${u}" controls preload="metadata" playsinline></video>`;
 if(i.cat==='Sounds')return`<audio src="${u}" controls preload="none"></audio>`;return''}
const actions=i=>i.url&&i.cat!=='Upcoming'?`<a class="btn on" href="/api/dl?id=${esc(i.id)}">Download</a>`:'';
const iconTag=i=>i.icon?`<img src="${esc(i.icon)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:16px">`:'';
function render(){
 $('#tabs').innerHTML=CATS.map(c=>`<button class="${c===cat?'on':''}" data-cat="${c}">${c}</button>`).join('');
 const q=$('#q').value.toLowerCase();
 const list=data.items.filter(i=>(cat==='All'||i.cat===cat)&&(i.title+' '+i.desc).toLowerCase().includes(q));
 $('#grid').innerHTML=list.map((i,n)=>`<article>${media(i)}${iconTag(i)}<h3>${esc(i.title)}</h3><div class="row"><button data-view="${esc(i.id)}">View</button>${actions(i)}</div></article>${n%6===5?'<div class="ad" data-slot="feed"></div>':''}`).join('')||'<p>Nothing here yet. New work is coming soon.</p>';
 ads();
}
function ads(){const c=data.config;if(!c.adsOn||!/^ca-pub-\d+$/.test(c.client||''))return;
 if(!$('#adsjs')){const s=document.createElement('script');s.id='adsjs';s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+c.client;document.head.append(s)}
 document.querySelectorAll('.ad:empty').forEach(d=>{const slot=c['slot_'+d.dataset.slot];if(!slot)return;
  d.innerHTML=`<ins class="adsbygoogle" style="display:block" data-ad-client="${c.client}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;(window.adsbygoogle=window.adsbygoogle||[]).push({})})}
document.addEventListener('click',e=>{const t=e.target;
 if(t.dataset.cat){cat=t.dataset.cat;render()}
 if(t.dataset.view){const i=data.items.find(x=>x.id===t.dataset.view);$('#view').innerHTML=`${iconTag(i)}<h2>${esc(i.title)}</h2>${media(i)}<p>${esc(i.desc)}</p><div class="row">${actions(i)}<button data-close>Close</button></div>`;$('#view').showModal()}
 if(t.dataset.close!==undefined){const d=t.closest('dialog');d.querySelectorAll('video,audio').forEach(m=>m.pause());d.close()}
 /* AdMob: a mobile wrapper can provide window.AndroidAds */
 if(t.matches('a[href^="/api/dl"]'))window.AndroidAds?.showInterstitial(data.config.admobInterstitial||'');
});
$('#q').oninput=render;
function apply(){const c=data.config,r=document.documentElement.style;if(c.accent)r.setProperty('--g',c.accent);if(c.bg)r.setProperty('--bg',c.bg);if(c.title)$('#title').textContent=c.title;if(c.tag)$('#tag').textContent=c.tag;render()}
async function load(){try{const r=await fetch('/api/data');data=await r.json();apply()}catch{render()}}
load();
