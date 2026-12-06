// Homepage featured experts (4 Dec 2026). The fields and roles that used to be here moved into the search drop-down
// under the hero search bar on 6 Dec 2026 (gw-search.js).
(function(){
  if(!window.DS) return;
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // a few featured experts, big photos first; their portraits load from images/experts/ once they exist
  const fl=document.getElementById('feat');
  if(fl&&window.NCard){
    const E=DS.get().experts.filter(e=>e.status==='live');
    const want=['Catherine Lowe','Helen Okonjo-Price','Siobhan Kerr','Tom Achterberg'];
    const xs=want.map(n=>E.find(e=>e.n===n)).filter(Boolean);
    E.forEach(e=>{ if(xs.length<4&&!xs.includes(e)) xs.push(e); });
    fl.innerHTML=xs.slice(0,4).map(e=>{ const p=NCard.pick(e,['call']);
      return '<li><button type="button" class="fx" data-x="'+esc(e.id)+'" aria-label="'+esc(e.n+', '+NCard.senior(e))+'">'+NCard.photo(e,'fx-ph')+
        '<span class="fx-b"><b>'+esc(e.n)+'</b><span class="fx-r">'+esc(NCard.senior(e))+'</span>'+
        '<span class="fx-k">'+NCard.skills(e).map(esc).join(' · ')+'</span>'+
        '<span class="fx-c"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z" fill="currentColor"/></svg>'+esc(e.ch)+'</span>'+
        '<span class="fx-d">Suggested donation <b>'+esc(DS.donText(p[0],p[1]))+'</b></span></span></button></li>'; }).join('');
    fl.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>window.NestorlyOpen&&NestorlyOpen(b.dataset.x,b)));
  }
})();
