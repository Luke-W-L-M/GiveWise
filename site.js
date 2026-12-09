// Shared header and footer for every GiveWise prototype page.
(function(){
  // GiveWise wordmark (5 Dec 2026, interim): the name set in Barlow Condensed until the new logo is designed (PENDING).
  // The old Nestorly owl files stay in images/ but are no longer used. Navy on light backgrounds, cream on dark ones.
  const LOGO = function(tone){ return '<span class="logo wm'+(tone==='cream'?' wm-cream':'')+'" role="img" aria-label="GiveWise">GiveWise</span>'; };
  window.DAPPER_LOGO = LOGO;
  // the same wordmark for downloaded certificate SVG files (centre x, top y, height in the file's units)
  window.NESTORLY_LOGO_SVG = function(cx,y,h){
    return '<text x="'+cx+'" y="'+(y+h*.72)+'" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" font-size="'+Math.round(h*.62)+'" fill="#14254F">GiveWise</text>'; };
  const here = (location.pathname.split('/').pop() || 'index.html');
  const cls = f => here===f ? ' class="here"' : '';
  const DS = window.DS, me = DS ? DS.me() : null;
  // pages that need an account (2 Nov): signed out → Sign in; the other role → their own dashboard
  const NEED={'expert-dashboard.html':'expert','firm-dashboard.html':'firm','request.html':'firm'};
  if(DS && NEED[here]){
    if(!me){ location.replace('signin.html?next='+encodeURIComponent(here+location.search+location.hash)); return; }
    if(me.role!==NEED[here]){ location.replace(DS.home(me)); return; }
  }
  // page-specific button left of Sign in (30 Oct): Join gets "Start your profile", Find gets "Create a firm account"; signed-in visitors never see them
  const cta = ()=>{
    if(document.body.classList.contains('home')) return here==='find.html'||here==='expert.html'?'<a href="firm-signup.html">Create a firm account</a>':''; // mint pages (6 Dec): plain link; the sign-up button sits beside Sign in
    if(here==='join.html') return '<a class="topcta" href="create-profile.html">Start your profile</a>';
    if(here==='find.html'||here==='mentorship.html') return '<a class="topcta tang" href="firm-signup.html">Create a firm account</a>';
    return '';
  };
  const esc = t => String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const BELL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v4.2L4.3 16.5h15.4L18 13.2V9a6 6 0 0 0-6-6z" fill="#14254F"/><path d="M9.5 18.5a2.5 2.5 0 0 0 5 0" fill="none" stroke="#14254F" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const head = document.getElementById('site-head');
  // phones (28 Nov): the links fold into a simple Menu button
  const MENU='<button type="button" class="tb-menubtn" id="tb-menubtn" aria-expanded="false" aria-controls="tb-links"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="#14254F" stroke-width="2.4" stroke-linecap="round"/></svg><span>Menu</span></button>';
  const wireMenu=()=>{ const b=document.getElementById('tb-menubtn'); if(!b) return;
    b.addEventListener('click',e=>{ e.stopPropagation(); const open=!head.classList.contains('open'); head.classList.toggle('open',open); b.setAttribute('aria-expanded',String(open)); b.querySelector('span').textContent=open?'Close':'Menu'; });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&head.classList.contains('open')){ b.click(); b.focus(); } });
    head.querySelectorAll('.tb-links a').forEach(a=>a.addEventListener('click',()=>{ if(head.classList.contains('open')) b.click(); })); };
  if(head && !me){
    // signed out (5 Dec): logo · Join as an expert · Sign in. Find an expert and Mentorship and advisory left the bar:
    // the homepage search and offer cards lead to both pages, and the footer still lists them.
    head.className='top gut nb';
    head.innerHTML = '<a href="index.html" class="tb-home" aria-label="GiveWise home">'+LOGO('navy')+'</a>'+MENU+
      '<div class="tb-links" id="tb-links"><nav aria-label="Main"><a href="ways.html"'+cls('ways.html')+'>Ways to work</a><a href="join.html"'+cls('join.html')+'>For experts</a></nav>'+
      '<nav class="r" aria-label="Account">'+cta()+'<a href="signin.html"'+cls('signin.html')+'>Sign in</a>'+
      (here==='create-profile.html'?'':'<a class="tb-signup" href="create-profile.html">Sign up as an expert</a>')+'</nav></div>';   // 6 Dec (Luke): "Sign up as an expert" in the bar
    wireMenu();
  } else if(head){
    // signed in (2 Nov): role-aware links, the bell and the account menu
    const ex = me.role==='expert', dash = DS.home(me);
    const left = ex
      ? '<a href="expert-dashboard.html"'+cls('expert-dashboard.html')+'>Dashboard</a>'   // 9 Dec (Luke): "Open questions" dropped from the top bar; it's a tab inside the dashboard
      : '<a href="firm-dashboard.html"'+cls('firm-dashboard.html')+'>Dashboard</a>';   // firm (5 Dec): Dashboard only; searching starts on the homepage
    // 8 Dec 2026 (Luke): "Ways to work" (advisory, mentorship, calls, speaking, workshops) sits beside Dashboard for everyone
    const items = ex
      ? [['Dashboard',dash],['Donations & impact',dash+'#donations'],['Profile & settings',dash+'#profile']]
      : [['Dashboard',dash],['Donations & receipts',dash+'#donations'],['Organisation & settings',dash+'#account']];
    const org = ex ? 'Expert' : ((DS.firm(me.ref)||{}).name||'Firm');
    const initials = me.name.split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase();
    head.className='top gut tb-in nb';
    head.innerHTML = '<a href="index.html" class="tb-home" aria-label="GiveWise home">'+LOGO('navy')+'</a>'+MENU+   // logo goes home for everyone (5 Dec)
      '<div class="tb-links" id="tb-links"><nav aria-label="Main">'+left+'<a href="ways.html"'+cls('ways.html')+'>'+(ex?'Ways to work':'Ways we help')+'</a></nav></div>'+   // 9 Dec (Luke): firms see "Ways we help", experts "Ways to work"
      '<nav class="r tb-acc" aria-label="Your account">'+
        '<div class="tb-pop"><button type="button" class="tb-bell" id="tb-bell" aria-expanded="false" aria-controls="tb-alerts">'+BELL+'<span class="tb-count" id="tb-count" hidden></span><span class="sr">Alerts</span></button>'+
          '<div class="tb-menu tb-alerts" id="tb-alerts" hidden><div class="tb-mh"><b>Alerts</b><button type="button" id="tb-readall">Mark all read</button></div><ul id="tb-alist"></ul></div></div>'+
        '<div class="tb-pop"><button type="button" class="tb-acct" id="tb-acct" aria-expanded="false" aria-controls="tb-amenu"><span class="tb-av" aria-hidden="true">'+esc(initials)+'</span><span class="tb-nm">'+esc(me.name.split(' ')[0])+'</span><svg class="tb-caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="#14254F" stroke-width="2"/></svg></button>'+
          '<div class="tb-menu" id="tb-amenu" hidden><div class="tb-who"><b>'+esc(me.name)+'</b><span>'+esc(org)+'</span><span>'+esc(me.email)+'</span></div><ul>'+
          items.map(([l,h])=>'<li><a href="'+h+'">'+esc(l)+'</a></li>').join('')+'<li><button type="button" data-signout>Sign out</button></li></ul></div></div>'+
      '</nav>';
    wireMenu();
    const pops=[['tb-bell','tb-alerts'],['tb-acct','tb-amenu']];
    const close=(except)=>pops.forEach(([b,m])=>{ if(b===except) return; document.getElementById(m).hidden=true; document.getElementById(b).setAttribute('aria-expanded','false'); });
    pops.forEach(([b,m])=>{ const btn=document.getElementById(b), menu=document.getElementById(m);
      btn.addEventListener('click',e=>{ e.stopPropagation(); const open=menu.hidden; close(b); document.documentElement.style.setProperty('--tbm-top',Math.round(btn.getBoundingClientRect().bottom+10)+'px'); menu.hidden=!open; btn.setAttribute('aria-expanded',String(open)); if(open&&b==='tb-bell') drawAlerts(); }); });
    document.addEventListener('click',e=>{ if(!e.target.closest('.tb-pop')) close(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const o=pops.find(([b,m])=>!document.getElementById(m).hidden); if(o){ close(); document.getElementById(o[0]).focus(); } } });
    // a hash link to the page you're on (e.g. Donations & impact from the dashboard) closes the menu
    head.querySelectorAll('.tb-menu a').forEach(a=>a.addEventListener('click',()=>close()));
    const ago=t=>{ const m=Math.round((Date.now()-new Date(t))/60000); return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'; };
    function drawAlerts(){
      const list=DS.myAlerts(), n=list.filter(a=>!a.read).length, c=document.getElementById('tb-count');
      c.hidden=!n; c.textContent=n>9?'9+':n; document.getElementById('tb-bell').setAttribute('aria-label','Alerts'+(n?', '+n+' unread':''));
      document.getElementById('tb-alist').innerHTML=list.length?list.slice(0,8).map(a=>'<li class="'+(a.read?'':'unread')+'"><a href="'+esc(a.link)+'" data-a="'+a.id+'">'+esc(a.text)+'<span>'+ago(a.at)+'</span></a></li>').join(''):'<li class="none">Nothing new yet.</li>';
      document.querySelectorAll('#tb-alist a').forEach(x=>x.addEventListener('click',()=>{ DS.update(s=>{ const al=s.alerts.find(y=>y.id===x.dataset.a); if(al) al.read=true; }); close(); }));
    }
    window.DapperAlerts={draw:drawAlerts};
    addEventListener('dapper-change',drawAlerts);
    document.getElementById('tb-readall').onclick=()=>{ DS.update(s=>s.alerts.forEach(a=>{ if(a.to===me.id) a.read=true; })); drawAlerts(); };
    drawAlerts();
  }
  // sign out from anywhere (the account menu, or any "Sign out" link or button): back to the homepage, signed out
  document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('a,button'); if(!t) return;
    if(t.hasAttribute('data-signout')||/^\s*sign out\s*$/i.test(t.textContent)){ e.preventDefault(); if(DS) DS.signOut(); location.href='index.html'; } });
  const foot = document.getElementById('site-foot');
  if(foot){
    foot.className='foot gut';
    foot.innerHTML = '<div class="inner">'+
      '<div>'+LOGO('cream').replace('class="logo ','class="mark ')+
      '<p>GiveWise is a community interest company. We never touch the money: 100% of every donation goes straight to the expert\'s chosen charity.</p>'+
      '<p>Questions? <span style="color:#fff;font-weight:700">hello@givewise.org.uk</span></p></div>'+
      '<div><h4>Pages</h4><ul><li><a href="find.html">Find an expert</a></li><li><a href="ways.html">Ways to work</a></li><li><a href="mentorship.html">Mentorship and advisory</a></li><li><a href="join.html">Join as an expert</a></li><li><a href="signin.html">Sign in</a></li></ul></div>'+
      '<div><h4>Small print</h4><ul><li><a href="legal.html#terms">Terms</a></li><li><a href="legal.html#privacy">Privacy</a></li><li><a href="legal.html#conduct">Code of conduct</a></li><li><a href="legal.html#cookies">Cookies</a></li><li><a href="emails.html">Emails</a></li></ul></div>'+
      '<div class="base"><span>\u00a9 2026 GiveWise CIC</span></div></div>'+
      '<dialog class="enldlg" id="reset-dlg" aria-labelledby="reset-h"><div class="gatecard"><h2 id="reset-h">Start again with the sample data?</h2><p>This clears everything created in this browser (profiles, firm accounts, requests, messages) and puts the sample data back. You\'ll be signed out.</p><div class="acts"><button type="button" class="btn" id="reset-yes">Reset</button><button type="button" class="btn ghost" id="reset-no">Cancel</button></div></div></dialog>';
    const dlg=document.getElementById('reset-dlg');
    if(/[?&]reset\b/.test(location.search)){ if(dlg.showModal) dlg.showModal(); else if(confirm('Start again with the sample data?')) doReset(); }  // the reset now opens from any page with ?reset in the address, not from the footer
    document.getElementById('reset-no').onclick=()=>dlg.close();
    dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); });
    const doReset=()=>{ if(window.DS) DS.reset(); location.href='index.html'; };
    document.getElementById('reset-yes').onclick=doReset;
  }
})();

