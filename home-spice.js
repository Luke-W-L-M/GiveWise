// Homepage hero extras (6 Dec 2026, Luke: "spice it up"). Three small things, one after another, once per visit:
//   1. a hand-drawn line draws itself under "Every donation" as the hero settles;
//   2. four facts under the search bar: live experts, then demo outcomes (charities funded, hours of advice, £ donated);
//   3. the search bar's placeholder types example searches, so people see what they can look for.
// With reduced motion, the line is simply there and the placeholder stays still.
(function(){
  const hero=document.querySelector('.hero'); if(!hero) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. the underline: one pen stroke, slightly uneven, under the orange words
  const pop=hero.querySelector('h1 .pop');
  if(pop){
    pop.classList.add('pen');
    pop.insertAdjacentHTML('beforeend','<svg class="pen-l" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13 C 60 7, 120 6, 180 9 S 270 14, 296 6" pathLength="1"/></svg>');
  }

  // 2. four facts under the search bar, in the style of the four labels further down the page (the yellow sticker
  //    was tried first and dropped the same day). The expert count is live from the store. The other three are
  //    made-up demo outcomes Luke asked for on 6 Dec 2026 (charities funded, hours of advice, money donated), kept
  //    consistent with each other. On the live site all four come from the database.
  const DEMO={charities:21,hours:1140,donated:148600};
  const form=document.getElementById('hsearch');
  if(form&&window.DS){
    const live=DS.get().experts.filter(e=>e.status==='live');
    const I={
      ppl:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M2.8 20c.6-3.6 3.2-5.6 6.2-5.6s5.6 2 6.2 5.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M15.5 4.8a3.4 3.4 0 0 1 0 6.4M18 14.6c1.8.7 3 2.5 3.3 5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
      home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5 12 4l8.5 6.5M6 9v10.5h12V9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 17.2s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z" fill="currentColor"/></svg>',
      clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.9c0 5.9-8 10.6-8 10.6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>'};
    const facts=[[I.ppl,live.length,'',live.length===1?'expert':'experts'],[I.home,DEMO.charities,'','charities funded'],[I.clock,DEMO.hours,'','hours of advice'],[I.heart,DEMO.donated,'£','donated to charity']];
    // big figures, so people notice them; each counts up once from zero as the hero settles
    form.insertAdjacentHTML('afterend','<ul class="hfacts" aria-label="GiveWise so far">'+facts.map(f=>'<li><b data-n="'+f[1]+'" data-p="'+f[2]+'">'+f[2]+f[1].toLocaleString('en-GB')+'</b><span>'+f[0]+f[3]+'</span></li>').join('')+'</ul>');
    if(!still){
      const bs=[...document.querySelectorAll('.hfacts b')], fmt=(b,v)=>b.textContent=b.dataset.p+Math.round(v).toLocaleString('en-GB');
      bs.forEach(b=>fmt(b,0));
      setTimeout(()=>{ const t0=performance.now(), D=1100;
        (function tick(now){ const k=Math.max(0,Math.min(1,(now-t0)/D)), e=1-Math.pow(1-k,3); bs.forEach(b=>fmt(b,+b.dataset.n*e)); if(k<1) requestAnimationFrame(tick); })(t0); },1200);
    }
  }

  // 3. typing search hints, only while the search bar is empty, unfocused and on screen
  const input=document.getElementById('hq'); if(!input||still) return;
  const BASE=input.getAttribute('placeholder')||'';
  const HINTS=['offshore wind','board strategy','NHS commissioning','fundraising','port investment','food safety','brand and marketing'];
  let i=0, t=null, live=true, shown=true, ready=false;
  const idle=()=>live&&shown&&!input.value&&document.activeElement!==input;
  function type(word,n){ if(!idle()) return rest();
    input.setAttribute('placeholder','Try “'+word.slice(0,n)+(n<word.length?'':'”'));
    if(n<word.length) t=setTimeout(()=>type(word,n+1),70+Math.random()*50);
    else t=setTimeout(()=>wipe(word,word.length),1800); }
  function wipe(word,n){ if(!idle()) return rest();
    input.setAttribute('placeholder','Try “'+word.slice(0,n));
    if(n>0) t=setTimeout(()=>wipe(word,n-1),28);
    else { i=(i+1)%HINTS.length; t=setTimeout(()=>type(HINTS[i],1),350); } }
  function rest(){ clearTimeout(t); t=null; input.setAttribute('placeholder',BASE); }
  function go(){ if(!ready||t||!idle()) return; t=setTimeout(()=>type(HINTS[i],1),900); }
  input.addEventListener('focus',rest); input.addEventListener('input',rest); input.addEventListener('blur',()=>setTimeout(go,400));
  if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>{ shown=e.isIntersecting; if(shown) go(); else rest(); })).observe(input);
  document.addEventListener('visibilitychange',()=>{ live=!document.hidden; if(live) go(); else rest(); });
  setTimeout(()=>{ ready=true; go(); },1000); // starts about 1.9s in (1s wait, then 0.9s), after the hero has come in and the line has drawn
})();
