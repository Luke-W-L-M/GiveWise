// Homepage featured experts (4 Dec 2026). The fields and roles that used to be here moved into the search drop-down
// under the hero search bar on 6 Dec 2026 (gw-search.js).
(function(){
  if(!window.DS) return;
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // a few featured experts, big photos first; their portraits load from images/experts/ once they exist
  // 8 Dec 2026 (Luke: "pretty boring"; the point is every sector): "Experts in every sector". A row of sector chips swaps the
  // four cards to that sector's experts; "Featured" is the hand-picked four. Sectors and counts come from the store.
  const fl=document.getElementById('feat'), chips=document.getElementById('fs-chips'), more=document.getElementById('fs-more');
  if(fl&&window.NCard){
    const E=DS.get().experts.filter(e=>e.status==='live');
    const want=['Catherine Lowe','Helen Okonjo-Price','Siobhan Kerr','Tom Achterberg'];
    const feat=want.map(n=>E.find(e=>e.n===n)).filter(Boolean);
    E.forEach(e=>{ if(feat.length<4&&!feat.includes(e)) feat.push(e); });
    const SHORT={'Finance & Investment':'Finance','Consumer, Retail & Hospitality':'Retail & hospitality','Food, Agriculture & Fisheries':'Food & farming',
      'Energy & Natural Resources':'Energy','Shipping, Transport & Logistics':'Shipping & transport','Environment & Sustainability':'Environment',
      'Property & Infrastructure':'Property','Law & Professional Services':'Law','Health & Life Sciences':'Health','Media, Entertainment & Games':'Media','Technology & Telecoms':'Technology'};
    const by={}; E.forEach(e=>(e.ind||[]).forEach(s=>(by[s]=by[s]||[]).push(e)));
    const secs=Object.keys(by).sort((a,b)=>by[b].length-by[a].length||a.localeCompare(b));
    const card=e=>{ const p=NCard.pick(e,['call']);
      return '<li><button type="button" class="fx" data-x="'+esc(e.id)+'" aria-label="'+esc(e.n+', '+NCard.senior(e))+'">'+NCard.photo(e,'fx-ph')+
        '<span class="fx-b"><b>'+esc(e.n)+'</b><span class="fx-r">'+esc(NCard.senior(e))+'</span>'+
        '<span class="fx-k">'+NCard.skills(e).map(esc).join(' · ')+'</span>'+
        '<span class="fx-c"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z" fill="currentColor"/></svg>'+esc(e.ch)+'</span>'+
        '<span class="fx-d">Suggested donation <b>'+esc(DS.donText(p[0],p[1]))+'</b></span></span></button></li>'; };
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 9 Dec 2026 (Luke): every expert in the sector is in the row; arrows scroll through them one card at a time,
    // so there's no need to go to Find an expert to see the rest. The arrows show only when the row overflows.
    const nav=document.getElementById('fs-nav'), prev=document.getElementById('fs-prev'), next=document.getElementById('fs-next');
    function arrows(){ const over=fl.scrollWidth>fl.clientWidth+2; nav.hidden=!over;
      prev.disabled=fl.scrollLeft<=2; next.disabled=fl.scrollLeft+fl.clientWidth>=fl.scrollWidth-2; }
    const step=dir=>{ const li=fl.querySelector('li'); if(!li) return; const gap=parseFloat(getComputedStyle(fl).columnGap)||0;
      fl.scrollBy({left:dir*(li.getBoundingClientRect().width+gap),behavior:still?'auto':'smooth'}); };
    prev.addEventListener('click',()=>step(-1)); next.addEventListener('click',()=>step(1));
    let raf=0; fl.addEventListener('scroll',()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(arrows); },{passive:true});
    addEventListener('resize',arrows);
    function show(sec){
      const xs=sec?by[sec]:feat;
      const draw=()=>{ fl.innerHTML=xs.map(card).join(''); fl.scrollLeft=0; requestAnimationFrame(arrows);
        fl.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>window.NestorlyOpen&&NestorlyOpen(b.dataset.x,b)));
        more.innerHTML=sec?xs.length+' '+(xs.length===1?'expert':'experts')+' in '+esc(SHORT[sec]||sec)+' · <a class="tl" href="find.html?sec='+encodeURIComponent(sec)+'">Search them on Find an expert</a>'
          :E.length+' experts across '+secs.length+' sectors · <a class="tl" href="find.html">Search all experts</a>';
        fl.classList.remove('fs-out'); };
      if(still||!fl.children.length){ draw(); return; }
      fl.classList.add('fs-out'); setTimeout(draw,160);
    }
    chips.innerHTML='<button type="button" class="fs-chip" aria-pressed="true" data-s="">Featured</button>'+
      secs.map(s=>'<button type="button" class="fs-chip" aria-pressed="false" data-s="'+esc(s)+'">'+esc(SHORT[s]||s)+' <span>'+by[s].length+'</span></button>').join('');
    chips.addEventListener('click',ev=>{ const b=ev.target.closest('.fs-chip'); if(!b||b.getAttribute('aria-pressed')==='true') return;
      chips.querySelectorAll('.fs-chip').forEach(c=>c.setAttribute('aria-pressed',String(c===b))); show(b.dataset.s||null); });
    show(null);
  }
})();