// Donation tracker, original website style. mount(el, stages) plays it; html(labels, stage) draws a still version for dashboards.
(function(){
  const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HOLD=4400, FADE=500;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const T={
    EXPERT:[
      ['Pledged','The firm pledges a donation to the charity of your choice.'],
      ['You send it','After the meeting, you press Send to release the pledged donation to your charity.'],
      ['Firm paid','The firm donates directly on the charity\'s website and uploads its receipt.'],
      ['Charity received','The charity confirms your donation and thanks you directly.']],
    FIRM:[
      ['Pledged','You pledge a donation to the expert\'s chosen charity when you send your request.'],
      ['Expert sent it','After the meeting, the expert presses Send to release your donation to their charity.'],
      ['You paid','You donate directly on the charity\'s website and upload your receipt.'],
      ['Charity received','The charity confirms the donation and thanks the expert directly.']],
    html(labels,stage){
      return '<div class="ot static"><ol class="ot-stops">'+labels.map((l,i)=>'<li class="ot-stop'+(i<stage?' on':'')+'"><span class="ot-btn"><span class="ot-dot">'+TICK+'</span>'+l+'<span style="position:absolute;left:-9999px">'+(i<stage?' (done)':' (not yet)')+'</span></span></li>').join('')+'</ol></div>';
    },
    mount(el,stages){
      el.className='ot';
      el.innerHTML='<ol class="ot-stops">'+stages.map((s,i)=>'<li class="ot-stop"><button type="button" class="ot-btn" data-i="'+i+'" aria-label="Show stage '+(i+1)+': '+s[0]+'"><span class="ot-dot">'+TICK+'</span>'+s[0]+'</button></li>').join('')+'</ol><p class="ot-status" aria-live="polite"></p><p class="ot-hint">Tap any stage to replay from there.</p>';
      const lis=[...el.querySelectorAll('.ot-stop')], st=el.querySelector('.ot-status');
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      let token=0;
      function show(i){ lis.forEach((l,k)=>{l.classList.toggle('on',k<=i);l.classList.toggle('cur',k===i);}); st.textContent=stages[i][1]; }
      async function run(from){
        const my=++token;
        st.classList.add('out'); await wait(from===0&&!st.textContent?0:FADE/2); if(my!==token) return;
        for(let i=from;i<stages.length;i++){
          show(i); st.classList.remove('out');
          await wait(HOLD); if(my!==token) return;
          st.classList.add('out'); await wait(FADE); if(my!==token) return;
        }
        await wait(300); if(my!==token) return;
        lis.forEach(l=>l.classList.remove('on','cur')); st.textContent='';
        await wait(800); if(my!==token) return;
        run(0);
      }
      el.querySelectorAll('.ot-btn').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; if(reduce){show(i);st.classList.remove('out');} else run(i); });
      if(reduce){ show(stages.length-1); return {stop(){}}; }
      run(0);
      return {stop(){token++;}};
    }
  };
  window.DapperTracker=T;
})();

