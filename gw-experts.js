// Shared expert helpers for the rebuilt results page (find.html) and full profile (expert.html), 6 Dec 2026.
// Profile extras approved 4 Dec: reply time, "Active this week", an optional intro video, similar experts.
// Sample data: until real reply times and sign-ins exist, reply time and activity come from the expert's id,
// so they stay the same on every visit (PENDING: Luke to confirm the real rules).
(function(){
  const DS=window.DS, esc=NCard.esc;
  const hsh=x=>{ let v=0; for(const c of String(x)) v=(v*31+c.charCodeAt(0))>>>0; return v; };
  const REPLY=['within a few hours','within a day','within a day','within 2 days'];
  const VIDEO=['Catherine Lowe','Helen Okonjo-Price','Siobhan Kerr','Tom Achterberg'];
  const PHOTO={Finance:'finance',Energy:'energy',Shipping:'shipping',Food:'food',Health:'health',Technology:'technology',Manufacturing:'manufacturing',Property:'property',Consumer:'retail',Media:'media',Environment:'environment',Government:'government',Law:'law',Education:'education',Charities:'charities'};
  const LINE={call:'A conversation by phone or video',advisory:'A few hours a month of ongoing advice',mentorship:'A programme of 4–6 sessions over about 3 months',talk:'A talk, a panel or judging at your event',workshop:'A hands-on half day with your team'};
  const I={
    heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z" fill="currentColor"/></svg>',
    clock:'<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pin:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="8" r="2.2" fill="currentColor"/></svg>',
    save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const live=()=>DS.get().experts.filter(e=>e.status==='live');
  const X={
    I, LINE, live,
    reply:e=>'Usually replies '+(e.reply||REPLY[hsh(e.id)%REPLY.length]),
    active:e=>e.active!=null?!!e.active:hsh(e.id+'a')%4!==3,
    video:e=>!!e.video||VIDEO.includes(e.n),
    scene:e=>'img/ind/'+(PHOTO[String(e.ind[0]||'').split(/[ ,&]/)[0]]||'charities')+'-s.jpg',
    first:n=>String(n).replace(/^(The Hon\.|Dr\.?|Sir|Dame)\s+/i,'').split(' ')[0],
    hay:e=>[e.n,e.top,e.cur,e.senior,e.loc,e.about,e.spec.join(' '),(e.skills||[]).join(' '),e.ind.join(' '),e.jobs.flat().join(' ')].join(' ').toLowerCase(),
    gives:(e,k)=>DS.offersOf(e).some(o=>o[0]===k),
    href:e=>'expert.html?id='+encodeURIComponent(e.id),
    // signed-in firms can save experts: a bookmark kept in the shared store
    firm(){ const u=DS.me(); return u&&u.role==='firm'?u.ref:null; },
    saved(id){ const f=X.firm(); return !!f&&((DS.get().saved[f]||[]).includes(id)); },
    saveBtn(e,cls){ if(!X.firm()) return ''; const on=X.saved(e.id);
      return '<button type="button" class="gx-save'+(cls?' '+cls:'')+'" data-save="'+esc(e.id)+'" aria-pressed="'+on+'">'+I.save+'<span>'+(on?'Saved':'Save')+'</span></button>'; },
    wireSave(root){ (root||document).querySelectorAll('[data-save]').forEach(b=>b.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); const id=b.dataset.save, f=X.firm(); if(!f) return;
      DS.update(s=>{ const l=s.saved[f]=s.saved[f]||[]; const k=l.indexOf(id); if(k<0) l.push(id); else l.splice(k,1); });
      const on=X.saved(id); document.querySelectorAll('[data-save="'+id+'"]').forEach(x=>{ x.setAttribute('aria-pressed',on); x.querySelector('span').textContent=on?'Saved':'Save'; }); }); },
    // similar experts: same main industry first, then other shared industries, then shared specialities
    similar(e,n){ const sp=new Set(e.spec.map(x=>x.toLowerCase()));
      return live().filter(x=>x.id!==e.id).map(x=>[x,(x.ind.includes(e.ind[0])?3:0)+x.ind.filter(t=>t!==e.ind[0]&&e.ind.includes(t)).length*2+x.spec.filter(t=>sp.has(t.toLowerCase())).length])
        .filter(([,s])=>s>0).sort((a,b)=>b[1]-a[1]).slice(0,n||3).map(([x])=>x); },
    status(e){ return '<span class="gx-st">'+(X.active(e)?'<span class="gx-act"><i aria-hidden="true"></i>Active this week</span>':'')+'<span class="gx-rt">'+I.clock+esc(X.reply(e))+'</span></span>'; },
    // portrait card used for similar experts (same look as the homepage's featured experts)
    tile(e){ const p=NCard.pick(e,['call']);
      return '<a class="fx" href="'+X.href(e)+'" data-x="'+esc(e.id)+'">'+NCard.photo(e,'fx-ph')+
        '<span class="fx-b"><b>'+esc(e.n)+'</b><span class="fx-r">'+esc(NCard.senior(e))+'</span>'+
        '<span class="fx-k">'+NCard.skills(e).map(esc).join(' · ')+'</span>'+
        '<span class="fx-c">'+I.heart+esc(e.ch)+'</span>'+
        '<span class="fx-d">Suggested donation <b>'+esc(DS.donText(p[0],p[1]))+'</b></span></span></a>'; },
    // signed-out visitors see cards; clicking one opens the "create a firm account" prompt (approved 30 Oct)
    wireOpen(root){ (root||document).querySelectorAll('a[data-x]').forEach(a=>a.addEventListener('click',ev=>{
      if(window.DapperFirm&&DapperFirm.canView()) return; ev.preventDefault(); window.NestorlyOpen&&NestorlyOpen(a.dataset.x,a); })); }
  };
  window.GX=X;
})();
