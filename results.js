// Find an expert results (6 Dec 2026). Search, sector and topic filters (several at once, from the search drop-down), offer filters and a sort; every live expert in the
// shared store shows as a card with a big portrait. Anyone can search and see cards; opening a full profile needs a
// verified firm account (approved 30 Oct), so signed-out visitors get the "create a firm account" prompt instead.
(function(){
  const $=id=>document.getElementById(id), esc=NCard.esc, I=GX.I;
  const E=GX.live(), p=new URLSearchParams(location.search);

  // old links: #expert-e15 (back from firm sign-up) and ?preview=e1 (an expert checking their own profile) now open expert.html
  const back=/^#expert-([\w-]+)$/.exec(location.hash);
  if(back){ const id=/^\d+$/.test(back[1])?(E[+back[1]]||{}).id:back[1]; if(id){ location.replace('expert.html?id='+encodeURIComponent(id)); return; } }
  if(p.get('preview')){ location.replace('expert.html?id='+encodeURIComponent(p.get('preview'))+'&preview=1'); return; }

  const GS=window.GWSearch, X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  let q=p.get('q')||'', sel=GS.parse(p), offer=DS.OFFERS.some(o=>o[0]===p.get('offer'))?p.get('offer'):'', sort='match';
  $('q').value=q;
  $('offers').innerHTML=DS.OFFERS.map(([k,name])=>'<button type="button" class="rs-chip" data-o="'+k+'" aria-pressed="'+(k===offer)+'">'+esc(name)+'</button>').join('');

  const rank={'Usually replies within a few hours':0,'Usually replies within a day':1,'Usually replies within 2 days':2};
  // best match: the word in their job titles counts most, then in their skills, then anywhere in the profile
  function score(e,words){ if(!words.length) return 0; const h=GX.hay(e), ti=[e.n,e.senior,e.cur].join(' ').toLowerCase(), sk=e.spec.concat(e.skills||[]).join(' ').toLowerCase();
    return words.reduce((s,w)=>s+(ti.includes(w)?4:0)+(sk.includes(w)?2:0)+(h.includes(w)?1:0),0); }
  function card(e){
    const pk=NCard.pick(e,offer?[offer]:null), of=DS.offersOf(e), tags=[...new Set((e.skills||[]).concat(e.spec))].slice(0,4);
    return '<li class="rc"><a class="rc-a" href="'+GX.href(e)+'" data-x="'+esc(e.id)+'" aria-label="'+esc(e.n+', '+NCard.senior(e))+'"></a>'+
      NCard.photo(e,'rc-ph')+
      '<div class="rc-b">'+
        '<h2 class="rc-n">'+esc(e.n)+'</h2>'+
        '<p class="rc-r">'+esc(NCard.senior(e))+'</p>'+
        '<p class="rc-m"><span>'+I.pin+esc(e.loc)+'</span><span>'+e.yrs+' years\' experience</span></p>'+
        GX.status(e)+
        '<p class="rc-ab">'+esc(String(e.about).split(/(?<=\.)\s/).slice(0,2).join(' '))+'</p>'+
        '<ul class="rc-t">'+tags.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
      '</div>'+
      '<div class="rc-s">'+
        '<p class="rc-d"><span>Suggested donation</span><b>'+esc(DS.donText(pk[0],pk[1]))+'</b></p>'+
        '<p class="rc-o">'+of.map(x=>'<span>'+esc(DS.offerName(x[0]))+'</span>').join('')+'</p>'+
        '<p class="rc-c">'+I.heart+'<span>Donations go to <b>'+esc(e.ch)+'</b></span></p>'+
        '<div class="rc-acts"><span class="hb rc-go">View profile'+I.arrow+'</span>'+GX.saveBtn(e)+'</div>'+
      '</div></li>';
  }
  function run(push){
    const words=q.toLowerCase().split(/\s+/).filter(Boolean);
    let xs=E.filter(e=>GS.match(e,sel)&&(!offer||GX.gives(e,offer))&&words.every(w=>GX.hay(e).includes(w)));
    if(sort==='match') xs=xs.map((e,i)=>[e,score(e,words),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);
    if(sort==='reply') xs=xs.slice().sort((a,b)=>rank[GX.reply(a)]-rank[GX.reply(b)]||(GX.active(b)-GX.active(a)));
    if(sort==='yrs') xs=xs.slice().sort((a,b)=>b.yrs-a.yrs);
    const what=(q?' for “'+q+'”':'')+(offer?' offering '+DS.offerName(offer).toLowerCase():'');
    // your filters, each one removable
    const fs=sel.sec.map(v=>['sec',v]).concat(sel.tag.map(v=>['tag',v]));
    $('act').hidden=!fs.length;
    $('act').innerHTML=fs.map(([g,v])=>'<li><button type="button" data-g="'+g+'" data-v="'+esc(v)+'" aria-label="Remove '+esc(v)+'">'+esc(v)+X+'</button></li>').join('')+(fs.length>1?'<li><button type="button" class="rs-act-x" data-all>Clear filters</button></li>':'');
    $('count').textContent=(xs.length||'No')+(xs.length===1?' expert':' experts')+(what||'');
    $('list').innerHTML=xs.map(card).join('');
    $('empty').hidden=!!xs.length; $('clear').hidden=!(q||sel.sec.length||sel.tag.length||offer);
    GX.wireSave($('list')); GX.wireOpen($('list'));
    if(push){ const u=new URLSearchParams(GS.query(sel,q)); if(offer) u.set('offer',offer); history.replaceState(null,'','find.html'+(u.toString()?'?'+u:'')); }
  }
  // the search drop-down: pick sectors, specialities and roles, then Show experts (or press Search) filters this list
  const drop=GS.attach($('sform'),$('q'),{sel,onApply(s,v){ sel=s; q=v; run(true); $('count').scrollIntoView({block:'nearest'}); }});
  $('act').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.all!=null) sel={sec:[],tag:[]}; else { const a=sel[b.dataset.g]; a.splice(a.indexOf(b.dataset.v),1); }
    drop.set(sel); run(true); const f=$('act').querySelector('button'); (f||$('q')).focus(); });
  $('sort').addEventListener('change',()=>{ sort=$('sort').value; run(); });
  $('offers').addEventListener('click',e=>{ const b=e.target.closest('[data-o]'); if(!b) return; offer=offer===b.dataset.o?'':b.dataset.o;
    $('offers').querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.o===offer))); run(true); });
  const clear=()=>{ q=offer=''; sel={sec:[],tag:[]}; drop.set(sel); $('q').value=''; $('offers').querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed','false')); run(true); $('q').focus(); };
  $('clear').onclick=clear; $('clear2').onclick=clear;
  run();
})();