// Carry the homepage style to every other page: coloured header band with wavy edge, label headings, gentle reveals.
(function(){
  const page=(location.pathname.split('/').pop()||'index.html');
  if(page==='index.html'||page==='') return;
  if(document.body.classList.contains('home')) return; // rebuilt mint-world pages (6 Dec) have their own headers
  const C={
    'find.html':['#2251FF','#F5F0E6','#F5F0E6'],
    'mentorship.html':['#2251FF','#F5F0E6','#F5F0E6'],
    'join.html':['#2251FF','#F5F0E6','#F5F0E6'],
    'signin.html':['#14254F','#F5F0E6','#F5F0E6'],
    'request.html':['#2251FF','#F5F0E6','#F5F0E6'],
    'create-profile.html':['#F6C344','#14254F','#F5F0E6'],
    'firm-signup.html':['#FF7A1A','#14254F','#F5F0E6'],
    'expert-dashboard.html':['#14254F','#F5F0E6','#F6C344'],
    'firm-dashboard.html':['#7A1F2B','#F5F0E6','#F6C344'],
    'legal.html':['#14254F','#F5F0E6','#F5F0E6'],
    'emails.html':['#2251FF','#F5F0E6','#F5F0E6']
  }[page]||['#2251FF','#F5F0E6','#F5F0E6'];
  const wave=bg=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','pwave');s.setAttribute('viewBox','0 0 1440 56');s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');s.style.background=bg;s.innerHTML='<path d="M0 22 C260 54 520 4 780 24 S1240 50 1440 14 L1440 56 L0 56 Z" fill="#F5F0E6"/>';return s;};
  const label=h=>{ if(!h||h.querySelector('span.l')) return; const sp=document.createElement('span'); sp.className='l'; while(h.firstChild) sp.appendChild(h.firstChild); h.appendChild(sp); };
  const main=document.querySelector('main');
  const hero=document.querySelector('section.hero');
  if(hero){ // join page already has a coloured hero
    const h=hero.querySelector('h1'); if(h){h.classList.add('lbl'); label(h);} hero.style.setProperty('--lab',C[2]);
    hero.after(wave(getComputedStyle(hero).backgroundColor));
  } else if(main){
    const h1=main.querySelector('h1');
    if(h1){
      let blk=h1; while(blk.parentElement && blk.parentElement!==main) blk=blk.parentElement;
      const band=document.createElement('section'); band.className='phead gut';
      band.style.setProperty('--pb',C[0]); band.style.setProperty('--pt',C[1]); band.style.setProperty('--lab',C[2]);
      const inner=document.createElement('div'); inner.className='inner'; band.appendChild(inner);
      const small = blk!==h1 && blk.textContent.length<600 && !blk.querySelector('form,input,textarea,[role=tablist]');
      if(small){ inner.appendChild(blk); }
      else {
        const next=h1.nextElementSibling;
        inner.appendChild(h1);
        if(next && next.matches('p.lead,p.intro')) inner.appendChild(next);
      }
      h1.classList.add('lbl'); h1.classList.remove('page'); label(h1);
      main.before(band); band.after(wave(C[0]));
    }
  }
  document.querySelectorAll('h2.sec').forEach(label);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce && 'IntersectionObserver' in window && main){
    document.documentElement.classList.add('js');
    const els=[...main.children].filter(e=>!e.matches('script,[hidden]'));
    els.forEach(e=>e.classList.add('rv'));
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08});
    els.forEach(e=>io.observe(e));
    setTimeout(()=>els.forEach(e=>e.classList.add('in')),4000);
  }
})();

