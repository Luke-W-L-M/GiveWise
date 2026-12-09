// Homepage "Four steps" as one pinned panel (6 Dec 2026, Luke: condense the four steps and make them feel smoother).
// Wide screens: the panel sticks below the top bar while you scroll through it. The steps build up on the left, one at a
// time, and the film frame on the right swaps to that step's film, which starts from the beginning. The page settles on
// each step (scroll snap "proximity", so it never fights a trackpad), and the step titles can be clicked.
// Phones and narrow windows keep the four stacked cards, each with its own film.
(function(){
  const sec=document.querySelector('.how'), track=document.getElementById('how-track');
  if(!sec||!track) return;
  const pin=track.querySelector('.how-pin'), lis=[...pin.querySelectorAll('.st')];
  const films=lis.map(li=>li.querySelector('.film'));
  const api=()=>[window.NFilm1,window.NFilm2,window.NFilm4,window.NFilm5];
  // 6 Dec 2026 (Luke): the panel turns a deeper, brighter green at each step, like a green light being pushed up
  const TONE=['#86EDA2','#66E18B','#49D57B','#2FC86E']; // 8 Dec (Luke): vibrant greens, lighter to deeper
  const WIDE=matchMedia('(min-width: 961px) and (min-height: 600px)');
  let on=false, cur=-1, seen=false, stage=null, snaps=[];
  const top=()=>{ const h=document.getElementById('site-head'); return (h?h.offsetHeight:64)+16; };
  const stepH=()=>innerHeight*.7;

  function setTop(){ const t=top(); sec.style.setProperty('--how-top',t+'px'); document.documentElement.style.scrollPaddingTop=on?t+'px':''; }
  function pick(i,force){
    if(i===cur&&!force) return; cur=i;
    pin.style.setProperty('--tone',TONE[i]);
    lis.forEach((li,k)=>{ li.classList.toggle('is-on',k===i); li.classList.toggle('is-past',k<i); li.classList.toggle('is-next',k>i); });
    films.forEach((f,k)=>f&&f.classList.toggle('on',k===i));
    const A=api(); A.forEach((a,k)=>{ if(a&&k!==i) a.pause(); });
    if(seen&&A[i]) A[i].play();
  }
  function onScroll(){
    if(!on) return;
    const y=top()-track.getBoundingClientRect().top;
    pick(Math.max(0,Math.min(3,Math.round(y/stepH()))));
  }
  function enter(){
    if(on) return; on=true;
    stage=document.createElement('div'); stage.className='how-stage';
    films.forEach(f=>f&&stage.appendChild(f));
    pin.appendChild(stage);
    snaps=[0,1,2,3].map(i=>{ const s=document.createElement('i'); s.className='how-snap'; s.setAttribute('aria-hidden','true'); s.style.top='calc('+i+' * 70vh)'; track.appendChild(s); return s; });
    sec.classList.add('pinned'); document.documentElement.classList.add('how-snapping');
    lis.forEach((li,i)=>{ const h=li.querySelector('h3'); h.tabIndex=0; h.setAttribute('role','button'); h.dataset.go=i; });
    setTop(); cur=-1; onScroll();
  }
  function leave(){
    if(!on) return; on=false;
    films.forEach((f,i)=>{ if(f){ f.classList.remove('on'); lis[i].appendChild(f); } });
    if(stage) stage.remove(); snaps.forEach(s=>s.remove()); snaps=[];
    sec.classList.remove('pinned'); document.documentElement.classList.remove('how-snapping'); document.documentElement.style.scrollPaddingTop='';
    lis.forEach(li=>{ li.classList.remove('is-on','is-past','is-next'); const h=li.querySelector('h3'); h.removeAttribute('tabindex'); h.removeAttribute('role'); delete h.dataset.go; });
    pin.style.removeProperty('--tone'); api().forEach(a=>a&&a.pause()); cur=-1;
  }
  const mode=()=>WIDE.matches?enter():leave();
  // a step title takes you to that step
  function go(i){ const y=scrollY+track.getBoundingClientRect().top-top()+i*stepH(); scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }
  pin.addEventListener('click',e=>{ const h=e.target.closest('[data-go]'); if(h&&on) go(+h.dataset.go); });
  pin.addEventListener('keydown',e=>{ const h=e.target.closest('[data-go]'); if(h&&on&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); go(+h.dataset.go); } });
  // the film only plays while the panel is on screen
  if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>{ seen=e.isIntersecting;
    if(!on) return; const A=api(); if(!seen) A.forEach(a=>a&&a.pause()); else if(A[cur]) A[cur].play(); }),{threshold:.3}).observe(pin);
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{ if(on){ setTop(); onScroll(); } });
  WIDE.addEventListener?WIDE.addEventListener('change',mode):WIDE.addListener(mode);
  mode();
})();
