// Find an expert and Mentorship and advisory (moved out of find.html on 28 Nov so both pages share it)
const IND=['Finance & Investment','Energy & Natural Resources','Shipping, Transport & Logistics','Food, Agriculture & Fisheries','Health & Life Sciences','Technology & Telecoms','Manufacturing & Construction','Property & Infrastructure','Consumer, Retail & Hospitality','Media, Entertainment & Games','Environment & Sustainability','Government, Policy & Defence','Law & Professional Services','Education, Charities & Social Impact'];
// experts come from the shared store (2 Nov), so newly published profiles appear here too
const MENTOR=document.body.dataset.mode==='mentor';
const gives=(e,k)=>DS.offersOf(e).some(o=>o[0]===k);
const E=DS.get().experts.filter(e=>e.status==='live'&&(!MENTOR||gives(e,'mentorship')||gives(e,'advisory')));
// offer filter: ?offer=call on Find; the Mentorship and advisory page has its own chips (both, mentorship, advisory)
let offer=null;
function keep(){try{sessionStorage.setItem('dapper-expert',String(sel))}catch(e){}}
let ind=null, sel=0, shown=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const OFFER_LINE={call:'A conversation by phone or video',advisory:'A few hours a month of ongoing advice',mentorship:'A programme of 4–6 sessions over about 3 months',talk:'A talk, a panel or judging at your event',workshop:'A hands-on half day with your team'};
const person='<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="22" r="13" fill="#141414"/><path d="M8 58c0-14 10-22 22-22s22 8 22 22z" fill="#141414"/></svg>';
IND.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.id='ind'+i;b.textContent=t;b.setAttribute('aria-pressed','false');b.onclick=()=>{ind=ind===t?null:t;$('chips').querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.textContent===ind));run();};$('chips').appendChild(b);});
function match(e,q){ if(ind&&!e.ind.includes(ind)) return false; if(offer&&!gives(e,offer)) return false; if(!q) return true; const hay=[e.n,e.top,e.cur,e.senior,e.loc,e.about,e.spec.join(' '),(e.skills||[]).join(' '),e.ind.join(' '),e.jobs.flat().join(' ')].join(' ').toLowerCase(); return q.toLowerCase().split(/\s+/).every(w=>hay.includes(w)); }
function list(){
  $('list').innerHTML='';
  if(!shown.length){ $('list').innerHTML='<div class="empty">No experts match yet. Try a broader word, or clear the industry filter.</div>'; $('prof').hidden=true; return; }
  $('prof').hidden=false;
  const prefer=MENTOR?(offer?[offer]:['mentorship','advisory']):(offer?[offer]:null);
  shown.forEach(i=>{const e=E[i];
    const w=document.createElement('div'); w.innerHTML=NCard.html(e,{compact:!OUT,prefer,attrs:' id="e'+i+'" aria-current="'+(i===sel&&!OUT)+'"'}); const b=w.firstChild;
    b.onclick=()=>{sel=i;keep();if(OUT) return gate(b);list();prof();if(innerWidth<960)$('prof').scrollIntoView({behavior:'smooth'});};$('list').appendChild(b);});
}
// signed-in firms can save experts (2 Nov): a bookmark, kept in the shared store
const ME=DS.me(), FIRM=ME&&ME.role==='firm'?ME.ref:null;
const BM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z" fill="currentColor" stroke="#141414" stroke-width="2" stroke-linejoin="round"/></svg>';
const isSaved=id=>!!FIRM&&((DS.get().saved[FIRM]||[]).includes(id));
function saveBtn(e){ return FIRM?'<button type="button" class="savebtn" data-save="'+esc(e.id)+'" aria-pressed="'+isSaved(e.id)+'">'+BM+'<span>'+(isSaved(e.id)?'Saved':'Save')+'</span></button>':''; }
function wireSave(){ document.querySelectorAll('[data-save]').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); const id=b.dataset.save;
  DS.update(s=>{ const l=s.saved[FIRM]=s.saved[FIRM]||[]; const k=l.indexOf(id); if(k<0) l.push(id); else l.splice(k,1); });
  const on=isSaved(id); document.querySelectorAll('[data-save="'+id+'"]').forEach(x=>{ x.setAttribute('aria-pressed',on); x.querySelector('span').textContent=on?'Saved':'Save'; }); }); }