// Small confirmations for actions that would hand off to another service (calendar, LinkedIn, downloads).
(function(){
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-done]'); if(!b) return;
    if(b.tagName==='A') e.preventDefault();
    if(b.dataset.orig===undefined) b.dataset.orig=b.innerHTML;
    b.innerHTML='\u2713 '+b.dataset.done; b.classList.add('isdone');
    clearTimeout(b._t); b._t=setTimeout(()=>{b.innerHTML=b.dataset.orig;b.classList.remove('isdone');},3200);
  });
})();

// Dividers (30 Oct; wordmark 5 Dec): fills each empty .owl-div with a navy line broken by the small GiveWise wordmark.
(function(){
  const OWL='<span class="wm wm-sm">GiveWise</span>';
  document.querySelectorAll('.owl-div').forEach(d=>{ d.setAttribute('aria-hidden','true'); d.innerHTML='<span>'+OWL+'</span>'; });
})();

// Click-to-enlarge pop-up (30 Oct) for any [data-enlarge] element, like the homepage certificate.
// data-enlarge="scroll" shows a tall copy that scrolls; otherwise the copy is scaled to ~90% of the screen.
(function(){
  const els=[...document.querySelectorAll('[data-enlarge]')]; if(!els.length) return;
  const dlg=document.createElement('dialog'); if(!dlg.showModal) return;
  dlg.className='enldlg'; dlg.setAttribute('aria-label','Enlarged view');
  dlg.innerHTML='<div class="enldlg-in"><button type="button" class="enldlg-x" aria-label="Close"><span aria-hidden="true">×</span></button><div class="enldlg-box"></div></div>';
  document.body.appendChild(dlg);
  const box=dlg.querySelector('.enldlg-box'), x=dlg.querySelector('.enldlg-x'), root=document.documentElement;
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let from=null;
  const fit=()=>{
    const c=box.firstElementChild; if(!c) return;
    box.style.width=''; box.style.height=''; c.style.transform='none';
    if(from.dataset.enlarge==='scroll'){ c.style.width='min(760px,88vw)'; c.style.height='auto'; c.style.maxHeight='86svh'; return; }
    c.style.width=(from.dataset.w||from.offsetWidth)+'px'; c.style.height='auto';
    const w=c.offsetWidth, h=c.offsetHeight, k=Math.min(innerHeight*0.88/h, innerWidth*0.9/w, +from.dataset.max||Infinity);
    c.style.transformOrigin='top left'; c.style.transform='scale('+k+')';
    box.style.width=(w*k)+'px'; box.style.height=(h*k)+'px';
  };
  const open=el=>{
    from=el; box.innerHTML='';
    const c=el.cloneNode(true);
    ['data-enlarge','data-seq','role','aria-haspopup','aria-label','id','style'].forEach(a=>c.removeAttribute(a));
    c.classList.remove('on'); c.classList.add('enl-copy');
    if(el.dataset.enlarge==='scroll') c.setAttribute('tabindex','0'); else c.removeAttribute('tabindex');
    box.appendChild(c);
    dlg.setAttribute('aria-label',(el.getAttribute('aria-label')||'Enlarged view').replace(/^Enlarge:?\s*/i,'')+', enlarged');
    root.style.overflow='hidden'; root.style.scrollSnapType='none';
    dlg.classList.add('fading'); dlg.showModal(); fit();
    requestAnimationFrame(()=>dlg.classList.remove('fading')); x.focus();
  };
  const close=()=>{
    if(!dlg.open) return;
    const done=()=>{ dlg.close(); dlg.classList.remove('fading'); root.style.overflow=''; root.style.scrollSnapType=''; if(from) from.focus(); };
    if(reduce()) return done();
    dlg.classList.add('fading'); setTimeout(done,200);
  };
  els.forEach(el=>{
    el.addEventListener('click',()=>open(el));
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||(e.key===' '&&el.getAttribute('role')==='button')){ e.preventDefault(); open(el); } });
  });
  x.addEventListener('click',close);
  dlg.addEventListener('cancel',e=>{ e.preventDefault(); close(); });
  dlg.addEventListener('click',e=>{ if(e.target===dlg) close(); });
  addEventListener('resize',()=>{ if(dlg.open) fit(); });
})();

