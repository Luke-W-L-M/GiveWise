// Search drop-down (6 Dec 2026, Luke: sectors and roles in one place, under the search bar, instead of two homepage sections).
// Click into the search bar and a panel drops down: browse by sector (each opens its specialities) or by role.
// Typing turns it into suggestions: sectors, specialities and roles that match, with "Search for …" first.
// Later on 6 Dec: everything is a tick-on, tick-off filter, so you can choose several, then Show experts.
window.GWSearch=(function(){
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // [photo, name, filter value in the sample data (old sector names until the data is renamed), specialities, focal point]
  const F=[
    ['finance','Finance & Investment','Finance & Investment','Retail & business banking|Investment banking & mergers|Private equity|Venture capital & start-up funding|Asset & fund management|Wealth management & private banking|Family offices|Hedge funds & trading|Insurance & reinsurance|Pensions|Credit & lending|Fintech & payments|Treasury & corporate finance|Risk, regulation & compliance|Impact & ESG investing|Digital assets','50% 50%'],
    ['energy','Energy & Natural Resources','Energy & Natural Resources','Oil & gas|Offshore wind|Onshore wind & solar|Power grids & networks|Energy trading & markets|Nuclear|Hydrogen & new fuels|Battery storage|Mining & metals|Water & utilities|Energy efficiency & retrofit|Energy policy & regulation','50% 50%'],
    ['shipping','Shipping, Transport & Logistics','Shipping, Transport & Logistics','Ship operations|LNG & tanker shipping|Ship finance, sale & purchase|Ports & terminals|Freight forwarding|Rail freight|Passenger rail|Road haulage|Aviation & airports|Air cargo|Warehousing & fulfilment|Supply chain management|Last-mile delivery|Buses & public transport|Electric vehicles & charging|Customs & trade','50% 50%'],
    ['food','Food, Agriculture & Fisheries','Food, Agriculture & Fisheries','Arable farming|Livestock & dairy|Fishing|Aquaculture & seaweed|Food manufacturing|Grocery supply chains|Food safety & standards|Agritech|Horticulture|Brewing & distilling|Food & drink export|Land & estate management|Food waste','50% 50%'],
    ['health','Health & Life Sciences','Health & Life Sciences','Hospital operations|GP & primary care|NHS management & commissioning|Clinical specialists|Nursing & allied health|Mental health|Social care & care homes|Pharmaceuticals|Biotech|Medical devices|Clinical trials & regulation|Digital health|Public health|Dentistry, pharmacy & optometry|Veterinary','50% 50%'],
    ['technology','Technology & Telecoms','Technology & Telecoms','Software engineering|Product management|AI & machine learning|Data & analytics|Cybersecurity|Cloud & infrastructure|Telecoms & mobile networks|Hardware & semiconductors|Start-ups & SaaS|IT leadership|E-commerce platforms|UX & design|Digital transformation','50% 50%'],
    ['manufacturing','Manufacturing & Engineering','Manufacturing & Construction','Factory operations & lean|Automotive|Aerospace|Chemicals & materials|Electronics|Textiles & clothing production|Packaging|Industrial engineering|Quality & product safety|Procurement & sourcing|Robotics & automation|Defence manufacturing','50% 50%'],
    ['property','Property, Construction & Infrastructure','Property & Infrastructure','Housebuilding|Commercial construction|Civil engineering|Architecture|Surveying & valuation|Planning|Property development|Commercial property|Residential property & lettings|Social housing|Major infrastructure projects|Facilities management|Property investment|Health & safety on site','50% 50%'],
    ['retail','Consumer, Retail & Hospitality','Consumer, Retail & Hospitality','Shops & retail operations|Online retail|Consumer brands|Fashion & luxury|Beauty & personal care|Supermarkets & grocery|Hotels|Restaurants & cafés|Pubs & bars|Travel & tourism|Events & venues|Customer service|Franchising','50% 50%'],
    ['media','Media, Arts, Sport & Entertainment','Media, Entertainment & Games','Publishing & books|News & journalism|TV & film|Music|Radio & podcasts|Games|Advertising|Social media & creators|Theatre & performing arts|Museums, galleries & heritage|Sports clubs & governing bodies|Sport events & sponsorship','50% 50%'],
    ['environment','Environment & Sustainability','Environment & Sustainability','Net zero strategy|Carbon accounting & reporting|ESG|Forestry & woodland|Nature recovery & biodiversity|Recycling & circular economy|Waste management|Rivers & water quality|Marine & coastal conservation|Climate adaptation|Sustainable supply chains|Environmental permits & law','50% 50%'],
    ['government','Government, Policy & Defence','Government, Policy & Defence','Civil service|Local councils|Policy & public affairs|Regulators|International development|Diplomacy|Defence|Security & resilience|Police & justice|Emergency services|Public procurement|Politics & elections','50% 50%'],
    ['law','Law & Professional Services','Law & Professional Services','Corporate law|Commercial contracts|Employment law|Property law|Disputes & litigation|Intellectual property|Data protection|Accounting & audit|Tax|Management consulting|Insolvency & restructuring|Recruitment & executive search|HR consulting','50% 40%'],
    ['education','Education','Education, Charities & Social Impact','Schools & academy trusts|Universities & research|Colleges & apprenticeships|Early years|Special educational needs|Adult learning & skills|Exams & assessment|EdTech','50% 50%'],
    ['charities','Charities & Social Impact','Education, Charities & Social Impact','Charity leadership & trustees|Fundraising|Grant-making & trusts|Volunteering|Social enterprise|Community groups|Youth work|Housing & homelessness|Campaigning|Measuring impact','50% 50%']
  ];
  const ROLES=['Leadership & boards','Strategy','Marketing & brand','Sales & business development','People & HR','Operations','Finance leadership','Technology leadership','Communications & PR','Fundraising'];
  const GO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const LENS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const TICK='<i class="sd-bx" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  // 6 Dec 2026 (Luke): pick several things at once, like a filter. Sectors and specialities widen the list (an expert in
  // any of them); roles, if any are picked, then narrow it (one of those roles too).
  const SEC=F.map(f=>f[1]), filtOf=n=>(F.find(f=>f[1]===n)||[])[2];
  const STOP=new Set(['and','the','for','with','from','new']);
  const stems=t=>t.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2&&!STOP.has(w)).map(w=>w.slice(0,5));
  const hay=e=>[e.n,e.top,e.cur,e.senior,e.loc,e.about,(e.spec||[]).join(' '),(e.skills||[]).join(' '),(e.ind||[]).join(' '),(e.jobs||[]).flat().join(' ')].join(' ').toLowerCase();
  // a speciality or role counts when its full name, or at least half of its main words, appear in the expert's profile
  function hits(h,t){ if(h.includes(t.toLowerCase())) return true; const s=stems(t); return !!s.length&&s.filter(w=>h.includes(w)).length>=Math.ceil(s.length/2); }
  function match(e,sel){ const h=hay(e), role=sel.tag.filter(t=>ROLES.includes(t)), field=sel.tag.filter(t=>!ROLES.includes(t));
    const inField=(!sel.sec.length&&!field.length)||sel.sec.some(n=>(e.ind||[]).includes(filtOf(n)))||field.some(t=>hits(h,t));
    return inField&&(!role.length||role.some(t=>hits(h,t))); }
  const blank=()=>({sec:[],tag:[]});
  function parse(p){ const sel=blank();
    p.getAll('sec').forEach(n=>{ if(SEC.includes(n)&&!sel.sec.includes(n)) sel.sec.push(n); });
    p.getAll('ind').forEach(v=>F.forEach(f=>{ if(f[2]===v&&!sel.sec.includes(f[1])) sel.sec.push(f[1]); })); // older links
    p.getAll('tag').forEach(t=>{ t=String(t).slice(0,80).trim(); if(t&&!sel.tag.includes(t)) sel.tag.push(t); });
    return sel; }
  function query(sel,q){ const u=new URLSearchParams(); if(q) u.set('q',q); sel.sec.forEach(n=>u.append('sec',n)); sel.tag.forEach(t=>u.append('tag',t)); return u.toString(); }
  const url=(sel,q)=>{ const s=query(sel,q); return 'find.html'+(s?'?'+s:''); };
  const live=()=>window.DS?DS.get().experts.filter(e=>e.status==='live'):[];

  // opts: sel (starting choices), onApply(sel,q) to filter in place (Find an expert); otherwise Search opens Find an expert
  function attach(form,input,opts){
    opts=opts||{};
    const pid=(input.id||'q')+'-drop';
    const P=document.createElement('div'); P.className='sd'; P.id=pid; P.hidden=true;
    P.setAttribute('role','region'); P.setAttribute('aria-label','Browse and filter experts');
    form.classList.add('sd-host'); form.appendChild(P);
    input.setAttribute('aria-controls',pid); input.setAttribute('aria-expanded','false');
    let tab='sector', open=-1, sel=opts.sel?{sec:opts.sel.sec.slice(),tag:opts.sel.tag.slice()}:blank();
    const n=()=>sel.sec.length+sel.tag.length;
    const on=(g,v)=>sel[g].includes(v);
    function flip(g,v){ const a=sel[g], i=a.indexOf(v); i<0?a.push(v):a.splice(i,1); }
    const tg=(g,v,label,cls)=>'<button type="button" class="'+(cls||'sd-t')+'" data-g="'+g+'" data-v="'+esc(v)+'" aria-pressed="'+on(g,v)+'"><span>'+label+'</span>'+TICK+'</button>';

    const tabs=()=>'<div class="sd-tabs" role="group" aria-label="Browse by"><button type="button" data-tab="sector" aria-pressed="'+(tab==='sector')+'">By sector</button><button type="button" data-tab="role" aria-pressed="'+(tab==='role')+'">By role</button></div>';
    const picked=()=>n()||input.value.trim()?'':'<p class="sd-hint">Pick as many as you like.</p>';
    function browse(){
      if(tab==='role') return '<ul class="sd-roles">'+ROLES.map(r=>'<li>'+tg('tag',r,esc(r))+'</li>').join('')+'</ul>';
      if(open>=0){ const [k,name,,sp]=F[open];
        return '<div class="sd-sp"><div class="sd-sph"><button type="button" class="sd-back" data-back>'+BACK+'All sectors</button></div>'+
          '<p class="sd-k"><img src="img/ind/'+k+'-s.jpg" alt="">'+esc(name)+'</p>'+
          '<ul class="sd-chips"><li>'+tg('sec',name,'All of '+esc(name),'sd-t sd-whole')+'</li>'+sp.split('|').map(t=>'<li>'+tg('tag',t,esc(t))+'</li>').join('')+'</ul></div>'; }
      return '<ul class="sd-sec">'+F.map(([k,name,,sp,fp],i)=>{ const c=sp.split('|').filter(t=>on('tag',t)).length;
        return '<li><button type="button" class="sd-op" data-sec="'+i+'"><img src="img/ind/'+k+'-s.jpg" alt="" loading="lazy" style="object-position:'+fp+'">'+
        '<span><b>'+esc(name)+'</b><small'+(c?' class="on"':'')+'>'+(c?c+' picked':sp.split('|').length+' specialities')+GO+'</small></span></button>'+
        '<button type="button" class="sd-tk" data-g="sec" data-v="'+esc(name)+'" aria-pressed="'+on('sec',name)+'" aria-label="All of '+esc(name)+'">'+TICK+'</button></li>'; }).join('')+'</ul>';
    }
    function suggest(v){
      const w=v.toLowerCase(), hs=[];
      F.forEach(([k,name,filt,sp])=>{ if(name.toLowerCase().includes(w)) hs.push(['sec',name,'Sector']);
        sp.split('|').forEach(t=>{ if(t.toLowerCase().includes(w)) hs.push(['tag',t,name]); }); });
      ROLES.forEach(r=>{ if(r.toLowerCase().includes(w)) hs.push(['tag',r,'Role']); });
      const mark=t=>{ const i=t.toLowerCase().indexOf(w); return i<0?esc(t):esc(t.slice(0,i))+'<b>'+esc(t.slice(i,i+w.length))+'</b>'+esc(t.slice(i+w.length)); };
      return '<ul class="sd-sug"><li><button type="button" class="sd-go" data-apply>'+LENS+'<span>Search for “'+esc(v)+'”</span></button></li>'+
        hs.slice(0,8).map(h=>'<li>'+tg(h[0],h[1],'<span>'+mark(h[1])+'</span><small>'+esc(h[2])+'</small>','sd-t sd-s')+'</li>').join('')+'</ul>';
    }
    function foot(){ const c=live().filter(e=>match(e,sel)).length;
      return '<div class="sd-foot">'+(n()?'<span class="sd-n">'+n()+' chosen</span><button type="button" class="sd-clr" data-clear>Clear</button>':'')+
        '<button type="button" class="hb sd-show" data-apply>'+(n()?(c?'Show '+c+(c===1?' expert':' experts'):'No experts match yet'):(input.value.trim()?'Search':'Show all experts'))+GO+'</button></div>'; }
    function draw(keep){
      const v=input.value.trim(), b=P.querySelector('.sd-body'), top=b?b.scrollTop:0, a=document.activeElement, k=P.contains(a)&&a.dataset?(a.dataset.g?a.dataset.g+'|'+a.dataset.v:a.dataset.tab||a.dataset.sec&&'s'+a.dataset.sec||null):null;
      P.innerHTML=(v?'':tabs())+picked()+'<div class="sd-body">'+(v?suggest(v):browse())+'</div>'+foot();
      P.classList.toggle('typing',!!v);
      const nb=P.querySelector('.sd-body'); if(keep) nb.scrollTop=top;
      if(keep&&k){ const [g,val]=k.split('|'); const t=val!=null?[...P.querySelectorAll('.sd-body [data-g="'+g+'"]')].find(x=>x.dataset.v===val):P.querySelector('[data-tab="'+k+'"]'); (t||input).focus({preventScroll:true}); }
    }
    function show(){ if(!P.hidden) return; draw(); P.hidden=false; input.setAttribute('aria-expanded','true'); requestAnimationFrame(()=>P.classList.add('in'));
      // bring the whole panel into view, without scrolling the search bar under the top bar
      const r=P.getBoundingClientRect(), h=document.getElementById('site-head'), room=form.getBoundingClientRect().top-((h&&h.offsetHeight)||64)-16;
      if(r.bottom>innerHeight-16&&room>0) scrollBy({top:Math.min(r.bottom-innerHeight+24,room),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }
    function hide(){ if(P.hidden) return; P.hidden=true; P.classList.remove('in'); input.setAttribute('aria-expanded','false'); open=-1; }
    function apply(){ const v=input.value.trim();
      if(opts.onApply){ hide(); opts.onApply({sec:sel.sec.slice(),tag:sel.tag.slice()},v); }
      else location.href=url(sel,v); }
    input.addEventListener('focus',show); input.addEventListener('click',show);
    input.addEventListener('input',()=>{ show(); draw(); });
    form.addEventListener('submit',e=>{ e.preventDefault(); apply(); });
    P.addEventListener('mousedown',e=>{ if(e.target.closest('button')) e.preventDefault(); }); // keep focus where it is when switching views
    P.addEventListener('click',e=>{
      const t=e.target.closest('[data-tab]'), s=e.target.closest('[data-sec]'), bk=e.target.closest('[data-back]'), x=e.target.closest('[data-g]');
      if(e.target.closest('[data-apply]')) return apply();
      if(e.target.closest('[data-clear]')){ sel=blank(); draw(true); input.focus({preventScroll:true}); return; }
      if(x){ flip(x.dataset.g,x.dataset.v); draw(true); }
      else if(t){ tab=t.dataset.tab; open=-1; draw(); P.querySelector('[data-tab="'+tab+'"]').focus(); }
      else if(s){ open=+s.dataset.sec; draw(); const f=P.querySelector('.sd-chips button'); f&&f.focus({preventScroll:true}); }
      else if(bk){ const was=open; open=-1; draw(); const b=P.querySelector('[data-sec="'+was+'"]'); b&&b.focus(); }
    });
    // the arrow keys move through the options; Escape closes and returns to the search bar
    const items=()=>[...P.querySelectorAll('a,button:not([hidden])')];
    form.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!P.hidden){ hide(); input.focus(); return; }
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return;
      if(P.hidden){ if(e.key==='ArrowDown'&&e.target===input){ show(); } else return; }
      const L=items(), i=L.indexOf(document.activeElement); e.preventDefault();
      if(e.key==='ArrowDown') (L[i+1]||L[0]).focus();
      else if(i<=0) input.focus(); else L[i-1].focus();
    });
    document.addEventListener('pointerdown',e=>{ if(!form.contains(e.target)) hide(); });
    form.addEventListener('focusout',e=>{ if(e.relatedTarget&&!form.contains(e.relatedTarget)) hide(); });
    return { set(s){ sel={sec:s.sec.slice(),tag:s.tag.slice()}; if(!P.hidden) draw(true); }, hide };
  }
  return {F,ROLES,attach,match,parse,query,url};
})();
