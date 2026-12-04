const TMDB_KEY="95906e3c9fafc2a90b7de682264285a2";
const API="data/";
const IMG="https://image.tmdb.org/t/p/";
const $=s=>document.querySelector(s);
const app=$("#app");
let T=[],P={},BY={};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lib=()=>JSON.parse(localStorage.getItem("cv_lib")||"[]");
const setLib=a=>localStorage.setItem("cv_lib",JSON.stringify(a));
const pl=t=>(t.platforms||[]);
const quality=t=>{let r=+t.rating||0;if(r>9.4)r=7.6;return r+0.35*Math.min(4,pl(t).length)};
const topr=a=>a.slice().sort((x,y)=>quality(y)-quality(x));
const isAction=t=>/action|أكشن|اكشن/i.test(t.genre||"");
const hasG=(t,g)=>new RegExp(g,"i").test(t.genre||"");
const hasP=(t,id)=>pl(t).some(p=>String(p.id||p)===String(id)||String(p.id||p).toLowerCase()===String(id).toLowerCase());
const name=t=>t.title_en||t.title_ar||"";
const poster=(t,w)=>t.poster_path?IMG+(w||"w342")+t.poster_path:"";
function card(t){
  const r=+t.rating?`<span class="rt">★ ${(+t.rating).toFixed(1)}</span>`:"";
  const im=poster(t)?`<img loading="lazy" src="${poster(t)}" alt="${esc(name(t))}" onerror="this.remove()">`:"";
  return `<a class="card" href="#/t/${encodeURIComponent(t.slug)}"><div class="poster"><div class="ini">${esc(name(t).charAt(0))}</div>${im}${r}</div><div class="cn">${esc(name(t))}</div><div class="cs">${t.year||""} · ${t.type==="movie"?"Movie":"Series"}</div></a>`;
}
function rowH(title,list,more){
  if(!list.length)return "";
  return `<section class="row"><h3><span>${title}</span>${more?`<a href="${more}">See all</a>`:""}</h3><div class="rail">${list.slice(0,20).map(card).join("")}</div></section>`;
}
async function load(){
  try{
    const [a,b]=await Promise.all([fetch(API+"titles.json").then(r=>r.json()),fetch(API+"platforms.json").then(r=>r.json()).catch(()=>[])]);
    T=Array.isArray(a)?a:(a.titles||[]);
    const pa=Array.isArray(b)?b:(b.platforms||[]);
    pa.forEach(p=>P[p.id]=p);
    T.forEach(t=>BY[t.slug]=t);
  }catch(e){console.error("LOADERR "+e);app.innerHTML='<div class="err"><h2>Could not load the catalog</h2><p class="sm">Check your connection and try again.</p><button class="btn" onclick="location.reload()">Retry</button></div>';return false}
  return true;
}
const pinfo=p=>{const id=p.id||p;return P[id]||(typeof p==="object"?p:{id,name_en:String(id)})};
let heroTimer;
function home(){
  const ok=T.filter(t=>t.poster_path&&(+t.year>=new Date().getFullYear()-2));
  const hero=topr(ok).slice(0,6);
  const ser=T.filter(t=>t.type==="series"&&t.poster_path),mov=T.filter(t=>t.type==="movie"&&t.poster_path);
  const fresh=T.filter(t=>t.poster_path).sort((a,b)=>(b.year||0)-(a.year||0)||quality(b)-quality(a));
  const rows=[
   ["New releases",fresh.slice(0,20),"#/browse?sort=new"],
   ["Top rated series",topr(ser),"#/series"],
   ["Top rated movies",topr(mov),"#/movies"],
   ["Action",topr(T.filter(t=>t.poster_path&&isAction(t))),"#/browse?g=action"],
   ["Drama",topr(T.filter(t=>t.poster_path&&hasG(t,"drama|دراما"))),"#/browse?g=drama"],
   ["Comedy",topr(T.filter(t=>t.poster_path&&hasG(t,"comedy|كوميد"))),"#/browse?g=comedy"],
   ["Free on YouTube",topr(T.filter(t=>t.poster_path&&hasP(t,"youtube"))),"#/browse?p=youtube"],
   ["On Netflix",topr(T.filter(t=>t.poster_path&&hasP(t,"netflix"))),"#/browse?p=netflix"],
   ["On Shahid",topr(T.filter(t=>t.poster_path&&hasP(t,"shahid"))),"#/browse?p=shahid"]
  ];
  app.innerHTML=`<div class="hero">${hero.map((t,i)=>`<a class="slide${i?"":" on"}" href="#/t/${encodeURIComponent(t.slug)}"><img src="${poster(t,"w780")}" alt=""><div class="in"><div class="kick">${t.type==="movie"?"Movie":"Series"} · ${t.year||""}</div><h2>${esc(name(t))}</h2><div class="meta">${t.rating?"★ "+(+t.rating).toFixed(1)+" · ":""}${esc(t.genre||"")}</div><span class="btn">Where to watch</span></div></a>`).join("")}</div><div class="dots">${hero.map((_,i)=>`<i class="${i?"":"on"}" data-i="${i}"></i>`).join("")}</div>`+rows.map(r=>rowH(...r)).join("");
  let i=0;const sl=[...document.querySelectorAll(".slide")],dt=[...document.querySelectorAll(".dots i")];
  const go=n=>{i=n;sl.forEach((s,k)=>s.classList.toggle("on",k===n));dt.forEach((s,k)=>s.classList.toggle("on",k===n))};
  dt.forEach(d=>d.onclick=()=>go(+d.dataset.i));
  clearInterval(heroTimer);heroTimer=setInterval(()=>{if(!document.querySelector(".slide"))return clearInterval(heroTimer);go((i+1)%sl.length)},5000);
}
const GEN=[["","All"],["action","Action"],["drama","Drama"],["comedy","Comedy"],["thriller|إثارة","Thriller"],["crime|جريمة","Crime"],["romance|رومانس","Romance"],["horror|رعب","Horror"],["animation|رسوم|أنيميشن","Animation"],["documentary|وثائقي","Documentary"]];
const GM={action:"action|أكشن|اكشن",drama:"drama|دراما",comedy:"comedy|كوميد"};
const PLT=[["","All platforms"],["netflix","Netflix"],["shahid","Shahid"],["youtube","YouTube"],["watchit","Watch it"],["prime","Prime Video"],["disneyplus","Disney+"],["osn","OSN+"],["starzplay","Starz Play"]];
function browse(kind,q){
  const st={kind,q:"",g:q.get("g")||"",p:q.get("p")||"",sort:q.get("sort")||"top",n:60};
  if(GM[st.g])st.g=GM[st.g];
  const title=kind==="series"?"Series":kind==="movie"?"Movies":"Browse";
  app.innerHTML=`<h1 class="pg">${title}</h1><div class="search"><svg viewBox="0 0 24 24" width="20" height="20" fill="#9A9AB0"><path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg><input id="q" placeholder="Search Arabic or English title" autocomplete="off"></div><div class="chips" id="cg"></div><div class="chips" id="cp"></div><div class="bar"><span id="cnt"></span><span><select id="so" class="chip"><option value="top">Top rated</option><option value="new">Newest</option><option value="az">A to Z</option></select></span></div><div class="grid" id="gr"></div><button class="btn alt more" id="mr" hidden>Show more</button>`;
  const chips=(el,arr,key)=>{$(el).innerHTML=arr.map(([v,l])=>`<button class="chip${st[key]===v||(key==="g"&&GM[v]&&st.g===GM[v])?" on":""}" data-v="${v}">${l}</button>`).join("");$(el).onclick=e=>{const b=e.target.closest(".chip");if(!b)return;st[key]=b.dataset.v;if(key==="g"&&GM[st.g])st.g=GM[st.g];st.n=60;chips(el,arr,key);draw()}};
  const draw=()=>{
    let l=T.filter(t=>(kind==="all"||t.type===kind)&&t.poster_path);
    if(st.q){const s=st.q.toLowerCase();l=l.filter(t=>((t.title_en||"")+" "+(t.title_ar||"")).toLowerCase().includes(s))}
    if(st.g)l=l.filter(t=>hasG(t,st.g));
    if(st.p)l=l.filter(t=>hasP(t,st.p));
    l=st.sort==="new"?l.sort((a,b)=>(b.year||0)-(a.year||0)):st.sort==="az"?l.sort((a,b)=>name(a).localeCompare(name(b))):topr(l);
    $("#cnt").textContent=l.length+" titles";
    $("#gr").innerHTML=l.slice(0,st.n).map(card).join("")||'<div class="empty">No matches.</div>';
    $("#mr").hidden=l.length<=st.n;$("#mr").onclick=()=>{st.n+=60;draw()};
  };
  chips("#cg",GEN,"g");chips("#cp",PLT,"p");$("#so").value=st.sort;$("#so").onchange=e=>{st.sort=e.target.value;draw()};
  let tm;$("#q").oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=e.target.value.trim();st.n=60;draw()},150)};
  draw();if(kind==="all")$("#q").focus();
}
function library(){
  const ids=lib(),l=ids.map(s=>BY[s]).filter(Boolean);
  app.innerHTML=`<h1 class="pg">My list</h1>${l.length?`<div class="grid">${l.map(card).join("")}</div>`:'<div class="empty">Nothing saved yet. Open a title and tap "Add to my list".</div>'}<div class="lib"><section><b>Admin panel</b><p class="sm">Local to this browser. Add your own titles to the catalog view. Official links only.</p><div id="adm"></div></section></div>`;
  admin();
}
function admin(){
  const el=$("#adm"),own=JSON.parse(localStorage.getItem("cv_own")||"[]");
  if(sessionStorage.cv_ok!=="1"){el.innerHTML='<label>PIN</label><input id="pin" type="password" inputmode="numeric" placeholder="PIN"><button class="btn" id="pb">Unlock</button><p class="sm">Default PIN 1234. Change it after unlocking.</p>';$("#pb").onclick=()=>{if($("#pin").value===(localStorage.cv_pin||"1234")){sessionStorage.cv_ok="1";admin()}else alert("Wrong PIN")};return}
  el.innerHTML=`<label>Title</label><input id="a1"><label>Year</label><input id="a2" inputmode="numeric"><label>Type</label><input id="a3" placeholder="series or movie"><label>Poster image URL</label><input id="a4"><label>Official link (platform or trailer)</label><input id="a5"><button class="btn" id="ab">Add title</button><p class="sm">${own.length} custom title(s). <a href="#" id="ac" style="color:#E5384F">Clear</a> · <a href="#" id="ap" style="color:#E5384F">Change PIN</a></p>`;
  $("#ab").onclick=()=>{const n=$("#a1").value.trim(),u=$("#a5").value.trim();if(!n||!/^https:\/\//.test(u)){alert("Title and an https official link are required");return}
    own.push({slug:"own-"+Date.now(),title_en:n,year:+$("#a2").value||"",type:/movie/i.test($("#a3").value)?"movie":"series",poster_path:"",own_poster:$("#a4").value.trim(),link:u,platforms:[]});localStorage.setItem("cv_own",JSON.stringify(own));admin();};
  $("#ac").onclick=e=>{e.preventDefault();localStorage.removeItem("cv_own");admin()};
  $("#ap").onclick=e=>{e.preventDefault();const p=prompt("New PIN");if(p)localStorage.cv_pin=p};
}
const tm=async(path,extra)=>{
  if(!TMDB_KEY||TMDB_KEY.startsWith("__"))return null;
  try{const r=await fetch(`https://api.themoviedb.org/3/${path}${path.includes("?")?"&":"?"}api_key=${TMDB_KEY}${extra||""}`);return r.ok?r.json():null}catch(e){return null}
};
async function detail(slug){
  const t=BY[slug];
  if(!t){app.innerHTML='<div class="err"><h2>Title not found</h2><a class="btn" href="#/">Home</a></div>';return}
  const saved=lib().includes(slug);
  const plats=pl(t).map(pinfo);
  const sim=topr(T.filter(x=>x.slug!==slug&&x.type===t.type&&x.poster_path&&t.genre&&x.genre&&x.genre.split(/[,،]/)[0].trim()===t.genre.split(/[,،]/)[0].trim())).slice(0,15);
  app.innerHTML=`<div class="det"><div class="dhero">${poster(t,"w780")?`<img src="${poster(t,"w780")}" alt="">`:""}<button class="back" onclick="history.length>1?history.back():location.hash='#/'" aria-label="Back"><svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/></svg></button></div><div class="dinfo"><div class="kick">${t.type==="movie"?"Movie":"Series"} · ${t.year||""}</div><h1>${esc(name(t))}</h1>${t.title_ar&&t.title_en?`<div class="alt2" dir="rtl">${esc(t.title_ar)}</div>`:""}<div class="star">${t.rating?"★ "+(+t.rating).toFixed(1):""} <span class="sm">${esc(t.genre||"")}</span></div><div class="acts"><button class="btn${saved?" alt":""}" id="sv">${saved?"✓ In my list":"+ Add to my list"}</button><a class="btn line" id="tr" hidden target="_blank" rel="noopener">▶ Trailer</a></div><p class="ov" id="ov"></p><div class="sm" id="cr"></div><h3>Where to watch</h3><div id="wp">${plats.length?plats.map(p=>`<a class="plat" href="${esc(p.url||t.link||"https://shoofaflam.tv/watch/"+t.slug+"/")}" target="_blank" rel="noopener"><i style="background:${esc(p.color||"#333")}">${esc((p.name_en||"?").charAt(0))}</i><div>${esc(p.name_en||p.id)}<small>${p.price_eg?esc(p.price_eg):"Official platform"}</small></div><b>Open</b></a>`).join(""):(t.link?`<a class="plat" href="${esc(t.link)}" target="_blank" rel="noopener"><div>Official link</div><b>Open</b></a>`:'<p class="sm">No platform info yet.</p>')}</div><p class="sm"><a href="https://shoofaflam.tv/watch/${encodeURIComponent(t.slug)}/" target="_blank" rel="noopener" style="text-decoration:underline">More on shoofaflam.tv</a></p>${sim.length?rowH("Similar titles",sim).replace('class="row"','class="row" style="margin:0 -16px"'):""}</div></div>`;
  $("#sv").onclick=()=>{let a=lib();a=a.includes(slug)?a.filter(x=>x!==slug):a.concat(slug);setLib(a);detail(slug)};
  window.scrollTo(0,0);
  const kind=t.type==="movie"?"movie":"tv";
  const yp=kind==="tv"?"first_air_date_year":"year";
  const s=await tm(`search/${kind}?query=${encodeURIComponent(t.title_en||t.title_ar)}&${yp}=${t.year||""}`);
  const hit=s&&s.results&&s.results[0];if(!hit)return;
  const d=await tm(`${kind}/${hit.id}?language=ar&append_to_response=videos,credits`);
  const en=await tm(`${kind}/${hit.id}?language=en-US`);
  if(location.hash!=="#/t/"+encodeURIComponent(slug))return;
  const ov=(d&&d.overview)||(en&&en.overview)||"";
  if($("#ov"))$("#ov").textContent=ov;if(/[\u0600-\u06FF]/.test(ov))$("#ov").dir="rtl";
  const vids=((d&&d.videos&&d.videos.results)||[]).concat((en&&en.videos&&en.videos.results)||[]);
  const v=vids.find(x=>x.site==="YouTube"&&x.type==="Trailer");
  if(v){const a=$("#tr");a.href="https://www.youtube.com/watch?v="+v.key;a.hidden=false}
  const cast=d&&d.credits&&d.credits.cast?d.credits.cast.slice(0,6).map(c=>c.name).join(", "):"";
  if(cast)$("#cr").textContent="Cast: "+cast;
}
function route(){
  const h=location.hash||"#/";const [path,qs]=h.slice(1).split("?");const q=new URLSearchParams(qs||"");
  document.querySelectorAll(".nav a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")===("#"+path)));
  clearInterval(heroTimer);
  if(path==="/"||path==="")home();
  else if(path==="/series")browse("series",q);
  else if(path==="/movies")browse("movie",q);
  else if(path==="/browse")browse("all",q);
  else if(path==="/library")library();
  else if(path.startsWith("/t/"))detail(decodeURIComponent(path.slice(3)));
  else home();
  if(!path.startsWith("/t/"))window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
load().then(ok=>{if(ok){try{JSON.parse(localStorage.getItem("cv_own")||"[]").forEach(t=>{if(!BY[t.slug]){T.push(t);BY[t.slug]=t}})}catch(e){}route()}});