// How it works (30 Oct): both column dividers are as long as the tallest step text in the row.
(function(){
  const rows=[...document.querySelectorAll('.hiw-cols')]; if(!rows.length) return;
  const set=()=>rows.forEach(row=>{ const h=Math.max(...[...row.querySelectorAll('.hiw-text')].map(p=>p.offsetHeight)); row.style.setProperty('--hiw-h',h+'px'); });
  set(); addEventListener('resize',set); addEventListener('load',set);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(set);
  if('ResizeObserver' in window){ const ro=new ResizeObserver(set); rows.forEach(r=>r.querySelectorAll('.hiw-text').forEach(p=>ro.observe(p))); }
})();

// Firm trust (30 Oct): sign-in state for the prototype, plus badges and the signed pledge text.
(function(){
  const K='dapper-firm';
  const TICK='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#14254F"/><path d="M5.8 10.3l2.8 2.8 5.6-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const STAR='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#fff"/><path d="M10 4.6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L10 12.7l-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z" fill="#1F9D55"/></svg>';
  window.DapperFirm={
    // backed by the shared store (2 Nov): signed in as a firm account
    signedIn(){ const u=window.DS&&DS.me(); return !!(u&&u.role==='firm'); },
    // 9 Dec (Luke): signed-in experts can read other experts' full profiles too; only requests need a firm account
    canView(){ const u=window.DS&&DS.me(); return !!(u&&(u.role==='firm'||u.role==='expert')); },
    signIn(userId){ if(window.DS&&userId) DS.signIn(userId); },
    signOut(){ if(window.DS) DS.signOut(); },
    // every verified firm gets the first badge; "Reliable donor" after 3 out of 3 donations on time (no numbers shown)
    badges(reliable){ return '<span class="fbadges"><span class="fbadge">'+TICK+'Verified organisation</span>'+(reliable?'<span class="fbadge rel">'+STAR+'Reliable donor</span>':'')+'</span>'; },
    pledgeText(p){ return 'I, '+p.name+', '+p.title+', pledge on behalf of '+p.company+' to donate £'+Number(p.amount).toLocaleString('en-GB')+(p.per?' '+p.per:'')+' to '+p.charity+' within 48 hours of the expert pressing Send.'; },
    // the request as a letter (6 Dec 2026, Luke: a tailored letter feels less transactional than a form).
    // Older requests have a goal and questions instead of a letter; they are laid out as a letter too.
    letter(r,x,f){
      const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      const first=String(x.n).replace(/^(The Hon\.|Dr|Sir|Dame|Prof\.?)\s+/,'').split(/\s+/)[0];
      let body=r.letter;
      if(!body){ body='Dear '+first+',\n\n'+(r.goal||'');
        if(r.questions&&r.questions.length) body+='\n\nWhat we would like to cover:\n'+r.questions.map((q,i)=>(i+1)+'. '+q).join('\n');
        if(r.known) body+='\n\n'+r.known; }
      const paras=esc(body).split(/\n{2,}/).map(p=>'<p>'+p.replace(/\n/g,'<br>')+'</p>').join('');
      const p=r.pledge||{};
      return '<article class="gw-letter"><header><span>To '+esc(x.n)+'</span><span>From '+esc(p.name||'')+', '+esc((f&&f.name)||p.company||'')+'</span></header>'+
        '<h3>'+esc(r.topic||'')+'</h3>'+paras+
        (p.name&&body.trim().slice(-140).includes(p.name)?'':'<p class="gw-sig">'+esc(p.name||'')+'<br><span>'+esc([p.title,(f&&f.name)||p.company].filter(Boolean).join(', '))+'</span></p>')+'</article>'; },
    signedBlock(p){ return '<div class="signed"><span class="eyebrow">Signed pledge</span><q>'+this.pledgeText(p)+'</q><span class="by">Signed by '+p.name+', '+p.title+' <span>· '+p.at+'</span></span></div>'; }
  };
})();

