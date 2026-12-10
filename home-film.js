// Homepage product films (4 Dec 2026). Two short films in an app frame: the search (hero) and the booking (How it works).
// Each film is a pure function of one clock: draw(t) sets every moving part from t, so pause, loop and resize never drift.
// The stage is drawn at a fixed size and scaled to fit; narrow screens get a portrait stage. The camera is a transform on .cam;
// the films have no cursor (removed 6 Dec 2026 at Luke's request; the CUR svg is kept below, unused). Reduced motion: no autoplay, the film rests on its end frame.
(function(){
  const DS=window.DS; if(!DS||DS.film) return; // 9 Dec: never inside a film frame
  const RM=matchMedia('(prefers-reduced-motion: reduce)');
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,p)=>a+(b-a)*p;
  // cubic-bezier easing
  function bez(x1,y1,x2,y2){
    const A=(a,b)=>1-3*b+3*a, B=(a,b)=>3*b-6*a, C=a=>3*a;
    const f=(t,a,b)=>((A(a,b)*t+B(a,b))*t+C(a))*t, d=(t,a,b)=>3*A(a,b)*t*t+2*B(a,b)*t+C(a);
    return x=>{ if(x<=0) return 0; if(x>=1) return 1; let t=x; for(let i=0;i<6;i++){ const s=d(t,x1,x2); if(Math.abs(s)<1e-6) break; t-=(f(t,x1,x2)-x)/s; } return f(clamp(t,0,1),y1,y2); };
  }
  const E={ out:bez(.16,1,.3,1), cam:bez(.65,0,.25,1), move:bez(.45,0,.2,1), dec:bez(.12,.62,.2,1) };
  const seg=(t,a,b,e)=>t<=a?0:t>=b?1:(e?e((t-a)/(b-a)):(t-a)/(b-a));
  // a click: quick press, slower release
  const press=(t,at)=>{ const d=t-at; if(d<0||d>220) return 1; return d<70?1-.14*(d/70):.86+.14*E.out((d-70)/150); };
  // keyframed track of named points: between two different names it travels, between equal names it holds
  function track(keys,t,get,ease){
    if(t<=keys[0][0]) return get(keys[0][1],t);
    for(let i=0;i<keys.length-1;i++){ const [t0,a]=keys[i],[t1,b]=keys[i+1];
      if(t<t1){ const pa=get(a,t); if(a===b) return pa; const pb=get(b,t), p=ease((t-t0)/(t1-t0)); const o={}; for(const k in pa) o[k]=lerp(pa[k],pb[k],p); return o; } }
    return get(keys[keys.length-1][1],t);
  }
  const CUR='<svg class="cur" viewBox="0 0 34 40" aria-hidden="true"><path d="M3 2l26 18-11 2 7 13-5 3-7-13-8 8z" fill="#0F2A20" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  const I_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>';
  const I_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z" fill="currentColor"/></svg>';

  function Film(root,spec){
    root.innerHTML='<div class="film-st" aria-hidden="true"><div class="cam">'+spec.html()+'</div></div><div class="film-veil" aria-hidden="true"></div>'+
      '<p class="sr">'+esc(spec.alt)+'</p>';
    root.insertAdjacentHTML('beforeend','<div class="film-ctl"><button type="button" class="hb ghost" data-pp></button>'+(spec.link?'<a class="hb ghost" href="'+spec.link[1]+'">'+spec.link[0]+'</a>':'')+'</div>');
    const st=root.querySelector('.film-st'), cam=st.querySelector('.cam'), cur=st.querySelector('.cur'), veil=root.querySelector('.film-veil'), pp=root.querySelector('.film-ctl [data-pp]');
    let W=0,H=0,V=0,k=1,tall=null,M=null,t=RM.matches?spec.still:0,playing=false,raf=0,last=0,seen=false,once=false;
    const ui={tall:false};
    function layout(){
      const nt=root.clientWidth<spec.tallBelow; if(nt!==tall){ tall=nt; ui.tall=nt; root.classList.toggle('tall',nt); }
      W=nt?spec.tw:spec.w; H=nt?spec.th:spec.h; V=nt?(spec.tv||H):H;
      root.style.aspectRatio=W+' / '+V; st.style.width=W+'px'; st.style.height=H+'px';
      k=root.clientWidth/W; st.style.transform='scale('+k+')';
      spec.rest(); cam.style.transform='none';
      const base=cam.getBoundingClientRect();
      const r=el=>{ const b=el.getBoundingClientRect(); return {x:(b.left-base.left)/k,y:(b.top-base.top)/k,w:b.width/k,h:b.height/k}; };
      M=spec.measure(r,W,H,nt,V); draw();
    }
    function draw(){
      if(!M) return;
      const c=track(spec.cam,t,(n)=>M.f[n],E.cam), s=c.s;
      const tx=clamp(W/2-s*c.x,W-s*W,0), ty=clamp(V/2-s*c.y,V-s*H,0);
      cam.style.transform='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+s.toFixed(4)+')';
      spec.draw(t,M,ui);
      const p=track(spec.cur,t,(n,tt)=>{ const q=M.p[n]; return typeof q==='function'?q(tt):q; },E.move);
      const pr=spec.clicks.reduce((m,a)=>Math.min(m,press(t,a)),1);
      const co=RM.matches&&!playing?0:Math.min(seg(t,150,450),1-seg(t,spec.dur-1100,spec.dur-700));
      if(cur){ cur.style.opacity=co; cur.style.transform='translate('+(tx+s*p.x-4).toFixed(1)+'px,'+(ty+s*p.y-2).toFixed(1)+'px) scale('+pr+')'; }
      veil.style.opacity=once?Math.max(1-seg(t,0,350),seg(t,spec.dur-500,spec.dur)):seg(t,spec.dur-500,spec.dur);
    }
    function label(){ pp.innerHTML=(playing?I_PAUSE+'<span class="lt">Pause</span>':I_PLAY+'<span class="lt">'+(RM.matches?'Play film':'Play')+'</span>'); pp.setAttribute('aria-label',(playing?'Pause':(RM.matches?'Play film':'Play'))+': '+spec.name); }
    function frame(now){
      const dt=Math.min(64,now-last); last=now; t+=dt;
      if(t>=spec.dur){ if(RM.matches){ t=spec.still; stop(); draw(); return; } t=t%spec.dur; once=true; }
      draw(); raf=requestAnimationFrame(frame);
    }
    function start(){ if(playing) return; playing=true; label(); last=performance.now(); raf=requestAnimationFrame(frame); }
    function stop(){ playing=false; cancelAnimationFrame(raf); label(); }
    let user=false, first=true; // the visitor's own pause wins over autoplay
    const auto=()=>{ if(user||RM.matches) return; if(first){ first=false; setTimeout(()=>{ if(seen&&!user&&!document.hidden) start(); },900); } else start(); };
    pp.addEventListener('click',()=>{ if(playing){ user=true; stop(); } else { user=false; if(RM.matches&&t===spec.still){ t=0; once=false; } start(); } });
    const pinned=()=>!!root.closest('.how.pinned'); // in the pinned steps, home-how.js decides which film plays
    if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>{ seen=e.isIntersecting; if(pinned()) return; if(!seen) { if(playing){ stop(); } } else auto(); }),{threshold:.25}).observe(root);
    document.addEventListener('visibilitychange',()=>{ if(document.hidden&&playing) stop(); else if(!document.hidden&&seen&&!pinned()) auto(); });
    RM.addEventListener&&RM.addEventListener('change',()=>{ if(RM.matches){ stop(); t=spec.still; draw(); } });
    if('ResizeObserver' in window){ let w0=0; new ResizeObserver(()=>{ const w=root.clientWidth; if(w!==w0){ w0=w; layout(); } }).observe(root); }
    else addEventListener('resize',layout);
    if(spec.href){ root.style.cursor='pointer'; root.addEventListener('click',e=>{ if(!e.target.closest('.film-ctl')) location.href=spec.href; }); }
    label();
    (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(layout);
    layout();
    // play(): start from the beginning (the pinned steps on the homepage start each film as its step arrives); pause(): stop
    return {seek(x){ stop(); user=true; t=x; draw(); }, get t(){ return t; },
      play(){ if(RM.matches){ t=spec.still; draw(); return; } stop(); user=false; t=0; once=false; draw(); start(); }, pause(){ stop(); }};
  }

  const E0=DS.get().experts.filter(e=>e.status==='live');
  const hay=e=>[e.n,e.top,e.cur,e.senior,e.loc,e.about,e.spec.join(' '),(e.skills||[]).join(' '),e.ind.join(' '),e.jobs.flat().join(' ')].join(' ').toLowerCase();
  const ini=n=>String(n).replace(/^(The Hon\.|Dr\.?|Sir|Dame)\s+/i,'').split(/\s+/).filter(Boolean).map(w=>w[0]).filter((c,i,a)=>i===0||i===a.length-1).join('').toUpperCase();
  // expert avatars show the sample portrait when it exists (6 Dec); the initials stay underneath as the fallback
  const pic=n=>(window.NCard?'<img src="images/experts/'+NCard.slug(n)+'.jpg" alt="" onerror="this.remove()">':'');
  const senior=e=>e.senior||String(e.top||'').replace(/\s·\s.*$/,'');
  const TINT=['#FF5A2C','#FFB7A1','#FFFFFF','#22C766']; // 6 Dec: bold colours in the films
  const XB=E0.find(e=>e.featured)||E0[0]; // the booking film keeps Catherine Lowe from the sample data
  const film1=document.getElementById('film-search');

  // ---------- Film 1: the search (rebuilt 6 Dec 2026) ----------
  // It plays the real pages at phone size: the homepage, a zoom into its search bar, "shipping" typed and searched,
  // the new results page (real ranking from the shared store), the list slowing on Catherine Lowe (6 Dec: Luke wants
  // every film to follow Catherine), View profile,
  // and her full profile page scrolling down to her charity and what she offers.
  const Q='shipping';
  const words=[Q];
  const score=e=>{ const h=hay(e), ti=[e.n,e.senior,e.cur].join(' ').toLowerCase(), sk=e.spec.concat(e.skills||[]).join(' ').toLowerCase();
    return words.reduce((s,w)=>s+(ti.includes(w)?4:0)+(sk.includes(w)?2:0)+(h.includes(w)?1:0),0); };
  const found=E0.filter(e=>words.every(w=>hay(e).includes(w))).map((e,i)=>[e,score(e),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);
  const X=found.find(e=>e.featured)||found[Math.min(2,found.length-1)];
  if(film1&&X&&!film1.dataset.reel){
    const pi=found.indexOf(X), typeAt=[...Q].map((_,i)=>1700+i*82);
    const img=(n,c)=>'<img'+(c?' class="'+c+'"':'')+' src="images/experts/'+NCard.slug(n)+'.jpg" alt="">';
    const HEART='<svg viewBox="0 0 24 24"><path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z" fill="currentColor"/></svg>';
    const LENS='<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7" fill="none" stroke="#0F2A20" stroke-width="2.4"/><path d="M16 16l5 5" stroke="#0F2A20" stroke-width="2.6" stroke-linecap="round"/></svg>';
    const reply=e=>{ let v=0; for(const c of String(e.id)) v=(v*31+c.charCodeAt(0))>>>0; return ['within a few hours','within a day','within a day','within 2 days'][v%4]; };
    const bar='<div class="f1-bar"><b>GiveWise</b><span>Menu</span></div>';
    const st=e=>'<span class="f1-st"><span class="f1-act"><i></i>Active this week</span><span>Replies '+reply(e)+'</span></span>';
    const LINE={call:'A conversation by phone or video',advisory:'A few hours a month of ongoing advice',mentorship:'4–6 sessions over about 3 months',talk:'A talk or workshop at your event'};
    const off=DS.offersOf(X), ck=(off.find(o=>o[0]==='call')||off[0])[0];
    window.NFilm1=Film(film1,{
      name:'searching for an expert', dur:15000, still:9000, w:400, h:440, tw:400, th:440, tv:440, tallBelow:Infinity,
      alt:'A short film of a search. On the GiveWise homepage, "'+Q+'" is typed into the search bar. '+found.length+' experts appear. The list slows on '+X.n+', '+NCard.senior(X)+', and her full profile opens, with her chosen charity, '+X.ch+', and her suggested donations.',
      html:()=>'<div class="f1">'+
        // A: the homepage
        '<div class="f1-s f1-a">'+bar+
          '<h4 class="f1-h1">Senior expertise.<br><span>Every donation</span> to charity.</h4>'+
          '<div class="f1-hero"><img src="img/ind/finance.jpg" alt=""><i></i></div><span class="f1-sq"></span>'+
          '<div class="f1-q">'+LENS+'<span class="qt"><span class="ph">Industry, job or keyword</span><span class="tx"></span><span class="caret"></span></span><span class="go">Search</span></div>'+
        '</div>'+
        // B: the results page
        '<div class="f1-s f1-b"><div class="f1-pg">'+bar+
          '<h4 class="f1-t">Find an expert</h4>'+
          '<div class="f1-q f1-q2">'+LENS+'<span class="qt">'+esc(Q)+'</span><span class="go">Search</span></div>'+
          '<div class="f1-ch"><span>Advisory</span><span>Mentorship</span><span>Call</span><span>Speaking</span></div>'+
          '<div class="f1-n">'+found.length+' experts for “'+esc(Q)+'”</div>'+
          '<div class="f1-l">'+found.map(e=>{ const o=NCard.pick(e,['call']);
            return '<div class="f1-c"><span class="f1-cp">'+img(e.n)+'</span><div class="f1-cb"><b>'+esc(e.n)+'</b><span class="r">'+esc(NCard.senior(e))+'</span>'+st(e)+'<span class="c">'+HEART+esc(e.ch)+'</span></div>'+
              '<div class="f1-cf"><span class="d"><small>Suggested donation</small>'+esc(DS.donText(o[0],o[1]))+'</span><span class="v">View profile</span></div></div>'; }).join('')+'</div>'+
        '</div></div>'+
        // C: the full profile
        '<div class="f1-s f1-c3"><div class="f1-pg">'+bar+
          '<span class="f1-back">← Back to results</span>'+
          '<div class="f1-ph">'+img(X.n)+'</div>'+
          '<div class="f1-id"><b>'+esc(X.n)+'</b><span class="r">'+esc(X.cur)+'</span><span class="m">'+esc(X.loc)+' · '+X.yrs+' years</span>'+st(X)+'</div>'+
          '<div class="f1-tg">'+X.ind.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'+
          '<span class="f1-rq">Request a conversation</span>'+
          '<div class="f1-cz"><small>Every donation goes to</small><b>'+esc(X.ch)+'</b><p>'+esc(X.chd)+'</p>'+(X.why?'<q>'+esc(X.why)+'</q>':'')+'</div>'+
          '<div class="f1-bk"><h5>Book time with '+esc(String(X.n).split(' ')[0])+'</h5>'+off.map(([k,v])=>'<div class="f1-o'+(k===ck?' f1-ok':'')+'"><span class="f1-ot"><b>'+esc(DS.offerName(k))+'</b><small>'+esc(LINE[k])+'</small></span><span class="f1-od">'+esc(DS.donText(k,v))+'</span><span class="f1-ob">Request '+esc(DS.offerName(k).toLowerCase())+'</span></div>').join('')+'</div>'+
        '</div></div>'+
        '<div class="f1-mo">'+img(X.n)+'</div>'+
      '</div>',
      rest(){ film1.querySelectorAll('.f1-pg').forEach(p=>p.style.transform='none'); },
      measure(r,W,H,tall,V){
        const g=s=>film1.querySelector(s);
        const q=r(g('.f1-a .f1-q')), go=r(g('.f1-a .f1-q .go'));
        const cards=[...film1.querySelectorAll('.f1-c')], c=r(cards[pi]), cph=r(cards[pi].querySelector('.f1-cp')), vb=r(cards[pi].querySelector('.v'));
        const pph=r(g('.f1-ph')), info=r(g('.f1-id')), bk=r(g('.f1-bk')), ob=r(g('.f1-ok .f1-ob')||g('.f1-o .f1-ob'));
        const listEnd=cards.length?r(cards[cards.length-1]):c;
        const sB=Math.max(0,Math.min(c.y+c.h/2-V*.5,listEnd.y+listEnd.h+24-V));
        const sC=Math.max(0,bk.y-56);
        const scB=t=>sB*E.dec(seg(t,4300,6700)), scC=t=>sC*E.cam(seg(t,9400,11400));
        return {c,cph,pph,cards,scB,scC,
          f:{ wide:{s:1,x:W/2,y:V/2}, search:{s:1.7,x:q.x+q.w*.36,y:q.y+q.h/2}, searchgo:{s:1.7,x:go.x+go.w*.2,y:q.y+q.h/2}, prof:{s:1.14,x:W*.58,y:info.y+info.h*.45} },
          p:{ start:{x:W*.86,y:V*.96}, q:{x:q.x+q.w*.46,y:q.y+q.h*.6}, go:{x:go.x+go.w*.5,y:go.y+go.h*.62}, rest:{x:W*.86,y:V*.5},
              view:t=>({x:vb.x+vb.w*.5,y:vb.y+vb.h*.6-scB(t)}), pr:{x:W*.82,y:V*.62}, rq:t=>({x:ob.x+ob.w*.5,y:ob.y+ob.h*.6-scC(t)}) } };
      },
      cam:[[0,'wide'],[600,'wide'],[1500,'search'],[2450,'search'],[2850,'searchgo'],[3050,'searchgo'],[3700,'wide'],[8200,'wide'],[8900,'prof'],[9500,'prof'],[10400,'wide']],
      cur:[[0,'start'],[350,'start'],[1300,'q'],[2450,'q'],[2800,'go'],[3100,'go'],[3900,'rest'],[6500,'rest'],[7100,'view'],[7700,'view'],[8600,'pr'],[11200,'pr'],[12100,'rq']],
      clicks:[1400,2950,7450],
      draw(t,M){
        const g=s=>film1.querySelector(s);
        // A: typing and the search
        const n=typeAt.filter(x=>t>=x).length;
        g('.f1-a .tx').textContent=Q.slice(0,n);
        g('.f1-a .ph').style.display=t>=1450?'none':'';
        g('.f1-a .caret').style.opacity=(t>=1450&&t<2950&&((t-1450)%1000)<560)?1:0;
        g('.f1-a .go').style.transform='scale('+press(t,2950)+')';
        // page changes: homepage → results → profile
        const ab=seg(t,3050,3450,E.out), bc=seg(t,7650,8150,E.out);
        g('.f1-a').style.opacity=1-ab;
        const B=g('.f1-b'); B.style.opacity=ab*(1-seg(t,7600,7950)); B.style.transform='translateY('+((1-ab)*14).toFixed(1)+'px)';
        const C3=g('.f1-c3'); C3.style.opacity=bc; C3.style.transform='translateY('+((1-bc)*10).toFixed(1)+'px)';
        B.style.visibility=t<3000||t>8000?'hidden':''; C3.style.visibility=t<7600?'hidden':'';
        // B: the list arrives, scrolls and slows on her card; the card lifts and View profile turns orange before the click
        const lv=seg(t,3350,3950,E.out); g('.f1-l').style.opacity=lv; g('.f1-l').style.transform='translateY('+((1-lv)*12).toFixed(1)+'px)';
        g('.f1-b .f1-pg').style.transform='translateY('+(-M.scB(t)).toFixed(1)+'px)';
        const hv=seg(t,6800,7050,E.out), card=M.cards[pi], vb=card.querySelector('.v');
        card.style.transform='translateY('+(-3*hv).toFixed(1)+'px)';
        card.style.boxShadow='0 1px 0 rgba(15,42,32,.16),0 '+(14+10*hv).toFixed(0)+'px 26px -18px rgba(15,42,32,'+(.3+.3*hv).toFixed(2)+')';
        const on=t>=7050&&t<7700; vb.style.background=on?'#D9480F':''; vb.style.color=on?'#fff':''; vb.style.boxShadow=on?'inset 0 0 0 2px #0F2A20':'';
        vb.style.transform='scale('+press(t,7450)+')';
        // her photo carries over from the card to the profile
        const mo=g('.f1-mo'), mp=seg(t,7600,8250,E.cam);
        if(t>=7600&&t<8300){ const a=M.cph, b=M.pph, sy=M.scB(t);
          mo.style.cssText='display:block;left:'+lerp(a.x,b.x,mp)+'px;top:'+lerp(a.y-sy,b.y,mp)+'px;width:'+lerp(a.w,b.w,mp)+'px;height:'+lerp(a.h,b.h,mp)+'px;border-radius:'+lerp(10,18,mp)+'px';
        } else mo.style.display='none';
        g('.f1-ph').style.opacity=t>=8250?1:0;
        // C: the profile scrolls down to her charity and her offers; the cursor rests on the call request
        g('.f1-c3 .f1-pg').style.transform='translateY('+(-M.scC(t)).toFixed(1)+'px)';
        const rq=g('.f1-ok .f1-ob')||g('.f1-o .f1-ob'), h2=t>=12250;
        rq.style.background=h2?'#D9480F':''; rq.style.color=h2?'#fff':''; rq.style.boxShadow=h2?'inset 0 0 0 2px #0F2A20':'';
      }
    });
  }
  // ---------- Film 2: the booking ----------
  const film2=document.getElementById('film-book');
  if(film2&&XB&&!film2.dataset.reel){ const X=XB;
    const firm=(DS.get().firms||[])[0]||{name:'Harbourline Capital',team:[{name:'James Okafor',title:'Partner'}]};
    const per=firm.team[0], call=DS.offersOf(X).find(o=>o[0]==='call')||['call','£500'];
    const amt=DS.amountOf?DS.amountOf(call[1]):500;
    const pledge=(window.DapperFirm&&DapperFirm.pledgeText)?DapperFirm.pledgeText({name:per.name,title:per.title,company:firm.name,amount:amt,per:'',charity:X.ch}):'I pledge to donate £'+amt+' to '+X.ch+'.';
    // 6 Dec 2026: the request is a letter now; "Write a first draft for me" fills it in, paragraph by paragraph
    const fi=String(X.n).split(' ')[0], LT=['Dear '+fi+',','I\'m '+per.name+', '+per.title+' at '+firm.name+'. We\'re deciding whether to invest in a UK container port.','I\'ve asked you because of your time as '+senior(X).replace(/^Former\s+/i,'')+'.','Best wishes,<br>'+per.name], LTAT=[760,1020,1300,1600];
    const DAYS=[['Mon',7],['Tue',8],['Wed',9],['Thu',10],['Fri',11]], TIMES=['09:00','10:00','11:00','14:00','16:00'];
    const PK=[[1,1,2900],[2,3,3450],[4,4,4000]];
    const amtTxt=String(amt), amtAt=[4600,4690,4770,4850].slice(0,amtTxt.length);
    const tick='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0F2A20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    let cal='<div class="cal">'+DAYS.map((d,i)=>'<div class="dh" style="grid-column:'+(i+2)+'">'+d[0]+'<small>'+d[1]+' Dec</small></div>').join('');
    TIMES.forEach((tm,r)=>{ cal+='<div class="tm" style="grid-column:1;grid-row:'+(r+2)+'">'+tm+'</div>'; DAYS.forEach((d,c)=>{ const k=PK.findIndex(p=>p[0]===c&&p[1]===r); cal+='<div class="sl'+(k>=0?' s'+k:'')+'" style="grid-column:'+(c+2)+';grid-row:'+(r+2)+'">'+(k>=0?'<span class="nb">'+(k+1)+'</span>':'')+'</div>'; }); });
    cal+='</div>';
    window.NFilm2=Film(film2,{
      name:'sending a request', dur:9800, still:8000, w:400, h:1170, tw:400, th:1170, tv:440, tallBelow:Infinity,
      alt:'A short film of a request to '+X.n+'. '+firm.name+' drafts a short letter saying who they are and why they\'ve asked her, proposes three times, pledges £'+amt+' to '+X.ch+' and sends the request.',
      html:()=>'<div class="bk">'+
        '<div class="c1"><div class="lb">Your request</div>'+
          '<div class="who"><span class="av">'+esc(ini(X.n))+pic(X.n)+'</span><b>'+esc(X.n)+'</b><span>'+esc(senior(X))+'</span></div>'+
          '<div class="kv"><small>Your letter to '+esc(fi)+'</small><span class="dr d1">Write a first draft for me</span><div class="fld lt">'+LT.map((p,i)=>'<p class="l'+i+'">'+(i===3?p.replace(/^(.*?)<br>(.*)$/,(m,a,b)=>esc(a)+'<br>'+esc(b)):esc(p))+'</p>').join('')+'</div></div></div>'+
        '<div class="c2"><div class="lb">Propose three times</div>'+cal+'</div>'+
        '<div class="c3"><div class="lb">Pledge to their charity</div>'+
          '<div class="kv"><small>Suggested donation: '+esc(DS.donText('call',call[1]))+'</small><div class="fld amt"><span>£</span><span class="ax"></span><span class="caret"></span></div></div>'+
          '<ul class="tms">'+PK.map((p,i)=>'<li class="t'+i+'"><i>'+(i+1)+'</i>'+DAYS[p[0]][0]+' '+DAYS[p[0]][1]+' Dec, '+TIMES[p[1]]+'</li>').join('')+'</ul>'+
          '<div class="pl"><span class="bx">'+tick+'</span><span>'+esc(pledge)+'</span></div>'+
          '<div class="send"><span class="b">Send request</span><span class="ok">'+tick+'Sent. '+esc(X.n.split(' ')[0])+' picks one of your times.</span></div></div>'+
      '</div>',
      rest(){},
      measure(r,W,H,tall){
        const g=s=>film2.querySelector(s);
        const d1=r(g('.d1')), s=[0,1,2].map(i=>r(g('.sl.s'+i))), am=r(g('.amt')), bx=r(g('.bx')), sd=r(g('.send')), c1=r(g('.c1')), c2=r(g('.c2')), c3=r(g('.c3'));
        const ctr=(a,sc)=>({s:sc,x:a.x+a.w/2,y:a.y+a.h/2});
        const c=a=>({x:a.x+a.w*.55,y:a.y+a.h*.58});
        const wd={s:1,x:W/2,y:H/2}; // desktop: the camera holds still; phones pan down the three steps
        return { f:{ wide:tall?ctr(c3,1):wd, c1:tall?{s:1,x:W/2,y:0}:wd, cal:tall?ctr(c2,1):wd, pledge:tall?ctr(c3,1):wd },
          p:{ start:{x:W*.5,y:H*.95}, d1:{x:d1.x+d1.w*.5,y:d1.y+d1.h*.6}, p0:c(s[0]), p1:c(s[1]), p2:c(s[2]), am:c(am), bx:c(bx), sd:c(sd) } };
      },
      cam:[[0,'c1'],[2300,'c1'],[2750,'cal'],[4100,'cal'],[4450,'pledge']],
      cur:[[0,'start'],[200,'start'],[560,'d1'],[2250,'d1'],[2840,'p0'],[2960,'p0'],[3390,'p1'],[3510,'p1'],[3940,'p2'],[4060,'p2'],[4450,'am'],[5000,'am'],[5520,'bx'],[5700,'bx'],[6150,'sd']],
      clicks:[600,2900,3450,4000,4500,5600,6200],
      draw(t){
        const g=s=>film2.querySelector(s);
        g('.d1').style.transform='scale('+press(t,600)+')'; g('.d1').classList.toggle('on',t>=600&&t<1700);
        LTAT.forEach((a,i)=>{ const q=seg(t,a,a+320,E.out), el=g('.lt .l'+i); el.style.opacity=q; el.style.transform='translateY('+((1-q)*5).toFixed(1)+'px)'; });
        film2.querySelector('.cal').style.clipPath='inset(0 0 '+((1-seg(t,120,900,E.out))*100).toFixed(1)+'% 0)';
        PK.forEach((p,i)=>{ const el=g('.sl.s'+i), on=t>=p[2]+20; el.classList.toggle('pk',on); el.querySelector('.nb').style.opacity=on?1:0; el.style.transform='scale('+press(t,p[2])+')';
          const li=g('.tms .t'+i), lp=seg(t,p[2]+20,p[2]+320,E.out); li.style.opacity=lp; li.style.transform='translateY('+((1-lp)*6).toFixed(1)+'px)'; });
        g('.ax').textContent=amtTxt.slice(0,amtAt.filter(x=>t>=x).length);
        g('.amt .caret').style.opacity=(t>=4520&&t<5400&&((t-4520)%1000)<560)?1:0;
        const pq=seg(t,4950,5300,E.out); g('.pl').style.opacity=pq; g('.pl').style.transform='translateY('+((1-pq)*6).toFixed(1)+'px)';
        g('.bx svg').style.opacity=t>=5610?1:0; g('.bx').style.transform='scale('+press(t,5600)+')';
        const b=g('.send .b'), ok=g('.send .ok'), sp=seg(t,6300,6600,E.out);
        b.style.transform='scale('+press(t,6200)+')'; b.style.opacity=1-sp; ok.style.opacity=sp; ok.style.transform='translateY('+((1-sp)*6).toFixed(1)+'px)';
      }
    });
  }

  // ---------- Step films: Find, Meet, Donate (4 Dec). One small stage each, 400 x 360, camera still ----------
  const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0F2A20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const small=(o)=>Object.assign({w:400,h:360,tw:400,th:360,tallBelow:Infinity,rest(){},cam:[[0,'wide']]},o);
  const still=(W,H)=>({wide:{s:1,x:W/2,y:H/2}});
  const at=(a,fx,fy)=>({x:a.x+a.w*(fx==null?.5:fx),y:a.y+a.h*(fy==null?.6:fy)});
  const firm0=(DS.get().firms||[])[0]||{name:'Harbourline Capital',team:[{name:'James Okafor',title:'Partner'}]};
  const callX=DS.offersOf(XB).find(o=>o[0]==='call')||['call','£500'], amtX=DS.amountOf?DS.amountOf(callX[1]):500;
  const first=n=>String(n).split(' ')[0];

  // Find: pick an industry, the experts in it appear, and one card opens to show the charity
  const filmF=document.getElementById('film-find');
  if(filmF&&XB){
    const IN='Shipping, Transport & Logistics';
    let xs=E0.filter(e=>e.ind.includes(IN)).slice(0,3); if(!xs.includes(XB)) xs[2]=XB;
    const ci=xs.indexOf(XB);
    const chips=['Finance','Shipping','Energy','Food','Health','Technology'];
    window.NFilm3=Film(filmF,small({
      name:'finding an expert by industry', dur:7600, still:5200,
      alt:'A short film of Find an expert. Shipping is chosen from the industries, '+xs.length+' experts appear, and '+XB.n+'\'s card opens to show that donations go to '+XB.ch+'.',
      html:()=>'<div class="sf">'+
        '<div class="ttl">Find an expert</div>'+
        '<div class="fd-chips">'+chips.map(c=>'<span'+(c==='Shipping'?' class="pk"':'')+'>'+c+'</span>').join('')+'</div>'+
        '<div class="fd-n">'+xs.length+' experts in '+esc(IN)+'</div>'+
        '<div class="fd-hint">Pick an industry to see its experts</div>'+
        '<div class="fd-l">'+xs.map((e,i)=>{ const o=DS.offersOf(e)[0]||['call','Open'];
          return '<div class="fd-c'+(i===ci?' x':'')+'"><span class="av" style="background:'+TINT[i%TINT.length]+'">'+esc(ini(e.n))+pic(e.n)+'</span><b>'+esc(e.n)+'</b><span class="dn">'+esc(o[1])+'</span><span class="rl">'+esc(senior(e))+'</span>'+
            '<span class="xd">Donations go to '+esc(e.ch)+'</span></div>'; }).join('')+'</div>'+
      '</div>',
      measure(r,W,H){ const g=s=>filmF.querySelector(s);
        return {f:still(W,H), p:{start:{x:W*.82,y:H*.92}, chip:at(r(g('.fd-chips .pk'))), card:at(r(g('.fd-c.x')),.7,.45)}}; },
      cur:[[0,'start'],[300,'start'],[1150,'chip'],[2350,'chip'],[3050,'card']],
      clicks:[1250],
      draw(t){ const g=s=>filmF.querySelector(s);
        const ch=g('.fd-chips .pk'); ch.classList.toggle('on',t>=1270); ch.style.transform='scale('+press(t,1250)+')';
        g('.fd-hint').style.opacity=1-seg(t,1300,1450);
        const rv=seg(t,1420,1820,E.out); g('.fd-n').style.opacity=rv;
        filmF.querySelectorAll('.fd-c').forEach((el,i)=>{ const p=seg(t,1450+i*70,1900+i*60,E.out); el.style.opacity=p; el.style.transform='translateY('+((1-p)*10).toFixed(1)+'px)'; });
        const x=g('.fd-c.x'), hp=seg(t,3150,3550,E.out), xd=x.querySelector('.xd');
        xd.style.height=(hp*24).toFixed(1)+'px'; xd.style.opacity=seg(t,3300,3600);
        x.style.background=t>=3150?'#D9480F':'#fff'; x.style.color=t>=3150?'#fff':'';
        x.style.boxShadow='inset 0 0 0 2px #0F2A20'+(hp?',0 14px 22px -14px rgba(15,42,32,'+(.5*hp).toFixed(2)+')':'');
      }
    }));
  }

  // Meet: the expert accepts and picks one of the three times, contact details are shared, and the video call opens
  const filmM=document.getElementById('film-meet');
  if(filmM&&XB&&!filmM.dataset.reel){
    const per=firm0.team[0];
    const TS=['Tue 8 Dec, 10:00','Wed 9 Dec, 14:00','Fri 11 Dec, 16:00'], pick=1;
    const I_MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="#F6FCF8" stroke-width="2"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="#F6FCF8" stroke-width="2" stroke-linecap="round"/></svg>';
    const I_CAM='<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2.5" fill="none" stroke="#F6FCF8" stroke-width="2"/><path d="M16 10.5l5-3v9l-5-3z" fill="none" stroke="#F6FCF8" stroke-width="2" stroke-linejoin="round"/></svg>';
    const I_END='<svg viewBox="0 0 24 24"><path d="M3 14.5c5-4.6 13-4.6 18 0l-2.4 2.6-3.6-1.6v-2.6a12 12 0 0 0-6 0v2.6l-3.6 1.6z" fill="#0F2A20"/></svg>';
    window.NFilm4=Film(filmM,small({
      name:'meeting the expert', dur:9000, still:6200,
      alt:'A short film of the meeting. '+XB.n+' accepts the request and picks '+TS[pick]+' from the three times. Contact details are shared, and the video call opens.',
      html:()=>'<div class="sf">'+
        '<div class="mt-a"><div class="mt-top"><small>Your requests</small><span class="mt-pill">Accepted</span></div>'+
          '<div class="mt-who"><span class="av">'+esc(ini(XB.n))+pic(XB.n)+'</span><b>'+esc(XB.n)+'</b><span>Accepted your request for a call</span></div>'+
          '<ul class="mt-ts">'+TS.map((x,i)=>'<li class="t'+i+'">'+x+(i===pick?'<em>'+TICK+'Picked</em>':'')+'</li>').join('')+'</ul>'+
          '<div class="mt-cd">Contact details are now shared with both of you.</div>'+
          '<div class="mt-go">Join video call</div></div>'+
        '<div class="mt-call"><span class="hd">Call with '+esc(XB.n)+'</span><span class="tm">00:00</span>'+
          '<div class="big"><span class="av">'+esc(ini(XB.n))+pic(XB.n)+'<i class="ring"></i></span><span class="nm">'+esc(XB.n)+'</span></div>'+
          '<div class="me"><span class="av">'+esc(ini(per.name))+'</span></div>'+
          '<div class="ctl"><span>'+I_MIC+'</span><span>'+I_CAM+'</span><span class="end">'+I_END+'</span></div></div>'+
      '</div>',
      measure(r,W,H){ const g=s=>filmM.querySelector(s); const go=r(g('.mt-go'));
        return {go, f:still(W,H), p:{start:{x:W*.82,y:H*.4}, go:at(go,.62,.55), rest:{x:W*.3,y:H*.55}}}; },
      cur:[[0,'start'],[300,'start'],[2300,'start'],[3000,'go'],[3600,'go'],[4400,'rest']],
      clicks:[3100],
      draw(t,M){ const g=s=>filmM.querySelector(s);
        const pk=seg(t,900,1200,E.out);
        filmM.querySelectorAll('.mt-ts li').forEach((li,i)=>{ if(i===pick){ li.style.background=pk>.5?'#D9480F':''; li.style.color=pk>.5?'#fff':''; li.style.boxShadow='inset 0 0 0 2px '+(pk>.5?'#0F2A20':'rgba(15,42,32,.16)'); li.style.transform='scale('+(1+Math.sin(Math.PI*pk)*.03).toFixed(4)+')'; li.querySelector('em').style.opacity=pk; }
          else li.style.opacity=(1-.55*pk).toFixed(2); });
        g('.mt-cd').style.opacity=seg(t,1600,1900);
        g('.mt-go').style.transform='scale('+press(t,3100)+')';
        // the call grows out of the button
        const cp=seg(t,3200,3800,E.out), b=M.go, W=400, H=360;
        const ins=[b.y*(1-cp), (W-b.x-b.w)*(1-cp), (H-b.y-b.h)*(1-cp), b.x*(1-cp)].map(v=>v.toFixed(1)+'px').join(' ');
        const call=g('.mt-call'); call.style.opacity=t>=3200?1:0; call.style.clipPath='inset('+ins+' round '+(12+14*cp).toFixed(1)+'px)';
        const ci=seg(t,3600,3900); call.querySelectorAll('.hd,.tm,.big,.me,.ctl').forEach(el=>el.style.opacity=ci);
        const sec=Math.max(0,Math.floor((t-3800)/1000*7)); g('.mt-call .tm').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
        const sp=t>4000?Math.max(0,Math.sin((t-4000)/260)):0; g('.mt-call .ring').style.opacity=(sp*.9).toFixed(2); g('.mt-call .ring').style.transform='scale('+(1+sp*.06).toFixed(3)+')';
      }
    }));
  }

  // Donate: the expert presses Send, you donate on the charity's own page, and the tracker fills in
  const filmD=document.getElementById('film-donate');
  if(filmD&&XB&&!filmD.dataset.reel){
    const ref='GW-R7';
    window.NFilm5=Film(filmD,small({
      name:'donating to the charity', dur:9600, still:7200,
      alt:'A short film of the donation. '+first(XB.n)+' presses Send after the call. You donate £'+amtX+' to '+XB.ch+' on the charity\'s own page with reference '+ref+', and the tracker shows the receipt saved for your reporting.',
      html:()=>'<div class="sf">'+
        '<div class="dn-a"><small>After your call with '+esc(XB.n)+'</small><div class="ttl" style="position:static">'+esc(first(XB.n))+' pressed Send</div>'+
          '<p>Please donate <b>£'+amtX+'</b> to '+esc(XB.ch)+'. Use your reference so the charity can match it.</p>'+
          '<div class="dn-ref"><span>Your reference</span><b>'+ref+'</b></div>'+
          '<div class="dn-go">Donate on the charity\'s page</div></div>'+
        '<div class="dn-b"><div class="hd"><small>The charity\'s own donation page</small><b>'+esc(XB.ch)+'</b></div>'+
          '<div class="bd"><div class="f"><small>Amount</small><div>£'+amtX+'</div></div>'+
          '<div class="f"><small>Reference</small><div class="rf"><span class="rx"></span></div></div>'+
          '<div class="pay">Donate £'+amtX+'<span class="ty">'+TICK+'Thank you</span></div></div></div>'+
        '<div class="dn-c"><div class="ttl">Donation tracker</div><ul class="dn-tr">'+
          '<li class="s0"><i>'+TICK+'</i><div>'+esc(first(XB.n))+' pressed Send<span>After your call</span></div></li>'+
          '<li class="s1"><i>'+TICK+'</i><div>You donated £'+amtX+'<span>Reference '+ref+'</span></div></li>'+
          '<li class="s2"><i>'+TICK+'</i><div>Receipt saved<span>Ready for your reporting</span></div></li></ul>'+
          '<div class="rc">'+TICK+'100% reached '+esc(XB.ch)+'</div></div>'+
      '</div>',
      measure(r,W,H){ const g=s=>filmD.querySelector(s); const pay=g('.pay'), dn=g('.dn-b');
        dn.style.transform='none'; const p=at(r(pay),.55,.55); dn.style.transform='';
        return {f:still(W,H), p:{start:{x:W*.82,y:H*.3}, go:at(r(g('.dn-go')),.6,.55), pay:p, rest:{x:W*.86,y:H*.92}}}; },
      cur:[[0,'start'],[300,'start'],[700,'start'],[1500,'go'],[1700,'go'],[2600,'pay'],[3700,'pay'],[4500,'rest']],
      clicks:[1600,3600],
      draw(t){ const g=s=>filmD.querySelector(s);
        g('.dn-go').style.transform='scale('+press(t,1600)+')';
        const sl=seg(t,1700,2250,E.out); g('.dn-b').style.transform='translateX('+((1-sl)*100).toFixed(2)+'%)';
        g('.rx').textContent=ref.slice(0,Math.max(0,Math.min(ref.length,Math.floor((t-2350)/70))));
        g('.pay').style.transform='scale('+press(t,3600)+')';
        g('.ty').style.opacity=seg(t,3700,3950,E.out);
        const cp=seg(t,4700,5100,E.out); const c=g('.dn-c'); c.style.opacity=cp; c.style.transform='translateY('+((1-cp)*8).toFixed(1)+'px)';
        [5200,5550,5900].forEach((a,i)=>{ const li=g('.dn-tr .s'+i), p=seg(t,a,a+260,E.out); li.querySelector('svg').style.opacity=p;
          li.querySelector('i').style.background=p>.5?'#D9480F':'#fff'; li.querySelector('i').style.color=p>.5?'#fff':''; li.querySelector('i').style.transform='scale('+(1+Math.sin(Math.PI*p)*.12).toFixed(3)+')'; });
        g('.dn-c .rc').style.opacity=seg(t,6250,6600);
      }
    }));
  }
})();
