// Homepage hero photos (6 Dec 2026): GLG's three-box movement, at half GLG's speed (5 s a photo; GLG is about 2.5 s).
// Replaces the 5 Dec colour-thumb version (backup in the scratchpad). Three boxes:
//   1. the main square: the only box with a photo in it;
//   2. a small square of random brand colour off the main square's bottom-right corner;
//   3. the overlap of the two, a third random colour, which is what makes the smallest box.
// Each photo: the small square drifts slowly up and left into the corner (the overlap grows). Then, in one smooth move,
// the overlap square grows from the corner to fill the main square, turning into the next photo as it grows, so it is
// already the new photo when it reaches the frame (6 Dec, Luke: the colour never fills the frame). A new small square
// in new colours slides in from outside as it lands.
// Pause button; pauses off-screen and in a hidden tab, and on hover or focus between photos (never mid-change).
// Reduced motion: no autoplay; the small square still shows the next photo when clicked, with no movement.
(function(){
  const root=document.getElementById('hero-ph'); if(!root) return;
  const RM=matchMedia('(prefers-reduced-motion: reduce)');
  const P=['finance','shipping','health','energy','retail','technology'].map(k=>'img/ind/'+k+'.jpg')
    .concat(['food','environment','manufacturing','charities'].map(k=>'img/ind/'+k+'-s.jpg'));
  // timeline in ms: drift, then one continuous grow that becomes the next photo; the next small square enters as it lands
  const C=5000, T_SLIDE=3200, T_GROW=4600, T_ENTER=4300;
  const M=80, S=9;                    // main square and small square, as % of the stage's width (9 Dec, Luke: small square much smaller; was 18.5)
  const D0=.08, D1=.42;                 // how far the small square is pushed into the corner (share of its side) while drifting
  // brand colours, picked at random; the small square and its overlap are always different, and nothing repeats back to back
  const COL=['#F7E26B','#FFB7A1','#D9480F','#0F2A20','#9CCFB4'];
  const rnd=not=>{ let c; do c=COL[Math.floor(Math.random()*COL.length)]; while(not.includes(c)); return c; };
  const PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  root.innerHTML='<button type="button" class="hp-sq" aria-label="Show the next photo"></button>'+
    '<div class="hp-fr"><img class="hp-main" src="'+P[0]+'" alt="" fetchpriority="high"><i class="hp-ov" aria-hidden="true"></i><img class="hp-nx" alt="" aria-hidden="true"></div>'+
    '<button type="button" class="hp-pz" aria-pressed="false" aria-label="Pause the photos">'+PAUSE+'</button>';
  const fr=root.querySelector('.hp-fr'), main=root.querySelector('.hp-main'), ov=root.querySelector('.hp-ov'), nx=root.querySelector('.hp-nx'),
        sq=root.querySelector('.hp-sq'), pz=root.querySelector('.hp-pz');
  const ready=src=>{ const im=new Image(); im.src=src; return (im.decode?im.decode():Promise.resolve()).catch(()=>{}); };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
  const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, sine=x=>-(Math.cos(Math.PI*x)-1)/2, out=x=>1-Math.pow(1-x,3);
  let cur=0, t=0, last=performance.now(), hold=false, seen=true, paused=false;
  let sqC=rnd([]), ovC=rnd([sqC]), nSqC=null, nOvC=null, nextReady=false;
  ready(P[1]).then(()=>nextReady=true);
  // draw the three boxes for time t in the cycle
  function draw(){
    let d, sqCol=sqC, sqOp=1, ovSide, ovCol=ovC, fade=0;
    if(t<T_SLIDE){ d=D0+(D1-D0)*sine(t/T_SLIDE); ovSide=d*S; }       // drift: the overlap is a square at the main square's corner
    else {                                                          // one move: the overlap grows from its size to the whole main square
      const g=io(seg(t,T_SLIDE,T_GROW)); ovSide=D1*S+(M-D1*S)*g;
      d=Math.min(1,ovSide/S);                                       // the small square follows it into the corner and tucks behind
      fade=sine(seg(t,T_SLIDE+120,T_GROW-260));                     // and the growing square turns into the next photo on the way
    }
    if(t>=T_ENTER){                                                 // the next small square slides in from outside
      const e=out(seg(t,T_ENTER,C)); d=-.08+(D0+.08)*e; sqCol=nSqC; sqOp=e;
    }
    const x=M-d*S;                                                  // the small square's top-left corner, as % of the stage
    sq.style.left=x+'%'; sq.style.top=(x*root.clientWidth/100)+'px'; // the stage is shorter than it is wide now, so top is set from the width sq.style.background=sqCol; sq.style.opacity=sqOp;
    ov.style.width=ov.style.height=(ovSide/M*100)+'%'; ov.style.background=ovCol;
    const cut=(100-ovSide/M*100)+'%';                               // the next photo shows only inside the growing square
    nx.style.clipPath='inset('+cut+' 0 0 '+cut+')'; nx.style.opacity=fade;
  }
  function advance(){                                               // a photo has fully faded in: make it the main photo
    cur=(cur+1)%P.length; main.src=P[cur]; sqC=nSqC; ovC=nOvC; nSqC=nOvC=null;
    nx.style.opacity=0; nextReady=false;
    const n=P[(cur+1)%P.length]; ready(n).then(()=>nextReady=true);
  }
  function prep(){                                                  // before the change starts, load the next photo and colours
    if(nSqC) return; nx.src=P[(cur+1)%P.length];
    nSqC=rnd([sqC]); nOvC=rnd([nSqC,ovC]);
  }
  function tick(now){
    const dt=Math.min(64,now-last); last=now;
    const between=t<T_SLIDE;                                        // hover and focus only hold the movement between changes
    const run=!paused&&seen&&!document.hidden&&!RM.matches&&!(hold&&between);
    if(run){
      if(t+dt>=T_SLIDE-400) prep();
      if(t<T_SLIDE&&t+dt>=T_SLIDE&&!nextReady){ t=T_SLIDE-1; }      // wait for the next photo rather than fade in a blank
      else t+=dt;
      if(t>=C){ advance(); t=0; }
      draw();
    }
    requestAnimationFrame(tick);
  }
  // clicking the small square skips to the change; with reduced motion it swaps straight away
  sq.addEventListener('click',()=>{
    if(RM.matches){ prep(); advance(); t=T_SLIDE*.6; draw(); return; }
    if(t<T_SLIDE){ prep(); t=T_SLIDE; }
  });
  pz.addEventListener('click',()=>{ paused=!paused; pz.setAttribute('aria-pressed',String(paused)); pz.setAttribute('aria-label',paused?'Play the photos':'Pause the photos'); pz.innerHTML=paused?PLAY:PAUSE; });
  root.addEventListener('pointerenter',()=>hold=true); root.addEventListener('pointerleave',()=>hold=false);
  root.addEventListener('focusin',()=>hold=true); root.addEventListener('focusout',()=>hold=false);
  if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>seen=e.isIntersecting),{threshold:.2}).observe(root);
  RM.matches&&(t=T_SLIDE*.6); draw();
  requestAnimationFrame(tick);
})();