// Expert card (28 Nov): one component for the homepage, Find an expert and Mentorship and advisory.
// Photo, name, most senior role and company, 2 skill tags, offers, suggested donation, and one line naming the charity.
// Photos live in images/experts/firstname-lastname.jpg; until a file exists, a neutral placeholder with initials shows instead.
(function(){
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const TINTS=['#E8EEFB','#EEF1E6','#F3ECE4','#ECE9F4','#E6F0EE','#F4E9EC'];
  const plain=n=>String(n||'').replace(/^(The Hon\.|Dr\.?|Sir|Dame)\s+/i,'');
  const slug=n=>plain(n).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const initials=n=>plain(n).split(/\s+/).filter(Boolean).map(w=>w[0]).filter((c,i,a)=>i===0||i===a.length-1).join('').toUpperCase();
  const tint=n=>{ let h=0; for(const c of String(n)) h=(h*31+c.charCodeAt(0))>>>0; return TINTS[h%TINTS.length]; };
  const photo=(e,cls)=>'<span class="xph'+(cls?' '+cls:'')+'" style="--tint:'+tint(e.n)+'" aria-hidden="true"><span class="xph-i">'+esc(initials(e.n))+'</span>'+
    '<img src="images/experts/'+slug(e.n)+'.jpg" alt="" loading="lazy" onload="this.classList.add(\'ok\')" onerror="this.remove()"></span>';
  const senior=e=>e.senior||String(e.top||e.cur||'').replace(/\s·\s.*$/,'');
  const skills=e=>(e.skills&&e.skills.length?e.skills:(e.spec||[])).slice(0,2);
  // which suggested donation the card shows: the preferred offer if they give it, else their first offer
  const pick=(e,prefer)=>{ const of=DS.offersOf(e); return (prefer||[]).map(k=>of.find(o=>o[0]===k)).find(Boolean)||of[0]||['call','Open']; };
  const body=(e,o)=>{ o=o||{}; const of=DS.offersOf(e), p=pick(e,o.prefer);
    return photo(e)+'<span class="xc-b">'+
      '<span class="xc-n">'+esc(e.n)+'</span>'+
      '<span class="xc-r">'+esc(senior(e))+'</span>'+
      '<span class="xc-tags">'+skills(e).map(t=>'<span>'+esc(t)+'</span>').join('')+'</span>'+
      '<span class="xc-o"><span class="sr">Offers: </span>'+of.map(x=>'<span class="xc-of xo-'+x[0]+'">'+esc(DS.offerName(x[0]))+'</span>').join('')+'</span>'+
      '<span class="xc-d"><span class="xc-dl">Suggested donation'+(of.length>1&&p[1]!=='Open'?' '+({call:'for a call',advisory:'for advisory',mentorship:'for mentorship',talk:'for a talk'}[p[0]]||''):'')+'</span><b>'+esc(DS.donText(p[0],p[1]))+'</b></span>'+
      '<span class="xc-c">Donations go to '+esc(e.ch)+'</span>'+
    '</span>'; };
  window.NCard={ esc, slug, initials, photo, senior, skills, pick,
    // a whole card as a link or a button: tag 'a' needs o.href; o.compact gives the narrow list version on Find
    html(e,o){ o=o||{}; const tag=o.tag||'button', c='xc'+(o.compact?' xc-compact':'')+(o.cls?' '+o.cls:'');
      const a=(o.attrs||'')+(tag==='a'?' href="'+esc(o.href||'#')+'"':' type="button"');
      return '<'+tag+' class="'+c+'"'+a+' aria-label="'+esc(e.n+', '+senior(e))+'">'+body(e,o)+'</'+tag+'>'; } };
})();

