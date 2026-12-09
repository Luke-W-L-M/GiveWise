// Homepage "Four steps" films, rebuilt 9 Dec 2026. Luke: "I want exactly almost like screen recordings of the actual website and
// then zoom in wherever, typing wherever". So each film plays the real desktop pages (find.html, expert.html, request.html, the
// dashboards, call.html, the charity page) inside a small browser window, with a camera that pans and zooms, and the film types
// and presses the real controls. Hand-drawn copies drift from the site; these can't.
// Safety: the pages run in "film mode" (store.js): their data lives only in memory on this page, nothing is saved to this browser,
// and they can't move focus, open windows or scroll the homepage. The frames are inert, so visitors can't tab into them.
// Same API as the old films (home-film.js): window.NFilm1/2/4/5 with play() (from the start) and pause(); home-how.js drives them.
// Reduced motion: no autoplay. Each film rests on its last frame; "Play film" plays it once.
(function(){
  const DS=window.DS; if(!DS||DS.film||window.parent!==window||!DS.seed) return;
  const RM=matchMedia('(prefers-reduced-motion: reduce)');
  const G=window.__GW_FILM=window.__GW_FILM||{};
  const VW=1280; // the pages are drawn at this desktop width, then scaled down into the film
  const STOP={stop:1};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,p)=>a+(b-a)*p;
  function bez(x1,y1,x2,y2){
    const A=(a,b)=>1-3*b+3*a, B=(a,b)=>3*b-6*a, C=a=>3*a;
    const f=(t,a,b)=>((A(a,b)*t+B(a,b))*t+C(a))*t, d=(t,a,b)=>3*A(a,b)*t*t+2*B(a,b)*t+C(a);
    return x=>{ if(x<=0) return 0; if(x>=1) return 1; let t=x; for(let i=0;i<6;i++){ const s=d(t,x1,x2); if(Math.abs(s)<1e-6) break; t-=(f(t,x1,x2)-x)/s; } return f(clamp(t,0,1),y1,y2); };
  }
  const E={cam:bez(.42,0,.18,1), scroll:bez(.42,0,.18,1), dec:bez(.12,.62,.2,1), fade:bez(.4,0,.2,1)}; // 9 Dec (Luke: smoother): camera and scroll share one gentle curve
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const I_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>';
  const I_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z" fill="currentColor"/></svg>';
  const LOCK='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  // what each frame shows on top of the page: no scroll bars, no smooth scrolling (the film scrolls), and the site's own focus look on the field being typed in
  const FRAME_CSS='html{scrollbar-width:none;scroll-behavior:auto!important}html::-webkit-scrollbar{display:none}'+
    '.rl-f{outline:none!important;box-shadow:inset 0 0 0 1.5px #0F2A20,0 0 0 5px #F7E26B!important}';

  function Reel(root,spec){
    root.dataset.reel='1'; root.classList.add('reel'); root.style.aspectRatio='16 / 11'; // a desktop browser window
    root.innerHTML='<div class="rl" inert aria-hidden="true"><div class="rl-bar"><span class="rl-url">'+LOCK+'<span></span></span></div>'+
      '<div class="rl-vp"><div class="rl-cam"><iframe title="" tabindex="-1"></iframe><iframe title="" tabindex="-1"></iframe><span class="rl-tap"></span></div></div></div>'+
      '<div class="film-veil" aria-hidden="true"></div><p class="sr">'+esc(spec.alt)+'</p>'+
      '<div class="film-ctl"><button type="button" class="hb ghost" data-pp></button></div>';
    const vp=root.querySelector('.rl-vp'), camEl=root.querySelector('.rl-cam'), tapEl=root.querySelector('.rl-tap'), urlEl=root.querySelector('.rl-url span'),
      veil=root.querySelector('.film-veil'), pp=root.querySelector('[data-pp]'), F=[...root.querySelectorAll('iframe')];
    let act=0, vpW=0, vpH=0, VH=900, k=1, cam={x:VW/2,y:450,z:1};
    let gen=0, vt=0, playing=false, raf=0, last=0, jobs=[], fast=false, state='idle', user=false, seen=false, booted=null, loads=0;

    // ---- the camera: a point on the page's visible area and a zoom (1 = the whole browser window)
    function layout(){
      vpW=vp.clientWidth; vpH=vp.clientHeight; if(!vpW||!vpH) return;
      const nh=Math.round(VW*vpH/vpW); k=vpW/VW;
      if(nh!==VH){ VH=nh; F.forEach(f=>{ f.style.height=VH+'px'; }); }
      F.forEach(f=>{ f.style.width=VW+'px'; });
      applyCam();
    }
    function applyCam(){
      const s=k*cam.z, tx=clamp(vpW/2-s*cam.x,vpW-s*VW,0), ty=clamp(vpH/2-s*cam.y,Math.min(0,vpH-s*VH),0);
      camEl.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(5)+')';
    }
    // ---- the clock: it only runs while the film plays, so pausing freezes everything mid-move
    function frame(now){ const dt=Math.min(64,now-last); last=now; vt+=dt; run(); raf=requestAnimationFrame(frame); }
    function run(){ for(const j of jobs.slice()){ const p=j.ms?clamp((vt-j.t0)/j.ms,0,1):1; if(j.step) j.step(p); if(p>=1){ jobs.splice(jobs.indexOf(j),1); j.res(); } } }
    function clockOn(){ if(playing) return; playing=true; last=performance.now(); raf=requestAnimationFrame(frame); label(); }
    function clockOff(){ playing=false; cancelAnimationFrame(raf); label(); }
    function job(ms,step){ const g=gen; return new Promise((res,rej)=>{ if(fast||!ms){ if(step) step(1); return res(); } jobs.push({t0:vt,ms,step,res,rej,g}); }).then(()=>{ if(g!==gen) throw STOP; }); }
    function cancel(){ gen++; jobs.forEach(j=>j.rej(STOP)); jobs=[]; }

    // ---- the frames
    const win=()=>F[act].contentWindow, doc=()=>F[act].contentDocument;
    function show(label){ urlEl.innerHTML=label.replace(/^([^/]+)/,'<b>$1</b>'); }
    function load(f,url,as){
      const g=gen, n=++loads;
      return new Promise(res=>{
        const nm='gwfilm|'+spec.slot+'|'+as; f.name=nm; try{ f.contentWindow.name=nm; }catch(e){}
        const [p,h]=url.split('#'); f.onload=()=>res(); f.src=p+(p.includes('?')?'&':'?')+'_f='+n+(h?'#'+h:'');
      }).then(async()=>{
        if(g!==gen) throw STOP;
        // safety: a page that isn't in film mode would be using this browser's real data, so the film stops rather than touch it
        if(!(f.contentWindow.DS&&f.contentWindow.DS.film)){ f.src='about:blank'; throw new Error('page not in film mode: '+url); }
        const d=f.contentDocument, st=d.createElement('style'); st.textContent=FRAME_CSS; d.head.appendChild(st);
        try{ await Promise.race([d.fonts.ready,new Promise(r=>setTimeout(r,1500))]); }catch(e){}
        await new Promise(r=>setTimeout(r,180)); // let the page draw itself
        if(g!==gen) throw STOP;
      });
    }
    // open a page in the hidden frame and dissolve to it. The camera eases back to the whole window while the page loads, so
    // the load time is hidden in the move and both pages meet at the same framing (9 Dec, Luke: "smooth it all out")
    async function go(url,as,label,o){ o=o||{};
      const nx=1-act, f=F[nx];
      await Promise.all([load(f,url,as||spec.as),A.cam(VW/2,VH/2,VW,o.out==null?900:o.out)]);
      if(o.at) o.at(f.contentWindow);
      f.style.opacity=0; f.style.zIndex=2; f.classList.add('on');
      show(label||('givewise.org.uk/'+url.replace(/\.html/,'').replace(/[?#].*$/,'')));
      await job(620,p=>{ f.style.opacity=E.fade(p).toFixed(3); });
      F[act].classList.remove('on'); f.style.zIndex=''; f.style.opacity=''; act=nx;
    }
    // ---- what a film script can do
    const A={
      wait:ms=>job(ms),
      get win(){ return win(); }, get doc(){ return doc(); }, get VH(){ return VH; },
      $(sel,root){ return (root||doc()).querySelector(sel); },
      rect(el){ const r=el.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2}; },
      // move the camera so a w-pixel-wide part of the page fills the film, centred on (x,y)
      cam(x,y,w,ms){ const a={...cam}, b={x,y,z:VW/clamp(w||VW,240,VW)}; return job(ms==null?900:ms,p=>{ const e=E.cam(p); cam={x:lerp(a.x,b.x,e),y:lerp(a.y,b.y,e),z:lerp(a.z,b.z,e)}; applyCam(); }); },
      look(el,w,ms,ax,ay){ if(!el) return job(0); const r=A.rect(el); return A.cam(r.x+r.w*(ax==null?.5:ax),r.y+r.h*(ay==null?.5:ay),w,ms); },
      wide(ms){ return A.cam(VW/2,VH/2,VW,ms); },
      // scroll the page (the camera stays where it is on the window, like a screen recording)
      scroll(y,ms,ease){ const w=win(), a=w.scrollY, b=clamp(y,0,Math.max(0,doc().documentElement.scrollHeight-VH)); return job(ms==null?900:ms,p=>w.scrollTo(0,lerp(a,b,(ease||E.scroll)(p)))); },
      // scroll so el's top sits `off` pixels below the top of the window
      scrollTo(el,off,ms,ease){ if(!el) return job(0); return A.scroll(win().scrollY+el.getBoundingClientRect().top-(off==null?120:off),ms,ease); },
      async type(el,text,per){ if(!el) return; const w=win(); el.classList.add('rl-f'); el.value=el.value||'';
        for(const ch of text){ el.value+=ch; el.dispatchEvent(new w.Event('input',{bubbles:true})); await job(per||(55+((ch.charCodeAt(0)*7)%40))); }
        el.dispatchEvent(new w.Event('change',{bubbles:true})); },
      blur(el){ if(el) el.classList.remove('rl-f'); },
      // a press: a ring where it lands, the control dips, then the real click
      async tap(el,noClick){ if(!el) return; const r=A.rect(el);
        tapEl.style.left=r.cx+'px'; tapEl.style.top=r.cy+'px'; tapEl.classList.remove('go'); void tapEl.offsetWidth; if(!fast) tapEl.classList.add('go');
        const t0=el.style.transform, tr=el.style.transition; el.style.transition='transform .12s'; el.style.transform=(t0||'')+' scale(.95)';
        await job(150); el.style.transform=t0; await job(120); el.style.transition=tr;
        if(!noClick) el.click(); },
      go,
      // scroll so el's top sits `off` px below the window's top, and frame it, as one move
      glide(el,off,w,ms,ax,ay){ if(!el) return job(0); const wn=win(), y0=wn.scrollY, r=A.rect(el);
        const ty=clamp(y0+r.y-(off==null?120:off),0,Math.max(0,doc().documentElement.scrollHeight-VH)), dy=ty-y0;
        return Promise.all([A.scroll(ty,ms),A.cam(r.x+r.w*(ax==null?.5:ax),r.y-dy+r.h*(ay==null?.5:ay),w,ms)]); },
      // press a control that redraws the page: the page dims softly, changes, and comes back already framed on what changed
      async swap(el,then){ if(!el) return; await A.tap(el,true); const f=F[act];
        await job(200,p=>{ f.style.opacity=(1-.8*E.fade(p)).toFixed(3); });
        el.click(); await new Promise(r=>requestAnimationFrame(()=>r()));
        if(then){ const t=then(A); if(t){ const [tel,w,ax,ay,top]=t; if(top!=null) win().scrollTo(0,top); if(tel){ const r=A.rect(tel); cam={x:r.x+r.w*(ax==null?.5:ax),y:r.y+r.h*(ay==null?.5:ay),z:VW/clamp(w||VW,240,VW)}; applyCam(); } } }
        await job(380,p=>{ f.style.opacity=(.2+.8*E.fade(p)).toFixed(3); }); f.style.opacity=''; },
      // change the film's data directly (used to set the scene, never to fake what the page does on screen)
      mut(fn){ const P=G[spec.slot]; const s=JSON.parse(P.json); fn(s); P.json=JSON.stringify(s); P.v++; },
      file(input,name){ if(!input) return; const w=win(), dt=new w.DataTransfer(); dt.items.add(new w.File(['%PDF-1.4 sample receipt'],name,{type:'application/pdf'})); input.files=dt.files; input.dispatchEvent(new w.Event('change',{bubbles:true})); },
      label:show
    };

    // ---- starting, looping, pausing
    function fresh(){ G[spec.slot]={json:JSON.stringify(spec.seed?spec.seed(DS.seed()):DS.seed()),v:1}; }
    let bootP=null, claimed=-1;
    function boot(){ return bootP=boot0(); }
    async function boot0(){ // the first page, at its first camera position: the film's opening frame
      cancel(); const g=gen; fresh(); state='booting';
      await load(F[act],spec.start,spec.as); F[act].classList.add('on'); F[1-act].classList.remove('on'); show(spec.startLabel);
      if(g!==gen) throw STOP;
      cam={x:VW/2,y:VH/2,z:1}; if(spec.open) await spec.open(A); applyCam(); state='ready';
    }
    async function play(fromStart){
      for(;;){
        // 9 Dec: if the page is already loading its opening frame, wait for it rather than starting again (the two used to cancel each other)
        if(state==='booting'&&bootP){ try{ await bootP; }catch(e){} if(state==='ready') fromStart=false; }
        if(fromStart||state!=='ready'){ try{ await boot(); }catch(e){ if(e!==STOP) console.warn('film',spec.name,e); return; } }
        if(claimed===gen) return; claimed=gen; // only one run per opening frame, however many times play() was asked
        const g=gen; state='running'; veil.style.transition='opacity .45s'; veil.style.opacity=0; clockOn();
        try{
          await spec.script(A); state='done'; await A.wait(2800);
          if(RM.matches){ clockOff(); return; }
          veil.style.opacity=1; await A.wait(480);
        }catch(e){ if(e!==STOP){ console.warn('film',spec.name,e); clockOff(); } return; }
        if(g!==gen) return; fromStart=true; // loop
      }
    }
    // reduced motion: run the whole script at once and rest on the last frame
    async function still(){ fast=true; try{ await boot(); await spec.script(A); state='done'; }catch(e){ if(e!==STOP) console.warn(e); } fast=false; clockOff(); veil.style.opacity=0; }
    function label(){ pp.innerHTML=playing?I_PAUSE+'<span class="lt">Pause</span>':I_PLAY+'<span class="lt">'+(RM.matches?'Play film':'Play')+'</span>'; pp.setAttribute('aria-label',(playing?'Pause':'Play')+' the film of '+spec.name); }
    pp.addEventListener('click',()=>{
      if(playing){ user=true; clockOff(); return; }
      user=false; if(state==='running') clockOn(); else play(true);
    });
    const pinned=()=>!!root.closest('.how.pinned');
    const warm=()=>{ if(!booted) booted=(RM.matches?still():(state==='idle'?boot().catch(()=>{}):Promise.resolve())); return booted; };
    if('IntersectionObserver' in window){
      new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) warm(); }),{rootMargin:'900px 0px'}).observe(root);
      new IntersectionObserver(es=>es.forEach(e=>{ seen=e.isIntersecting; if(pinned()) return; if(!seen){ if(playing) clockOff(); } else if(!user&&!RM.matches){ if(state==='running') clockOn(); else warm().then(()=>{ if(seen&&!user&&state!=='running') play(); }); } }),{threshold:.35}).observe(root);
    } else warm();
    document.addEventListener('visibilitychange',()=>{ if(document.hidden&&playing) clockOff(); });
    RM.addEventListener&&RM.addEventListener('change',()=>{ if(RM.matches){ clockOff(); booted=still(); } });
    if('ResizeObserver' in window) new ResizeObserver(layout).observe(vp); else addEventListener('resize',layout);
    layout(); label();
    return {
      play(){ if(RM.matches){ warm(); return; } user=false; play(true); },
      pause(){ if(playing) clockOff(); },
      get state(){ return state; }
    };
  }

  // ---------- the people in every film: Catherine Lowe and Harbourline Capital (sample data) ----------
  const S0=DS.seed(), X=S0.experts.find(e=>e.featured)||S0.experts.find(e=>e.n==='Catherine Lowe')||S0.experts[0];
  const FIRM=S0.firms.find(f=>f.id==='f1')||S0.firms[0], PER=FIRM.team[0], XU='u-'+X.id, FU='u-'+FIRM.id, first=String(X.n).split(' ')[0];
  const AMT=500, RID='r901', TOPIC='Whether to invest in a UK container port';
  const t0=new Date(); t0.setHours(0,0,0,0); const at=(d,h)=>new Date(t0.getTime()+d*864e5+h*36e5).toISOString();
  const LETTER='Dear '+first+',\n\nI\'m '+PER.name+', '+PER.title+' at '+FIRM.name+'.\n\nWe invest in UK ports and logistics businesses.\n\nI\'m writing to ask for a call about whether to invest in a UK container port. We\'re deciding by the end of January.\n\nI\'ve asked you in particular because of your time running Thameside Ports Group.\n\nThank you for considering it. If you can help, our donation will go to '+X.ch+'.\n\nBest wishes,\n'+PER.name;
  // a request from Harbourline to Catherine, as request.html saves it
  const REQ=o=>Object.assign({id:RID,firmId:FIRM.id,expertId:X.id,state:'sent',created:at(-2,9),topic:TOPIC,letter:LETTER,aboutMe:'',aboutOrg:'We invest in UK ports and logistics businesses.',goal:'',questions:[],
    fmt:'Phone or video call',length:'1 hour',times:[at(7,10),at(8,14),at(10,11)],amount:AMT,pledge:{name:PER.name,title:PER.title,company:FIRM.name,amount:AMT,charity:X.ch,per:'',at:at(-2,9)},
    conf:false,attendees:'',known:'',docs:'',compliance:false,record:false,agreed:{at:at(-2,9),terms:'request-v1 (6 points)'},fromQuestion:null,messages:[],meeting:null,donation:{stage:1},declined:null},o);
  const put=(s,r)=>{ s.requests=s.requests.filter(x=>x.id!==r.id); s.requests.push(r); return s; };

  const reels=[];
  const h2=(A,re)=>[...A.doc.querySelectorAll('h2')].find(h=>re.test(h.textContent));
  // ---------- 1. Find: the homepage search, the results, Catherine's profile ----------
  const f1=document.getElementById('film-search');
  if(f1) reels[0]=window.NFilm1=Reel(f1,{
    name:'finding an expert', slot:'find', as:FU, start:'index.html', startLabel:'givewise.org.uk',
    alt:'A short screen recording of GiveWise. On the homepage, "shipping" is typed into the search. The results page lists the experts who match, and the list scrolls to '+X.n+'. Her profile opens, showing her career, what she offers and that every donation goes to '+X.ch+'.',
    async script(A){
      await A.wait(600);
      const q=A.$('#hq'); await A.look(q,720,1300,.42);
      await A.type(q,'shipping',85); await A.wait(300);
      await A.tap(A.$('#hsearch button[type=submit],#hsearch button')||q,true);
      await A.go('find.html?q=shipping',FU,'givewise.org.uk/find?q=shipping');
      await A.wait(300);
      const li=A.$('#list a[data-x="'+X.id+'"]'), card=li&&li.closest('li');
      await A.glide(card,A.VH*.3,1080,2000);
      await A.wait(500);
      await A.tap(card&&card.querySelector('.rc-go')||card,true);
      await A.go('expert.html?id='+X.id,FU,'givewise.org.uk/expert/'+X.id);
      { const h=A.rect(A.$('h1')); await A.cam(VW/2,h.y+h.h*2.2,1160,1200); }
      await A.wait(1300);
      const bt=h2(A,/^Book time/); await A.glide(bt&&bt.parentElement,A.VH*.14,800,1700,.5,.3);
      await A.wait(1400);
      await A.glide(h2(A,/^Career/),A.VH*.12,940,1800,.62,1.8);
      await A.wait(1500);
    }
  });

  // ---------- 2. Request: from her profile to a sent request ----------
  const f2=document.getElementById('film-book');
  if(f2) reels[1]=window.NFilm2=Reel(f2,{
    name:'sending a request', slot:'request', as:FU, start:'expert.html?id='+X.id, startLabel:'givewise.org.uk/expert/'+X.id,
    alt:'A short screen recording of a request to '+X.n+' on GiveWise. '+FIRM.name+' says what it does and what it would like, writes the letter with "Write a first draft for me", suggests three times, enters a £'+AMT+' donation to '+X.ch+', ticks "I agree" to sign the pledge and sends the request.',
    async open(A){ const h=h2(A,/^Book time/); if(h) A.win.scrollTo(0,A.win.scrollY+h.getBoundingClientRect().top-A.VH*.16); },
    async script(A){
      const box=h2(A,/^Book time/);
      await A.wait(400); await A.look(box&&box.parentElement,720,1300,.5,.45); await A.wait(400);
      const rq=A.$('a[href*="offer=call"]'); await A.look(rq,600,800,.6); await A.tap(rq,true);
      await A.go('request.html?expert='+X.id+'&offer=call',FU,'givewise.org.uk/request');
      const us=A.$('#us'); await A.glide(us,A.VH*.32,760,1400);
      await A.type(us,'We invest in UK ports and logistics businesses.',32); A.blur(us); await A.wait(200);
      const tp=A.$('#topic'); await A.glide(tp,A.VH*.4,760,1400,.6);
      await A.type(tp,'Whether to invest in a UK container port',34); A.blur(tp); await A.wait(200);
      const dr=A.$('#draft'); await A.glide(dr,A.VH*.3,720,1200,.7); await A.tap(dr); await A.wait(200);
      const lt=A.$('#letter'); await A.glide(lt,A.VH*.1,800,1300,.5,.15);
      // fill in the parts in [square brackets], as a person would; the camera drifts down the letter with the typing
      const fills=['We\'re deciding by the end of January.','How you judged new capacity at Thameside.','Is UK container demand growing?\n2. What makes a port investment fail?\n3. Who should we talk to next?'];
      for(const fl of fills){ let v=lt.value, i=v.indexOf('['); if(i<0) break;
        let j=v.indexOf(']',i); if(v.startsWith('[First question]',i)) j=v.indexOf('[Third question]')+'[Third question]'.length-1;
        lt.value=v.slice(0,i)+v.slice(j+1); lt.dispatchEvent(new A.win.Event('input',{bubbles:true}));
        const r=A.rect(lt), ln=lt.value.slice(0,i).split('\n').length;
        await A.cam(r.cx,r.y+Math.min(r.h-60,ln*27+40),800,700);
        for(const ch of fl){ const s=lt.value; lt.value=s.slice(0,i)+ch+s.slice(i); i++; await A.wait(18); }
        lt.dispatchEvent(new A.win.Event('input',{bubbles:true})); }
      while(/\[[^\]]*\]/.test(lt.value)){ lt.value=lt.value.replace(/\s*\[[^\]]*\]/,''); } lt.dispatchEvent(new A.win.Event('input',{bubbles:true}));
      await A.wait(500);
      const d1=A.$('#d1'); await A.glide(d1&&d1.closest('.fm-card'),A.VH*.12,1000,1700,.5,.4); await A.wait(800);
      const amt=A.$('#amt'); await A.look(amt,680,900); await A.type(amt,String(AMT),140); A.blur(amt); await A.wait(500);
      const ps=A.$('#psign'); await A.glide(ps&&ps.closest('label'),A.VH*.55,760,1800,.35); await A.tap(ps); await A.wait(400);
      const send=A.$('#form button[type=submit]')||A.$('button[type=submit]'); await A.look(send,680,700,.7);
      await A.swap(send,A=>[A.$('#sent'),1060,.5,.3,0]);
      await A.wait(2400);
    }
  });

  // ---------- 3. Meet: Catherine accepts and picks a time, then the video call ----------
  const f3=document.getElementById('film-meet');
  if(f3) reels[2]=window.NFilm4=Reel(f3,{
    name:'meeting the expert', slot:'meet', as:XU, start:'expert-dashboard.html#todo', startLabel:'givewise.org.uk/expert-dashboard',
    seed:s=>put(s,REQ()),
    alt:'A short screen recording of '+X.n+'\'s GiveWise dashboard. She opens the new request from '+FIRM.name+', reads the letter, presses Accept, picks one of the three suggested times, ticks "I agree" to the declarations and confirms. The meeting is booked and the video call opens.',
    async script(A){
      await A.wait(500);
      const rd=A.$('a[href="#request-'+RID+'"]'); await A.look(rd&&rd.closest('div,li,section'),820,1300,.5,.5); await A.wait(400);
      await A.look(rd,700,700,.6); await A.tap(rd,true);
      await A.go('expert-dashboard.html#request-'+RID,XU,'givewise.org.uk/expert-dashboard');
      await A.cam(VW*.56,A.VH*.42,1000,1300); await A.wait(1100);
      const ac=A.$('[data-acc]'); await A.glide(ac,A.VH*.6,760,1800,.7); await A.wait(150);
      await A.swap(ac,A=>{ const b=A.$('.d-accept'); A.win.scrollTo(0,A.win.scrollY+b.getBoundingClientRect().top-A.VH*.1); return [b,1000,.45,.22]; });
      const tm=[...A.doc.querySelectorAll('input[name=tm]')]; await A.look(tm[1]&&tm[1].closest('label'),860,900,.45); await A.tap(tm[1]); await A.wait(300);
      const dl=A.$('.d-decl'); await A.glide(dl,A.VH*.22,1000,1500,.45,.55); await A.wait(1300);
      const dc=A.$('.d-accept .dc'); await A.glide(dc&&dc.closest('label'),A.VH*.5,860,1000,.3); await A.tap(dc); await A.wait(300);
      const an=A.$('#an'); await A.glide(an,A.VH*.4,900,1100); await A.type(an,'Glad to help. See you then.',38); A.blur(an);
      const cf=A.$('[data-conf]'); await A.glide(cf,A.VH*.6,820,1100,.75);
      await A.swap(cf,A=>[A.$('.d-flash'),1080,.5,.8,0]); await A.wait(1800);
      // the meeting time comes: both sides join the call
      A.mut(s=>{ const r=s.requests.find(x=>x.id===RID); if(r&&r.meeting){ r.meeting.at=new Date(Date.now()+60000).toISOString(); r.meeting.join={firm:new Date().toISOString()}; } });
      await A.go('call.html?r='+RID,XU,'givewise.org.uk/call');
      { const r=A.rect(A.$('#room')); await A.cam(VW/2,r.y+Math.min(r.h,A.VH)*.45,1240,1300); } await A.wait(2600);
    }
  });

  // ---------- 4. Donate: Catherine presses Send, Harbourline donates on the charity's page, then the certificate on LinkedIn ----------
  const f4=document.getElementById('film-donate');
  if(f4) reels[3]=window.NFilm5=Reel(f4,{
    name:'donating to the charity', slot:'donate', as:XU, start:'expert-dashboard.html#donations', startLabel:'givewise.org.uk/expert-dashboard',
    seed:s=>put(s,REQ({state:'done',accepted:at(-1,9),meeting:{at:at(-1,10),join:{expert:at(-1,10),firm:at(-1,10)}},donation:{stage:1}})),
    alt:'A short screen recording of the donation. After the call, '+X.n+' presses Send on her dashboard. '+FIRM.name+' donates £'+AMT+' on '+X.ch+'\'s own page, uploads the receipt and the charity confirms it. Then '+first+'\'s GiveWise certificate of membership is shown on her LinkedIn-style profile.',
    async script(A){
      await A.wait(500);
      const sd=A.$('[data-send="'+RID+'"]'), card=sd&&sd.closest('.d-card,article');
      await A.glide(card,A.VH*.2,1060,1500); await A.wait(600);
      await A.look(sd,860,800,.6);
      await A.swap(sd,A=>[A.$('.d-flash'),1080,.5,.8,0]); await A.wait(1400);
      // Harbourline's side
      await A.go('firm-dashboard.html#donations',FU,'givewise.org.uk/firm-dashboard');
      const dn=A.$('a[href^="charity.html"]'), steps=dn&&dn.closest('.d-steps');
      await A.glide(steps,A.VH*.28,1040,1600,.5,.4); await A.wait(700);
      await A.look(dn,860,800,.7); await A.tap(dn,true);
      await A.go('charity.html?r='+RID,FU,(X.ch.toLowerCase().replace(/[^a-z]+/g,'')+'.org.uk/donate').slice(0,40));
      const go=A.$('#go'), fm=A.$('#form'); await A.look(fm,780,1300,.5,.4); await A.wait(700); await A.look(go,640,800);
      await A.swap(go,A=>[A.$('.box h1'),900,.5,2.2]); await A.wait(1500);
      await A.go('firm-dashboard.html#donations',FU,'givewise.org.uk/firm-dashboard');
      const up=A.$('#rf-'+RID); await A.glide(up&&up.closest('.d-steps'),A.VH*.22,1040,1600,.5,.6);
      await A.tap(up,true); A.file(up,FIRM.name.replace(/\W+/g,'-')+'-receipt-GW-'+RID.toUpperCase()+'.pdf'); await A.wait(600);
      const sb=A.$('[data-receipt="'+RID+'"]'); await A.look(sb,860,800,.7);
      await A.swap(sb,A=>[A.$('.d-flash'),1080,.5,.8,0]); await A.wait(1300);
      // the charity confirms (the prototype does this by itself after a few seconds)
      A.mut(s=>{ const d=s.requests.find(x=>x.id===RID).donation; d.stage=4; d.received=new Date().toISOString(); delete d.confirmAt; });
      await A.go('expert-dashboard.html#donations',XU,'givewise.org.uk/expert-dashboard');
      const ce=A.$('.ccert')||A.$('.d-card'); await A.glide(ce,A.VH*.1,900,1700,.5,.45); await A.wait(1800);
      // and on LinkedIn
      await A.go('film-linkedin.html?id='+X.id,XU,'linkedin.com/in/'+X.n.toLowerCase().replace(/[^a-z]+/g,'-'));
      await A.look(A.$('#profile'),880,1300,.5,.55); await A.wait(1100);
      await A.glide(A.$('#cert'),A.VH*.2,740,2000); await A.wait(1900);
      await A.glide(A.$('#licences'),A.VH*.35,780,1500,.32,.5); await A.wait(1800);
    }
  });
})();
