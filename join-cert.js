// Certificate of membership (9 Dec 2026, Luke): an "I've joined GiveWise" certificate to post on LinkedIn, with a line inviting others to join.
// Landscape 1200x627, LinkedIn's shared-image size. Drawn on a canvas with the page's own fonts, so the download is a PNG LinkedIn accepts.
// Moved out of create-profile.html on 9 Dec so the homepage films can show the same certificate. GWJoinCert({n,cur,ch,photo,no}) -> Promise<canvas>
(function(){
const JOIN_SHOW='givewise.org.uk/join'; // the prototype link until the real domain is live
async function joinCert(x){
  const W=1200,H=627,c=document.createElement('canvas'); c.width=W*2; c.height=H*2; const g=c.getContext('2d'); g.scale(2,2);
  try{ await Promise.all(['700 40px "Barlow Condensed"','600 20px Barlow','400 20px Barlow','700 20px Barlow'].map(f=>document.fonts.load(f))); }catch(e){}
  const INK='#0F2A20', MINT='#CDEBDC', ORANGE='#D9480F', ORANGE_LT='#FF7A45', GREEN='#1C6B45', D='"Barlow Condensed","Arial Narrow",sans-serif', T='Barlow,Arial,sans-serif';
  const font=(w,s,f)=>{ g.font=w+' '+s+'px '+f; };
  const fit=(t,w,s,f,max)=>{ let z=s; font(w,z,f); while(g.measureText(t).width>max&&z>14){ z-=1; font(w,z,f); } return z; };
  // paper and double frame
  g.fillStyle='#FFFFFF'; g.fillRect(0,0,W,H);
  g.strokeStyle=INK; g.lineWidth=5; g.strokeRect(22,22,W-44,H-44); g.lineWidth=1.6; g.strokeRect(34,34,W-68,H-68);
  // bottom band: the invitation
  const BY=H-34-92; g.fillStyle=INK; g.fillRect(34,BY,W-68,92);
  g.textBaseline='middle'; g.textAlign='left'; g.fillStyle=MINT; font(600,24,T); g.fillText('Have experience to share? Join as an expert.',70,BY+46);
  g.textAlign='right'; g.fillStyle=ORANGE_LT; font(700,34,D); g.fillText(JOIN_SHOW+'  →',W-70,BY+47);
  // wordmark and kicker
  g.textAlign='left'; g.textBaseline='alphabetic'; g.fillStyle=INK; font(700,46,D); g.fillText('GiveWise',70,108);
  g.fillStyle=GREEN; font(600,17,T); if('letterSpacing' in g) g.letterSpacing='5px'; g.fillText('CERTIFICATE OF MEMBERSHIP',72,142); if('letterSpacing' in g) g.letterSpacing='0px';
  g.textAlign='right'; g.fillStyle='#2B4639'; font(500,18,T); g.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),W-70,100);
  if(x.no){ g.fillStyle=GREEN; font(600,17,T); g.fillText('Member no. '+x.no,W-70,128); }
  // photo (or initials) in a ringed circle
  const cx=200, cy=325, r=92;
  g.save(); g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.closePath(); g.fillStyle=MINT; g.fill(); g.clip();
  if(x.photo){ await new Promise(ok=>{ const im=new Image(); im.onload=()=>{ const s=Math.max(2*r/im.width,2*r/im.height); g.drawImage(im,cx-im.width*s/2,cy-im.height*s*.42,im.width*s,im.height*s); ok(); }; im.onerror=ok; im.src=x.photo; }); }
  else { g.fillStyle=INK; g.textAlign='center'; g.textBaseline='middle'; font(700,70,D); g.fillText(String(x.n||'').replace(/^(The Hon\.|Dr|Sir|Dame|Prof\.?)\s+/,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase(),cx,cy+4); }
  g.restore(); g.beginPath(); g.arc(cx,cy,r+5,0,Math.PI*2); g.strokeStyle=INK; g.lineWidth=5; g.stroke();
  // the words
  const L=345, MAXW=W-L-250; g.textAlign='left'; g.textBaseline='alphabetic';
  g.fillStyle='#2B4639'; font(400,21,T); g.fillText('This certifies that',L,232);
  g.fillStyle=INK; fit(x.n||'',700,64,D,MAXW); g.fillText(x.n||'',L,296);
  g.fillStyle='#2B4639'; fit(x.cur||'',500,22,T,MAXW); g.fillText(x.cur||'',L,330);
  g.fillStyle=INK; g.fillRect(L,352,90,3);
  font(400,22,T); g.fillText('has joined GiveWise as an expert. Every donation',L,392); g.fillText('for their time goes to',L,422);
  fit(x.ch||'',700,30,D,MAXW); g.fillText(x.ch||'',L,458);
  // seal
  const sx=W-170, sy=300, sr=84;
  g.beginPath(); for(let i=0;i<48;i++){ const a=i/48*Math.PI*2, rr=i%2?sr:sr-7; g.lineTo(sx+Math.cos(a)*rr,sy+Math.sin(a)*rr); } g.closePath(); g.fillStyle=ORANGE; g.fill();
  g.beginPath(); g.arc(sx,sy,sr-16,0,Math.PI*2); g.strokeStyle='#FFFFFF'; g.lineWidth=2; g.stroke();
  g.fillStyle='#FFFFFF'; g.textAlign='center'; g.textBaseline='middle'; font(700,40,D); g.fillText('100%',sx,sy-10); font(700,15,T); g.fillText('TO CHARITY',sx,sy+22);
  return c;
}
window.GWJoinCert=joinCert;
})();
