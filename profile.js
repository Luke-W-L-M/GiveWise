// Full expert profile (6 Dec 2026). Built from the shared store, so a newly published profile has a page straight away.
(function(){
  const esc=NCard.esc, I=GX.I, p=new URLSearchParams(location.search), root=document.getElementById('pf');
  const id=p.get('id')||'', me=DS.me();
  const own=!!(me&&me.role==='expert'&&me.ref===id);                 // an expert looking at their own profile
  const preview=own&&p.get('preview')==='1';
  const e=DS.expert(id);
  if(!e||(e.status!=='live'&&!own)){
    root.innerHTML='<section class="pf-none gut"><div class="wrap"><h1>This profile isn\'t available</h1><p>The expert may have paused their profile.</p><a class="hb" href="find.html">Find an expert</a></div></section>'; return; }
  document.title=e.n+' · GiveWise';
  const firm=DapperFirm.signedIn(), open=firm||own||!!(me&&me.role==='expert'); // 9 Dec: experts can read other profiles; request links ask for a firm account (site.js)
  const req=k=>'request.html?expert='+encodeURIComponent(e.id)+(k?'&offer='+k:'');
  const btn=(href,label,cls)=>preview?'<span class="hb'+(cls?' '+cls:'')+'" aria-disabled="true" title="Firms see this button">'+label+'</span>':'<a class="hb'+(cls?' '+cls:'')+'" href="'+href+'">'+label+'</a>';
  const fromFind=/find\.html/.test(document.referrer);
  const raised=e.showTotal?DS.get().requests.filter(r=>r.expertId===e.id&&r.donation&&r.donation.stage>=4).reduce((s,r)=>s+(+r.amount||0),0):0;
  const former=NCard.senior(e)!==e.cur?NCard.senior(e):'';

  const top='<section class="pf-top gut"><div class="wrap">'+
    (preview?'<p class="pf-pv">Preview: this is how firms see your profile. <a class="tl" href="expert-dashboard.html#profile">Back to my dashboard</a></p>':
      '<a class="pf-back" href="'+(fromFind?'javascript:history.back()':'find.html')+'">'+I.back+(fromFind?'Back to results':'Find an expert')+'</a>')+
    '<div class="pf-hero">'+NCard.photo(e,'pf-ph')+
      '<div class="pf-id">'+
        '<h1>'+esc(e.n)+'</h1>'+
        '<p class="pf-cur">'+esc(e.cur)+'</p>'+(former?'<p class="pf-was">'+esc(former)+'</p>':'')+
        '<p class="pf-meta"><span>'+I.pin+esc(e.loc)+'</span><span>'+e.yrs+' years\' experience</span>'+(e.lang?'<span>Speaks '+esc(e.lang)+'</span>':'')+'</p>'+
        GX.status(e)+
        '<ul class="pf-ind">'+e.ind.map(t=>'<li><a href="find.html?ind='+encodeURIComponent(t)+'">'+esc(t)+'</a></li>').join('')+'</ul>'+
        (open?'<div class="pf-acts">'+btn(req(),'Request a conversation')+(preview?'':GX.saveBtn(e))+'<a class="tl pf-li" href="https://www.linkedin.com/" target="_blank" rel="noopener">LinkedIn profile ↗</a></div>':'')+
      '</div>'+
      '<div class="pf-cause"><span class="pf-k">Every donation goes to</span><b>'+esc(e.ch)+'</b><p>'+esc(e.chd)+'</p>'+(e.why?'<q>'+esc(e.why)+'</q>':'')+
        (raised?'<span class="pf-raised"><b>£'+raised.toLocaleString('en-GB')+'</b> raised so far</span>':'')+'</div>'+
    '</div></div></section>';

  if(!open){
    try{ sessionStorage.setItem('dapper-signup-expert',JSON.stringify({i:e.id,n:e.n})); }catch(er){}
    root.innerHTML=top+'<section class="pf-gate gut"><div class="wrap"><div class="pf-gc">'+
      '<h2>Create a free firm account to see full profiles and send requests</h2>'+
      '<p>It takes a couple of minutes with your work email. Searching and preview cards stay open to everyone.</p>'+
      '<div class="pf-gacts"><a class="hb" href="firm-signup.html?from=expert">Create a firm account</a><a class="hb ghost" href="signin.html?next='+encodeURIComponent('expert.html?id='+e.id)+'">Sign in</a></div></div></div></section>';
    return; }

  const sim=GX.similar(e,3);
  const offers='<aside class="pf-side" aria-label="Book time"><div class="pf-book"><h2>Book time with '+esc(GX.first(e.n))+'</h2>'+
      '<ul class="pf-of">'+DS.offersOf(e).map(([k,v])=>'<li><div class="pf-ot"><b>'+esc(DS.offerName(k))+'</b><span>'+esc(GX.LINE[k])+'</span></div>'+
        '<p class="pf-od"><span>Suggested donation</span><b>'+esc(DS.donText(k,v))+'</b></p>'+btn(req(k),'Request '+esc(DS.offerName(k).toLowerCase()),'ghost')+'</li>').join('')+'</ul>'+
      '<p class="pf-100">'+I.heart+'100% of every donation goes to '+esc(e.ch)+'. We never touch the money.</p>'+
      ((e.fmts||[]).length||e.avail?'<p class="pf-fm">'+((e.fmts||[]).length?'Formats: '+esc(e.fmts.join(', ').toLowerCase().replace(/^./,c=>c.toUpperCase()))+'. ':'')+(e.avail?esc(e.avail)+'.':'')+'</p>':'')+'</div></aside>';
  const video=GX.video(e)?'<section class="pf-s pf-vid"><h2>Meet '+esc(GX.first(e.n))+'</h2><div class="pf-vf"><img src="'+GX.scene(e)+'" alt="" loading="lazy">'+
      '<button type="button" class="pf-play" aria-describedby="vnote"><span class="pf-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span><b>Intro video</b><span>1 minute</span></span></button>'+
      '<p class="pf-vn" id="vnote" hidden>The video is on its way. '+esc(GX.first(e.n))+' hasn\'t recorded it yet.</p></div></section>':'';
  root.innerHTML=top+
    '<section class="pf-body gut"><div class="wrap pf-g"><div class="pf-main">'+
      video+
      '<section class="pf-s"><h2>About</h2><p class="pf-ab">'+esc(e.about)+'</p></section>'+
      '<section class="pf-s"><h2>Skills</h2><ul class="pf-tags">'+[...new Set((e.skills||[]).concat(e.spec))].map(t=>'<li><a href="find.html?q='+encodeURIComponent(t)+'">'+esc(t)+'</a></li>').join('')+'</ul></section>'+
      '<section class="pf-s"><h2>Career</h2><ol class="pf-tl">'+e.jobs.map(j=>'<li><b>'+esc(j[0])+'</b><span class="pf-w">'+esc(j[1])+'</span><p>'+esc(j[2])+'</p></li>').join('')+'</ol></section>'+
      (e.edu||e.lang?'<section class="pf-s pf-two">'+(e.edu?'<div><h2>Education</h2><p>'+esc(e.edu)+'</p></div>':'')+(e.lang?'<div><h2>Languages</h2><p>'+esc(e.lang)+'</p></div>':'')+'</section>':'')+
    '</div>'+offers+'</div></section>'+
    (sim.length?'<section class="pf-sim gut"><div class="wrap"><h2>Similar experts</h2><ul class="feat-l">'+sim.map(x=>'<li>'+GX.tile(x)+'</li>').join('')+'</ul></div></section>':'');
  GX.wireSave(root);
  const vp=root.querySelector('.pf-play'); if(vp) vp.onclick=()=>{ document.getElementById('vnote').hidden=false; };
  // remember the expert for the request form's fallback
  try{ sessionStorage.setItem('dapper-expert',String(GX.live().findIndex(x=>x.id===e.id))); }catch(er){}
})();