// Profile extras (approved 4 Dec 2026): reply time, "Active this week", clickable skill tags, an optional intro video, similar experts.
// Sample data: until real reply times and sign-ins exist, reply time and activity are worked out from the expert's id, so they stay the same on every visit.
const hsh=x=>{ let v=0; for(const c of String(x)) v=(v*31+c.charCodeAt(0))>>>0; return v; };
const REPLY=['Usually replies within a few hours','Usually replies within a day','Usually replies within a day','Usually replies within 2 days'];
const replyOf=e=>e.reply||REPLY[hsh(e.id)%REPLY.length];
const activeOf=e=>e.active!=null?!!e.active:hsh(e.id+'a')%4!==3;
// the intro video is optional; in the samples, the four homepage experts have one
const VIDEO=['Catherine Lowe','Helen Okonjo-Price','Siobhan Kerr','Tom Achterberg'];
const hasVideo=e=>!!e.video||VIDEO.includes(e.n);
const PHOTO={Finance:'finance',Energy:'energy',Shipping:'shipping',Food:'food',Health:'health',Technology:'technology',Manufacturing:'manufacturing',Property:'property',Consumer:'retail',Media:'media',Environment:'environment',Government:'government',Law:'law',Education:'education',Charities:'charities'};
const sceneOf=e=>'img/ind/'+(PHOTO[String(e.ind[0]||'').split(/[ ,&]/)[0]]||'charities')+'-s.jpg';
const first=n=>String(n).replace(/^(The Hon\.|Dr\.?|Sir|Dame)\s+/i,'').split(' ')[0];
const CLOCK='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function video(e){ return '<section class="vid"><h3>Intro video</h3><div class="vf"><img src="'+sceneOf(e)+'" alt="" loading="lazy">'
  +'<button type="button" class="vplay" aria-describedby="vnote"><span class="vp-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="vp-t"><b>Meet '+esc(first(e.n))+'</b><span>1 minute</span></span></button>'
  +'<p class="vnote" id="vnote" hidden>The video is on its way. '+esc(first(e.n))+' hasn\'t recorded it yet.</p></div></section>'; }
// similar experts: same main industry first, then other shared industries, then shared specialities
function similar(e){ const sp=new Set(e.spec.map(x=>x.toLowerCase()));
  return E.map((x,i)=>[i,x]).filter(([,x])=>x!==e).map(([i,x])=>[i,(x.ind.includes(e.ind[0])?3:0)+x.ind.filter(t=>t!==e.ind[0]&&e.ind.includes(t)).length*2+x.spec.filter(t=>sp.has(t.toLowerCase())).length])
    .filter(([,s])=>s>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([i])=>i); }
