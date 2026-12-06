// Firm dashboard, rebuilt 6 Dec 2026 in the mint world. Everything reads and writes the shared store (store.js).
// Side menu: To do · Requests (and each request's detail) · Meetings · Donations & receipts · Saved experts · My open questions · Team · Organisation & settings.
// Same features and data as the 5 Dec version (firm-dashboard-5dec.js); Team now has its own view (#team).
(function(){
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const gbp=n=>'£'+Number(n).toLocaleString('en-GB');
const me=DS.me(); if(!me||me.role!=='firm') return; // site.js has already sent anyone else away
const S=()=>DS.get();
const FM=()=>DS.firm(me.ref);
const mine=()=>S().requests.filter(r=>r.firmId===me.ref);
const R=id=>S().requests.find(r=>r.id===id);
const X=id=>DS.expert(id)||{n:'An expert',cur:'',ch:'',id,ind:[],spec:[]};
const xFirst=x=>x.n.replace(/^(The Hon\.|Dr|Mr|Mrs|Ms|Prof\.?)\s+/,'').split(' ')[0];
const IND=['Finance & Investment','Energy & Natural Resources','Shipping, Transport & Logistics','Food, Agriculture & Fisheries','Health & Life Sciences','Technology & Telecoms','Manufacturing & Construction','Property & Infrastructure','Consumer, Retail & Hospitality','Media, Entertainment & Games','Environment & Sustainability','Government, Policy & Defence','Law & Professional Services','Education, Charities & Social Impact'];
const STATE={sent:['Waiting for reply','wait'],suggested:['New time suggested','go'],booked:['Accepted · booked','ok'],declined:['Declined','no'],done:['Done','ok']};
const HOUR=3600000;
const isUpcoming=r=>r.state==='booked'&&r.meeting&&new Date(r.meeting.at).getTime()>Date.now()-HOUR;
const isPast=r=>r.meeting&&!isUpcoming(r)&&(r.state==='done'||r.state==='booked');
const unread=r=>(r.messages||[]).filter(m=>m.from==='expert'&&!m.read).length;
const replied=r=>['suggested','booked','declined'].includes(r.state)&&!r.firmSeen;
const myQs=()=>S().questions.filter(q=>q.firmId===me.ref);
const newHands=q=>q.hands.filter(h=>!h.seen).length;
const TRK=['Pledged','Expert sent it','You paid','Charity received'];
const TABS=[['todo','To do'],['requests','Requests'],['meetings','Meetings'],['donations','Donations & receipts'],['saved','Saved experts'],['questions','My open questions'],['team','Team'],['account','Organisation & settings']];
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const profile=x=>'expert.html?id='+encodeURIComponent(x.id);
const ph=(x,cls)=>NCard.photo(x,'d-av'+(cls?' '+cls:''));
const ini=n=>String(n||'?').split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const mono=(n,cls)=>'<span class="d-mono'+(cls?' '+cls:'')+'" aria-hidden="true">'+esc(ini(n))+'</span>';
const pill=st=>'<span class="d-st '+st[1]+'">'+st[0]+'</span>';
let flash='', rfilter='waiting', qForm=false;

const h=new Date().getHours();
$('hi').textContent=(h<12?'Good morning, ':h<18?'Good afternoon, ':'Good evening, ')+me.name.split(' ')[0];
$('orgname').textContent=FM().name;

function route(){ const m=/^#request-(.+)$/.exec(location.hash); if(m) return {tab:'requests',id:m[1]}; const k=location.hash.slice(1); return {tab:TABS.some(t=>t[0]===k)?k:'todo'}; }
function go(hash){ if(location.hash===hash) draw(); else location.hash=hash; }
addEventListener('hashchange',()=>{ flash=''; draw(); const p=$('panel'); if(p.getBoundingClientRect().top<0) p.scrollIntoView({block:'start'}); });

function tabs(cur){
  const rs=mine();
  const n={todo:todoCount(),requests:rs.filter(replied).length,questions:myQs().reduce((t,q)=>t+newHands(q),0),donations:rs.filter(r=>r.state==='done'&&r.donation.stage===2).length};
  $('tabs').innerHTML=TABS.map(([k,l])=>'<a href="#'+k+'" data-k="'+k+'"'+(k===cur?' aria-current="page"':'')+'><span>'+esc(l)+'</span>'+(n[k]?'<span class="d-n">'+n[k]+'</span>':'')+'</a>').join('');
  $('tabs').querySelectorAll('a').forEach(a=>a.onclick=e=>{ e.preventDefault(); flash=''; go('#'+a.dataset.k); });
  const on=$('tabs').querySelector('[aria-current]'); if(on&&on.scrollIntoView&&matchMedia('(max-width:900px)').matches) on.scrollIntoView({block:'nearest',inline:'nearest'});
}
function todoCount(){ const rs=mine(); return rs.filter(replied).length+rs.filter(unread).length+rs.filter(r=>r.state==='done'&&r.donation.stage===2).length+myQs().reduce((t,q)=>t+newHands(q),0); }
function draw(){
  const rt=route(); tabs(rt.tab);
  let html=flash?'<p class="d-flash" role="status">'+flash+'</p>':'';
  html+=rt.id?detail(rt.id):({todo,requests,meetings,questions,saved,donations,team,account})[rt.tab]();
  $('panel').innerHTML=html; wire();
  if(window.DapperAlerts) DapperAlerts.draw();
}
const head=(title,intro)=>'<div><h2>'+title+'</h2>'+(intro?'<p class="d-intro" style="margin-top:10px">'+intro+'</p>':'')+'</div>';
const row=(lead,title,sub,btn)=>'<div class="d-row">'+lead+'<div class="d-rt"><b>'+title+'</b><span class="s">'+sub+'</span></div>'+btn+'</div>';
const card=(title,n,cls)=>'<div class="d-card'+(cls?' '+cls:'')+'"><div class="d-card-h"><h3>'+title+'</h3>'+(n?'<span class="d-n">'+n+'</span>':'')+'</div>';
const none=t=>'<p class="d-none">'+t+'</p>';

/* ---------- To do ---------- */
function nextUp(rs){
  const pay=rs.filter(r=>r.state==='done'&&r.donation.stage===2)[0];
  if(pay){ const x=X(pay.expertId); return {lead:ph(x,'lg'),k:'Next for you',t:'Donate '+gbp(pay.amount)+' to '+esc(pay.pledge.charity),p:esc(x.n)+' pressed Send on '+esc(DS.day(pay.donation.sent))+'. Please donate within 48 hours, then upload the receipt.',b:'<a class="hb lem" href="#donations">Donate</a>'}; }
  const ans=rs.filter(r=>replied(r)&&r.state==='suggested'&&r.suggestedBy!=='firm')[0]||rs.filter(replied)[0];
  if(ans){ const x=X(ans.expertId); return {lead:ph(x,'lg'),k:'Next for you',t:esc(xFirst(x))+({suggested:' suggested a new time',booked:' accepted your request',declined:' can\'t help this time'})[ans.state],p:esc(ans.topic),b:'<a class="hb lem" href="#request-'+ans.id+'">'+(ans.state==='suggested'?'Answer':'See reply')+'</a>'}; }
  const msg=rs.filter(unread)[0];
  if(msg){ const x=X(msg.expertId); return {lead:ph(x,'lg'),k:'Next for you',t:'New message from '+esc(x.n),p:esc(msg.topic),b:'<a class="hb lem" href="#request-'+msg.id+'">Read</a>'}; }
  const hq=myQs().filter(q=>newHands(q))[0];
  if(hq) return {lead:mono('?','lg'),k:'Next for you',t:newHands(hq)+' new hand'+(newHands(hq)>1?'s':'')+' raised',p:esc(hq.title),b:'<a class="hb lem" href="#questions">See who</a>'};
  const up=rs.filter(isUpcoming).sort((a,b)=>new Date(a.meeting.at)-new Date(b.meeting.at))[0];
  if(up){ const x=X(up.expertId); return {lead:ph(x,'lg'),k:'Your next meeting',t:esc(DS.when(up.meeting.at))+' with '+esc(x.n),p:esc(up.topic),b:'<a class="hb lem" href="call.html?r='+up.id+'">Join call</a><a class="hb ghost" href="#request-'+up.id+'">Details</a>'}; }
  return null;
}
function todo(){
  const rs=mine(), rep=rs.filter(replied), msgs=rs.filter(unread), up=rs.filter(isUpcoming).sort((a,b)=>new Date(a.meeting.at)-new Date(b.meeting.at)),
        pay=rs.filter(r=>r.state==='done'&&r.donation.stage===2), hands=myQs().filter(q=>newHands(q));
  const nx=nextUp(rs), given=rs.filter(r=>r.state==='done'&&r.donation.stage===4).reduce((t,r)=>t+Number(r.amount),0);
  let o=nx?'<section class="d-next" aria-label="Next">'+nx.lead+'<div><p class="d-k">'+nx.k+'</p><h2>'+nx.t+'</h2><p>'+nx.p+'</p></div><div class="acts">'+nx.b+'</div></section>'
    :'<section class="d-next calm" aria-label="Next">'+mono(FM().name,'lg')+'<div><p class="d-k">All done</p><h2>Nothing needs you right now</h2><p>Find an expert, or post an open question and let experts come to you.</p></div><div class="acts"><a class="hb" href="find.html">Find an expert</a></div></section>';
  o+='<div class="d-stats"><div class="d-stat"><b>'+gbp(given)+'</b><span>donated to charities</span></div><div class="d-stat"><b>'+rs.filter(r=>r.state==='sent'||r.state==='suggested').length+'</b><span>requests waiting</span></div><div class="d-stat"><b>'+up.length+'</b><span>meetings booked</span></div></div>';
  o+='<h2>To do</h2><div class="d-todo">';
  o+=card('Expert replies',rep.length)+(rep.length?rep.map(r=>{ const x=X(r.expertId); return row(ph(x),esc(x.n),esc(STATE[r.state][0])+' · '+esc(r.topic),'<a class="hb sm" href="#request-'+r.id+'">'+(r.state==='suggested'?'Answer':'See reply')+'</a>'); }).join(''):none('No new replies.'))+'</div>';
  o+=card('Unread messages',msgs.length)+(msgs.length?msgs.map(r=>{ const x=X(r.expertId); return row(ph(x),esc(x.n),unread(r)+' new · '+esc(r.topic),'<a class="hb ghost sm" href="#request-'+r.id+'">Read</a>'); }).join(''):none('No unread messages.'))+'</div>';
  o+=card('Upcoming meetings',up.length)+(up.length?up.map(r=>{ const x=X(r.expertId); return row(ph(x),esc(DS.when(r.meeting.at)),esc(x.n)+' · '+esc(r.topic),'<span class="acts"><a class="hb sm" href="call.html?r='+r.id+'">Join call</a><a class="hb ghost sm" href="#request-'+r.id+'">Details</a></span>'); }).join(''):none('Nothing booked.'))+'</div>';
  o+=card('Donations to make',pay.length)+(pay.length?pay.map(r=>{ const x=X(r.expertId); return row(ph(x),gbp(r.amount)+' to '+esc(r.pledge.charity),esc(x.n)+' pressed Send on '+esc(DS.day(r.donation.sent)),'<a class="hb sm" href="#donations">Donate</a>'); }).join(''):none('Nothing to pay right now.'))+'</div>';
  o+=card('Hands raised on your questions',hands.reduce((t,q)=>t+newHands(q),0),'wide')+(hands.length?hands.map(q=>row('',esc(q.title),newHands(q)+' new expert'+(newHands(q)>1?'s':''),'<a class="hb ghost sm" href="#questions">See who</a>')).join(''):none('No new hands raised. <a class="tl" href="#questions">Post an open question</a> to let experts come to you.'))+'</div>';
  return o+'</div>';
}

/* ---------- Requests ---------- */
function requests(){
  const rs=mine().sort((a,b)=>new Date(b.created)-new Date(a.created));
  const G={waiting:rs.filter(r=>r.state==='sent'),answer:rs.filter(r=>r.state==='suggested'),accepted:rs.filter(r=>r.state==='booked'||r.state==='done'),declined:rs.filter(r=>r.state==='declined')};
  let o=head('Requests')+'<div class="d-seg" role="group" aria-label="Show">'+[['waiting','Waiting'],['answer','Needs your answer'],['accepted','Accepted'],['declined','Declined']].map(([k,l])=>'<button type="button" data-f="'+k+'" aria-pressed="'+(rfilter===k)+'">'+l+' ('+G[k].length+')</button>').join('')+'</div>';
  const list=G[rfilter];
  if(!list.length) return o+'<p class="d-empty">'+({waiting:'Nothing waiting. <a href="find.html">Find an expert</a> to send a request.',answer:'Nothing needs your answer.',accepted:'No accepted requests yet.',declined:'No declined requests.'})[rfilter]+'</p>';
  o+='<div class="d-list">';
  list.forEach(r=>{ const x=X(r.expertId), st=STATE[r.state], u=unread(r);
    o+='<article class="d-req">'+ph(x,'lg')+'<div class="d-req-b"><h3>'+esc(x.n)+'</h3><p class="d-req-t">'+esc(r.topic)+'</p>'+
      '<p class="d-meta">Sent '+esc(DS.day(r.created))+' · pledged '+gbp(r.amount)+' to '+esc(r.pledge.charity)+(r.meeting?' · meeting '+esc(DS.when(r.meeting.at)):'')+'</p></div>'+
      '<div class="d-req-s">'+pill(st)+(u?'<span class="d-st go">'+u+' new message'+(u>1?'s':'')+'</span>':'')+'<a class="hb sm" href="#request-'+r.id+'">Open</a></div></article>'; });
  return o+'</div>';
}
function detail(id){
  const r=R(id); if(!r||r.firmId!==me.ref) return '<button class="d-back" data-back>'+BACK+'All requests</button><p class="d-empty">We couldn\'t find that request.</p>';
  if(unread(r)||replied(r)) DS.update(s=>{ const x=s.requests.find(y=>y.id===id); x.firmSeen=true; x.messages.forEach(m=>{ if(m.from==='expert') m.read=true; }); });
  const x=X(r.expertId), st=STATE[r.state], booked=r.state==='booked'||r.state==='done';
  let o='<button class="d-back" data-back>'+BACK+'All requests</button>'+
    '<div class="d-dh">'+ph(x,'lg')+'<div><p class="d-k">Your request to '+esc(x.n)+'</p><h2>'+esc(r.topic)+'</h2></div>'+pill(st)+'</div>'+
    '<div class="d-card"><div class="d-person"><div class="d-pt"><b>'+esc(x.n)+'</b><span>'+esc(x.cur)+' · supports '+esc(x.ch)+'</span>'+
      (booked?'<span>Contact: <a class="tl" href="mailto:'+esc(x.cemail||x.email)+'">'+esc(x.cemail||x.email)+'</a>'+(x.phone?' · '+esc(x.phone):'')+'</span>':'<span>Contact details are shared once they accept.</span>')+'</div>'+
      '<a class="hb ghost sm" href="'+profile(x)+'">Open profile</a></div></div>';
  if(r.state==='sent') o+='<div class="d-card"><h3>Waiting for '+esc(xFirst(x))+'</h3><p>You suggested: '+r.times.map(t=>'<b>'+esc(DS.when(t))+'</b>').join(', ')+'. We\'ll let you know as soon as they reply.</p></div>';
  if(r.state==='suggested'&&r.suggestedBy==='firm') o+='<div class="d-card"><h3>Waiting for '+esc(xFirst(x))+'</h3><p>You suggested <b>'+esc(DS.when(r.suggested))+'</b>. We\'ll book it as soon as they agree.</p>'+counter(r)+'</div>';
  else if(r.state==='suggested') o+='<div class="d-card acc"><h3>'+esc(xFirst(x))+' suggested a new time</h3><p><b>'+esc(DS.when(r.suggested))+'</b> instead of your times.</p><div class="acts"><button class="hb" data-agree="'+r.id+'">Accept this time</button></div>'+counter(r)+'</div>';
  if(r.state==='declined') o+='<div class="d-card"><h3>'+esc(xFirst(x))+' can\'t help this time</h3>'+(r.declined&&r.declined.note?'<p>"'+esc(r.declined.note)+'"</p>':'')+'<div class="acts"><a class="hb sm" href="find.html">Find a similar expert</a></div></div>';
  if(r.state==='booked') o+='<div class="d-card acc"><h3>Meeting booked</h3><dl class="d-dl"><dt>When</dt><dd>'+esc(DS.when(r.meeting.at))+' · '+esc(r.length)+'</dd><dt>How</dt><dd>'+esc(r.fmt)+'</dd></dl>'+attend(r)+'<div class="acts"><a class="hb sm" href="call.html?r='+r.id+'">Join video call</a><button class="hb ghost sm" data-ics="'+r.id+'">Add to calendar</button></div><p class="hint">The call opens 10 minutes before the start.</p></div>';
  if(r.state==='done') o+='<div class="d-card"><h3>Donation</h3>'+DapperTracker.html(TRK,r.donation.stage)+'<p>'+donNote(r)+'</p>'+(r.donation.stage===2?'<div class="acts"><a class="hb" href="#donations">Go to Donations &amp; receipts</a></div>':'')+'</div>';
  o+='<div class="d-lt"><span class="d-lab">Your letter</span>'+DapperFirm.letter(r,x,FM())+'</div>'+
    DapperFirm.signedBlock({name:r.pledge.name,title:r.pledge.title,company:r.pledge.company,amount:r.pledge.amount,charity:r.pledge.charity,at:DS.when(r.pledge.at)});
  o+='<div class="d-card"><h3>Messages</h3><p class="hint">Only you and '+esc(x.n)+' can see these.</p><div class="d-thread">'+
    ((r.messages||[]).length?r.messages.map(m=>'<div class="d-msg'+(m.from==='firm'?' me':'')+'"><small>'+(m.from==='firm'?'You':esc(x.n))+' · '+esc(DS.when(m.at))+'</small>'+esc(m.text)+'</div>').join(''):none('No messages yet.'))+
    '</div><form class="d-msgform" data-msg="'+r.id+'"><label class="sr" for="mt">Message to '+esc(x.n)+'</label><textarea id="mt" placeholder="Write a message to '+esc(xFirst(x))+'"></textarea><button class="hb sm" type="submit">Send message</button></form></div>';
  return o;
}
function counter(r){ return '<details class="counter"><summary>Suggest '+(r.suggestedBy==='firm'?'a different':'another')+' time</summary><div class="row"><div class="f"><label for="cd">Date</label><input type="date" id="cd"></div><div class="f"><label for="ct">Time</label><input type="time" id="ct" value="10:00"></div></div><div class="acts"><button class="hb sm" data-counter="'+r.id+'">Send this time</button></div></details>'; }
function attend(r){ const j=(r.meeting&&r.meeting.join)||{}; if(!j.expert&&!j.firm) return '';
  return '<p class="d-attend"><b>Attendance:</b> '+(j.firm?'you joined at '+esc(DS.when(j.firm)):'you haven\'t joined')+' · '+(j.expert?esc(X(r.expertId).n)+' joined at '+esc(DS.when(j.expert)):esc(X(r.expertId).n)+' hasn\'t joined')+'</p>'; }
function donNote(r){ const x=X(r.expertId), d=r.donation, ch=esc(r.pledge.charity);
  return ['', 'Waiting for '+esc(xFirst(x))+' to press Send after the meeting.',
    esc(xFirst(x))+' pressed Send on '+esc(DS.day(d.sent))+'. Please donate '+gbp(r.amount)+' on '+ch+'\'s page within 48 hours, then upload the receipt.',
    'You paid on '+esc(DS.day(d.paid))+'. Waiting for '+ch+' to confirm.',
    ch+' confirmed on '+esc(DS.day(d.received))+'. Thank you.'][d.stage]; }

/* ---------- Meetings ---------- */
function meetings(){
  const rs=mine(), up=rs.filter(isUpcoming).sort((a,b)=>new Date(a.meeting.at)-new Date(b.meeting.at)), past=rs.filter(isPast).sort((a,b)=>new Date(b.meeting.at)-new Date(a.meeting.at));
  const line=(r,isUp)=>{ const x=X(r.expertId); return '<article class="d-req">'+ph(x,'lg')+'<div class="d-req-b"><h3>'+esc(DS.when(r.meeting.at))+'</h3><p class="d-req-t">'+esc(x.n)+'</p><p class="d-meta">'+esc(r.topic)+'</p></div>'+
    '<div class="d-req-s">'+pill([isUp?'Upcoming':(r.state==='done'?'Done':'Waiting for the expert'),isUp||r.state==='done'?'ok':'wait'])+
    '<div class="acts">'+(isUp?'<a class="hb sm" href="call.html?r='+r.id+'">Join video call</a><button class="hb ghost sm" data-ics="'+r.id+'">Add to calendar</button>':'')+'<a class="hb ghost sm" href="#request-'+r.id+'">Open request</a></div></div></article>'; };
  return head('Meetings')+'<h3>Upcoming</h3>'+(up.length?'<div class="d-list">'+up.map(r=>line(r,true)).join('')+'</div>':'<p class="d-empty">Nothing booked yet.</p>')+
    '<h3>Past</h3>'+(past.length?'<div class="d-list">'+past.map(r=>line(r,false)).join('')+'</div>':'<p class="d-empty">No past meetings yet.</p>');
}

/* ---------- My open questions ---------- */
function questions(){
  const qs=myQs().sort((a,b)=>new Date(b.created)-new Date(a.created));
  let o=head('My open questions','Post a question and experts in that field can raise their hand. Open their profile and send a request to the one you\'d like to meet.');
  o+=qForm?'<form class="d-card d-qform d-form" id="qform" novalidate><h3>Post an open question</h3><div class="f"><label for="qt">Your question</label><input type="text" id="qt" maxlength="120" placeholder="e.g. What should we check before buying a fishing quota?"></div>'+
    '<div class="f"><label for="qf">Field</label><select id="qf">'+IND.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></div>'+
    '<div class="f"><label for="qd">A short description</label><textarea id="qd" maxlength="500" placeholder="What you\'re deciding, and what would help"></textarea></div>'+
    '<div class="f"><label for="qp">Pledge range <span class="opt">(optional)</span></label><input type="text" id="qp" placeholder="e.g. £250–£400"><small>A guide for experts. You set the exact amount when you send a request.</small></div>'+
    '<p class="d-err" id="qerr" role="alert" hidden></p><div class="acts"><button class="hb" type="submit">Post question</button><button class="hb ghost" type="button" data-qcancel>Cancel</button></div></form>'
    :'<div class="acts"><button class="hb" data-qnew>Post an open question</button></div>';
  if(!qs.length) o+='<p class="d-empty">You haven\'t posted any questions yet.</p>';
  qs.forEach(q=>{
    o+='<article class="d-card d-q"><div class="d-dh" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>'+esc(q.title)+'</h3><p class="d-meta" style="margin-top:4px">'+esc(q.field)+' · posted '+esc(DS.day(q.created))+(q.pledge?' · pledge '+esc(q.pledge):'')+'</p></div>'+pill(q.status==='open'?['Open','ok']:['Closed','no'])+'</div><p>'+esc(q.desc)+'</p>'+
      '<span class="d-lab">'+q.hands.length+' hand'+(q.hands.length===1?'':'s')+' raised</span>'+
      (q.hands.length?q.hands.map(hd=>{ const x=X(hd.expertId); return '<div class="d-hand">'+ph(x)+'<div class="d-pt"><b>'+esc(x.n)+(hd.seen?'':' <span class="d-st go">New</span>')+'</b><span class="s">'+esc(x.cur)+' · supports '+esc(x.ch)+'</span><div class="d-handnote">'+esc(hd.note)+'</div></div><div class="acts"><a class="hb ghost sm" href="'+profile(x)+'">Open profile</a><a class="hb sm" href="request.html?expert='+esc(x.id)+'&amp;q='+esc(q.id)+'">Send a request</a></div></div>'; }).join(''):none('No hands yet. Experts in '+esc(q.field)+' see it on their dashboard.'))+
      '<div class="acts"><button class="hb ghost sm" data-qclose="'+q.id+'">'+(q.status==='open'?'Close this question':'Reopen')+'</button></div></article>'; });
  // seeing the list marks new hands as seen (after this draw)
  setTimeout(()=>DS.update(s=>s.questions.forEach(q=>{ if(q.firmId===me.ref) q.hands.forEach(hd=>hd.seen=true); })),0);
  return o;
}

/* ---------- Saved experts ---------- */
function saved(){
  const ids=S().saved[me.ref]||[], xs=ids.map(id=>DS.expert(id)).filter(Boolean);
  let o=head('Saved experts');
  if(!xs.length) return o+'<p class="d-empty">Nothing saved yet. Use the Save button on any profile in <a href="find.html">Find an expert</a>.</p>';
  o+='<ul class="d-saved" style="list-style:none;margin:0;padding:0">';
  xs.forEach(x=>{ o+='<li class="d-xc">'+NCard.photo(x,'d-xph')+'<div class="d-xc-b"><b>'+esc(x.n)+'</b><span class="s">'+esc(x.cur)+' · '+esc(x.loc)+'</span><span class="s">'+esc(x.ind.join(' · '))+(x.status==='paused'?' · <b style="font:inherit;font-weight:700">profile paused</b>':'')+'</span><span class="d-xc-c">Supports '+esc(x.ch)+'</span></div>'+
    '<div class="acts">'+(x.status==='paused'?'':'<a class="hb sm" href="request.html?expert='+esc(x.id)+'">Send a request</a>')+'<a class="hb ghost sm" href="'+profile(x)+'">Open profile</a><button class="hb ghost sm" data-unsave="'+esc(x.id)+'">Remove</button></div></li>'; });
  return o+'</ul>';
}

/* ---------- Donations & receipts ---------- */
function donations(){
  const rs=mine().filter(r=>r.state==='done').sort((a,b)=>new Date(b.meeting.at)-new Date(a.meeting.at)), paid=rs.filter(r=>r.donation.stage>=3);
  let o=head('Donations &amp; receipts','After each conversation the expert presses Send. You then donate straight to their charity, on the charity\'s own page, and upload the receipt. GiveWise never touches the money.');
  if(!rs.length) o+='<p class="d-empty">No donations yet. They appear here after your first conversation.</p>';
  rs.forEach(r=>{ const x=X(r.expertId), sg=r.donation.stage;
    o+='<article class="d-card'+(sg===2?' acc':'')+'"><div class="d-don-h">'+ph(x)+'<div class="d-pt"><b>'+gbp(r.amount)+' to '+esc(r.pledge.charity)+'</b><span class="d-meta">'+esc(x.n)+' · '+esc(r.topic)+' · '+esc(DS.day(r.meeting.at))+'</span></div>'+pill([['','Waiting for Send','To pay','Waiting for charity','Received'][sg],sg===4?'ok':sg===2?'go':'wait'])+'</div>'+
      DapperTracker.html(TRK,sg)+'<p>'+donNote(r)+'</p>'+
      '<dl class="d-dl"><dt>Reference</dt><dd><span class="d-ref">GW-'+esc(r.id.toUpperCase())+'</span></dd></dl>'+(sg===2?payBox(r):'')+'</article>'; });
  const certs=rs.filter(r=>r.donation.stage===4);
  o+='<h3>Your certificates of impact</h3>'+(certs.length?'<p class="hint">Optional. Share them only if you\'d like to.</p><div class="d-certs">'+certs.map(r=>'<div class="d-cert">'+fcert(r)+'<div class="acts"><a class="hb sm" target="_blank" rel="noopener" href="https://www.linkedin.com/feed/?shareActive=true&amp;text='+encodeURIComponent(postText(r))+'">Share on LinkedIn ↗</a><button class="hb ghost sm" data-fdl="'+r.id+'">Download</button></div></div>').join('')+'</div>':'<p class="d-empty">A certificate appears here when a charity confirms one of your donations.</p>');
  o+='<h3>Receipts</h3>';
  o+=paid.length?'<div class="d-tw"><table><thead><tr><th>Date paid</th><th>Charity</th><th>Expert</th><th>Topic</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead><tbody>'+
    paid.map(r=>'<tr><td>'+esc(DS.day(r.donation.paid))+'</td><td>'+esc(r.pledge.charity)+'</td><td>'+esc(X(r.expertId).n)+'</td><td>'+esc(r.topic)+'</td><td class="num">'+gbp(r.amount)+'</td><td>'+(r.donation.stage===4?'Received':'Waiting for charity')+'</td><td>'+esc(r.donation.receipt||'receipt.pdf')+'</td></tr>').join('')+
    '</tbody></table></div><div class="acts"><button class="hb ghost sm" data-csv>Export receipts (CSV)</button></div>':'<p class="d-empty">No receipts yet.</p>';
  return o;
}

function payBox(r){ return '<div class="d-steps"><p><b>1.</b> Donate '+gbp(r.amount)+' on '+esc(r.pledge.charity)+'\'s own page. Use reference <b>GW-'+esc(r.id.toUpperCase())+'</b>.</p>'+
  '<div class="acts"><a class="hb" href="charity.html?r='+r.id+'" target="_blank" rel="noopener">Donate to '+esc(r.pledge.charity)+' ↗</a></div>'+
  '<p><b>2.</b> Upload the receipt the charity sends you.</p><div class="d-upload f"><label for="rf-'+r.id+'">Receipt (PDF or image)</label><input type="file" id="rf-'+r.id+'" accept=".pdf,image/*"><span class="hint" id="rn-'+r.id+'"></span></div>'+
  '<div class="acts"><button class="hb" data-receipt="'+r.id+'">Submit receipt</button><button class="hb ghost sm" data-flag="'+r.id+'">Flag a problem</button></div><p class="d-err" id="re-'+r.id+'" role="alert" hidden></p></div>'; }
const expertLabel=r=>{ const x=X(r.expertId); return x.nameOnFirmCerts?x.n:'an industry expert'; };
const postText=r=>'Thank you to '+r.pledge.charity+' for the work you do, and to '+expertLabel(r)+' for sharing their knowledge with us. Our conversation on '+r.topic+' became a '+gbp(r.amount)+' donation, through GiveWise.';
function fcert(r){ return '<div class="ccert"><div class="cq"><div class="c1"><div class="frame"></div><div class="in">'+DAPPER_LOGO('navy')+'<span class="k">Certificate of impact</span><span class="chn">'+esc(r.pledge.charity)+'</span><span class="rule"></span><span class="amt">'+gbp(r.amount)+'</span><span class="to">from <b>'+esc(FM().name)+'</b>, given in return for a conversation on <b>'+esc(r.topic)+'</b> with <b>'+esc(expertLabel(r))+'</b></span></div><span class="date">'+esc(new Date(r.donation.received).toLocaleDateString('en-GB',{month:'long',year:'numeric'}))+'</span></div></div></div>'; }
function fcertSVG(r){ const x=t=>esc(t), lines=('from '+FM().name+', given in return for a conversation on '+r.topic+' with '+expertLabel(r)).match(/.{1,46}(\s|$)/g)||[];
  return '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#fff"/><rect x="36" y="36" width="728" height="928" fill="none" stroke="#14254F" stroke-width="4"/><rect x="54" y="54" width="692" height="892" fill="none" stroke="#14254F" stroke-width="2"/>'+
    NESTORLY_LOGO_SVG(400,104,116)+'<text x="400" y="260" text-anchor="middle" font-family="Barlow,Arial" font-size="24" fill="#2251FF" letter-spacing="8">CERTIFICATE OF IMPACT</text>'+
    '<text x="400" y="400" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial" font-size="54" fill="#14254F">'+x(r.pledge.charity)+'</text><rect x="340" y="440" width="120" height="3" fill="#14254F"/>'+
    '<text x="400" y="580" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial" font-size="110" fill="#18743a">'+x(gbp(r.amount))+'</text>'+
    lines.map((l,i)=>'<text x="400" y="'+(670+i*38)+'" text-anchor="middle" font-family="Barlow,Arial" font-size="26" fill="#14254F">'+x(l.trim())+'</text>').join('')+
    '<text x="690" y="110" text-anchor="end" font-family="Barlow,Arial" font-size="20" fill="#4A5675">'+x(new Date(r.donation.received).toLocaleDateString('en-GB',{month:'long',year:'numeric'}))+'</text></svg>'; }

/* ---------- Team ---------- */
function team(){
  const f=FM(), v=x=>esc(x==null?'':x);
  return head('Team','Everyone on '+esc(f.name)+'\'s account can send requests and see this dashboard.')+
    '<div class="d-card"><h3>Team members</h3><ul class="d-team">'+f.team.map(t=>'<li>'+mono(t.name,'sm')+'<span class="d-pt"><b>'+esc(t.name)+'</b><span class="s">'+esc(t.title)+' · '+esc(t.email)+(t.invited?' · invite sent':'')+'</span></span></li>').join('')+'</ul></div>'+
    '<form id="tform" class="d-card" novalidate><h3>Invite a colleague</h3><div class="d-teamform"><div class="f"><label for="t-n">Name</label><input type="text" id="t-n"></div><div class="f"><label for="t-t">Job title</label><input type="text" id="t-t"></div><div class="f"><label for="t-e">Work email</label><input type="email" id="t-e" placeholder="name@'+v(f.site)+'"></div><button class="hb" type="submit">Invite</button></div>'+
    '<p class="d-err" id="terr" role="alert" hidden></p></form>';
}

/* ---------- Organisation & settings ---------- */
function account(){
  const f=FM(), v=x=>esc(x==null?'':x);
  return head('Organisation &amp; settings')+'<div>'+DapperFirm.badges(f.reliable)+'</div>'+
    '<form class="d-form" id="oform" novalidate><fieldset><legend>Organisation details</legend>'+
    '<div class="f"><label for="o-n">Organisation name</label><input type="text" id="o-n" value="'+v(f.name)+'"></div>'+
    '<div class="f"><label for="o-s">Website</label><input type="text" id="o-s" value="'+v(f.site)+'" readonly><small>Verified against your team\'s email addresses. Contact us to change it.</small></div>'+
    '<div class="row"><div class="f"><label for="o-t">Type</label><select id="o-t"><option value="">Choose one</option>'+['Investor','Company','Event organiser','NGO or charity','Public body','Other'].map(o=>'<option'+(o===f.type?' selected':'')+'>'+o+'</option>').join('')+'</select></div>'+
    '<div class="f"><label for="o-z">Size</label><select id="o-z"><option value="">Choose one</option>'+['1–10','11–50','51–250','251–1,000','1,000+'].map(o=>'<option'+(o===f.size?' selected':'')+'>'+o+'</option>').join('')+'</select></div></div>'+
    '<div class="acts"><button class="hb" type="submit">Save details</button></div></fieldset></form>'+
    '<fieldset><legend>Team members</legend><p>'+f.team.length+' '+(f.team.length===1?'person':'people')+' on this account. <a class="tl" href="#team">See and invite your team</a></p></fieldset>'+
    '<fieldset><legend>Certificates</legend><button type="button" class="tgl" role="switch" id="named" aria-checked="'+(!!f.namedOnCerts)+'"><i aria-hidden="true"></i>Name '+esc(f.name)+' on experts\' certificates of impact</button><p class="hint">Off: certificates say "an organisation". On: experts\' LinkedIn certificates can name you.</p></fieldset>'+
    '<div class="acts"><button class="hb ghost sm" type="button" data-signout>Sign out</button></div>';
}

/* ---------- actions ---------- */
function wire(){
  const P=$('panel'), on=(sel,fn)=>P.querySelectorAll(sel).forEach(el=>el.addEventListener('click',e=>fn(el,e)));
  on('[data-back]',()=>go('#requests'));
  on('.d-seg button',b=>{ rfilter=b.dataset.f; draw(); });
  on('[data-agree]',b=>{ const r=R(b.dataset.agree);
    DS.update(s=>{ const x=s.requests.find(y=>y.id===r.id); x.state='booked'; x.meeting={at:x.suggested,join:{}}; });
    DS.alertExpert(r.expertId,'reply',FM().name+' accepted your time for "'+r.topic+'": '+DS.when(r.suggested),'expert-dashboard.html#request-'+r.id);
    flash='Booked for '+esc(DS.when(r.suggested))+'. We\'ve shared contact details on both sides.'; draw(); });
  const cdi=$('cd'); if(cdi&&!cdi.value) cdi.value=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
  on('[data-counter]',b=>{ const r=R(b.dataset.counter), d=$('cd').value; if(!d){ $('cd').focus(); return; } const when=new Date(d+'T'+($('ct').value||'10:00')).toISOString();
    DS.update(s=>{ const x=s.requests.find(y=>y.id===r.id); x.state='suggested'; x.suggested=when; x.suggestedBy='firm'; });
    DS.alertExpert(r.expertId,'reply',FM().name+' suggested a new time for "'+r.topic+'": '+DS.when(when),'expert-dashboard.html#request-'+r.id);
    flash='Sent. We\'ll book it as soon as '+esc(xFirst(X(r.expertId)))+' agrees.'; draw(); });
  const picked={};
  P.querySelectorAll('.d-upload input[type=file]').forEach(inp=>inp.onchange=()=>{ const id=inp.id.slice(3); picked[id]=inp.files[0]?inp.files[0].name:''; $('rn-'+id).textContent=picked[id]?'Selected: '+picked[id]:''; });
  on('[data-sample]',b=>{ const id=b.dataset.sample; picked[id]=FM().name.replace(/\W+/g,'-')+'-receipt-GW-'+id.toUpperCase()+'.pdf'; $('rn-'+id).textContent='Selected: '+picked[id]; });
  on('[data-receipt]',b=>{ const id=b.dataset.receipt, r=R(id);
    if(!picked[id]){ $('re-'+id).textContent='Please choose the receipt file.'; $('re-'+id).hidden=false; return; }
    DS.update(s=>{ const d=s.requests.find(y=>y.id===id).donation; d.stage=3; d.paid=new Date().toISOString(); d.receipt=picked[id]; d.confirmAt=Date.now()+5000; });
    DS.alertExpert(r.expertId,'donation',FM().name+' donated '+gbp(r.amount)+' to '+r.pledge.charity+' and uploaded the receipt','expert-dashboard.html#donations');
    flash='Thank you. Receipt uploaded. We\'ve asked '+esc(r.pledge.charity)+' to confirm.'; draw(); });
  on('[data-flag]',b=>{ const r=R(b.dataset.flag);
    DS.update(s=>s.requests.find(y=>y.id===r.id).messages.push({from:'firm',text:'We\'ve flagged a problem with this donation and our team will be in touch.',at:new Date().toISOString(),read:false}));
    DS.alertExpert(r.expertId,'donation',FM().name+' flagged a problem with the donation for "'+r.topic+'"','expert-dashboard.html#request-'+r.id);
    flash='Flagged. We\'ve let '+esc(X(r.expertId).n)+' know, and GiveWise will be in touch within one working day.'; draw(); });
  on('[data-fdl]',b=>{ const r=R(b.dataset.fdl); DS.download(fcertSVG(r),'image/svg+xml','givewise-certificate-'+r.id+'.svg'); });
  on('[data-ics]',b=>{ const r=R(b.dataset.ics); DS.ics({uid:r.id,start:r.meeting.at,mins:/half a day/i.test(r.length)?240:60,title:'GiveWise: '+r.topic+' with '+X(r.expertId).n,desc:'Your GiveWise meeting. Join from your dashboard: firm-dashboard.html#request-'+r.id}); });
  P.querySelectorAll('form[data-msg]').forEach(fm=>fm.addEventListener('submit',e=>{ e.preventDefault(); const t=fm.querySelector('textarea').value.trim(); if(!t) return; const r=R(fm.dataset.msg);
    DS.update(s=>s.requests.find(x=>x.id===r.id).messages.push({from:'firm',text:t,at:new Date().toISOString(),read:false}));
    DS.alertExpert(r.expertId,'message',me.name+' ('+FM().name+') sent you a message about "'+r.topic+'"','expert-dashboard.html#request-'+r.id);
    draw(); const ta=$('mt'); if(ta) ta.focus(); }));
  // questions
  on('[data-qnew]',()=>{ qForm=true; draw(); $('qt').focus(); });
  on('[data-qcancel]',()=>{ qForm=false; draw(); });
  const qf=$('qform'); if(qf) qf.addEventListener('submit',e=>{ e.preventDefault(); const t=$('qt').value.trim(), d=$('qd').value.trim(), fld=$('qf').value;
    if(!t||!d){ $('qerr').textContent='Please add your question and a short description.'; $('qerr').hidden=false; return; }
    DS.update(s=>{ s.questions.push({id:'q'+(++s.seq),firmId:me.ref,title:t,field:fld,desc:d,pledge:$('qp').value.trim(),created:new Date().toISOString(),status:'open',hands:[]}); });
    S().experts.filter(x=>x.status!=='paused'&&x.ind.includes(fld)).forEach(x=>DS.alertExpert(x.id,'question','New open question in '+fld+': "'+t+'"','expert-dashboard.html#questions'));
    qForm=false; flash='Posted. Experts in '+esc(fld)+' can now raise their hand.'; draw(); });
  on('[data-qclose]',b=>{ DS.update(s=>{ const q=s.questions.find(x=>x.id===b.dataset.qclose); q.status=q.status==='open'?'closed':'open'; }); draw(); });
  // saved
  on('[data-unsave]',b=>{ DS.update(s=>{ s.saved[me.ref]=(s.saved[me.ref]||[]).filter(id=>id!==b.dataset.unsave); }); draw(); });
  // receipts CSV
  on('[data-csv]',()=>{ const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
    const rows=[['Date paid','Charity','Expert','Topic','Amount (GBP)','Status','Reference','Receipt file']].concat(mine().filter(r=>r.state==='done'&&r.donation.stage>=3).map(r=>[DS.day(r.donation.paid),r.pledge.charity,X(r.expertId).n,r.topic,r.amount,r.donation.stage===4?'Received':'Waiting for charity','GW-'+r.id.toUpperCase(),r.donation.receipt||'']));
    DS.download(rows.map(r=>r.map(q).join(',')).join('\r\n'),'text/csv','givewise-receipts.csv'); });
  // organisation
  const of=$('oform'); if(of) of.addEventListener('submit',e=>{ e.preventDefault(); const n=$('o-n').value.trim(); if(!n) return;
    DS.update(s=>{ const f=s.firms.find(x=>x.id===me.ref); f.name=n; f.type=$('o-t').value; f.size=$('o-z').value; });
    $('orgname').textContent=n; flash='Saved.'; draw(); });
  const tf=$('tform'); if(tf) tf.addEventListener('submit',e=>{ e.preventDefault(); const n=$('t-n').value.trim(), t=$('t-t').value.trim(), em=$('t-e').value.trim().toLowerCase(), dom=em.split('@')[1]||'', site=FM().site;
    const err=!n||!em?'Please add a name and work email.':(!(dom===site||dom.endsWith('.'+site))?'Team members need an email on '+site+'.':(DS.userByEmail(em)?'That email already has an account.':''));
    if(err){ $('terr').textContent=err; $('terr').hidden=false; return; }
    DS.update(s=>{ s.firms.find(x=>x.id===me.ref).team.push({name:n,title:t,email:em,invited:true}); s.users.push({id:'u-'+me.ref+'-'+(++s.seq),role:'firm',email:em,name:n,title:t,ref:me.ref}); });
    flash='Invite sent to '+esc(em)+'. They can sign in with that email straight away.'; draw(); });
  const nm=$('named'); if(nm) nm.onclick=()=>{ DS.update(s=>{ const f=s.firms.find(x=>x.id===me.ref); f.namedOnCerts=!f.namedOnCerts; }); draw(); };
}
draw();
addEventListener('dapper-change',()=>{ const a=document.activeElement; if(a&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)) return; draw(); });
})();