// Signed-out prompt (28 Nov), shared: clicking an expert anywhere outside Find opens the same "create a firm account" prompt.
// Signed-in firms go straight to the full profile on Find an expert.
(function(){
  window.NestorlyOpen=function(id,from){
    const DS=window.DS, x=DS&&DS.expert(id); if(!x) return;
    if(window.DapperFirm&&DapperFirm.canView()){ location.href='expert.html?id='+encodeURIComponent(id); return; }
    try{ sessionStorage.setItem('dapper-signup-expert',JSON.stringify({i:id,n:x.n})); }catch(e){}
    let d=document.getElementById('xgate');
    if(!d){ d=document.createElement('dialog'); d.className='enldlg'; d.id='xgate'; d.setAttribute('aria-labelledby','xgate-h');
      d.innerHTML='<div class="enldlg-in"><button type="button" class="enldlg-x" aria-label="Close"><span aria-hidden="true">×</span></button><div class="gatecard"><h2 id="xgate-h">Create a free firm account to see full profiles and send requests</h2><p>It takes a couple of minutes with your work email. Searching and preview cards stay open to everyone.</p><div class="acts"><a class="btn" href="firm-signup.html?from=expert">Create a firm account</a><a class="btn ghost" href="signin.html?next=find.html">Sign in</a></div></div></div>';
      document.body.appendChild(d);
      const close=()=>{ d.close(); document.documentElement.style.overflow=''; if(d._from) d._from.focus(); };
      d.querySelector('.enldlg-x').onclick=close; d.addEventListener('cancel',e=>{ e.preventDefault(); close(); }); d.addEventListener('click',e=>{ if(e.target===d) close(); }); }
    d._from=from||null;
    d.querySelector('a.ghost').href='signin.html?next='+encodeURIComponent('expert.html?id='+id);
    if(!d.showModal){ location.href='firm-signup.html?from=expert'; return; }
    document.documentElement.style.overflow='hidden'; d.showModal(); d.querySelector('.enldlg-x').focus();
  };
})();