const tag=(href,t,c)=>'<a'+(c?' class="'+c+'"':'')+' href="'+href+'">'+esc(t)+'</a>';
function prof(){
  const e=E[sel], sim=similar(e);
  $('prof').innerHTML='<div class="ph"><div class="pic">'+NCard.photo(e)+'</div><div class="pt"><h2 tabindex="-1">'+esc(e.n)+'</h2><span class="hl">'+esc(e.cur)+'</span><span class="mt">Based in '+esc(e.loc)+' · '+e.yrs+' years\' experience</span><span class="pstat">'+(activeOf(e)?'<span class="act"><i aria-hidden="true"></i>Active this week</span>':'')+'<span class="rt">'+CLOCK+esc(replyOf(e))+'</span></span><a class="link" style="font-size:17px" href="https://www.linkedin.com/" target="_blank" rel="noopener">View LinkedIn profile ↗</a></div><div class="pacts"><a class="btn req" href="request.html?expert='+encodeURIComponent(e.id)+'" onclick="keep()">Request a conversation</a>'+saveBtn(e)+'</div></div>'
  +(hasVideo(e)?video(e):'')
  +'<section><h3>Industries and skills</h3><div class="tags">'+e.ind.map(t=>tag('find.html?ind='+encodeURIComponent(t),t,'ind')).join('')+e.spec.map(t=>tag('find.html?q='+encodeURIComponent(t),t)).join('')+'</div></section>'
  +'<section><h3>About</h3><p>'+esc(e.about)+'</p></section>'
  +'<section><h3>Career</h3><ol class="tl">'+e.jobs.map(j=>'<li><div><b>'+esc(j[0])+'</b><span class="w">'+esc(j[1])+'</span><p>'+esc(j[2])+'</p></div></li>').join('')+'</ol></section>'
  +'<section class="two"><div><h3>Education</h3><p>'+esc(e.edu)+'</p></div><div><h3>Languages</h3><p>'+esc(e.lang)+'</p></div></section>'
  +'<section><h3>Chosen charity</h3><div class="charity"><b>'+esc(e.ch)+'</b><p>'+esc(e.chd)+'</p>'+(e.why?'<p><q>'+esc(e.why)+'</q></p>':'')+'</div></section>'
  +'<section class="offs"><h3>Offers and suggested donations</h3><ul class="offl">'+DS.offersOf(e).map(([k,v])=>'<li><div><b>'+esc(DS.offerName(k))+'</b><span>'+esc(OFFER_LINE[k])+'</span></div><span class="amt">'+esc(DS.donText(k,v))+'</span><a class="btn sm" href="request.html?expert='+encodeURIComponent(e.id)+'&amp;offer='+k+'" onclick="keep()">Request '+esc(DS.offerName(k).toLowerCase())+'</a></li>').join('')+'</ul><small>100% of every donation goes to '+esc(e.ch)+'.</small></section>'
  +(sim.length?'<section class="sim"><h3>Similar experts</h3><div class="sim-l">'+sim.map(i=>NCard.html(E[i],{compact:true,attrs:' data-sim="'+i+'"'})).join('')+'</div></section>':''); wireSave();
  const vp=$('prof').querySelector('.vplay'); if(vp) vp.onclick=()=>{ $('vnote').hidden=false; };
  $('prof').querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>{ sel=+b.dataset.sim; keep(); list(); prof(); $('prof').scrollTop=0; $('prof').scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'}); $('prof').querySelector('h2').focus({preventScroll:true}); });
}
function render(){ $('count').textContent=shown.length+(shown.length===1?' expert':' experts')+(MENTOR?(offer?' offering '+DS.offerName(offer).toLowerCase():' offering mentorship or advisory'):(offer?' offering '+DS.offerName(offer).toLowerCase()+'s':''))+(ind?' in '+ind:''); list(); if(shown.length&&!OUT) prof(); }
// Signed-out visitors (30 Oct): search and preview cards are open to all; full profiles and requests need a verified firm account
let OUT=!DapperFirm.canView(); // 9 Dec: signed-in experts can read profiles too
$('cat').classList.toggle('out',OUT);
let gateFrom=null;
const G=$('gate');
function gate(from){ gateFrom=from; try{ sessionStorage.setItem('dapper-signup-expert',JSON.stringify({i:E[sel].id,n:E[sel].n})); }catch(e){} if(!G.showModal){ location.href='firm-signup.html?from=expert'; return; } document.documentElement.style.overflow='hidden'; G.showModal(); $('gatex').focus(); }
function ungate(){ if(!G.open) return; G.close(); document.documentElement.style.overflow=''; if(gateFrom) gateFrom.focus(); }
$('gatex').onclick=ungate;
G.addEventListener('cancel',e=>{e.preventDefault();ungate();});
G.addEventListener('click',e=>{ if(e.target===G) ungate(); });
let t=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar=()=>$('site-head').offsetHeight;
(function(){ const set=()=>document.documentElement.style.setProperty('--topbar',bar()+'px'); set(); if('ResizeObserver' in window) new ResizeObserver(set).observe($('site-head')); addEventListener('resize',set); })();
function toResults(now){ const y=$('results').getBoundingClientRect().top+scrollY-bar(); if(Math.abs(scrollY-y)>4) window.scrollTo({top:y,behavior:(now||reduce)?'instant':'smooth'}); }
function state(k){ $('empty0').hidden=k!=='empty'; $('loader').hidden=k!=='load'; $('cat').hidden=k!=='cat'; $('rbar').hidden=k!=='cat'; }
function run(){
  clearTimeout(t);
  if(!$('q').value.trim() && !ind && !MENTOR && !offer){ state('empty'); return; }
  const q=$('q').value.trim();
  shown=E.map((_,i)=>i).filter(i=>match(E[i],q));
  if(shown.length && !shown.includes(sel)) sel=shown[0];
  state('load'); toResults();
  t=setTimeout(()=>{ state('cat'); render(); $('list').scrollTop=0; $('prof').scrollTop=0; }, 1800);
}
$('sform').addEventListener('submit',e=>{e.preventDefault();run();});
document.querySelectorAll('[data-totop]').forEach(b=>b.onclick=()=>{ window.scrollTo({top:0,behavior:reduce?'instant':'smooth'}); $('q').focus({preventScroll:true}); });
state('empty');
// links from the homepage (28 Nov): ?q= runs that search, ?ind= picks that industry, ?offer= filters to one offer
(function(){ const p=new URLSearchParams(location.search), q=p.get('q'), i=p.get('ind'), o=p.get('offer');
  if(o&&DS.OFFERS.some(x=>x[0]===o)) offer=o;
  if(q) $('q').value=q;
  if(i&&IND.includes(i)){ ind=i; $('chips').querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.textContent===ind)); }
  if(MENTOR){ const oc=$('ochips'); [['','Both'],['mentorship','Mentorship'],['advisory','Advisory']].forEach(([k,l])=>{ const b=document.createElement('button'); b.type='button'; b.className='chip'; b.textContent=l; b.setAttribute('aria-pressed',String((offer||'')===k)); b.onclick=()=>{ offer=k||null; oc.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',String(c===b))); run(); }; oc.appendChild(b); }); }
  if(q||ind||(offer&&!MENTOR)){ run(); if('scrollRestoration' in history) history.scrollRestoration='manual'; addEventListener('load',()=>toResults(true)); }
  else if(MENTOR){ shown=E.map((_,k)=>k).filter(k=>match(E[k],'')); sel=shown[0]||0; state('cat'); render(); }
})();
// an expert previewing their own profile (?preview=e1): shown exactly as firms see it, even when paused
const pv=new URLSearchParams(location.search).get('preview'), pme=DS.me();
if(pv && pme && pme.role==='expert' && pme.ref===pv){
  let i=E.findIndex(e=>e.id===pv); if(i<0){ E.push(DS.expert(pv)); i=E.length-1; }
  OUT=false; $('cat').classList.remove('out'); sel=i; shown=[i]; state('cat'); render();
  $('count').innerHTML='Preview: this is how firms see your profile. <a class="link" href="expert-dashboard.html#profile">Back to my dashboard</a>';
  $('prof').querySelectorAll('a.btn').forEach(a=>{ a.removeAttribute('href'); a.setAttribute('aria-disabled','true'); a.title='Firms see this button'; a.style.cursor='default'; });
  if('scrollRestoration' in history) history.scrollRestoration='manual';
  requestAnimationFrame(()=>toResults(true)); addEventListener('load',()=>toResults(true));
}
// back from the firm sign-up (#expert-N): open that expert's full profile straight away
const back=/^#expert-([\w-]+)$/.exec(location.hash);
const backI=back?(/^\d+$/.test(back[1])?+back[1]:E.findIndex(e=>e.id===back[1])):-1;
if(back && E[backI] && !OUT){
  sel=backI; shown=E.map((_,i)=>i); state('cat'); render();
  $('count').textContent='Showing all '+E.length+' experts';
  const c=$('e'+sel); if(c) $('list').scrollTop=c.getBoundingClientRect().top-$('list').getBoundingClientRect().top-4;
  if('scrollRestoration' in history) history.scrollRestoration='manual';
  requestAnimationFrame(()=>toResults(true)); addEventListener('load',()=>toResults(true));
}