// Signed in as an expert (9 Dec, Luke): profiles are open, but any request link asks for a firm account first.
(function(){
  const DS=window.DS, me=DS&&DS.me(); if(!me||me.role!=='expert') return;
  function need(from,name){
    let d=document.getElementById('fgate');
    if(!d){ d=document.createElement('dialog'); d.className='enldlg'; d.id='fgate'; d.setAttribute('aria-labelledby','fgate-h');
      d.innerHTML='<div class="enldlg-in"><button type="button" class="enldlg-x" aria-label="Close"><span aria-hidden="true">×</span></button><div class="gatecard"><h2 id="fgate-h">Requests come from firm accounts</h2><p id="fgate-p"></p><div class="acts"><a class="btn" href="firm-signup.html?from=expert">Create a firm account</a><button type="button" class="btn ghost" id="fgate-no">Keep browsing</button></div></div></div>';
      document.body.appendChild(d);
      const close=()=>{ d.close(); document.documentElement.style.overflow=''; if(d._from) d._from.focus(); };
      d.querySelector('.enldlg-x').onclick=close; d.querySelector('#fgate-no').onclick=close;
      d.addEventListener('cancel',e=>{ e.preventDefault(); close(); }); d.addEventListener('click',e=>{ if(e.target===d) close(); }); }
    d._from=from||null;
    d.querySelector('#fgate-p').textContent='You\'re signed in as an expert, so you can read every profile. To request time'+(name?' with '+name:'')+', create a free firm account for your organisation. Your expert profile stays as it is.';
    if(!d.showModal){ location.href='firm-signup.html?from=expert'; return; }
    document.documentElement.style.overflow='hidden'; d.showModal(); d.querySelector('.enldlg-x').focus();
  }
  window.NestorlyNeedFirm=need;
  document.addEventListener('click',ev=>{
    const a=ev.target.closest&&ev.target.closest('a[href^="request.html"]'); if(!a) return;
    ev.preventDefault(); ev.stopPropagation();
    const id=new URLSearchParams(a.getAttribute('href').split('?')[1]||'').get('expert'), x=id&&DS.expert(id);
    need(a, x?x.n:'');
  },true);
})();
