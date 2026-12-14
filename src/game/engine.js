/* Stacks City engine.
   This is the game's original core, moved here unchanged apart from asset paths while it is split into
   typed modules under src/game (see docs/architecture.md, "Strangler migration"). New code goes in typed
   modules; this file only shrinks. */
// @ts-nocheck
import { Sharpness } from './core/sharpness';
import { FINES, fineAmount, mayFine, recordFine, decayPoints } from './rules/offences';
import { playMinute, advancePlay, daysDue, minutesUntil, timeLeft, payDebt, settleNegative, owes } from './rules/life';
import { PLACE_PAY, REPEAT, RIVALS, makeCourse, ordinal, posAt, racePay, rivalTimes, runsToday } from './rules/races';
import { BUS, MISSIONS, TAXI, busBonus, busStopPay, cleanMissions, currentMission, legLimit, missionEvents, shiftStops, taxiLimit, taxiPay } from './rules/work';
import { IMPOUND_FEE, WARRANT_GRACE, canRespray, holdCar, impounded, newPaint, payImpound, resprayCost, trackDebt, warrant, warrantIn } from './rules/police';
import { sanitizeSave, parseSave, envelope as saveEnvelope, saveCode as toSaveCode } from './save/schema';
{
const BOOT=(p,t)=>{try{if(window.__boot)window.__boot(p,t)}catch(e){}};
const D=[
 {n:'Computer science',c:'#24466b',k:'#f4f1ea',l:[
  ['Data structures and algorithms','Arrays to graphs, with problems that build contest-ready instincts.',42,30,'Intermediate'],
  ['Web development with React','Components, state and hooks, building a real app as you go.',36,24,'Beginner'],
  ['Database systems','SQL, normalization and how PostgreSQL actually runs your queries.',28,20,'Intermediate'],
  ['Operating systems','Processes, memory and file systems, explained from the kernel up.',30,22,'Intermediate'],
  ['Machine learning basics','Regression, trees and neural networks, with Python notebooks.',34,26,'Intermediate'],
  ['Computer networks','From packets to HTTP: how data moves across the internet.',26,18,'Beginner']]},
 {n:'Mathematics',c:'#b7832f',k:'#1f1a12',l:[
  ['Calculus I','Limits, derivatives and integrals, with worked problems for each.',40,28,'Beginner'],
  ['Linear algebra','Vectors and matrices, and the ideas behind graphics and machine learning.',32,22,'Intermediate'],
  ['Discrete mathematics','Logic, sets, counting and graphs for computer science students.',30,20,'Beginner'],
  ['Probability and statistics','Random variables, distributions and inference with real data.',34,24,'Intermediate'],
  ['Number theory','Primes, modular arithmetic and the maths behind cryptography.',22,15,'Advanced'],
  ['Differential equations','Modelling change, from population growth to electric circuits.',28,20,'Advanced']]},
 {n:'Physics',c:'#2f5d50',k:'#f4f1ea',l:[
  ['Mechanics','Motion, forces and energy, with lab-style simulations.',38,26,'Beginner'],
  ['Electricity and magnetism','Fields, circuits and Maxwell’s equations, one step at a time.',34,24,'Intermediate'],
  ['Waves and optics','Sound, light and interference you can watch in demos.',24,16,'Intermediate'],
  ['Thermodynamics','Heat, entropy and engines, with the maths kept readable.',26,18,'Intermediate'],
  ['Modern physics','Relativity and a first careful look at quantum ideas.',28,20,'Advanced'],
  ['Physics problem sets','Exam-style problems with full worked solutions.',45,32,'Beginner']]},
 {n:'Chemistry',c:'#7b2f45',k:'#f4f1ea',l:[
  ['General chemistry','Atoms, bonding and reactions, the base for everything else.',36,25,'Beginner'],
  ['Organic chemistry','Reaction mechanisms drawn out step by step.',40,30,'Intermediate'],
  ['Physical chemistry','Kinetics, equilibrium and thermodynamics for chemists.',30,22,'Advanced'],
  ['Inorganic chemistry','The periodic table, coordination compounds and their uses.',28,20,'Intermediate'],
  ['Analytical chemistry','Measuring what is in a sample, from titration to spectroscopy.',24,16,'Intermediate'],
  ['Lab skills','Safety, technique and writing a clean lab report.',18,10,'Beginner']]},
 {n:'Biology',c:'#5d6b2c',k:'#f4f1ea',l:[
  ['Cell biology','What cells are made of and how they keep themselves running.',32,22,'Beginner'],
  ['Genetics','Inheritance, DNA and how genes are switched on and off.',30,21,'Intermediate'],
  ['Human physiology','How the body’s systems work together, organ by organ.',36,25,'Intermediate'],
  ['Ecology','Populations and ecosystems, and how they change over time.',24,16,'Beginner'],
  ['Microbiology','Bacteria, viruses and the part they play in health.',26,18,'Intermediate'],
  ['Bioinformatics','Analysing DNA and protein data with code.',28,20,'Advanced']]},
 {n:'Languages',c:'#a4472f',k:'#f4f1ea',l:[
  ['IELTS preparation','All four modules, with timed practice tests and feedback.',40,30,'Intermediate'],
  ['Academic writing','Essays, reports and papers in English that read clearly.',24,16,'Intermediate'],
  ['Spoken English','Everyday conversation and presentation practice.',30,20,'Beginner'],
  ['Japanese for beginners','Hiragana, katakana and your first conversations.',36,26,'Beginner'],
  ['German A1','The grammar and vocabulary you need for the A1 exam.',34,24,'Beginner'],
  ['Bangla literature','Major writers and works, from Tagore to today.',22,15,'Intermediate']]},
 {n:'Business',c:'#2e3440',k:'#f4f1ea',l:[
  ['Principles of accounting','Ledgers, statements and reading a balance sheet with confidence.',30,20,'Beginner'],
  ['Marketing fundamentals','Audiences, positioning and campaigns that can be measured.',26,18,'Beginner'],
  ['Microeconomics','Supply, demand and how markets set prices.',28,20,'Beginner'],
  ['Personal finance','Budgets, saving and understanding loans and interest.',18,12,'Beginner'],
  ['Entrepreneurship','Testing an idea, finding customers and planning a launch.',24,16,'Intermediate'],
  ['Project management','Planning, estimating and keeping a team on schedule.',22,15,'Intermediate']]},
 {n:'Design',c:'#5a4a8a',k:'#f4f1ea',l:[
  ['UI design fundamentals','Layout, hierarchy and colour for screens people enjoy using.',28,18,'Beginner'],
  ['Figma from zero','Frames, components and auto layout, building a full app screen.',20,12,'Beginner'],
  ['Typography','Choosing and pairing type, and setting it so it reads well.',18,12,'Intermediate'],
  ['Motion design','Timing and easing for interfaces and short animations.',22,15,'Intermediate'],
  ['UX research','Interviews, usability tests and turning findings into decisions.',24,16,'Intermediate'],
  ['Design for social media','Posts, carousels and covers that hold attention.',16,10,'Beginner']]}
];
const C=[];D.forEach((s,si)=>s.l.forEach((r,j)=>C.push({t:r[0],d:r[1],les:r[2],hrs:r[3],lvl:r[4],s:si,j,i:C.length})));
const $=id=>document.getElementById(id);
const esc=v=>String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const pad=n=>String(n).padStart(2,'0');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const body=document.body;
const FONT='"Schibsted Grotesk", system-ui, sans-serif';

/* list, chips, card */
$('groups').innerHTML=D.map((s,si)=>`<div><h3><span class="dot" style="background:${s.c}"></span><b>${pad(si+1)}</b>${esc(s.n)}</h3><ul>${C.filter(c=>c.s===si).map(c=>`<li><button type="button" data-i="${c.i}"><span>${esc(c.t)}</span><span>${c.les} lessons</span></button></li>`).join('')}</ul></div>`).join('');
$('chips').innerHTML=D.map((s,si)=>`<button class="chip" type="button" data-b="${si}"><i style="background:${s.c}"></i><b>${pad(si+1)}</b>${esc(s.n)}</button>`).join('');
let api=null;
function fillCard(co){const s=D[co.s];$('cband').style.background=s.c;$('cdot').style.background=s.c;$('cs').textContent=s.n;$('cn').textContent=`Shelf ${pad(co.s+1)} · Volume ${co.j+1}`;$('ct').textContent=co.t;$('cd').textContent=co.d;$('cl').textContent=co.les;$('ch').textContent=co.hrs;$('cv').textContent=co.lvl;$('card').hidden=false;}
function hideCard(){$('card').hidden=true}
$('groups').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const co=C[+b.dataset.i];closeSheet(true);if(api)api.pick(co.i);else fillCard(co)});
const close=()=>{if(api)api.unpick();else hideCard()};
$('x').onclick=close;$('put').onclick=close;
let opener=null,goImpl=null;
function openSheet(from){const sh=$('sheet');opener=from||document.activeElement;sh.hidden=false;
  for(const n of document.querySelectorAll('nav [data-open]'))n.setAttribute('aria-expanded','true');
  sh.querySelector('.sheet-body').scrollTop=0;$('sx').focus({preventScroll:true})}
function closeSheet(keep){const sh=$('sheet');if(sh.hidden)return;sh.hidden=true;for(const n of document.querySelectorAll('nav [data-open]'))n.setAttribute('aria-expanded','false');if(!keep&&opener&&opener.isConnected)opener.focus({preventScroll:true})}
/* scroll destinations: the 3D page scrolls the camera there; without 3D the panels sit in the page */
function go(w){closeSheet(true);if(goImpl)return goImpl(w);const el=$(w==='join'?'join':w==='how'?'how':'stage');el?.scrollIntoView({behavior:reduce?'auto':'smooth'});if(w==='join')setTimeout(()=>$('email').focus({preventScroll:true}),400)}
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){e.preventDefault();openSheet(o);return}
  const g=e.target.closest('[data-go]');if(g){e.preventDefault();if(g.id==='start')close();go(g.dataset.go)}});
$('sx').onclick=()=>closeSheet();
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();go('top')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').hidden){closeSheet();e.stopImmediatePropagation()}});
$('form').addEventListener('submit',e=>{e.preventDefault();const v=$('email').value.trim();$('msg').textContent=/^\S+@\S+\.\S+$/.test(v)?'Sign-up isn’t connected in this preview, so nothing was sent.':'Enter an email address like name@example.com.'});

function noGL(){
  body.classList.add('nogl');if(window.__bootFail)window.__bootFail();$('c')?.remove();
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideCard()});
  const f=$('fallback');f.hidden=false;
  f.innerHTML=C.map(c=>{const s=D[c.s];return `<button class="cv" type="button" data-i="${c.i}" style="background:${s.c};color:${s.k}">${esc(c.t)}</button>`}).join('');
  f.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)fillCard(C[+b.dataset.i])});
  $('browse').onclick=e=>openSheet(e.currentTarget);
  $('hint').textContent='Tap a cover to open it.';
}

/* cover artwork for the 48 course volumes, drawn like a university press series */
function drawCover(x,X,Y,w,h,co){
  const s=D[co.s],ink=s.k,si=co.s;
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);
  x.fillStyle=s.c;x.fillRect(0,0,w,h);
  const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.16)');g.addColorStop(.06,'rgba(255,255,255,.05)');g.addColorStop(.12,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.06)');x.fillStyle=g;x.fillRect(0,0,w,h);
  /* motif, tone on tone, lower half */
  x.save();x.strokeStyle=ink;x.fillStyle=ink;x.globalAlpha=.3;x.lineWidth=2;
  const top=h*.5,bot=h*.86,mh=bot-top,L=18,R=w-18,sd=co.j*17+si*5;
  x.beginPath();x.rect(L,top,R-L,mh);x.clip();
  if(si===0){const n=10,cs=(R-L)/n;for(let r=0;r*cs<mh;r++)for(let c=0;c<n;c++){const on=((r*7+c*3+sd)%5)<2;if(on)x.fillRect(L+c*cs+2,top+r*cs+2,cs-4,cs-4);else x.strokeRect(L+c*cs+3,top+r*cs+3,cs-6,cs-6)}}
  else if(si===1){for(let k=1;k<12;k++){x.beginPath();x.arc(L,bot,k*(18+co.j*2),-Math.PI/2,0);x.stroke()}}
  else if(si===2){for(let k=0;k<9;k++){x.beginPath();for(let px=L;px<=R;px+=3){const y=top+10+k*12+Math.sin((px+sd*9)/(14+co.j*3))*6*(1-k/12);px===L?x.moveTo(px,y):x.lineTo(px,y)}x.stroke()}}
  else if(si===3){const r=16;for(let row=0;row<8;row++)for(let c=0;c<9;c++){const cx=L+c*r*1.74+(row%2)*r*.87,cy=top+row*r*1.5;x.beginPath();for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.stroke()}}
  else if(si===4){let q=sd;const rr=()=>{q=(q*9301+49297)%233280;return q/233280};for(let k=0;k<14;k++){x.beginPath();x.arc(L+rr()*(R-L),top+rr()*mh,8+rr()*28,0,7);x.stroke()}}
  else if(si===5){for(let k=0;k<11;k++){const len=(R-L)*(.35+((k*37+sd)%60)/100);x.fillRect(L,top+6+k*11,len,3)}}
  else if(si===6){const n=7;for(let k=0;k<n;k++){const bw=(R-L)/n,bh=mh*(.2+.11*k+((k+sd)%3)*.04);x.strokeRect(L+k*bw+3,bot-bh,bw-6,bh)}}
  else{x.beginPath();x.arc(L+(R-L)*.38,top+mh*.48,mh*.36,0,7);x.stroke();x.strokeRect(L+(R-L)*.42,top+mh*.16,mh*.56,mh*.56);x.beginPath();x.moveTo(L+8,bot-4);x.lineTo(L+(R-L)*.3,top+mh*.2);x.lineTo(L+(R-L)*.55,bot-4);x.closePath();x.stroke()}
  x.restore();
  /* type */
  x.fillStyle=ink;x.textBaseline='alphabetic';
  x.font=`700 13px ${FONT}`;try{x.letterSpacing='2px'}catch(e){}
  x.fillText(s.n.toUpperCase(),18,30);
  try{x.letterSpacing='0px'}catch(e){}
  x.globalAlpha=.5;x.fillRect(18,40,w-36,1.5);x.globalAlpha=1;
  let fs=30,lines;const maxW=w-36;
  for(;fs>=18;fs-=2){x.font=`700 ${fs}px ${FONT}`;lines=[];let cur='';for(const word of co.t.split(' ')){const t=cur?cur+' '+word:word;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=word}else cur=t}lines.push(cur);if(lines.length<=3&&lines.every(l=>x.measureText(l).width<=maxW))break}
  lines.forEach((l,k)=>x.fillText(l,18,58+fs*.82+k*fs*1.06));
  x.globalAlpha=.5;x.fillRect(18,h-38,w-36,1.5);x.globalAlpha=1;
  x.font=`800 13px ${FONT}`;x.fillText('STACKS',18,h-16);
  x.font=`500 13px ${FONT}`;x.textAlign='right';x.fillText(co.lvl,w-18,h-16);x.textAlign='left';
  x.restore();
}

/* ---------- opening scenes: home, the drive, the library from outside, walking in ---------- */
async function buildExterior(THREE,{renderer,low}){
  let seed=11;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647,rb=(a,b)=>a+(b-a)*rr();
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),E=x=>x<=0?0:x>=1?1:x*x*(3-2*x),C01=x=>x<0?0:x>1?1:x;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,.1,1400);
  const SUN=V(.62,.36,.7).normalize();
  const HZ=new THREE.Color('#e6d8c4');scene.fog=new THREE.FogExp2(HZ,.0042);scene.background=HZ;

  /* sky: low morning sun, warm horizon */
  const skyMat=new THREE.ShaderMaterial({uniforms:{sun:{value:SUN},zen:{value:new THREE.Vector3(.40,.58,.76)},hor:{value:new THREE.Vector3(.95,.85,.71)},gnd:{value:new THREE.Vector3(.80,.77,.70)},sg:{value:1}},side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vd;void main(){vd=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`uniform vec3 sun,zen,hor,gnd;uniform float sg;varying vec3 vd;void main(){vec3 d=normalize(vd);float h=clamp(d.y,0.,1.);
      vec3 c=mix(hor,zen,pow(h,.5));
      if(d.y<0.)c=mix(hor,gnd,clamp(-d.y*5.,0.,1.));float s=max(dot(d,sun),0.);c+=vec3(1.,.8,.55)*(pow(s,6.)*.28+pow(s,900.)*2.5)*sg;
      c=pow(c,vec3(2.2));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,16),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(40,24,12),skyMat));{
   const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(envScene,0,.1,100).texture;scene.environmentIntensity=.7;pm.dispose()}
  const hemi=new THREE.HemisphereLight('#d4e2ee','#86795f',1.05);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#ffd6a1',3.1);scene.add(sun,sun.target);
  if(!low){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=220;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03}

  /* canvas textures */
  const tex=(w,h,draw,rx=1,ry=1,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
  const noise=(g,w,h,n,a,cs)=>{for(let i=0;i<n;i++){g.fillStyle=cs[i%cs.length];g.globalAlpha=a*rr();const s=rb(1,3.5);g.fillRect(rr()*w,rr()*h,s,s)}g.globalAlpha=1};
  /* v24 reflections: the sky that paint and glass reflect gets a ring of city blocks on its horizon, grey by day and with lit
     windows at night, so a car shows a skyline sliding over its clearcoat instead of a plain gradient */
  const ENVB={};{let s7=97;const lr=()=>(s7=(s7*16807)%2147483647)/2147483647;
   const fT=tex(128,128,(g,w,h)=>{g.fillStyle='#b4b9bd';g.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=4;x<w;x+=12){g.fillStyle=lr()<.5?'#56616b':'#48525b';g.fillRect(x,y,9,10)}});
   const lT=tex(128,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=4;x<w;x+=12){if(lr()<.45)continue;g.fillStyle=lr()<.8?'#ffd9a0':'#cfe6ff';g.fillRect(x,y,9,10)}});
   ENVB.w=new THREE.MeshBasicMaterial({map:fT,fog:false});ENVB.l=new THREE.MeshBasicMaterial({map:lT,fog:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});ENVB.l.color.setScalar(0);
   for(let i=0;i<30;i++){const a=i/30*Math.PI*2+lr()*.12,r=26+lr()*6,hh=3+lr()*lr()*14,wd=5+lr()*5,b=new THREE.BoxGeometry(wd,hh+1,5);b.translate(0,(hh+1)/2-1,0);
     for(const m of[ENVB.w,ENVB.l]){const o=new THREE.Mesh(b,m);o.position.set(Math.cos(a)*r,0,Math.sin(a)*r);o.lookAt(0,0,0);envScene.add(o)}}}
  const M=(o)=>new THREE.MeshStandardMaterial(o);
  /* v23 roads: asphalt painted three times from one seed (colour, roughness and a bump map), so the aggregate, the polished wheel
     tracks, sealed cracks and worn white paint all line up. Kinds: C a 10 m street with bike lanes, L a 7 m road, P plain */
  const roadTex=(kind,rx=1,ry=1)=>{const big=!low,W0=kind==='P'?(big?512:256):(big?512:256),H0=kind==='P'?W0:W0*2,k=W0/512;
    const paint=(g,w,h,ly)=>{let sd=kind==='P'?771:kind==='L'?517:313;const lr=()=>(sd=(sd*16807)%2147483647)/2147483647;
      const C=(c,r,b)=>ly==='c'?c:ly==='r'?r:b;g.globalAlpha=1;g.fillStyle=C('#2c2e30','#d8d8d8','#808080');g.fillRect(0,0,w,h);
      for(let i=0;i<110;i++){const x=lr()*w,y=lr()*h,r=(20+lr()*110)*k,a=.04+lr()*.08,d=lr()<.5;g.globalAlpha=ly==='b'?0:a;g.fillStyle=d?C('#1f2022','#bdbdbd',''):C('#3d3f42','#ececec','');g.beginPath();g.ellipse(x,y,r,r*(.5+lr()*.6),lr()*3,0,7);g.fill()}
      const bl=68*k,L1=[76*k,256*k],L2=[256*k,436*k];
      if(kind==='C'){g.globalAlpha=ly==='c'?.9:.5;g.fillStyle=C('#3a6553','#c8c8c8','#808080');g.fillRect(0,0,bl,h);g.fillRect(w-bl,0,bl,h)}
      if(kind!=='P')for(const[a,b]of kind==='C'?[L1,L2]:[[40*k,256*k],[256*k,472*k]]){const c=(a+b)/2;for(const o of[-42*k,42*k]){for(let y=0;y<h;y+=8){g.globalAlpha=(.1+lr()*.08)*(ly==='b'?0:1);g.fillStyle=C('#141516','#8c8c8c','');g.fillRect(c+o-13*k+lr()*3*k,y,26*k,8)}}
        for(let y=0;y<h;y+=6){g.globalAlpha=(.05+lr()*.06)*(ly==='b'?0:1);g.fillStyle=C('#101112','#9a9a9a','');g.fillRect(c-9*k+lr()*4*k,y,18*k,6)}}
      if(kind==='P'){for(let i=0;i<40;i++){const x=lr()*w,y=lr()*h,a=lr()*6.28,r=(30+lr()*80)*k;g.globalAlpha=ly==='b'?0:.06;g.fillStyle=C('#141516','#8c8c8c','');g.beginPath();g.ellipse(x,y,r,9*k,a,0,7);g.fill()}}
      const n=(w*h/(big?16:22))|0;for(let i=0;i<n;i++){const x=lr()*w,y=lr()*h,v=lr(),s=1+lr()*(big?2.2:1.4);g.globalAlpha=.35+lr()*.45;
        g.fillStyle=v<.45?C('#56595c','#ebebeb','#b4b4b4'):v<.7?C('#6d7073','#f4f4f4','#c8c8c8'):v<.92?C('#1a1b1c','#c4c4c4','#4a4a4a'):C('#7d7466','#f0f0f0','#d0d0d0');g.fillRect(x,y,s,s)}
      g.lineCap='round';for(let i=0;i<(kind==='P'?4:7);i++){let x=lr()*w,y=lr()*h;const hor=lr()<.35,len=(60+lr()*260)*k;g.globalAlpha=.55;g.strokeStyle=C('#151617','#7c7c7c','#585858');g.lineWidth=(2+lr()*3)*k;g.beginPath();g.moveTo(x,y);
        for(let t=0;t<len;t+=10*k){x+=(hor?10*k:(lr()-.5)*7*k);y+=(hor?(lr()-.5)*7*k:10*k);g.lineTo(x,y)}g.stroke()}
      const P=(x,y,ww,hh)=>{g.globalAlpha=.92;g.fillStyle=C('#e4e4dc','#8e8e8e','#a6a6a6');g.fillRect(x,y,ww,hh);const m=(ww*hh/(big?14:20))|0;for(let i=0;i<m;i++){g.globalAlpha=.25+lr()*.5;g.fillStyle=C('#4a4c4e','#cfcfcf','#8a8a8a');const s=1+lr()*2.5;g.fillRect(x+lr()*ww,y+lr()*hh,s,s)}};
      if(kind==='C'){P(bl,0,8*k,h);P(w-bl-8*k,0,8*k,h);for(let y=0;y<h;y+=512*k)P(w/2-4*k,y,8*k,205*k);
        for(const cx of[bl/2,w-bl/2])for(const y of[300*k,812*k]){g.globalAlpha=.85;g.strokeStyle=C('#e4e4dc','#8e8e8e','#a6a6a6');g.lineWidth=3.5*k;for(const dy of[-17,17]){g.beginPath();g.arc(cx,y+dy*k,10*k,0,7);g.stroke()}
          g.beginPath();g.moveTo(cx,y-17*k);g.lineTo(cx-6*k,y+2*k);g.lineTo(cx,y+17*k);g.moveTo(cx-6*k,y+2*k);g.lineTo(cx+5*k,y-8*k);g.lineTo(cx,y-17*k);g.moveTo(cx+5*k,y-8*k);g.lineTo(cx+9*k,y-12*k);g.stroke()}}
      if(kind==='L'){P(20*k,0,10*k,h);P(w-30*k,0,10*k,h);for(let y=0;y<h;y+=512*k)P(w/2-5*k,y,10*k,205*k)}
      g.globalAlpha=1};
    const mk=(ly,srgb)=>tex(W0,H0,(g,w,h)=>paint(g,w,h,ly),rx,ry,srgb);
    return{map:mk('c',true),roughnessMap:big?mk('r',false):null,bumpMap:big?mk('b',false):null,bumpScale:big?.9:1}};
  const grass=M({map:tex(256,256,(g,w,h)=>{g.fillStyle='#5d7a3c';g.fillRect(0,0,w,h);noise(g,w,h,5000,.5,['#4a6630','#76924c','#6f7a3c','#3f5a2c'])},260,260),roughness:1});
  noise({fillRect(){},set fillStyle(v){},set globalAlpha(v){}},256,512,9000,.35,['#000']);/* keeps the seeded random sequence the town layout was drawn with */
  const asph=M({...roadTex('L'),roughness:.95});
  const pave=M({map:tex(256,256,(g,w,h)=>{g.fillStyle='#a9aaa6';g.fillRect(0,0,w,h);{let sd=97;const lr=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let r=0;r<4;r++)for(let i=-1;i<=2;i++){const x=i*128+(r%2)*64;g.fillStyle=`hsl(${200+lr()*20},${3+lr()*4}%,${60+lr()*10}%)`;g.fillRect(x,r*64,128,64)}}
      noise(g,w,h,4000,.25,['#8f908c','#c3c4c0']);g.strokeStyle='rgba(38,40,42,.5)';g.lineWidth=2;
      for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}for(let r=0;r<4;r++)for(let i=0;i<=2;i++){const x=i*128+(r%2)*64;g.beginPath();g.moveTo(x,r*64);g.lineTo(x,r*64+64);g.stroke()}}),roughness:.85});
  const conc=M({map:tex(256,256,(g,w,h)=>{g.fillStyle='#c4c4bf';g.fillRect(0,0,w,h);noise(g,w,h,6000,.18,['#b1b1ac','#d5d5d0','#a4a4a0'])},2,2),roughness:.88});
  const oak=M({color:'#b07a4b',roughness:.6});
  const dark=M({color:'#26282a',roughness:.55,metalness:.3});
  const steel=M({color:'#8d9194',roughness:.35,metalness:.85});
  const glass=new THREE.MeshStandardMaterial({color:'#20303a',roughness:.06,metalness:.95,transparent:true,opacity:.55,envMapIntensity:1.4});
  const white=M({color:'#ece8e0',roughness:.8});
  const timber=M({map:tex(128,256,(g,w,h)=>{g.fillStyle='#3e2f24';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle=`hsl(25,${22+rr()*10}%,${16+rr()*8}%)`;g.fillRect(x,0,7,h)}noise(g,w,h,1500,.2,['#2a1f17'])},3,1),roughness:.75});
  const glow=(warm,rows)=>new THREE.MeshBasicMaterial({map:tex(512,256,(g,w,h)=>{g.fillStyle=warm;g.fillRect(0,0,w,h);
      for(let r=0;r<rows;r++){const y=h*(r+.15)/rows,hh=h/rows*.62;for(let x=0;x<w;){const bw=rb(2,6);g.fillStyle=`hsl(${rb(0,50)},${rb(25,55)}%,${rb(28,52)}%)`;g.fillRect(x,y+rb(0,hh*.2),bw,hh*rb(.75,1));x+=bw+.5}
        g.fillStyle='rgba(40,30,20,.5)';g.fillRect(0,y+hh,w,3)}
      const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,240,210,.35)');gr.addColorStop(1,'rgba(0,0,0,.15)');g.fillStyle=gr;g.fillRect(0,0,w,h)},6,1),fog:true});

  /* blob shadow for low tier and under cars */
  const blobT=tex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},1,1,false);
  const blobM=new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,color:'#000'});
  const blob=(w,l)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),blobM);m.rotation.x=-Math.PI/2;m.position.y=.035;return m};

  const box=(par,mat,x,y,z,w,h,d,ry=0,cast=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=cast&&!low;m.receiveShadow=!low;par.add(m);return m};

  const COL=[],BLD=[],RES=[],TP=[],FREC=[],PREC=[],RFK=new Map();
  const colC=(x,z,r)=>{COL.push({c:1,x,z,r})};
  const colB=(x,z,w,d,ry=0,k)=>{const o={c:0,x,z,hw:w/2,hd:d/2,co:Math.cos(ry),si:Math.sin(ry),r:Math.hypot(w,d)/2};COL.push(o);if(k)BLD.push({x,z,w,d,ry,k});return o};
  const hN={x:0,z:0,d:0};
  function hit(o,px,pz,pr){const dx=px-o.x,dz=pz-o.z;
    if(o.c){const dd=dx*dx+dz*dz,R=pr+o.r;if(dd>=R*R)return false;const d=Math.sqrt(dd)||1e-4;hN.x=dx/d;hN.z=dz/d;hN.d=R-d;return true}
    const lx=dx*o.co-dz*o.si,lz=dx*o.si+dz*o.co,qx=Math.max(-o.hw,Math.min(o.hw,lx)),qz=Math.max(-o.hd,Math.min(o.hd,lz));let nx=lx-qx,nz=lz-qz;const dd=nx*nx+nz*nz;
    if(dd>=pr*pr)return false;
    if(dd>1e-8){const d=Math.sqrt(dd);nx/=d;nz/=d;hN.d=pr-d}
    else{const ex=o.hw-Math.abs(lx),ez=o.hd-Math.abs(lz);if(ex<ez){nx=Math.sign(lx)||1;nz=0;hN.d=ex+pr}else{nx=0;nz=Math.sign(lz)||1;hN.d=ez+pr}}
    hN.x=nx*o.co+nz*o.si;hN.z=-nx*o.si+nz*o.co;return true}
  const blocked=(x,z,m)=>RES.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)||COL.some(o=>Math.abs(o.x-x)<o.r+m&&Math.abs(o.z-z)<o.r+m&&hit(o,x,z,m));

  /* ground */
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(2600,2600),grass);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=!low;scene.add(gnd);

  /* road: from the home street, out past the fields, to the library's drop-off */
  const RP=[[-260,175],[-175,175],[-125,170],[-96,148],[-84,112],[-74,74],[-58,44],[-38,33.5],[-8,33],[30,33],[70,36],[120,48]].map(([x,z])=>V(x,0,z));
  const road=new THREE.CatmullRomCurve3(RP,false,'centripetal');
  const ribbon=(curve,w,y,mat,vlen)=>{const L=curve.getLength(),n=Math.ceil(L/2),pos=[],uv=[],idx=[];
    for(let i=0;i<=n;i++){const u=i/n,p=curve.getPointAt(u),t=curve.getTangentAt(u),nx=-t.z,nz=t.x,l=Math.hypot(nx,nz)||1;
      pos.push(p.x+nx/l*w/2,y,p.z+nz/l*w/2,p.x-nx/l*w/2,y,p.z-nz/l*w/2);uv.push(0,u*L/vlen,1,u*L/vlen);if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.receiveShadow=!low;scene.add(m);return m};
  ribbon(road,7,.05,asph,14);
  ribbon(road,11.5,.03,pave,6).material=pave.clone();
  /* sample the road once for placing things beside it */
  const RS=[];{const L=road.getLength();for(let d=0;d<L;d+=2){const u=d/L,p=road.getPointAt(u),t=road.getTangentAt(u);RS.push({p,t,d})}}
  const nearRoad=(x,z,m)=>RS.some(s=>(s.p.x-x)**2+(s.p.z-z)**2<m*m);

  /* the car's path: down the drive, then the left lane (traffic keeps left) */
  const lane=[];{const L=road.getLength();for(let d=0;d<L;d+=6){const u=d/L,p=road.getPointAt(u);if(p.x<-142||p.x>16)continue;const t=road.getTangentAt(u);lane.push(V(p.x+t.z*1.75,0,p.z-t.x*1.75))}}
  const HOME=V(-150,0,194);
  const carPath=new THREE.CatmullRomCurve3([V(-150,0,186.5),V(-150,0,181),V(-148,0,176.5),...lane.filter(p=>p.x>-138)],false,'centripetal');
  const CL=carPath.getLength();
  const STOP=V(1.5,0,31.25);let uStop=1;{let best=1e9;for(let i=0;i<=600;i++){const u=i/600,d=carPath.getPointAt(u).distanceToSquared(STOP);if(d<best){best=d;uStop=u}}}

  /* the car: a compact estate in deep green */
  function makeCar(paint,lite){
    const car=new THREE.Group(),body=new THREE.Group();car.add(body);
    const pm=new THREE.MeshPhysicalMaterial({color:paint,metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.08});
    const sh=new THREE.Shape();sh.moveTo(-2.17,.32);sh.lineTo(-1.8,.32);sh.absarc(-1.36,.36,.42,Math.PI,0,true);sh.lineTo(.92,.32);sh.absarc(1.36,.36,.42,Math.PI,0,true);
    sh.lineTo(2.18,.34);sh.quadraticCurveTo(2.3,.5,2.24,.66);sh.quadraticCurveTo(2.16,.8,1.9,.84);sh.lineTo(.78,.95);sh.lineTo(-1.95,1.0);sh.quadraticCurveTo(-2.2,.98,-2.22,.82);sh.lineTo(-2.2,.42);sh.closePath();
    const bg=new THREE.ExtrudeGeometry(sh,{depth:1.62,bevelEnabled:true,bevelThickness:.09,bevelSize:.07,bevelSegments:3,curveSegments:10});bg.translate(0,0,-.81);
    const b=new THREE.Mesh(bg,pm);b.castShadow=!low;body.add(b);
    const gs=new THREE.Shape();gs.moveTo(.8,.93);gs.quadraticCurveTo(.2,1.36,-.15,1.43);gs.lineTo(-1.62,1.44);gs.quadraticCurveTo(-1.9,1.38,-2.0,.98);gs.closePath();
    const gg=new THREE.ExtrudeGeometry(gs,{depth:1.36,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:8});gg.translate(0,0,-.68);
    const gm=new THREE.MeshStandardMaterial({color:'#111619',roughness:.05,metalness:.9,envMapIntensity:1.6});const gl=new THREE.Mesh(gg,gm);gl.castShadow=!low;body.add(gl);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(1.5,.05,1.38),pm);roof.position.set(-.9,1.47,0);body.add(roof);
    if(!lite)for(const z of[-.7,.7]){const rail=new THREE.Mesh(new THREE.BoxGeometry(1.3,.03,.04),steel);rail.position.set(-.9,1.51,z);body.add(rail)}
    const trim=M({color:'#141516',roughness:.7});
    const sk=new THREE.Mesh(new THREE.BoxGeometry(1.7,.14,1.78),trim);sk.position.set(0,.34,0);body.add(sk);
    const hl=new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff6e6',emissiveIntensity:0,roughness:.2});
    const tl=new THREE.MeshStandardMaterial({color:'#5a0d0d',emissive:'#ff2a1a',emissiveIntensity:.25,roughness:.3});
    for(const z of[-.62,.62]){const h=new THREE.Mesh(new THREE.BoxGeometry(.06,.07,.42),hl);h.position.set(2.25,.7,z);body.add(h)}
    const t=new THREE.Mesh(new THREE.BoxGeometry(.05,.06,1.55),tl);t.position.set(-2.27,.88,0);body.add(t);
    if(!lite)for(const z of[-.98,.98]){const mi=new THREE.Mesh(new THREE.BoxGeometry(.2,.1,.12),pm);mi.position.set(.62,1.0,z);body.add(mi)}
    if(!lite){const plate=new THREE.Mesh(new THREE.BoxGeometry(.02,.12,.52),white);plate.position.set(2.31,.46,0);body.add(plate)}
    const tire=new THREE.CylinderGeometry(.35,.35,.24,lite?14:24);tire.rotateX(Math.PI/2);const rim=new THREE.CylinderGeometry(.23,.23,.25,18);rim.rotateX(Math.PI/2);
    const tm=M({color:'#1a1a1a',roughness:.9}),wheels=[];
    for(const x of[-1.36,1.36])for(const z of[-.8,.8]){const w=new THREE.Group();w.position.set(x,.35,z);const a=new THREE.Mesh(tire,tm),r=new THREE.Mesh(rim,steel);a.castShadow=!low;w.add(a,r);
      if(!lite)for(let k=0;k<5;k++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.04,.36,.02),steel);sp.rotation.z=k*Math.PI*2/5;sp.position.z=z>0?.13:-.13;w.add(sp)}car.add(w);wheels.push(w)}
    car.add(blob(5.2,2.4));
    if(lite){car.updateMatrixWorld(true);const gr=new Map();car.traverse(o=>{if(o.isMesh){let a=gr.get(o.material);if(!a)gr.set(o.material,a=[]);a.push(o)}});
      for(const[mt,a]of gr){if(a.length<2)continue;let n=0;const gs=a.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);n+=g.attributes.position.count;return g});
        const P=new Float32Array(n*3),N=new Float32Array(n*3);let i=0;for(const g of gs){P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);i+=g.attributes.position.count}
        const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(P,3));mg.setAttribute('normal',new THREE.BufferAttribute(N,3));const m=new THREE.Mesh(mg,mt);m.castShadow=a[0].castShadow;for(const o of a)o.parent.remove(o);car.add(m)}}
    return{car,body,wheels,hl,tl}}
  const hero=makeCar('#203d34');scene.add(hero.car);
  const parked=[['#c9c6bf',V(-24,0,36.8),Math.PI],['#7a1f22',V(26,0,36.8),Math.PI],['#3a4a5e',V(-158,0,186),Math.PI/2]];
  if(!low)parked.push(['#e8e4da',V(38,0,36.8),Math.PI]);
  for(const[c,p,r]of parked)colB(p.x,p.z,4.7,2.05,r)

  /* home: a two-storey house, white render with a dark timber upper box, lights still on inside */
  const home=new THREE.Group();home.position.copy(HOME);scene.add(home);
  {const warm=glow('#f2c98a',2);
   box(home,white,0,1.6,0,13,3.2,9);box(home,timber,1.5,4.65,-.8,10,2.9,9.6);box(home,dark,0,3.25,0,13.3,.12,9.3);box(home,dark,1.5,6.15,-.8,10.3,.14,9.9);
   const gw=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.5),warm);gw.position.set(-2.4,1.45,-4.52);gw.rotation.y=Math.PI;home.add(gw);
   const gf=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.5),glass);gf.position.set(-2.4,1.45,-4.56);gf.rotation.y=Math.PI;home.add(gf);
   const uw=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.9),warm);uw.position.set(1.5,4.7,-5.62);uw.rotation.y=Math.PI;home.add(uw);
   const uf=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.9),glass);uf.position.set(1.5,4.7,-5.66);uf.rotation.y=Math.PI;home.add(uf);
   for(let i=0;i<7;i++)box(home,oak,-2.3+i*1.25,4.7,-5.75,.07,2.2,.18);
   box(home,oak,3.6,1.15,-4.53,1.1,2.3,.08);box(home,dark,3.6,2.45,-5.2,2.2,.1,1.5);
   const dl=new THREE.PointLight('#ffcf8a',6,7,2);dl.position.set(3.6,2.3,-5.3);home.add(dl);
   for(const x of[-7.5,7.5])box(home,conc,x,.5,-9,.25,1,8);box(home,conc,-4.6,.5,-13,5.8,1,.25);box(home,conc,5.2,.5,-13,4.6,1,.25)}
  colB(HOME.x,HOME.z,13.4,9.4,0,'home');for(const x of[-7.5,7.5])colB(HOME.x+x,HOME.z-9,.3,8);colB(HOME.x-4.6,HOME.z-13,5.8,.3);colB(HOME.x+5.2,HOME.z-13,4.6,.3);
  ribbon(new THREE.CatmullRomCurve3([V(-150,0,190),V(-150,0,178)]),4.2,.045,conc.clone());

  /* neighbours along the home street */
  const NB=[[-215,194,0],[-188,194,0],[-118,196,0],[-205,155,Math.PI],[-178,155,Math.PI],[-150,154,Math.PI]];
  for(const[x,z,r]of NB){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;scene.add(g);const w=rb(10,14),d=rb(8,10),c=rr()<.5?white:conc;colB(x,z,w,d,r,'h');
    box(g,c,0,1.6,0,w,3.2,d);if(rr()<.7)box(g,rr()<.5?timber:c,rb(-1.5,1.5),4.6,0,w*.7,2.8,d*.9);
    const gw=new THREE.Mesh(new THREE.PlaneGeometry(w*.45,2.2),rr()<.4?glow('#f0c890',2):glass);gw.position.set(rb(-1,1),1.5,-d/2-.02);gw.rotation.y=Math.PI;g.add(gw)}

  /* campus blocks around the library */
  const bandT=tex(256,256,(g,w,h)=>{g.fillStyle='#c9c3b8';g.fillRect(0,0,w,h);for(let r=0;r<4;r++){g.fillStyle='#2b3740';g.fillRect(0,r*64+18,w,30);g.fillStyle='rgba(255,236,200,.25)';for(let x=0;x<w;x+=32)if(rr()<.35)g.fillRect(x+2,r*64+20,28,26);
      g.fillStyle='#9a9286';for(let x=0;x<w;x+=32)g.fillRect(x,r*64+18,3,30)}noise(g,w,h,2000,.15,['#b1aa9f'])});
  for(const[x,z,w,d,f,r]of[[48,-26,34,16,4,.3],[-46,-20,28,18,3,-.4],[60,6,18,24,3,0],[2,-62,46,16,5,0],[28,72,30,14,3,.1],[-30,76,24,16,4,-.2]]){
    const m=new THREE.MeshStandardMaterial({map:bandT.clone(),roughness:.8});m.map.repeat.set(w/8,f/4);m.map.needsUpdate=true;
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;scene.add(g);box(g,m,0,f*2,0,w,f*4,d);colB(x,z,w,d,r,'c');box(g,dark,0,f*4+.25,0,w+.4,.5,d+.4)}


  /* ---------- the city: twelve districts, avenues with bike lanes, a river, a maglev loop and learning hubs ---------- */
  let s2=7;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647,q2=(a,b)=>a+(b-a)*r2(),pk=a=>a[(r2()*a.length)|0];
  const J70=RS.reduce((b,s)=>Math.abs(s.p.x+70)<Math.abs(b.p.x+70)?s:b).p;
  const RIV=[615,705],BR=[-45,160],BND=[-470,1240,-450,1000];
  /* streets: [x0,z0,x1,z1], 10 m of carriageway with green bike lanes and 4 m of pavement each side */
  const TR=[
   [-420,-400,580,-400],[-420,-280,580,-280],[-420,-160,580,-160],[-420,-45,1120,-45],[100,48,580,48],[100,160,220,160],[460,160,1120,160],[-420,280,580,280],[100,400,580,400],
   [-420,-400,-420,280],[-300,-400,-300,-45],[-180,-400,-180,-45],[-70,-400,-70,J70.z],[100,-400,100,492],[220,-400,220,400],[340,-400,340,48],[460,-400,460,492],[580,-400,580,978],
   [-260,RP[0].z,-260,280],[740,-400,740,400],[860,-400,860,400],[-100,492,580,492],[-100,978,580,978],[1120,-400,1120,400]];
  /* two roads that leave the ground: the Garden Flyover over Garden Avenue, and the Runway Underpass under the airfield */
  const FLY={n:'Garden Flyover',x:340,z0:288,z1:486,hw:6,prof:[[288,0],[296,0],[364,6.2],[428,6.2],[478,0],[486,0]]},TUN={n:'Runway Underpass',x:-100,z0:497,z1:973,hw:6,prof:[[497,0],[506,0],[590,-8.6],[862,-8.6],[946,0],[973,0]]},PATHS=[FLY,TUN];
  const yAt=(P,z)=>{const f=P.prof;if(z<=f[0][0]||z>=f[f.length-1][0])return 0;for(let i=0;i<f.length-1;i++){const[a,ya]=f[i],[b,yb]=f[i+1];if(z<=b){const k=(z-a)/(b-a);return ya+(yb-ya)*(1-Math.cos(k*Math.PI))/2}}return 0};
  RES.push([333,347,284,488],[-107,-93,488,975],[-440,570,503,966],[1132,1250,-420,130],[1132,1250,140,420],[1028,1080,-332,-240],[1030,1078,234,294]);
  const offM=(m,f,u)=>{const k=m.clone();k.polygonOffset=true;k.polygonOffsetFactor=f;k.polygonOffsetUnits=u;return k};
  noise({fillRect(){},set fillStyle(v){},set globalAlpha(v){}},256,512,9000,.3,['#000']);
  const asphC=M({...roadTex('C'),roughness:.95,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
  const pave2=offM(pave,1,4);
  noise({fillRect(){},set fillStyle(v){},set globalAlpha(v){}},256,256,9000,.3,['#000']);
  const asphP=M({...roadTex('P',1,1),roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4});
  const TS=[];
  for(const[a,b,c,d]of TR){const cv=new THREE.LineCurve3(V(a,0,b),V(c,0,d));ribbon(cv,10,.05,asphC,20);ribbon(cv,18,.03,pave2,6);
    const L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L;for(let s=0;s<=L;s+=2)TS.push({p:V(a+tx*s,0,b+tz*s),t:V(tx,0,tz),d:s,L})}
  const segD=(x,z,[a,b,c,d])=>{const vx=c-a,vz=d-b,l2=vx*vx+vz*vz,k=Math.max(0,Math.min(1,((x-a)*vx+(z-b)*vz)/l2));return Math.hypot(x-a-vx*k,z-b-vz*k)};
  const nearTown=(x,z,m)=>TR.some(s=>segD(x,z,s)<m);
  const JN=[];for(let i=0;i<TR.length;i++)for(let j=i+1;j<TR.length;j++){const A=TR[i],B=TR[j],ah=A[1]===A[3],bh=B[1]===B[3];if(ah===bh)continue;const H=ah?A:B,W=ah?B:A,x=W[0],z=H[1];
    if(x>=Math.min(H[0],H[2])-.5&&x<=Math.max(H[0],H[2])+.5&&z>=Math.min(W[1],W[3])-.5&&z<=Math.max(W[1],W[3])+.5)JN.push(V(x,0,z))}
  const nearJn=(x,z,m)=>JN.some(j=>Math.abs(j.x-x)<m&&Math.abs(j.z-z)<m);
  /* v26 city metro: five lines on viaducts over the avenues. The deck sits low enough for trains to pass under the maglev, lines meet
     at flat crossings worked by signals, and each end has a crossover so trains turn back on the far platform. */
  const MDK=6.6,MPL=7.6,MCAR=15.4,MNC=4,MTL=MCAR*MNC,MR=16;
  const MNET=[
   {n:'Red Line',k:'1',c:'#e0362c',pts:[[120,492],[460,492],[460,-45],[1120,-45],[1120,-240]],st:[['Airport Terminal',220,492],['Garden Terraces',460,340],['Central Park East',460,104],['Energy Coast',788,-45],['Energy Coast East',990,-45],['Sea Port',1120,-190]]},
   {n:'Blue Line',k:'2',c:'#2f6fe0',pts:[[-420,-380],[-420,-160],[580,-160],[580,150]],st:[['Old Town',-420,-330],['Arts Quarter',-240,-160],['Innovation Campus',15,-160],['Medical Centre',150,-160],['Downtown North',400,-160],['Riverside',580,104]]},
   {n:'Green Line',k:'3',c:'#16a35a',pts:[[220,-390],[220,388]],st:[['Tech Park',220,-340],['Downtown West',220,-105],['Central Station',220,5],['Central Park West',220,104],['Garden Terraces West',220,340]]},
   {n:'Orange Line',k:'4',c:'#f08a12',pts:[[-330,-45],[100,-45],[100,280],[-385,280]],st:[['Arena',-240,-45],['Knowledge Quarter',15,-45],['Knowledge Quarter North',100,104],['Garden Village',-80,280],['Garden Village West',-340,280]]},
   {n:'Coast Line',k:'5',c:'#8b4fd8',pts:[[860,-380],[860,370]],st:[['Energy Coast North',860,-330],['Energy Coast Central',860,60],['Energy Coast South',860,320]]}];
  for(const Ln of MNET){const P=Ln.pts,raw=[],arcs=[];let s=0;const add=(x,z)=>{if(raw.length){const q=raw[raw.length-1];s+=Math.hypot(x-q[0],z-q[1])}raw.push([x,z,s])};
    for(let i=0;i<P.length;i++){const C=P[i];if(i===0||i===P.length-1){add(C[0],C[1]);continue}
      const A=P[i-1],B=P[i+1],la=Math.hypot(C[0]-A[0],C[1]-A[1]),lb=Math.hypot(B[0]-C[0],B[1]-C[1]),a=[(C[0]-A[0])/la,(C[1]-A[1])/la],b=[(B[0]-C[0])/lb,(B[1]-C[1])/lb];
      const ox=C[0]-a[0]*MR+b[0]*MR,oz=C[1]-a[1]*MR+b[1]*MR;add(C[0]-a[0]*MR,C[1]-a[1]*MR);const s0=s;
      for(let k=1;k<=24;k++){const th=k/24*Math.PI/2;add(ox+MR*(-b[0]*Math.cos(th)+a[0]*Math.sin(th)),oz+MR*(-b[1]*Math.cos(th)+a[1]*Math.sin(th)))}arcs.push([s0,s])}
    const L=s,n=Math.ceil(L)+1,X=new Float32Array(n),Z=new Float32Array(n),TX=new Float32Array(n),TZ=new Float32Array(n);let j=0;
    for(let i=0;i<n;i++){const u=Math.min(L,i);while(j<raw.length-2&&raw[j+1][2]<u)j++;const p=raw[j],q=raw[j+1],k=(u-p[2])/Math.max(1e-6,q[2]-p[2]);X[i]=p[0]+(q[0]-p[0])*k;Z[i]=p[1]+(q[1]-p[1])*k;
      const dl=Math.hypot(q[0]-p[0],q[1]-p[1])||1;TX[i]=(q[0]-p[0])/dl;TZ[i]=(q[1]-p[1])/dl}
    Object.assign(Ln,{L,X,Z,TX,TZ,arcs});
    Ln.at=s=>{s=Math.max(0,Math.min(L,s));const i=Math.min(n-2,Math.floor(s)),k=s-i;return[X[i]+(X[i+1]-X[i])*k,Z[i]+(Z[i+1]-Z[i])*k,TX[i]+(TX[i+1]-TX[i])*k,TZ[i]+(TZ[i+1]-TZ[i])*k]};
    Ln.proj=(x,z)=>{let b=0,bd=1e18;for(let i=0;i<n;i++){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}return b};
    Ln.S=Ln.st.map(([nm,x,z])=>Ln.proj(x,z));Ln.N=Ln.S.length;const S0=Ln.S[0],E0=Ln.S[Ln.N-1],sm=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
    /* trains keep left; just before each end a crossover moves the arriving train onto the far track so it can turn back */
    Ln.lat=(s,d)=>d>0?2.2-4.4*sm((s-(E0-140))/65):-2.2+4.4*sm(((S0+140)-s)/65);
    Ln.ST=Ln.st.map(([n,x,z],si)=>{const s0=Ln.S[si],p=Ln.at(s0);return{n,li:MNET.indexOf(Ln),si,s0,x:p[0],z:p[1],tx:p[2],tz:p[3],lx:p[3],lz:-p[2],T:[]}})}
  const mtP=(Ln,s,d)=>{const p=Ln.at(s),u=Ln.lat(s,d);return[p[0]+p[3]*u,p[1]-p[2]*u,p[2],p[3]]};
  const stF=(st,a,u)=>[st.x+st.tx*a+st.lx*u,st.z+st.tz*a+st.lz*u];
  /* where two lines cross on the flat */
  const MXS=[];for(let a=0;a<MNET.length;a++)for(let b=a+1;b<MNET.length;b++){const A=MNET[a],B=MNET[b];
    for(let i=0;i<A.pts.length-1;i++)for(let j=0;j<B.pts.length-1;j++){const[p,q]=[A.pts[i],A.pts[i+1]],[r,t]=[B.pts[j],B.pts[j+1]];const ah=p[1]===q[1],bh=r[1]===t[1];if(ah===bh)continue;
      const H=ah?[p,q]:[r,t],Vv=ah?[r,t]:[p,q],x=Vv[0][0],z=H[0][1];if(x<Math.min(H[0][0],H[1][0])||x>Math.max(H[0][0],H[1][0])||z<Math.min(Vv[0][1],Vv[1][1])||z>Math.max(Vv[0][1],Vv[1][1]))continue;
      MXS.push({x,z,a,b,sa:A.proj(x,z),sb:B.proj(x,z)})}}
  const metroD=(x,z)=>{let d=1e9;for(const Ln of MNET)for(let i=0;i<Ln.pts.length-1;i++)d=Math.min(d,segD(x,z,[...Ln.pts[i],...Ln.pts[i+1]]));return d};
  /* v24 smart road studs: low LED studs along the centre line (teal) and the edge lines (white) of every town street, dim steel by
     day and glowing after dark, so the street layout reads from far away at night and in the rain */
  const STUDM=new THREE.MeshBasicMaterial({color:'#1a1a1a'});
  {const S=[],sd=low?16:10,ok=(x,z)=>!nearJn(x,z,8)&&!PATHS.some(P=>Math.abs(x-P.x)<P.hw+3&&z>P.z0-4&&z<P.z1+4);
   for(const[a,b,c,d]of TR){const L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L,nx=-tz,nz=tx;for(let s=sd/2;s<L;s+=sd){const x=a+tx*s,z=b+tz*s;if(!ok(x,z))continue;
     S.push([x,z,0,tx,tz]);if(!low)for(const o of[-3.59,3.59])S.push([x+nx*o,z+nz*o,1,tx,tz])}}
   if(S.length){const sg=new THREE.BoxGeometry(.2,.03,.11);sg.translate(0,.065,0);const im=new THREE.InstancedMesh(sg,STUDM,S.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),one=V(1,1,1),cT=new THREE.Color('#58f2e2'),cW=new THREE.Color('#ffffff');
     S.forEach(([x,z,k,tx,tz],i)=>{q.setFromAxisAngle(V(0,1,0),Math.atan2(-tz,tx));m.compose(V(x,0,z),q,one);im.setMatrixAt(i,m);im.setColorAt(i,k?cW:cT)});
     im.frustumCulled=false;scene.add(im)}}
  {const pa=new THREE.PlaneGeometry(10.4,10.4).rotateX(-Math.PI/2),pb=new THREE.PlaneGeometry(18.2,18.2).rotateX(-Math.PI/2);
   for(const j of JN){const a=new THREE.Mesh(pa,asphP);a.position.set(j.x,.05,j.z);a.receiveShadow=!low;scene.add(a);const b=new THREE.Mesh(pb,pave2);b.position.set(j.x,.04,j.z);b.receiveShadow=!low;scene.add(b)}
   const zm=new THREE.MeshStandardMaterial({color:'#e9e6dc',roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),zg=new THREE.PlaneGeometry(.6,3.6).rotateX(-Math.PI/2),zl=[];
   for(const j of JN)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const cx=j.x+dx*10.2,cz=j.z+dz*10.2;if(!TR.some(s=>segD(cx,cz,s)<.6))continue;for(let k=-3;k<=3;k++)zl.push([cx+dz*k*1.4,cz+dx*k*1.4,!!dx])}
   const zi=new THREE.InstancedMesh(zg,zm,zl.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion();zl.forEach(([x,z,ax],i)=>{q.setFromAxisAngle(V(0,1,0),ax?Math.PI/2:0);m4.compose(V(x,.05,z),q,V(1,1,1));zi.setMatrixAt(i,m4)});zi.receiveShadow=!low;scene.add(zi)}

  /* the river: the ground stops at the quays, water sits below street level */
  {const W=RIV[0]+1300,uv=(g,s)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*s);return g};
   gnd.geometry.dispose();{const V2=(x,y)=>new THREE.Vector2(x,y),sh=new THREE.Shape([V2(-1300,-1300),V2(RIV[0],-1300),V2(RIV[0],1300),V2(-1300,1300)]);for(const[a,b]of[[506,592],[860,946]])sh.holes.push(new THREE.Path([V2(-106,-b),V2(-106,-a),V2(-94,-a),V2(-94,-b)]));const g=new THREE.ShapeGeometry(sh),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,(q.getX(i)+1300)/2600,(q.getY(i)+1300)/2600);gnd.geometry=g;gnd.position.x=0}
   const E2=1250-RIV[1],g2=new THREE.Mesh(uv(new THREE.PlaneGeometry(E2,2600),E2/2600).rotateX(-Math.PI/2),grass);g2.position.set(RIV[1]+E2/2,0,0);g2.receiveShadow=!low;scene.add(g2);
   const bed=new THREE.Mesh(new THREE.PlaneGeometry(RIV[1]-RIV[0],2600).rotateX(-Math.PI/2),M({color:'#2c3430',roughness:1}));bed.position.set((RIV[0]+RIV[1])/2,-3.2,0);scene.add(bed)}
  const waterM=new THREE.MeshStandardMaterial({color:'#2f4a55',roughness:.05,metalness:.4,envMapIntensity:1.6});
  {const w=new THREE.Mesh(new THREE.PlaneGeometry(RIV[1]-RIV[0],2600).rotateX(-Math.PI/2),waterM);w.position.set((RIV[0]+RIV[1])/2,-1.7,0);w.userData.dyn=1;scene.add(w)}
  {const sw=2400,s=new THREE.Mesh(new THREE.PlaneGeometry(sw,2600).rotateX(-Math.PI/2),waterM);s.position.set(1250+sw/2,-1.7,0);s.userData.dyn=1;scene.add(s);const sb=new THREE.Mesh(new THREE.PlaneGeometry(sw,2600).rotateX(-Math.PI/2),M({color:'#24302f',roughness:1}));sb.position.set(1250+sw/2,-14,0);scene.add(sb)}

  /* city materials: facades carry a second map of lit windows that wakes up at dusk */
  const NIGHT=[],LAMPS=[];
  function facade(base,draw,o={}){const pat=[];for(let i=0;i<400;i++)pat.push(r2());let k=0;const nx=()=>pat[(k++)%400];
    const map=tex(256,256,(g,w,h)=>{k=0;draw(g,w,h,nx,false)}),em=tex(256,256,(g,w,h)=>{k=0;g.fillStyle='#000';g.fillRect(0,0,w,h);draw(g,w,h,nx,true)});
    const m=new THREE.MeshStandardMaterial(Object.assign({map,emissive:'#ffffff',emissiveMap:em,emissiveIntensity:.02,roughness:.8},o));m.userData.lit=o.lit||1;NIGHT.push(m);return m}
  const warmA=['rgba(255,206,140,.95)','rgba(255,232,196,.95)','rgba(255,222,176,.9)','rgba(255,184,104,.9)'];
  const FB={
   band:facade('#d3d5d3',(g,w,h,n,L)=>{if(!L){g.fillStyle='#d3d5d3';g.fillRect(0,0,w,h);noise(g,w,h,2500,.15,['#bfc2c1','#e3e5e4'])}
     for(let r=0;r<4;r++){const y=r*64;if(!L){const gl=g.createLinearGradient(0,y+22,0,y+50);gl.addColorStop(0,'#3b4d5a');gl.addColorStop(1,'#1b252d');g.fillStyle=gl;g.fillRect(0,y+22,w,28);g.fillStyle='rgba(20,24,28,.35)';g.fillRect(0,y+50,w,3)}
       for(let x=0;x<w;x+=32){const v=n();if(L&&v<.42){g.fillStyle=warmA[(v*40|0)%4];g.fillRect(x+3,y+24,26,24)}if(!L){g.fillStyle='#8f989e';g.fillRect(x,y+22,2,28);if(v>.8){g.fillStyle='rgba(190,215,230,.14)';g.fillRect(x+3,y+23,26,26)}}}}}),
   brick:facade('#bdbfba',(g,w,h,n,L)=>{if(!L){g.fillStyle='#bdbfba';g.fillRect(0,0,w,h);noise(g,w,h,3000,.25,['#adb0ab','#cbcdc8','#a2a5a0']);g.fillStyle='rgba(60,64,66,.35)';for(let x=0;x<w;x+=32)g.fillRect(x,0,1,h);for(let y=0;y<h;y+=32)g.fillRect(0,y,w,1)}
     for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=c*64+18,y=r*64+14,v=n();if(!L){g.fillStyle='#5f676c';g.fillRect(x-3,y-3,34,40);g.fillStyle=v>.75?'#33444f':'#1d272e';g.fillRect(x,y,28,34);g.fillStyle='rgba(200,222,235,.12)';g.fillRect(x,y,14,34);g.fillStyle='#7d868b';g.fillRect(x+13,y,2,34)}else if(v<.5){g.fillStyle=warmA[(v*40|0)%4];g.fillRect(x+1,y+1,26,32)}}},{roughness:.75}),
   blue:facade('#d9dcde',(g,w,h,n,L)=>{if(!L){g.fillStyle='#18212a';g.fillRect(0,0,w,h)}for(let r=0;r<4;r++)for(let c=0;c<8;c++){const v=n();if(L&&v<.42){g.fillStyle=warmA[(v*40|0)%4];g.fillRect(c*32+2,r*64+3,28,58)}}
     if(!L){for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+6,0);gr.addColorStop(0,'#eef0f1');gr.addColorStop(1,'#9aa1a6');g.fillStyle=gr;g.fillRect(x,0,6,h)}
       noise(g,w,h,1500,.18,['#7e878d','#b9c0c4']);g.fillStyle='#dcdfe0';for(let r=0;r<4;r++)g.fillRect(0,r*64,w,5)}},{roughness:.35,metalness:.55}),
   curtain:facade('#1b2a33',(g,w,h,n,L)=>{if(!L){const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#2b3944');gr.addColorStop(1,'#182129');g.fillStyle=gr;g.fillRect(0,0,w,h)}
     for(let r=0;r<4;r++)for(let c=0;c<16;c++){const v=n();if(L&&v<.36){g.fillStyle=v<.12?'rgba(255,226,180,.95)':warmA[(v*40|0)%4];g.fillRect(c*16+1,r*64+8,14,54)}else if(!L&&v>.8){g.fillStyle='rgba(175,205,228,.16)';g.fillRect(c*16+1,r*64+8,14,54)}}
     if(!L){g.fillStyle='#6f787e';for(let r=0;r<4;r++)g.fillRect(0,r*64,w,8);g.fillStyle='#a9b2b7';for(let c=0;c<16;c++)g.fillRect(c*16,0,1.5,h)}},{roughness:.08,metalness:.75,envMapIntensity:1.5}),
   bronze:facade('#3a2f25',(g,w,h,n,L)=>{if(!L){g.fillStyle='#3b3128';g.fillRect(0,0,w,h)}for(let r=0;r<4;r++)for(let c=0;c<8;c++){const v=n();if(L&&v<.38){g.fillStyle=warmA[(v*40|0)%4];g.fillRect(c*32+3,r*64+6,26,52)}else if(!L){g.fillStyle=`hsl(30,${20+v*15}%,${20+v*10}%)`;g.fillRect(c*32+3,r*64+6,26,52)}}
     if(!L){g.fillStyle='#b08a55';for(let r=0;r<4;r++)g.fillRect(0,r*64,w,4);for(let c=0;c<8;c++)g.fillRect(c*32,0,3,h)}},{roughness:.15,metalness:.7,envMapIntensity:1.4}),
   eco:facade('#e8e6e0',(g,w,h,n,L)=>{if(!L){g.fillStyle='#1d252b';g.fillRect(0,0,w,h)}for(let r=0;r<4;r++){const y=r*64;for(let c=0;c<12;c++){const v=n();if(L&&v<.4){g.fillStyle=warmA[(v*40|0)%4];g.fillRect(c*21.3+5,y+10,16,46)}}
     if(!L){g.fillStyle='#e2e4e2';g.fillRect(0,y,w,10);for(let c=0;c<12;c++)g.fillRect(c*21.3,y,5,64);for(let c=0;c<12;c++)if(n()<.45){g.fillStyle=`hsl(${95+n()*30},40%,${26+n()*12}%)`;g.beginPath();g.ellipse(c*21.3+12,y+8,9,6,0,0,7);g.fill();g.fillStyle='#e2e4e2'}}}},{roughness:.6}),
   diag:facade('#1e2c34',(g,w,h,n,L)=>{if(!L){g.fillStyle='#1c252c';g.fillRect(0,0,w,h)}for(let r=0;r<8;r++)for(let c=0;c<8;c++){const v=n();if(L&&v<.33){g.fillStyle=warmA[(v*40|0)%4];g.fillRect(c*32+2,r*32+2,28,28)}}
     if(!L){g.strokeStyle='#d3d8da';g.lineWidth=4;for(let i=-4;i<8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+h,h);g.stroke();g.beginPath();g.moveTo(i*64+h,0);g.lineTo(i*64,h);g.stroke()}g.fillStyle='#78838a';for(let r=0;r<8;r++)g.fillRect(0,r*32,w,2)}},{roughness:.1,metalness:.7,envMapIntensity:1.5})};
  const shopT=tex(1024,128,(g,w,h)=>{const cols=['#14191e','#e9ecee','#1d4ed8','#0f766e','#2b2f36','#c8102e','#3fd8c8','#6b7280'];for(let i=0;i<4;i++){const x=i*256;g.fillStyle='#232526';g.fillRect(x,0,256,h);
      g.fillStyle=cols[(r2()*cols.length)|0];g.fillRect(x+6,6,244,24);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x+24,14,60+r2()*80,8);
      const gr=g.createLinearGradient(0,36,0,h);gr.addColorStop(0,'#f6f4ee');gr.addColorStop(1,'#a7b0b6');g.fillStyle=gr;g.fillRect(x+10,38,236,h-44);
      for(let k=0;k<7;k++){g.fillStyle=`rgba(${60+r2()*80|0},${40+r2()*60|0},${30+r2()*40|0},.55)`;g.fillRect(x+16+r2()*210,60+r2()*40,8+r2()*24,30+r2()*20)}
      g.fillStyle='#232526';g.fillRect(x+126,38,4,h-44);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+10,38,236,3)}});
  const shopM=M({map:shopT,emissive:'#ffffff',emissiveMap:shopT,emissiveIntensity:.25,roughness:.35});shopM.userData.lit=1.4;NIGHT.push(shopM);
  const trimM=M({color:'#c8cbcc',roughness:.6,metalness:.15}),roofM=M({color:'#3d4146',roughness:.9}),whiteM=M({color:'#eceeee',roughness:.4}),greenM=M({map:tex(128,128,(g,w,h)=>{g.fillStyle='#4f6b35';g.fillRect(0,0,w,h);noise(g,w,h,2500,.5,['#3f5a2a','#6a8a44','#577a3a','#2f4a22'])},1,1),roughness:1});
  const solarM=new THREE.MeshStandardMaterial({map:tex(128,128,(g,w,h)=>{g.fillStyle='#1a2a4a';g.fillRect(0,0,w,h);g.strokeStyle='#7d8fa8';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,h);g.stroke()}for(let i=0;i<=4;i++){g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}},1,1),roughness:.2,metalness:.5,envMapIntensity:1.3});
  const vaultM=new THREE.MeshStandardMaterial({color:'#2f3230',roughness:.08,metalness:.8,envMapIntensity:1.6});
  const ledM=c=>new THREE.MeshBasicMaterial({color:c});
  /* street-food carts: brushed steel with one bright band and the cart's name, like a kiosk in any big city */
  const rickT=tex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#d9dee1');gr.addColorStop(.5,'#aeb5ba');gr.addColorStop(1,'#8d959b');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.globalAlpha=.18;g.fillStyle='#fff';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1);g.globalAlpha=1;g.fillStyle='#14191e';g.fillRect(0,h*.18,w,h*.34);g.fillStyle='#3fd8c8';g.fillRect(0,h*.52,w,h*.05);
    g.fillStyle='#f3f6f8';g.font=`700 ${Math.round(h*.17)}px ${typeof FONT==='string'?FONT:'sans-serif'}`;g.textAlign='center';g.textBaseline='middle';g.fillText('STREET FOOD',w/2,h*.35);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,h-6,w,6)});
  const LED={c:ledM('#21c37a'),a:ledM('#ffb02e'),p:ledM('#ff4f7b'),w:ledM('#fff1d8'),g:ledM('#9be86a')};
  const lampM=new THREE.MeshStandardMaterial({color:'#e9ecef',emissive:'#fff1dc',emissiveIntensity:.05,roughness:.3});LAMPS.push(lampM);
  /* v23: LED street lights throw a pool of light on the road under them after dark */
  const POOLM=new THREE.MeshBasicMaterial({map:tex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,240,215,1)');r.addColorStop(.45,'rgba(255,236,205,.45)');r.addColorStop(1,'rgba(255,230,200,0)');g.fillStyle=r;g.fillRect(0,0,w,h)},1,1),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-12});
  const FONT2=typeof FONT==='string'?FONT:'system-ui, sans-serif';
  /* billboard atlas: every screen in the city advertises a shelf of the library */
  const SUBJ=typeof D!=='undefined'?D:[];
  const adsT=tex(1024,1024,(g,w,h)=>{for(let i=0;i<8;i++){const s=SUBJ[i]||{n:'Course',c:'#333',l:[['Course']]},x=(i%2)*512,y=(i>>1)*256;
      const gr=g.createLinearGradient(x,y,x+512,y+256);gr.addColorStop(0,s.c);gr.addColorStop(1,'#0e1116');g.fillStyle=gr;g.fillRect(x,y,512,256);
      g.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<6;k++){g.beginPath();g.arc(x+380+k*18,y+128,40+k*22,0,7);g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.08)';g.stroke()}
      g.fillStyle='#f3a614';g.fillRect(x+28,y+28,46,46);g.fillStyle='#111';g.font=`800 32px ${FONT2}`;g.textAlign='center';g.textBaseline='middle';g.fillText('S',x+51,y+52);
      g.textAlign='left';g.fillStyle='#fff';g.font=`800 40px ${FONT2}`;g.fillText(s.n,x+28,y+118);
      g.font=`500 24px ${FONT2}`;g.fillStyle='rgba(255,255,255,.85)';g.fillText((s.l[0]&&s.l[0][0])||'',x+28,y+160);
      g.font=`700 20px ${FONT2}`;g.fillStyle='#f3a614';g.fillText('First lesson free at the library',x+28,y+210)}},1,1);
  adsT.wrapS=adsT.wrapT=THREE.ClampToEdgeWrapping;
  const adsM=new THREE.MeshBasicMaterial({map:adsT});

  /* geometry buckets, one per material and per 200 m tile, so whole districts draw in a few calls and still cull */
  const CH=low?400:200,BUCK=new Map();
  function BB(m,x,z){const k=m.uuid+'|'+Math.floor(x/CH)+'|'+Math.floor(z/CH);let b=BUCK.get(k);if(!b)BUCK.set(k,b={m,p:[],n:[],u:[]});return b}
  const _a=V(),_b=V(),_c=V();
  function quad(B,p0,p1,p2,p3,u0,v0,u1,v1){_a.set(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]);_b.set(p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]);_c.crossVectors(_a,_b).normalize();
    const P=[p0,p1,p2,p0,p2,p3],U=[u0,v0,u0,v1,u1,v1,u0,v0,u1,v1,u1,v0];for(let i=0;i<6;i++){B.p.push(P[i][0],P[i][1],P[i][2]);B.n.push(_c.x,_c.y,_c.z);B.u.push(U[i*2],U[i*2+1])}}
  const corners=(cx,cz,w,d,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),hw=w/2,hd=d/2;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([lx,lz])=>[cx+lx*c+lz*s,cz-lx*s+lz*c])};
  function walls(B,cx,cz,w,d,ry,y0,y1,us,vs){const C=corners(cx,cz,w,d,ry);let u=0;
    for(let i=0;i<4;i++){const A=C[i],Q=C[(i+1)%4],L=Math.hypot(Q[0]-A[0],Q[1]-A[1]);quad(B,[A[0],y0,A[1]],[A[0],y1,A[1]],[Q[0],y1,Q[1]],[Q[0],y0,Q[1]],u*us,y0*vs,(u+L)*us,y1*vs);u+=L}if(B.m.userData.fb&&y1-y0>5.5)FREC.push({C,y0,y1,f:B.m.userData.fb,cx,cz});return C}
  const cap=(B,C,y,s=.1)=>quad(B,[C[0][0],y,C[0][1]],[C[3][0],y,C[3][1]],[C[2][0],y,C[2][1]],[C[1][0],y,C[1][1]],0,0,Math.hypot(C[1][0]-C[0][0],C[1][1]-C[0][1])*s,Math.hypot(C[3][0]-C[0][0],C[3][1]-C[0][1])*s);
  const capDn=(B,C,y)=>quad(B,[C[0][0],y,C[0][1]],[C[1][0],y,C[1][1]],[C[2][0],y,C[2][1]],[C[3][0],y,C[3][1]],0,0,1,1);
  const cube=(m,cx,cz,w,d,ry,y0,y1,us=.1,vs=.1)=>{const B=BB(m,cx,cz),C=walls(B,cx,cz,w,d,ry,y0,y1,us,vs);cap(B,C,y1);if(y0>.2)capDn(B,C,y0);return C};
  /* rings and tapered cylinders, ellipses too: sx, sz scale the radius per axis */
  function cy(m,cx,cz,r0,r1,y0,y1,seg,us=.1,vs=.1,top=true,bot=false,sx=1,sz=1){const B=BB(m,cx,cz);let u=0;
    for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),L=Math.hypot((cb-ca)*r0*sx,(sb-sa)*r0*sz);
      quad(B,[cx+ca*r0*sx,y0,cz+sa*r0*sz],[cx+ca*r1*sx,y1,cz+sa*r1*sz],[cx+cb*r1*sx,y1,cz+sb*r1*sz],[cx+cb*r0*sx,y0,cz+sb*r0*sz],u*us,y0*vs,(u+L)*us,y1*vs);u+=L;
      if(top)quad(B,[cx,y1,cz],[cx+cb*r1*sx,y1,cz+sb*r1*sz],[cx+ca*r1*sx,y1,cz+sa*r1*sz],[cx+ca*r1*sx,y1,cz+sa*r1*sz],.5,.5,.5+ca*.5,.5+sa*.5);
      if(bot)quad(B,[cx,y0,cz],[cx+ca*r0*sx,y0,cz+sa*r0*sz],[cx+cb*r0*sx,y0,cz+sb*r0*sz],[cx+cb*r0*sx,y0,cz+sb*r0*sz],.5,.5,.5+ca*.5,.5+sa*.5)}}
  /* an annulus wall pair: outer facing out, inner facing in, with a top */
  function ringW(m,cx,cz,ro,ri,y0,y1,seg,us,vs,sx=1,sz=1,a0=0,a1=Math.PI*2){const B=BB(m,cx,cz);
    for(let i=0;i<seg;i++){const a=a0+(a1-a0)*i/seg,b=a0+(a1-a0)*(i+1)/seg,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      quad(B,[cx+ca*ro*sx,y0,cz+sa*ro*sz],[cx+ca*ro*sx,y1,cz+sa*ro*sz],[cx+cb*ro*sx,y1,cz+sb*ro*sz],[cx+cb*ro*sx,y0,cz+sb*ro*sz],i*us,y0*vs,(i+1)*us,y1*vs);
      quad(B,[cx+cb*ri*sx,y0,cz+sb*ri*sz],[cx+cb*ri*sx,y1,cz+sb*ri*sz],[cx+ca*ri*sx,y1,cz+sa*ri*sz],[cx+ca*ri*sx,y0,cz+sa*ri*sz],i*us,y0*vs,(i+1)*us,y1*vs);
      quad(B,[cx+ca*ri*sx,y1,cz+sa*ri*sz],[cx+cb*ri*sx,y1,cz+sb*ri*sz],[cx+cb*ro*sx,y1,cz+sb*ro*sz],[cx+ca*ro*sx,y1,cz+sa*ro*sz],0,0,1,1)}}
  /* colliders around an ellipse or ring */
  function colRing(cx,cz,r,seg,sx=1,sz=1,th=1.2){for(let i=0;i<seg;i++){const a=(i+.5)/seg*Math.PI*2,x=cx+Math.cos(a)*r*sx,z=cz+Math.sin(a)*r*sz,L=2*Math.PI*r*Math.max(sx,sz)/seg*1.15;colB(x,z,th,L,-Math.atan2(Math.sin(a)*sz,Math.cos(a)*sx))}}
  const ov=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
  const resHit=(x0,x1,z0,z1)=>RES.some(r=>ov([x0,x1,z0,z1],r));
  const ADS=[];
  /* a billboard on a wall face: cell 0-7 picks the shelf it advertises */
  function ad(cx,cz,y,w,h,ry,cell){const B=BB(adsM,cx,cz),c=Math.cos(ry),s=Math.sin(ry),u0=(cell%2)*.5,v1=1-(cell>>1)*.25,v0=v1-.25;
    const P=(lx,ly)=>[cx+lx*c,y+ly,cz-lx*s];quad(B,P(-w/2,0),P(-w/2,h),P(w/2,h),P(w/2,0),u0+.5,v0,u0,v1)}
  /* faces the direction (nx,nz) */
  const adF=(cx,cz,y,w,h,nx,nz,cell)=>ad(cx,cz,y,w,h,Math.atan2(-nx,-nz),cell);


  for(const k in FB)FB[k].userData.fb=k;
  /* building types */
  const TPR=[],FL=3.6,US=1/16,VS=1/14.4;
  const padT=tex(256,256,(g,w,h)=>{g.fillStyle='#2a2d30';g.fillRect(0,0,w,h);g.strokeStyle='#f3a614';g.lineWidth=10;g.beginPath();g.arc(128,128,100,0,7);g.stroke();g.fillStyle='#f6eedc';g.fillRect(84,70,20,116);g.fillRect(152,70,20,116);g.fillRect(104,118,48,20)},1,1);
  const padM=M({map:padT,roughness:.8});
  function podium(x,z,w,d,ry,o){if(o.shop===false)return 0;PREC.push({x,z,w,d,ry});const B=BB(trimM,x,z);walls(BB(shopM,x,z),x,z,w+.1,d+.1,ry,0,5,1/24,1/5);const F=walls(B,x,z,w+1.4,d+1.4,ry,4.9,5.5,.1,.1);capDn(B,F,4.9);cap(B,F,5.5);return 5.5}
  function roofTop(x,z,ww,dd,ry,y,kind,h){
    RFK.set(Math.round(x)+','+Math.round(z),kind||'mech');
    if(kind==='pad'){cy(trimM,x,z,Math.min(ww,dd)*.42,Math.min(ww,dd)*.42,y,y+.5,24,.1,.1,false);const r=Math.min(ww,dd)*.42,p=new THREE.Mesh(new THREE.CircleGeometry(r,32).rotateX(-Math.PI/2),padM);p.position.set(x,y+.52,z);scene.add(p);cy(LED.c,x,z,r+.06,r+.06,y+.2,y+.45,32,.1,.1,false);return y+.5}
    if(kind==='garden'){cube(greenM,x,z,ww-1.5,dd-1.5,ry,y,y+.6);for(let i=0;i<Math.min(6,ww*dd/120);i++)TPR.push([x+q2(-ww/3,ww/3),z+q2(-dd/3,dd/3),q2(.5,.75),y+.6]);return y+.6}
    if(kind==='solar'){const C=corners(x,z,ww-3,dd-3,ry);const B=BB(solarM,x,z);cube(steel,x,z,ww-3,dd-3,ry,y,y+1.2);quad(B,[C[0][0],y+1.25,C[0][1]],[C[3][0],y+1.25,C[3][1]],[C[2][0],y+1.25,C[2][1]],[C[1][0],y+1.25,C[1][1]],0,0,(ww-3)/4,(dd-3)/2);return y+1.3}
    if(kind==='spire'){cy(steel,x,z,.9,.06,y,y+Math.max(14,h*.16),8,.1,.1,false);cy(LED.p,x,z,1.0,1.0,y+2,y+2.6,10,.1,.1,false);return y}
    for(let k=0;k<(ww*dd>500?2:1);k++)cube(roofM,x+q2(-ww/4,ww/4),z+q2(-dd/4,dd/4),q2(3,6),q2(3,5),ry,y,y+q2(2,3.6));return y}
  function tower(x,z,w,d,ry,h,fac,o={}){let y=podium(x,z,w,d,ry,o);const H=h-y,tiers=o.tiers||(h>110?[.55,.29,.16]:h>50?[.72,.28]:[1]),sh=o.sh||[1,.82,.64];let ww=w,dd=d;
    tiers.forEach((f,i)=>{const t=H*f;ww=w*sh[i];dd=d*sh[i];walls(BB(fac,x,z),x,z,ww,dd,ry,y,y+t,US,VS);
      const T=walls(BB(trimM,x,z),x,z,ww+.6,dd+.6,ry,y+t,y+t+.7,.1,.1);cap(BB(roofM,x,z),T,y+t+.7);
      if(o.led&&i===tiers.length-1)walls(BB(LED[o.led],x,z),x,z,ww+.7,dd+.7,ry,y+t+.12,y+t+.42,.1,.1);
      if(o.edge&&i===0)for(const[cx,cz]of corners(x,z,ww+.12,dd+.12,ry))cube(LED[o.edge],cx,cz,.35,.35,ry,y,y+t);
      y+=t+.7});
    y=roofTop(x,z,ww,dd,ry,y,o.roof||'mech',h);
    colB(x,z,w+1.4,d+1.4,ry,o.k||'t');return y}
  function roundT(x,z,r,h,fac,o={}){let y=0;if(o.shop!==false){cy(shopM,x,z,r+1.2,r+1.2,0,5,28,1/24,1/5,false);cy(trimM,x,z,r+2,r+2,4.9,5.5,28);y=5.5}
    const tp=o.taper||.82;cy(fac,x,z,r,r*tp,y,h,28,US,VS,true);
    if(o.led)for(let yy=y+30;yy<h-4;yy+=34){const rr2=r+(r*tp-r)*(yy-y)/(h-y);cy(LED[o.led],x,z,rr2+.1,rr2+.1,yy,yy+.45,28,.1,.1,false)}
    cy(trimM,x,z,r*tp+.3,r*tp+.3,h,h+.8,28);roofTop(x,z,r*tp*1.3,r*tp*1.3,0,h+.8,o.roof||'spire',h);colC(x,z,(o.shop!==false?r+2:r)+.4);BLD.push({x,z,w:r*2,d:r*2,ry:0,k:'t'})}
  function twist(x,z,w,h,fac,o={}){const y0=podium(x,z,w+4,w+4,0,o),n=Math.floor((h-y0)/FL),tw=o.tw||.014;
    for(let i=0;i<n;i++){const ry=i*tw,y=y0+i*FL;walls(BB(fac,x,z),x,z,w,w,ry,y,y+FL-.35,US,VS);const T=walls(BB(trimM,x,z),x,z,w+.7,w+.7,ry,y+FL-.35,y+FL,.1,.1);if(i===n-1)cap(BB(roofM,x,z),T,y+FL);
      if(o.led&&i%6===5)walls(BB(LED[o.led],x,z),x,z,w+.76,w+.76,ry,y+FL-.3,y+FL-.08,.1,.1)}
    roofTop(x,z,w,w,n*tw,y0+n*FL,o.roof||'mech',h);colB(x,z,w+5.4,w+5.4,0,'t')}
  function terrace(x,z,w,d,ry,lv,fac,o={}){const y0=podium(x,z,w,d,ry,o);const c=Math.cos(ry),s=Math.sin(ry);let dd=d,y=y0,last=d;
    for(let i=0;i<lv;i++){const lz=d/2-dd/2,cx=x+lz*s,cz=z+lz*c,t=FL*3;walls(BB(fac,x,z),cx,cz,w,dd,ry,y,y+t,US,VS);
      const T=walls(BB(trimM,x,z),cx,cz,w+.5,dd+.5,ry,y+t,y+t+.5,.1,.1);cap(BB(roofM,x,z),T,y+t+.5);last=dd;
      const nd=Math.max(8,dd-q2(3.5,5.5));if(i<lv-1){const ex=dd-nd,ls=d/2-(dd+nd)/2,px2=x+ls*s,pz2=z+ls*c;
        cube(greenM,px2,pz2,w-1,ex-.6,ry,y+t+.5,y+t+1.3);for(let k=0;k<w/8-1;k++){const lx=k*8-w/2+4;TPR.push([px2+lx*c,pz2-lx*s,q2(.45,.65),y+t+1.3])}}
      y+=t+.5;dd=nd}
    const lz=d/2-last/2;roofTop(x+lz*s,z+lz*c,w,last,ry,y,'garden',y);colB(x,z,w+1.4,d+1.4,ry,'r')}
  function slab(x,z,w,d,ry,fl,fac,o={}){const y0=podium(x,z,w,d,ry,o),h=y0+fl*FL;walls(BB(fac,x,z),x,z,w,d,ry,y0,h,US,VS);cap(BB(roofM,x,z),walls(BB(trimM,x,z),x,z,w+.4,d+.4,ry,h,h+.8,.1,.1),h+.8);
    roofTop(x,z,w,d,ry,h+.8,o.roof||'mech',h);colB(x,z,w+1.4,d+1.4,ry,o.k||'b');return h}
  function skybridge(x0,x1,z,y,w=5){const cx=(x0+x1)/2;cube(vaultM,cx,z,Math.abs(x1-x0),w,0,y,y+4.2);walls(BB(trimM,cx,z),cx,z,Math.abs(x1-x0),w+.3,0,y-.4,y,.1,.1);walls(BB(LED.c,cx,z),cx,z,Math.abs(x1-x0),w+.35,0,y+4.2,y+4.45,.1,.1)}

  /* fill a block between four streets with a district's kind of building */
  const OFF=['curtain','bronze','diag','blue'],LEDS=['c','a','p','w','g'];
  function block(x0,x1,z0,z1,kind){const ix0=x0+11,ix1=x1-11,iz0=z0+11,iz1=z1-11,W=ix1-ix0,Dd=iz1-iz0;
    const pv=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-18,z1-z0-18).rotateX(-Math.PI/2),pave2);{const u=pv.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(x1-x0)/6,u.getY(i)*(z1-z0)/6)}
    pv.position.set((x0+x1)/2,.025,(z0+z1)/2);pv.receiveShadow=!low;scene.add(pv);
    const nx=W>70?2:1,nz=Dd>70?2:1,gap=10,lw=(W-gap*(nx-1))/nx,ld=(Dd-gap*(nz-1))/nz,made=[];
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){let cx=ix0+lw/2+i*(lw+gap),cz=iz0+ld/2+j*(ld+gap),w=lw-q2(2,6),d=ld-q2(2,6);
      for(let t=0;t<3&&resHit(cx-w/2-2,cx+w/2+2,cz-d/2-2,cz+d/2+2);t++){w*=.62;d*=.62;cx+=(i?1:-1)*lw*.18;cz+=(j?1:-1)*ld*.18}
      cx=Math.min(Math.max(cx,ix0+w/2),ix1-w/2);cz=Math.min(Math.max(cz,iz0+d/2),iz1-d/2);
      if(resHit(cx-w/2-2,cx+w/2+2,cz-d/2-2,cz+d/2+2)||w<9||d<9)continue;
      const sx=i?1:-1,sz=j?1:-1,shop=r2()<.8,fn=sx*(nx>1?1:0),fz=sz*(nz>1?1:0);let h=0;
      if(kind==='cbd'){const t=r2(),hh=q2(110,240),f=FB[pk(OFF)],L=pk(LEDS);w=Math.min(w,36);d=Math.min(d,36);
        if(t<.16)roundT(cx,cz,Math.min(w,d)/2-1,hh,f,{led:L});else if(t<.3)twist(cx,cz,Math.min(w,d)-6,hh,f,{led:L,tw:q2(.008,.018)*(r2()<.5?1:-1)});
        else h=tower(cx,cz,w,d,0,hh,f,{led:L,edge:r2()<.35?pk(LEDS):0,roof:pk(['pad','spire','mech','mech'])});made.push([cx,cz,w,d,hh])}
      else if(kind==='office'){h=tower(cx,cz,w,d,0,q2(36,105),FB[pk(['curtain','blue','eco','diag','band'])],{led:r2()<.5?pk(LEDS):0,roof:pk(['mech','solar','garden'])});made.push([cx,cz,w,d,h])}
      else if(kind==='tech'){h=slab(cx,cz,w,d,0,(q2(3,7))|0,FB[pk(['curtain','eco','blue'])],{shop:false,roof:'solar'});made.push([cx,cz,w,d,h])}
      else if(kind==='res'){const t=r2();if(t<.45)terrace(cx,cz,w,d,r2()<.5?0:Math.PI,(q2(3,7))|0,FB[pk(['eco','eco','band'])],{shop:shop});
        else if(t<.75)h=tower(cx,cz,Math.min(w,26),Math.min(d,26),0,q2(40,85),FB.eco,{roof:'garden',led:r2()<.3?'g':0,shop:shop});else h=slab(cx,cz,w,d,0,(q2(5,10))|0,FB[pk(['eco','band','brick'])],{roof:pk(['garden','solar']),shop:shop})}
      else{let z=cz-d/2;while(cz+d/2-z>10){const L=Math.min(q2(14,22),cz+d/2-z),dd=L-q2(2,3);slab(cx,z+dd/2,w,dd,0,(2+(r2()**1.4)*6)|0,FB[pk(['brick','band','brick','blue'])],{shop:r2()<.7});z+=L}}
      if(h&&kind!=='old'&&r2()<.7){const fx=Math.abs(cx-x0)<Math.abs(cx-x1)?-1:1,fz2=Math.abs(cz-z0)<Math.abs(cz-z1)?-1:1,useX=Math.min(Math.abs(cx-x0),Math.abs(cx-x1))<Math.min(Math.abs(cz-z0),Math.abs(cz-z1));
        if(useX)adF(cx+fx*(w/2+.75),cz,6.4,Math.min(d*.6,15),7.4,fx,0,(r2()*8)|0);else adF(cx,cz+fz2*(d/2+.75),6.4,Math.min(w*.6,15),7.4,0,fz2,(r2()*8)|0)}
      if(r2()<.6)for(let k=0;k<4;k++){const tx=cx+sx*(w/2+3.5)*(k%2?1:-1)*.9,tz=cz+(k<2?-1:1)*(d/2+3.5);if(!resHit(tx-1,tx+1,tz-1,tz+1))TP.push([tx,tz,q2(.7,.9)])}}
    if(kind==='cbd'&&made.length>=2&&!low){const[a,b]=made;if(Math.abs(a[1]-b[1])<2){const y=Math.min(a[4],b[4])*q2(.35,.6);skybridge(Math.min(a[0],b[0])+(Math.min(a[0],b[0])===a[0]?a[2]:b[2])/2,Math.max(a[0],b[0])-(Math.max(a[0],b[0])===a[0]?a[2]:b[2])/2,a[1],y)}}}


  /* ---- reserved ground: the maglev corridors, the eight learning hubs, the landmarks ---- */
  RES.push([-400,560,-231,-209],[509,531,-231,231],[-391,531,209,231],[-391,-369,-231,231]);
  /* each hub: subject, ring centre, pillar, district name, and where the ring faces the street */
  const HUBS=[[0,400,-174,400,-183,'Tech Park'],[1,50,-59,50,-68,'Innovation Campus'],[2,800,-31,800,-22,'Energy Coast'],[3,160,-174,160,-183,'Biotech Labs'],
    [4,300,62,300,71,'Central Park'],[5,206,0,197,0,'Central Station'],[6,400,-31,400,-22,'Exchange Plaza'],[7,-240,-59,-240,-68,'Arts Quarter']].map(([i,x,z,px,pz,d])=>({i,x,z,px,pz,d}));
  for(const h of HUBS)RES.push([Math.min(h.x,h.px)-13,Math.max(h.x,h.px)+13,Math.min(h.z,h.pz)-13,Math.max(h.z,h.pz)+13]);
  RES.push([-25,29,-72,-52]);/* the campus block north of the library */
  const signP=(txt,sub,w,h,col='#f3a614',bg='#15181b')=>{const t=tex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=col;g.fillRect(24,24,10,H-48);
      g.fillStyle='#f6eedc';g.textBaseline='middle';g.font=`800 ${Math.round(H*.34)}px ${FONT2}`;g.fillText(txt,52,sub?H*.38:H/2);if(sub){g.fillStyle='rgba(244,242,238,.7)';g.font=`500 ${Math.round(H*.17)}px ${FONT2}`;g.fillText(sub,54,H*.72)}},1,1);
    t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}))};
  const put=(m,x,y,z,ry=0)=>{m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};

  /* Exchange Plaza and the Sky Needle */
  {RES.push([349,451,-36,39]);const pv=new THREE.Mesh(new THREE.PlaneGeometry(102,75).rotateX(-Math.PI/2),pave2);pv.position.set(400,.026,1.5);scene.add(pv);
   const X=425,Z=10;cy(whiteM,X,Z,15,11,0,9,28,.05,.1,true);cy(conc,X,Z,6.2,3.4,9,176,18,.1,.05,false);cy(vaultM,X,Z,17,19.5,176,188,36,.1,.1,true,true);cy(LED.c,X,Z,19.6,19.6,186.6,187.2,36,.1,.1,false);
   cy(trimM,X,Z,13,12,188,192,24);cy(steel,X,Z,1.3,.12,192,246,8,.1,.1,false);cy(LED.p,X,Z,1.25,1.25,218,219,8,.1,.1,false);cy(LED.c,X,Z,6.3,6.3,60,60.6,18,.1,.1,false);cy(LED.c,X,Z,5.4,5.4,120,120.6,18,.1,.1,false);
   colC(X,Z,15.6);BLD.push({x:X,z:Z,w:30,d:30,ry:0,k:'t'});
   cy(trimM,372,10,6,6,0,1.2,24);colC(372,10,6.4);
   const water=new THREE.Mesh(new THREE.RingGeometry(9,16,40).rotateX(-Math.PI/2),waterM);water.position.set(372,.08,10);water.userData.dyn=1;scene.add(water);
   for(const[x,z]of[[360,-20],[440,-20],[360,32],[440,32],[395,32]])TP.push([x,z,.9,0,1]);
   const scr=signP('Exchange Plaza','Business shelf · learning hub ahead',22,6);put(scr,400,9,37.6,Math.PI);cube(dark,400,37.9,22.6,.5,0,5.8,12.2);colB(400,38,23,.8)}
  const globe=new THREE.Mesh(new THREE.IcosahedronGeometry(7,2),new THREE.MeshBasicMaterial({color:'#21c37a',wireframe:true,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));globe.position.set(372,10,10);globe.userData.dyn=1;scene.add(globe);

  /* Central Station: a glass vault on a stone plinth */
  {RES.push([108,192,-38,42]);const X=149,R=37,RISE=24,z0=-34,z1=38,seg=18,yb=4.5;walls(BB(FB.curtain,X,0),X,2,74,72,0,0,yb,US,VS);
   const arc=a=>[X+Math.cos(a)*R,yb+Math.sin(a)*RISE];const B=BB(vaultM,X,0),Bs=BB(steel,X,0);
   for(let i=0;i<seg;i++){const a=Math.PI*i/seg,b=Math.PI*(i+1)/seg,[xa,ya]=arc(a),[xb,yb2]=arc(b);quad(B,[xa,ya,z0],[xb,yb2,z0],[xb,yb2,z1],[xa,ya,z1],0,0,1,1);
     for(let z=z0;z<=z1;z+=8){const[xo,yo]=[xa+(xa-X)/R*.4,ya+(ya-yb)/RISE*.4],[xp,yp]=[xb+(xb-X)/R*.4,yb2+(yb2-yb)/RISE*.4];quad(Bs,[xo,yo,z-.35],[xp,yp,z-.35],[xp,yp,z+.35],[xo,yo,z+.35],0,0,1,1)}
     for(const[zz,sgn]of[[z0,-1],[z1,1]]){const P0=[X,yb,zz],P1=sgn>0?[xa,ya,zz]:[xb,yb2,zz],P2=sgn>0?[xb,yb2,zz]:[xa,ya,zz];quad(BB(FB.curtain,X,0),P0,P1,P2,P2,.5,.5,.5,.5)}}
   colB(X,2,76,74,0,'st');put(signP('Central Station','Maglev · buses · Languages hub',26,5.5),X,13,z0-.3,Math.PI);
   adF(X-26,z0-.3,1.2,14,7.5,0,-1,5);adF(X+26,z0-.3,1.2,14,7.5,0,-1,6)}

  /* the hospital: a white cross with a helipad on its drum */
  {RES.push([108,212,-152,-52]);const X=160,Z=-102;
   const crossT=tex(128,128,(g,w,h)=>{g.fillStyle='#f4f4f2';g.fillRect(0,0,w,h);g.fillStyle='#d8322b';g.fillRect(46,16,36,96);g.fillRect(16,46,96,36)},1,1);crossT.wrapS=crossT.wrapT=THREE.ClampToEdgeWrapping;const crossM=new THREE.MeshBasicMaterial({map:crossT});
   slab(X,Z,74,20,0,9,FB.eco,{shop:false,roof:'solar',k:'hs'});slab(X,Z,20,74,0,9,FB.eco,{shop:false,roof:'solar',k:'hs'});
   cy(FB.curtain,X,Z,12,12,0,44,24,US,VS,true);roofTop(X,Z,26,26,0,44,'pad',44);
   for(const[x,z,ry]of[[X,Z-37.1,Math.PI],[X,Z+37.1,0],[X-37.1,Z,-Math.PI/2],[X+37.1,Z,Math.PI/2]])put(new THREE.Mesh(new THREE.PlaneGeometry(7,7),crossM),x,28,z,ry);
   cube(whiteM,X,Z+44,22,8,0,4.2,4.8);for(const x of[-10,10])cube(steel,X+x,Z+47.5,.3,.3,0,0,4.2);put(signP('Emergency','Open all hours',10,2.4,'#d8322b'),X,5.6,Z+48.05)}

  /* Tech Park: the ring headquarters, a data centre and robotics halls with sawtooth roofs */
  {RES.push([349,451,-391,-289]);ringW(FB.curtain,400,-340,44,30,0,21.6,40,.6,VS);ringW(greenM,400,-340,43.4,30.6,21.6,22.3,40,.1,.1);ringW(LED.c,400,-340,44.1,43.9,20.6,20.9,40,.1,.1);
   colRing(400,-340,44.6,32);BLD.push({x:400,z:-340,w:88,d:88,ry:0,k:'t'});for(let i=0;i<10;i++){const a=i/10*Math.PI*2;TP.push([400+Math.cos(a)*q2(6,20),-340+Math.sin(a)*q2(6,20),q2(.8,1.1),0,1])}}
  {RES.push([229,331,-391,-289]);const X=280,Z=-340;cube(FB.band,X,Z,88,62,0,0,16,US,VS);colB(X,Z,89,63,0,'dc');
   const fg=new THREE.CylinderGeometry(2.2,2.2,1.4,14);const fi=new THREE.InstancedMesh(fg,steel,24),m4=new THREE.Matrix4();let k=0;for(let i=0;i<6;i++)for(let j=0;j<4;j++){m4.makeTranslation(X-32+i*12.8,16.7,Z-21+j*14);fi.setMatrixAt(k++,m4)}scene.add(fi);
   put(signP('Data Centre','Runs on the Energy Coast',16,4),X,10,Z+31.2)}
  {RES.push([469,571,-391,-289]);for(const Z of[-372,-340,-308]){const X=520,w=92,d=22;walls(BB(FB.eco,X,Z),X,Z,w,d,0,0,11,US,VS);colB(X,Z,w+1,d+1,0,'rb');
     const Bs=BB(solarM,X,Z),Bg=BB(vaultM,X,Z);for(let x=X-w/2;x<X+w/2-.1;x+=6){quad(Bs,[x,11,Z+d/2],[x+6,15,Z+d/2],[x+6,15,Z-d/2],[x,11,Z-d/2],0,0,1,3);quad(Bg,[x+6,15,Z+d/2],[x+6,11,Z+d/2],[x+6,11,Z-d/2],[x+6,15,Z-d/2],0,0,1,1);
       quad(BB(FB.eco,X,Z),[x,11,Z+d/2],[x+6,11,Z+d/2],[x+6,15,Z+d/2],[x+6,15,Z+d/2],0,0,.1,.1);quad(BB(FB.eco,X,Z),[x,11,Z-d/2],[x+6,15,Z-d/2],[x+6,11,Z-d/2],[x+6,11,Z-d/2],0,0,.1,.1)}}}
  {const X=280,Z=-252;tower(X,Z,46,26,0,12,FB.curtain,{shop:false,roof:'mech'});for(const dx of[-14,0,14]){const p=new THREE.Mesh(new THREE.CircleGeometry(4.2,24).rotateX(-Math.PI/2),padM);p.position.set(X+dx,12.75,Z);scene.add(p);cy(LED.c,X+dx,Z,4.3,4.3,12.6,12.85,24,.1,.1,false)}RES.push([255,305,-268,-236])}

  /* the observatory and maths labs on the Innovation Campus */
  {RES.push([36,74,-134,-96]);const X=55,Z=-115;cy(whiteM,X,Z,14,14,0,10,28,.05,.1,false);const B=BB(whiteM,X,Z);
   for(let i=0;i<24;i++)for(let j=0;j<6;j++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2,p=j/6*Math.PI/2,q=(j+1)/6*Math.PI/2,P=(a,t)=>[X+Math.cos(a)*Math.cos(t)*14.3,10+Math.sin(t)*14.3,Z+Math.sin(a)*Math.cos(t)*14.3];
     if(i===5&&j<5)continue;quad(B,P(a,p),P(a,q),P(b,q),P(b,p),0,0,1,1)}
   colC(X,Z,14.6);BLD.push({x:X,z:Z,w:28,d:28,ry:0,k:'o'});put(signP('Observatory','Mathematics and astronomy',12,3),X,4,Z+14.4)}

  /* Arts Quarter: concert hall shells, a cantilevered museum, an open-air theatre */
  {RES.push([-411,-309,-151,-54]);const X=-360,Z=-102;cube(trimM,X,Z,80,54,0,0,4.5);colB(X,Z,82,56,0,'ch');
   for(const[dx,s,ry]of[[-22,26,.2],[2,32,0],[24,22,-.25]]){const g=new THREE.SphereGeometry(s,28,10,0,Math.PI,0,Math.PI/2);const m=new THREE.Mesh(g,whiteM);m.scale.set(.55,1.25,1);m.position.set(X+dx,4.5,Z);m.rotation.y=Math.PI/2+ry;m.castShadow=!low;scene.add(m);
     const r=new THREE.Mesh(new THREE.CircleGeometry(s,28,0,Math.PI),vaultM);r.scale.set(1,1.25,1);r.position.set(X+dx+.2,4.5,Z);r.rotation.y=Math.PI/2+ry;scene.add(r)}
   put(signP('Concert Hall','Tonight: student orchestra',14,3.4),X,2.4,Z+27.3)}
  {RES.push([-282,-198,-152,-80]);const X=-240,Z=-116;const parts=[[0,0,52,24,0,0,10,FB.diag],[6,-2,46,22,.35,10,20,whiteM],[-4,3,50,20,-.25,20,30,FB.diag],[3,0,40,18,.6,30,38,whiteM]];
   for(const[dx,dz,w,d,ry,y0,y1,m]of parts){cube(m,X+dx,Z+dz,w,d,ry,y0,y1,m===whiteM?.1:US,m===whiteM?.1:VS);walls(BB(LED.a,X+dx,Z+dz),X+dx,Z+dz,w+.1,d+.1,ry,y1-.4,y1-.15,.1,.1)}
   colB(X,Z,54,26,0,'m');put(signP('Museum of Making','Design hub out front',16,3.6),X,4,Z+12.15)}
  {RES.push([-160,-90,-150,-90]);const X=-125,Z=-104;for(let i=0;i<6;i++)ringW(conc,X,Z,30-i*3.2,27-i*3.2,0,(6-i)*.9,18,.4,.1,1,1,Math.PI,Math.PI*2);cube(oak,X,Z+3,22,8,0,0,1.1);colB(X,Z-14,62,30,0,'a');colB(X,Z+3,22,8)}

  /* Central Park: a lake, a glass biodome and a ferris wheel */
  RES.push([229,451,57,271]);
  const pathM=M({color:'#d2cbbd',roughness:.95});
  {const PX=370,PZ=152,ax=50,az=34;const w=new THREE.Mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),waterM);w.scale.set(ax,1,az);w.position.set(PX,.06,PZ);w.userData.dyn=1;scene.add(w);
   const rim=new THREE.Mesh(new THREE.RingGeometry(1,1.04,64).rotateX(-Math.PI/2),trimM);rim.scale.set(ax,1,az);rim.position.set(PX,.07,PZ);scene.add(rim);
   const pr=new THREE.Mesh(new THREE.RingGeometry(1.06,1.14,64).rotateX(-Math.PI/2),pathM);pr.scale.set(ax,1,az);pr.position.set(PX,.05,PZ);pr.receiveShadow=!low;scene.add(pr);colRing(PX,PZ,1,28,ax+.5,az+.5);
   for(const[x,z,w2,d]of[[300,100,3.2,80],[340,62,80,3.2],[250,200,40,3.2],[420,240,3.2,60]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w2,d).rotateX(-Math.PI/2),pathM);p.position.set(x,.045,z);p.receiveShadow=!low;scene.add(p)}
   const dome=new THREE.Mesh(new THREE.IcosahedronGeometry(24,2),new THREE.MeshStandardMaterial({color:'#9fc6c9',roughness:.1,metalness:.5,transparent:true,opacity:.62,envMapIntensity:1.5,flatShading:true}));dome.position.set(268,-5,118);dome.userData.dyn=1;scene.add(dome);
   const edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(24.05,2)),new THREE.LineBasicMaterial({color:'#e8f0f0'}));edges.position.copy(dome.position);edges.userData.dyn=1;scene.add(edges);
   for(let i=0;i<5;i++)TP.push([268+q2(-9,9),118+q2(-9,9),q2(.8,1.1),0,1]);colC(268,118,23.4);BLD.push({x:268,z:118,w:46,d:46,ry:0,k:'bd'});
   for(let i=0;i<(low?60:150);i++){const x=q2(232,448),z=q2(60,268);if(((x-PX)/(ax+5))**2+((z-PZ)/(az+5))**2<1||Math.hypot(x-268,z-118)<27||Math.abs(x-300)<3&&z<140||Math.abs(z-62)<4||Math.abs(z-220)<11||Math.abs(x-440)<9&&Math.abs(z-95)<32||(x>286&&x<314&&z<80))continue;TP.push([x,z,q2(.8,1.35),0,1])}}
  const wheel=new THREE.Group();{const X=440,Z=95,H=31;for(const s of[-1,1])for(const t of[-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(.7,H*1.08,.7),steel);l.position.set(X+s*2.6,H/2,Z+t*9);l.rotation.x=-t*.29;scene.add(l)}
   colB(X,Z,7,22);wheel.position.set(X,H,Z);wheel.rotation.y=Math.PI/2;wheel.userData.dyn=1;scene.add(wheel);
   const rimG=new THREE.TorusGeometry(27,.35,6,64);for(const s of[-1.2,1.2]){const r=new THREE.Mesh(rimG,steel);r.position.z=s;wheel.add(r)}
   const lr=new THREE.Mesh(new THREE.TorusGeometry(27.2,.12,4,96),LED.p);wheel.add(lr);
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2,sp=new THREE.Mesh(new THREE.BoxGeometry(.18,27,.18),steel);sp.position.set(Math.cos(a)*13.5,Math.sin(a)*13.5,0);sp.rotation.z=a-Math.PI/2;wheel.add(sp)}
   wheel.cabins=[];const cg=new THREE.BoxGeometry(2.4,2.6,2.2),cm=[whiteM,vaultM];for(let i=0;i<16;i++){const c=new THREE.Group();const a=new THREE.Mesh(cg,i%2?whiteM:LED.a);a.scale.set(1,.35,1);a.position.y=-1;const b=new THREE.Mesh(cg,vaultM);b.position.y=.3;b.scale.set(.96,.7,.96);c.add(a,b);wheel.add(c);wheel.cabins.push(c)}}

  /* a school with a playground in the garden terraces */
  {RES.push([109,211,57,151]);slab(140,82,52,18,0,3,FB.eco,{shop:false,roof:'solar',k:'sc'});slab(118,118,18,38,0,3,FB.eco,{shop:false,roof:'garden',k:'sc'});
   const ct=tex(256,128,(g,w,h)=>{g.fillStyle='#3d6f8a';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);g.beginPath();g.moveTo(w/2,8);g.lineTo(w/2,h-8);g.stroke();g.beginPath();g.arc(w/2,h/2,18,0,7);g.stroke()},1,1);
   const c=new THREE.Mesh(new THREE.PlaneGeometry(36,20).rotateX(-Math.PI/2),M({map:ct,roughness:.9}));c.position.set(170,.05,124);scene.add(c);put(signP('Garden School','Ages 5 to 16',12,2.8),140,2.2,91.1)}

  /* the arena: a white bowl with a light ring */
  {const X=-250,Z=50,ax=72,az=56;RES.push([X-ax-2,X+ax+2,Z-az-2,Z+az+2]);
   const finT=tex(256,256,(g,w,h)=>{g.fillStyle='#22313a';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='#eceae4';g.fillRect(x,0,9,h)}},1,1);const finM=M({map:finT,roughness:.5});
   ringW(finM,X,Z,1,.74,0,26,48,1,1/26,ax,az);ringW(whiteM,X,Z,1.03,.8,26,28.5,48,.1,.1,ax,az);ringW(LED.c,X,Z,1.031,1.03,24.4,24.9,48,.1,.1,ax,az);
   for(let i=0;i<5;i++)ringW(conc,X,Z,.74-i*.045,.70-i*.045,0,22-i*4.4,40,.1,.1,ax,az);
   const pt=tex(512,320,(g,w,h)=>{for(let i=0;i<12;i++){g.fillStyle=i%2?'#5f8a3c':'#6b9645';g.fillRect(i*w/12,0,w/12+1,h)}g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.strokeRect(10,10,w-20,h-20);g.beginPath();g.moveTo(w/2,10);g.lineTo(w/2,h-10);g.stroke();g.beginPath();g.arc(w/2,h/2,40,0,7);g.stroke();g.strokeRect(10,h/2-70,70,140);g.strokeRect(w-80,h/2-70,70,140)},1,1);
   const p=new THREE.Mesh(new THREE.PlaneGeometry(68,44).rotateX(-Math.PI/2),M({map:pt,roughness:1}));p.position.set(X,.06,Z);scene.add(p);
   colRing(X,Z,1,40,ax+.6,az+.6);BLD.push({x:X,z:Z,w:ax*2,d:az*2,ry:0,k:'ar'});put(signP('City Arena','Home of the North Campus club',18,4),X+ax*.72,8,Z+az*.72,Math.PI*.25)}

  /* generic blocks by district */
  const XN=[-420,-300,-180,-70,100,220,340,460,580];
  for(let i=0;i<XN.length-1;i++){const a=XN[i],b=XN[i+1];
    block(a,b,-400,-280,a<-70?'old':a<100?'tech':a<220?'office':'tech');
    block(a,b,-280,-160,a<-70?'old':'office');
    if(a>=220)block(a,b,-160,-45,'cbd');else if(a===-180)block(a,b,-160,-45,'old');else if(a===-70)block(a,b,-160,-45,'tech')}
  block(220,340,-45,48,'cbd');block(460,580,-45,48,'cbd');
  for(const[a,b]of[[460,580]])for(const[c,d]of[[48,160],[160,280]])block(a,b,c,d,'res');
  block(100,220,160,280,'res');for(const[a,b]of[[100,220],[220,340],[340,460],[460,580]])block(a,b,280,400,'res');

  /* Garden Village: low houses with solar roofs along the southern road */
  {const house=(x,z,ry)=>{if(resHit(x-9,x+9,z-9,z+9)||blocked(x,z,9)||nearRoad(x,z,16)||TR.some(t=>segD(x,z,t)<14))return;const w=q2(10,13),d=q2(8,10);cube(r2()<.6?whiteM:conc,x,z,w,d,ry,0,3.4);if(r2()<.75)cube(timber,x+q2(-1,1),z,w*.7,d*.9,ry,3.4,6.2,.3,.3);
     const C=corners(x,z,w*.6,d*.6,ry),yy=r2()<.75?6.25:3.45;quad(BB(solarM,x,z),[C[0][0],yy,C[0][1]],[C[3][0],yy,C[3][1]],[C[2][0],yy,C[2][1]],[C[1][0],yy,C[1][1]],0,0,2,2);
     colB(x,z,w+.6,d+.6,ry,'h');TP.push([x+(r2()<.5?-1:1)*(w/2+3),z+q2(-3,3),q2(.8,1.1)])};
   for(let x=-405;x<85;x+=24)for(const s of[-1,1])house(x+q2(-2,2),280+s*20,s<0?0:Math.PI);
   for(let z=200;z<265;z+=24)for(const s of[-1,1])house(-260+s*20,z,s<0?Math.PI/2:-Math.PI/2);
   for(let z=60;z<265;z+=24)for(const s of[-1,1])house(-420+s*20,z,s<0?Math.PI/2:-Math.PI/2)}

  const beamT=tex(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#000');gr.addColorStop(.7,'#444');gr.addColorStop(1,'#fff');g.fillStyle=gr;g.fillRect(0,0,w,h)},1,1,false);

  const colHit=(x,z,m)=>COL.some(o=>Math.abs(o.x-x)<o.r+m&&Math.abs(o.z-z)<o.r+m&&hit(o,x,z,m));
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),Y=V(0,1,0),one=V(1,1,1);

  /* quays, bridges and the riverside promenade */
  const BRZ=[-45,160];
  {for(const x of[RIV[0],RIV[1]]){const s=x===RIV[0]?-1:1;cube(conc,x+s*.6,0,1.2,900,0,-3.2,.35,.1,.1);
     let z=-450;for(const b of[...BRZ,450]){const z1=b===450?450:b-9.6;if(z1>z+1){const L=z1-z;cube(steel,x+s*.4,(z+z1)/2,.12,L,0,.35,1.3);colB(x+s*.2,(z+z1)/2,1.6,L)}z=b+9.6}}
   for(const bz of BRZ){cube(conc,(RIV[0]+RIV[1])/2,bz,RIV[1]-RIV[0]+2,18,0,-1.4,-.02);for(const s of[-1,1]){cube(trimM,(RIV[0]+RIV[1])/2,bz+s*9.2,RIV[1]-RIV[0]+2,.6,0,-.02,.7);cube(vaultM,(RIV[0]+RIV[1])/2,bz+s*9.3,RIV[1]-RIV[0]+2,.12,0,.7,1.6);
       colB((RIV[0]+RIV[1])/2,bz+s*9.3,RIV[1]-RIV[0]+4,.6);cube(LED.c,(RIV[0]+RIV[1])/2,bz+s*9.05,RIV[1]-RIV[0]+2,.08,0,-.5,-.35)}
     for(const x of[RIV[0]+30,RIV[1]-30])cy(conc,x,bz,3,3,-3.3,-1.4,14,.1,.1,false)}
   const pr=new THREE.Mesh(new THREE.PlaneGeometry(RIV[0]-589,900).rotateX(-Math.PI/2),pave2);{const u=pr.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4,u.getY(i)*150)}pr.position.set((RIV[0]+589)/2,.028,0);pr.receiveShadow=!low;scene.add(pr);
   for(let z=-430;z<440;z+=low?28:18)if(!BRZ.some(b=>Math.abs(z-b)<14))TP.push([598,z,q2(.8,1.1)]);
   put(signP('Riverside','Ferries, the marina and the Energy Coast',16,3.6),602,1.4,62,-Math.PI/2);cube(dark,602.2,62,.3,16.4,0,0,5.2)}

  /* boats: a marina on the west bank and ferries working up and down the river */
  const BOATS=[];let boatHull,boatTop;
  {const hg=new THREE.BoxGeometry(7,1.3,2.6);{const p=hg.attributes.position;for(let i=0;i<p.count;i++){if(p.getX(i)>2&&p.getY(i)<0)p.setX(i,2.2);if(p.getX(i)>3)p.setZ(i,p.getZ(i)*.35)}hg.computeVertexNormals()}
   const tg=new THREE.BoxGeometry(2.8,1.2,2);tg.translate(-.6,1.25,0);const n=low?12:20;
   boatHull=new THREE.InstancedMesh(hg,whiteM,n);boatTop=new THREE.InstancedMesh(tg,vaultM,n);boatHull.userData.dyn=boatTop.userData.dyn=1;scene.add(boatHull,boatTop);
   for(let i=0;i<n;i++){const moving=i<(low?5:8);BOATS.push(moving?{m:1,x:i%2?RIV[0]+22:RIV[1]-22,z:q2(-440,440),v:(i%2?1:-1)*q2(3,6),s:q2(.9,1.5)}:{m:0,x:RIV[0]+8+(i%2)*6,z:70+i*5,v:0,s:q2(.6,1)})}
   cube(oak,RIV[0]+5,110,3,90,0,-.4,-.1);colB(RIV[0]+5,110,.1,.1)}

  /* the Energy Coast: a solar farm, wind turbines, the fusion dome and a logistics hub */
  {const pg=new THREE.BoxGeometry(5.4,.1,2.6),lg=new THREE.BoxGeometry(.12,1.6,.12);lg.translate(0,.8,0);const P=[];
   for(const[x0,x1]of[[752,848],[872,996]])for(let z=-386;z<-62;z+=low?11:7)for(let x=x0+3;x<x1-3;x+=6)P.push([x,z]);
   const pi=new THREE.InstancedMesh(pg,solarM,P.length),li=new THREE.InstancedMesh(lg,steel,P.length);q4.setFromAxisAngle(V(1,0,0),.42);
   P.forEach(([x,z],i)=>{m4.compose(V(x,1.7,z),q4,one);pi.setMatrixAt(i,m4);m4.makeTranslation(x,0,z);li.setMatrixAt(i,m4)});pi.receiveShadow=!low;scene.add(pi,li);
   for(const[x0,x1]of[[750,850],[870,998]]){const z0=-390,z1=-58;for(const[cx,cz,w,d]of[[(x0+x1)/2,z0,x1-x0,.3],[(x0+x1)/2,z1,x1-x0,.3],[x0,(z0+z1)/2,.3,z1-z0],[x1,(z0+z1)/2,.3,z1-z0]]){cube(steel,cx,cz,w,d,0,0,2,.1,.1);colB(cx,cz,w+.2,d+.2)}}
   RES.push([748,1000,-392,-56]);
   put(signP('Solar Farm','Powers the whole city by day',14,3.4),800,1.2,-56.8,0)}
  {const X=800,Z=62,R=29;const d=new THREE.Mesh(new THREE.SphereGeometry(R,48,16,0,Math.PI*2,0,Math.PI/2),M({color:'#eef0f0',roughness:.25,metalness:.2}));d.position.set(X,4,Z);d.castShadow=!low;scene.add(d);
   cy(trimM,X,Z,R+1.2,R+1.2,0,4,40);cy(LED.c,X,Z,R+1.25,R+1.25,3.2,3.6,48,.1,.1,false);cy(LED.c,X,Z,R*.55,R*.55,4+R*.83,4+R*.83+.4,32,.1,.1,false);colC(X,Z,R+1.5);BLD.push({x:X,z:Z,w:R*2,d:R*2,ry:0,k:'f'});RES.push([X-R-3,X+R+3,Z-R-3,Z+R+3]);
   put(signP('Fusion Lab','Physics you can visit',13,3),X,2,Z+R+1.3,0);
   const tw=[];for(let i=0;i<=14;i++){const t=i/14,y=t*46,r=15-7*Math.sin(t*Math.PI*.8)+(t>.85?(t-.85)*10:0);tw.push(new THREE.Vector2(r,y))}
   for(const[x,z]of[[915,22],[935,112]]){const m=new THREE.Mesh(new THREE.LatheGeometry(tw,36),M({color:'#d9d5cc',roughness:.85,side:THREE.DoubleSide}));m.position.set(x,0,z);m.castShadow=!low;scene.add(m);colC(x,z,15.5);BLD.push({x,z,w:30,d:30,ry:0,k:'f'});RES.push([x-18,x+18,z-18,z+18])}}
  const STEAM=[];{const sm=new THREE.SpriteMaterial({map:blobT,color:'#ffffff',transparent:true,opacity:.35,depthWrite:false});for(const[x,z]of[[915,22],[935,112]])for(let i=0;i<4;i++){const s=new THREE.Sprite(sm.clone());s.userData={x,z,k:i/4};s.material.color.set('#f4f4f4');scene.add(s);STEAM.push(s)}}
  for(const z of[230,330])slab(800,z,82,46,0,3,FB.band,{shop:false,roof:'solar',k:'w'});put(signP('Logistics Hub','Drone deliveries leave from the roof',16,3.4),800,7,353.3,0);
  const ROT=[];let rotI;
  {const T=[[905,215],[960,215],[905,300],[960,300],[905,385],[960,385]];for(const[x,z]of T){cy(whiteM,x,z,2.3,1.2,0,62,12,.1,.1,true);cube(whiteM,x,z+1,3.2,7,0,61,64.4);colC(x,z,2.7);RES.push([x-8,x+8,z-8,z+8])}
   const bl=new THREE.BoxGeometry(1.4,26,.25);bl.translate(0,13,0);const parts=[];for(let k=0;k<3;k++){const g=bl.clone();g.rotateZ(k*Math.PI*2/3);parts.push(g)}const hub=new THREE.SphereGeometry(1.3,12,8);parts.push(hub);
   const mg=mergeG(parts);rotI=new THREE.InstancedMesh(mg,whiteM,T.length);rotI.userData.dyn=1;scene.add(rotI);T.forEach(([x,z],i)=>ROT.push({x,z:z-3,a:i*.7,v:q2(.9,1.3)}))}
  function mergeG(gs){let n=0;const G=gs.map(g=>{const k=g.index?g.toNonIndexed():g;n+=k.attributes.position.count;return k});const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;
    for(const g of G){P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);if(g.attributes.uv)U.set(g.attributes.uv.array,i*2);i+=g.attributes.position.count}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,3));o.setAttribute('uv',new THREE.BufferAttribute(U,2));return o}

  /* the maglev: an elevated loop round the middle of the city, eight stations, two trains */
  const MG=[];let MGL=0;
  {const x0=-380,x1=520,z0=-220,z1=220,r=50,legs=[['l',x0+r,z0,x1-r,z0],['a',x1-r,z0+r,-Math.PI/2],['l',x1,z0+r,x1,z1-r],['a',x1-r,z1-r,0],['l',x1-r,z1,x0+r,z1],['a',x0+r,z1-r,Math.PI/2],['l',x0,z1-r,x0,z0+r],['a',x0+r,z0+r,Math.PI]];
   for(const g of legs){if(g[0]==='l'){const[,a,b,c,d]=g,L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L;for(let s=0;s<L;s+=2)MG.push({x:a+tx*s,z:b+tz*s,tx,tz})}
     else{const[,cx,cz,a0]=g,L=r*Math.PI/2;for(let s=0;s<L;s+=2){const a=a0+s/r;MG.push({x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r,tx:-Math.sin(a),tz:Math.cos(a)})}}}
   MG.forEach((p,i)=>{p.s=i?MG[i-1].s+Math.hypot(p.x-MG[i-1].x,p.z-MG[i-1].z):0});MGL=MG[MG.length-1].s+Math.hypot(MG[0].x-MG[MG.length-1].x,MG[0].z-MG[MG.length-1].z);
   const yT=12.6,yB=11.2,hw=1.9;for(let i=0;i<MG.length;i++){const a=MG[i],b=MG[(i+1)%MG.length],na=[-a.tz,a.tx],nb=[-b.tz,b.tx],B=BB(conc,a.x,a.z),Bl=BB(LED.c,a.x,a.z);
     const A=s=>[a.x+na[0]*hw*s,a.z+na[1]*hw*s],Bp=s=>[b.x+nb[0]*hw*s,b.z+nb[1]*hw*s],[al,bl2]=[A(1),Bp(1)],[ar,br]=[A(-1),Bp(-1)];
     quad(B,[ar[0],yT,ar[1]],[al[0],yT,al[1]],[bl2[0],yT,bl2[1]],[br[0],yT,br[1]],0,0,1,.1);
     quad(B,[al[0],yB,al[1]],[bl2[0],yB,bl2[1]],[bl2[0],yT,bl2[1]],[al[0],yT,al[1]],0,0,.1,.1);quad(B,[ar[0],yB,ar[1]],[ar[0],yT,ar[1]],[br[0],yT,br[1]],[br[0],yB,br[1]],0,0,.1,.1);
     quad(B,[ar[0],yB,ar[1]],[br[0],yB,br[1]],[bl2[0],yB,bl2[1]],[al[0],yB,al[1]],0,0,.1,.1);
     const o=1.02;quad(Bl,[a.x+na[0]*hw*o,yB+.35,a.z+na[1]*hw*o],[b.x+nb[0]*hw*o,yB+.35,b.z+nb[1]*hw*o],[b.x+nb[0]*hw*o,yB+.6,b.z+nb[1]*hw*o],[a.x+na[0]*hw*o,yB+.6,a.z+na[1]*hw*o],0,0,1,1);
     quad(Bl,[a.x-na[0]*hw*o,yB+.35,a.z-na[1]*hw*o],[a.x-na[0]*hw*o,yB+.6,a.z-na[1]*hw*o],[b.x-nb[0]*hw*o,yB+.6,b.z-nb[1]*hw*o],[b.x-nb[0]*hw*o,yB+.35,b.z-nb[1]*hw*o],0,0,1,1)}
   for(let s=0;s<MGL;s+=25){const p=MG[Math.round(s/2)%MG.length];if(TR.some(t=>segD(p.x,p.z,t)<11)||colHit(p.x,p.z,1.3))continue;cy(conc,p.x,p.z,1,1.2,0,yB,10,.1,.1,false);colC(p.x,p.z,1.15)}}
  const MST=[['Arts',-240,-220],['Campus',15,-220],['Tech',400,-220],['Downtown',520,-100],['Riverside',520,110],['Park',300,220],['Home',-150,220],['Arena',-380,40]].map(([n,x,z])=>{let b=0,bd=1e9;MG.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=i}});return{n,i:b,s:MG[b].s,p:MG[b]}}).sort((a,b)=>a.s-b.s);
  for(const st of MST){const p=st.p,ry=Math.atan2(-p.tz,p.tx),nx=-p.tz,nz=p.tx,P=k=>[p.x+nx*k,p.z+nz*k];
    {const[x,z]=P(4.6);cube(trimM,x,z,36,5,ry,11.6,12.4);cube(LED.a,P(2.15)[0],P(2.15)[1],36,.15,ry,12.25,12.45)}
    {const[x,z]=P(2.4);cube(vaultM,x,z,38,9.5,ry,17,17.4);cube(LED.c,x,z,38.2,9.7,ry,16.8,17)}
    for(const k of[-16,16]){const x=p.x+p.tx*k+nx*6.8,z=p.z+p.tz*k+nz*6.8;cube(steel,x,z,.4,.4,ry,12.4,17);const x2=p.x+p.tx*k+nx*4.6,z2=p.z+p.tz*k+nz*4.6;if(!TR.some(t=>segD(x2,z2,t)<10)){cy(conc,x2,z2,.9,.9,0,11.6,10,.1,.1,false);colC(x2,z2,1)}}
    {const x=p.x+p.tx*19+nx*6,z=p.z+p.tz*19+nz*6;if(!TR.some(t=>segD(x,z,t)<12)){cube(vaultM,x,z,5,5,ry,0,17.4,.1,.1);cube(conc,x,z,5.2,5.2,ry,17.4,18);colB(x,z,5.4,5.4,ry)}}
    {const[x,z]=P(7.05);put(signP(st.n+' station','Maglev every few minutes',9,2.1,'#21c37a'),x,14.4,z,Math.atan2(nx,nz))}}
  const TRAINS=[];let trBody,trWin,trLed;
  {const bg=new THREE.BoxGeometry(18,2.9,3.2),wg=new THREE.BoxGeometry(17.2,1,3.26),lg=new THREE.BoxGeometry(18.1,.18,3.3);wg.translate(0,.45,0);lg.translate(0,-.95,0);const n=6;
   trBody=new THREE.InstancedMesh(bg,whiteM,n);trWin=new THREE.InstancedMesh(wg,vaultM,n);trLed=new THREE.InstancedMesh(lg,LED.c,n);for(const m of[trBody,trWin,trLed]){m.userData.dyn=1;m.frustumCulled=false;scene.add(m)}
   TRAINS.push({s:MST[0].s,v:0,dw:4,nx:1},{s:MST[4].s,v:0,dw:6,nx:5})}
  const mgAt=s=>{s=((s%MGL)+MGL)%MGL;const i=Math.min(MG.length-1,Math.floor(s/2)),a=MG[i],b=MG[(i+1)%MG.length],k=(s-a.s)/Math.max(.01,(i+1<MG.length?b.s:MGL)-a.s);return[a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,a.tx,a.tz]};

  /* learning hubs: one glowing plaza per shelf of the library */
  const HUBR=[];
  for(const h of HUBS){const s=SUBJ[h.i]||{n:'Subject',c:'#888',l:[]},col=new THREE.Color(s.c).lerp(new THREE.Color('#ffffff'),.25);
    const pv=new THREE.Mesh(new THREE.CircleGeometry(12.5,40).rotateX(-Math.PI/2),pave2);pv.position.set((h.x+h.px)/2,.03,(h.z+h.pz)/2);pv.receiveShadow=!low;scene.add(pv);
    const rg=new THREE.Mesh(new THREE.RingGeometry(4.3,5,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,depthWrite:false}));rg.position.set(h.x,.08,h.z);rg.userData.dyn=1;scene.add(rg);
    cy(dark,h.px,h.pz,1.9,1.6,0,1.1,24);cy(LED.w,h.px,h.pz,1.62,1.62,1.1,1.2,24,.1,.1,false);colC(h.px,h.pz,2);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,13,24,1,true),new THREE.MeshBasicMaterial({color:col,alphaMap:beamT,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.set(h.px,7.6,h.pz);beam.userData.dyn=1;scene.add(beam);
    const ic=new THREE.Group();for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(1.7,.34,2.3),new THREE.MeshBasicMaterial({color:k===1?'#ffffff':col}));b.position.y=k*.42;b.rotation.y=k*.35;ic.add(b)}ic.position.set(h.px,9,h.pz);ic.userData.dyn=1;scene.add(ic);
    const dx=h.x-h.px,dz=h.z-h.pz,dl=Math.hypot(dx,dz)||1,nx=dx/dl,nz=dz/dl;put(signP(s.n,'Learning hub · '+s.l.length+' courses at the library',7,1.9,s.c),h.px+nx*2.05,2.9,h.pz+nz*2.05,Math.atan2(nx,nz));cube(dark,h.px+nx*1.95,h.pz+nz*1.95,7.2,.18,Math.atan2(-nz,nx),1.9,3.9);
    HUBR.push({rg,beam,ic,h})}

  /* street furniture: lamps, trees, bus shelters and chargers along every avenue */
  const LP2=[],SH=[],EV=[];
  for(const[a,b,c,d]of TR){const L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L,nx=-tz,nz=tx,major=L>500;
    for(let s=8;s<L-8;s+=2){for(const sd of[-1,1]){
      if(s%30<2){const x=a+tx*s+nx*5.7*sd,z=b+tz*s+nz*5.7*sd;if(!nearJn(x,z,12)&&!blocked(x,z,.6)&&metroD(x,z)>6.6)LP2.push([x,z,Math.atan2(nx*sd,nz*sd)])}
      if((s+8)%(low?24:16)<2){const x=a+tx*s+nx*7.9*sd,z=b+tz*s+nz*7.9*sd;if(!nearJn(x,z,13)&&!resHit(x-1,x+1,z-1,z+1)&&metroD(x,z)>8.6)TP.push([x,z,q2(.7,.95)])}
      if(major&&(s+120)%260<2&&sd>0){const x=a+tx*s+nx*7.4*sd,z=b+tz*s+nz*7.4*sd;if(!nearJn(x,z,20)&&!blocked(x,z,3))SH.push([x,z,Math.atan2(tx,tz)])}
      if((s+15)%60<2&&sd<0&&a>=100&&a<=580){const x=a+tx*s+nx*5.5*sd,z=b+tz*s+nz*5.5*sd;if(!nearJn(x,z,12)&&!blocked(x,z,.6))EV.push([x,z,Math.atan2(nx*sd,nz*sd)])}}}}
  {const pg=new THREE.CylinderGeometry(.08,.11,8,8);pg.translate(0,4,0);const ag=new THREE.BoxGeometry(.12,.12,2.2);ag.translate(0,7.9,-1.1);const hg=new THREE.BoxGeometry(.5,.14,1.1);hg.translate(0,7.82,-2.05);
   const pol=new THREE.InstancedMesh(pg,steel,LP2.length),arm=new THREE.InstancedMesh(ag,steel,LP2.length),hd=new THREE.InstancedMesh(hg,lampM,LP2.length);
   const pg2=new THREE.PlaneGeometry(10,10).rotateX(-Math.PI/2).translate(0,.07,-2.3),pool=new THREE.InstancedMesh(pg2,POOLM,LP2.length);pool.renderOrder=1;
   LP2.forEach(([x,z,r],i)=>{q4.setFromAxisAngle(Y,r);m4.compose(V(x,0,z),q4,one);pol.setMatrixAt(i,m4);arm.setMatrixAt(i,m4);hd.setMatrixAt(i,m4);pool.setMatrixAt(i,m4);colC(x,z,.18)});pol.castShadow=!low;scene.add(pol,arm,hd,pool)}
  {const roofG=new THREE.BoxGeometry(5,.18,2);roofG.translate(0,2.7,0);const back=new THREE.BoxGeometry(5,2.5,.08);back.translate(0,1.35,-.9);const scr=new THREE.PlaneGeometry(1.6,2.1);scr.translate(2.1,1.35,-.85);
   const a=new THREE.InstancedMesh(roofG,vaultM,SH.length),b=new THREE.InstancedMesh(back,vaultM,SH.length),c=new THREE.InstancedMesh(scr,adsM,SH.length);
   const uv=scr.attributes.uv;SH.forEach(([x,z,r],i)=>{q4.setFromAxisAngle(Y,r+Math.PI/2);m4.compose(V(x,0,z),q4,one);a.setMatrixAt(i,m4);b.setMatrixAt(i,m4);c.setMatrixAt(i,m4);colB(x,z,5.2,2.2,-(r+Math.PI/2))});
   {for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.5,.75+uv.getY(i)*.25)}scene.add(a,b,c)}
  {const g=new THREE.BoxGeometry(.5,1.5,.35);g.translate(0,.75,0);const s=new THREE.BoxGeometry(.3,.3,.05);s.translate(0,1.15,.19);const a=new THREE.InstancedMesh(g,whiteM,EV.length),b=new THREE.InstancedMesh(s,LED.g,EV.length);
   EV.forEach(([x,z,r],i)=>{q4.setFromAxisAngle(Y,r);m4.compose(V(x,0,z),q4,one);a.setMatrixAt(i,m4);b.setMatrixAt(i,m4);colC(x,z,.35)});scene.add(a,b)}


  /* ======== the city grows: an airport to the south, a sea port to the east, a flyover, a road underpass, metro and bus lines ======== */
  const YLW=M({color:'#e2b02a',roughness:.6}),fenceM=new THREE.MeshStandardMaterial({color:'#5d6366',roughness:.6,metalness:.5,transparent:true,opacity:.5,side:THREE.DoubleSide});
  const vwall=(B,x,zA,zB,bA,tA,bB,tB,nx,s=.1)=>nx>0?quad(B,[x,bA,zA],[x,tA,zA],[x,tB,zB],[x,bB,zB],zA*s,bA*s,zB*s,tA*s):quad(B,[x,bB,zB],[x,tB,zB],[x,tA,zA],[x,bA,zA],zB*s,bB*s,zA*s,tB*s);
  const hquad=(B,x0,x1,zA,zB,yA,yB,us,vs,down)=>down?quad(B,[x0,yA,zA],[x1,yA,zA],[x1,yB,zB],[x0,yB,zB],0,0,1,1):quad(B,[x0,yA,zA],[x0,yB,zB],[x1,yB,zB],[x1,yA,zA],0,zA*vs,us,zB*vs);
  /* the flyover: Garden Flyover lifts the old Terrace Lane over Garden Avenue and lands at the airport forecourt */
  {const P=FLY,X=P.x,hw=P.hw,dz=2;
   for(let z=P.z0;z<P.z1-.01;z+=dz){const z2=Math.min(P.z1,z+dz),ya=yAt(P,z),yb=yAt(P,z2),zc=(z+z2)/2,yc=yAt(P,zc),hi=yc>4.6;
     hquad(BB(asph,X,zc),X-hw,X+hw,z,z2,ya+.06,yb+.06,1,1/14);
     if(hi)hquad(BB(conc,X,zc),X-hw-.3,X+hw+.3,z,z2,ya-1,yb-1,1,1,true);
     for(const s of[-1,1]){const xo=X+s*(hw+.3),xi=X+s*hw,B=BB(conc,xo,zc);
       vwall(B,xo,z,z2,hi?ya-1:-.2,ya+1.1,hi?yb-1:-.2,yb+1.1,s);vwall(B,xi,z,z2,ya+.06,ya+1.1,yb+.06,yb+1.1,-s);
       quad(B,[Math.min(xo,xi),ya+1.1,z],[Math.min(xo,xi),yb+1.1,z2],[Math.max(xo,xi),yb+1.1,z2],[Math.max(xo,xi),ya+1.1,z],0,0,.1,.1);
       if(z%10<dz)cube(LED.a,X+s*(hw-.05),zc,.1,.6,0,ya+.75,ya+.85)}}
   for(const z of[352,368,382,418,434]){const y=yAt(P,z);cube(conc,X,z,hw*2+1.2,2,0,y-1.9,y-1);for(const s of[-1,1]){cy(conc,X+s*3.4,z,1,1,0,y-1.9,16,.1,.1,false);colC(X+s*3.4,z,1.05)}}
   for(const[a,b]of[[300,342],[444,482]])for(let z=a;z<b;z+=14){const z2=Math.min(b,z+14);for(const s of[-1,1])colB(X+s*6.15,(z+z2)/2,.5,z2-z+.4)}
   put(signP('Garden Flyover','To City Airport and the Runway Underpass',9,1.6,'#2a6bd1'),X,2.6,286.6,Math.PI);cube(dark,X,286.75,9.2,.15,0,1.75,3.45);for(const s of[-1,1]){cy(steel,X+s*4.4,286.8,.09,.09,0,1.8,8);colC(X+s*4.4,286.8,.15)}}
  /* the Runway Underpass: a cut-and-cover road tunnel under the airfield, from the forecourt to the cargo centre */
  const tileM=new THREE.MeshBasicMaterial({map:tex(256,256,(g,w,h)=>{g.fillStyle='#d9d2c2';g.fillRect(0,0,w,h);g.strokeStyle='#b7ae9b';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.stroke();g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}
      g.fillStyle='#2f6b58';g.fillRect(0,h*.78,w,h*.08);g.fillStyle='#e2432a';g.fillRect(0,h*.9,w,h*.03)},1,1)});
  {const P=TUN,X=P.x,dz=2,C0=592,C1=860,RY=-2.2;
   for(let z=P.z0;z<P.z1-.01;z+=dz){const z2=Math.min(P.z1,z+dz),ya=yAt(P,z),yb=yAt(P,z2),zc=(z+z2)/2,cov=zc>C0&&zc<C1;
     hquad(BB(asph,X,zc),X-6,X+6,z,z2,ya+.05,yb+.05,1,1/14);
     if(ya<-.05||yb<-.05){const top=cov?RY:0,m=cov?tileM:conc,B=BB(m,X,zc);
       if(cov){quad(B,[X-6,ya,z],[X-6,top,z],[X-6,top,z2],[X-6,yb,z2],0,0,1,.4);quad(B,[X+6,yb,z2],[X+6,top,z2],[X+6,top,z],[X+6,ya,z],0,0,1,.4);hquad(BB(conc,X,zc),X-6,X+6,z,z2,RY,RY,1,1,true)}
       else{vwall(B,X-6,z,z2,ya,top,yb,top,1);vwall(B,X+6,z,z2,ya,top,yb,top,-1)}}}
   cube(LED.w,X-5.6,(C0+C1)/2,.3,C1-C0,0,RY-.3,RY-.05);cube(LED.w,X+5.6,(C0+C1)/2,.3,C1-C0,0,RY-.3,RY-.05);
   for(let z=C0+6;z<C1;z+=24)for(const s of[-1,1])cube(LED.a,X+s*5.97,z,.06,1.2,0,-7.6,-7.2);
   {const B=BB(conc,X,C0);quad(B,[X-6.6,RY,C0],[X-6.6,1,C0],[X+6.6,1,C0],[X+6.6,RY,C0],0,0,1.3,.3);quad(B,[X+6.6,RY,C1],[X+6.6,1,C1],[X-6.6,1,C1],[X-6.6,RY,C1],0,0,1.3,.3);
    cube(conc,X,C0+.3,13.2,.6,0,.0,1);cube(conc,X,C1-.3,13.2,.6,0,0,1);colB(X,C0+.3,13.2,.6);colB(X,C1-.3,13.2,.6)}
   put(signP('Runway Underpass','Cargo Centre · Airport Ring',9,1.6,'#f3a614'),X,-.7,C0-.05,Math.PI);put(signP('Runway Underpass','City Airport · Garden Flyover',9,1.6,'#f3a614'),X,-.7,C1+.05,0);
   for(const[a,b]of[[504,C0],[C1,948]]){for(const s of[-1,1]){cube(conc,X+s*6.3,(a+b)/2,.6,b-a,0,0,1);for(let z=a;z<b;z+=18){const z2=Math.min(b,z+18);colB(X+s*6.3,(z+z2)/2,.6,z2-z+.2)}}}}
  /* the sea: a quay wall, a breakwater and a lighthouse at its head */
  cube(conc,1251,0,2,2600,0,-14,.3);
  cube(conc,1440,330,16,400,0,-14,1.6,.05,.05);for(let z=140;z<530;z+=9)cube(dark,1440+(z%18?-9:9),z,3,7,.3+z*.01,-3,.4);
  cy(whiteM,1440,120,5,3.6,1.6,28,18,.1,.1,false);const lhR=M({color:'#b3221c',roughness:.6});for(const y of[8,16,24])cy(lhR,1440,120,4.9-(y-1.6)*.0535,4.85-(y-1.6)*.0535,y,y+2.2,18,.1,.1,false);cy(vaultM,1440,120,3,3,28,31,14,.1,.1,false);cy(dark,1440,120,3.6,.4,31,33.5,14);cube(conc,1440,120,16,16,0,-14,1.6);
  const barrel=(m,cx,cz,w,d,y0,rise,seg=12)=>{const B=BB(m,cx,cz);for(let i=0;i<seg;i++){const a=i/seg*Math.PI,b=(i+1)/seg*Math.PI,xa=cx-Math.cos(a)*w/2,xb=cx-Math.cos(b)*w/2,ya=y0+Math.sin(a)*rise,yb=y0+Math.sin(b)*rise;
       quad(B,[xa,ya,cz+d/2],[xb,yb,cz+d/2],[xb,yb,cz-d/2],[xa,ya,cz-d/2],0,0,d*.05,1)}
     for(const s of[-1,1])for(let i=0;i<seg;i++){const a=i/seg*Math.PI,b=(i+1)/seg*Math.PI,z=cz+s*d/2,p=[[cx-Math.cos(a)*w/2,y0+Math.sin(a)*rise],[cx-Math.cos(b)*w/2,y0+Math.sin(b)*rise]];
       if(s>0)quad(B,[p[0][0],y0,z],[p[0][0],p[0][1],z],[p[1][0],p[1][1],z],[p[1][0],y0,z],0,0,.1,.1);else quad(B,[p[1][0],y0,z],[p[1][0],p[1][1],z],[p[0][0],p[0][1],z],[p[0][0],y0,z],0,0,.1,.1)}};
  /* the airport: terminal, piers, apron, two taxiways, one runway, a control tower, hangars, a hotel, a car park and the cargo centre */
  const AP={term:[130,450,520,578],gates:[370,310,250,190],standZ:622,rwZ:780,rwX:[-420,530],twA:740,twB:700,fence:[-440,560,586,840],board:{x:290,z:511}};
  {const[tx0,tx1,tz0,tz1]=AP.term,cx=(tx0+tx1)/2,cz=(tz0+tz1)/2,W=tx1-tx0,D=tz1-tz0;
   walls(BB(FB.curtain,cx,cz),cx,cz,W,D,0,0,17,US,VS);cube(trimM,cx,cz,W+14,D+14,0,17,18.2);walls(BB(LED.c,cx,cz),cx,cz,W+14.1,D+14.1,0,17.9,18.15,.1,.1);
   for(let x=tx0+20;x<tx1;x+=40)cube(FB.brick,x,tz0-.6,3,1.2,0,0,17);
   cube(conc,cx,tz0-7,W-20,14,0,7.2,7.9);for(let x=tx0+16;x<=tx1-16;x+=24)for(const z of[tz0-12.5]){cy(steel,x,z,.3,.3,0,7.2,10);colC(x,z,.35)}
   put(signP('CITY AIRPORT','Departures · Arrivals · Flights over the city',26,4.4,'#f3a614'),cx,12.4,tz0-.08,Math.PI);
   colB(cx,cz,W+1,D+1,0,'b');
   for(const g of AP.gates){cube(whiteM,g,tz1+11,3.2,22,0,4.4,7.6);cube(vaultM,g,tz1+11,3.25,21,0,5,7);cy(dark,g,tz1+19,.5,.5,0,4.4,10);cube(dark,g,tz1+19,1.4,1.4,0,0,.5)}}
  {const aprT=tex(256,256,(g,w,h)=>{g.fillStyle='#bdb7aa';g.fillRect(0,0,w,h);noise(g,w,h,4000,.2,['#a9a396','#cdc7ba']);g.strokeStyle='rgba(70,64,55,.45)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}},1,1);
   const pl=(x0,x1,z0,z1,y,m,ru,rv)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*ru,u.getY(i)*rv);const k=new THREE.Mesh(g,m);k.position.set((x0+x1)/2,y,(z0+z1)/2);k.receiveShadow=!low;scene.add(k);return k};
   const aprM=offM(M({map:aprT,roughness:.9}),-1,-2);pl(-60,540,580,690,.03,aprM,600/24,110/24);pl(-430,550,690,800,.02,aprM,980/40,110/40);
   const twT=tex(64,256,(g,w,h)=>{g.fillStyle='#4a4a48';g.fillRect(0,0,w,h);noise(g,w,h,1500,.3,['#3a3a39','#5d5c58']);g.fillStyle='#e2b02a';g.fillRect(w/2-2,0,4,h);g.fillStyle='#e9e6dc';g.fillRect(2,0,2,h);g.fillRect(w-4,0,2,h)},1,1);
   const twM=offM(M({map:twT,roughness:.9}),-1,-2);
   for(const z of[AP.twA,AP.twB]){const g=new THREE.PlaneGeometry(970,22).rotateX(-Math.PI/2).rotateY(0),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i)*970/24);const k=new THREE.Mesh(g,twM);k.position.set(55,.05,z);k.receiveShadow=!low;scene.add(k)}
   for(const x of[-405,475])pl(x-11,x+11,AP.twB,AP.rwZ,.045,twM,1,4);
   const rwT=tex(128,1024,(g,w,h)=>{g.fillStyle='#3b3c3c';g.fillRect(0,0,w,h);noise(g,w,h,6000,.3,['#2e2f30','#4d4e4e','#585a5a']);g.fillStyle='#ecebe6';g.fillRect(6,0,4,h);g.fillRect(w-10,0,4,h);for(let y=0;y<h;y+=128)g.fillRect(w/2-2,y,4,70)},1,1);
   const rwM=offM(M({map:rwT,roughness:.85}),-2,-4),rl=AP.rwX[1]-AP.rwX[0];{const g=new THREE.PlaneGeometry(rl,46).rotateX(-Math.PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i)*rl/64);const k=new THREE.Mesh(g,rwM);k.position.set((AP.rwX[0]+AP.rwX[1])/2,.06,AP.rwZ);k.receiveShadow=!low;scene.add(k)}
   const thrM=new THREE.MeshBasicMaterial({color:'#ecebe6',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
   for(const[x0,sg]of[[AP.rwX[0]+6,1],[AP.rwX[1]-6,-1]])for(let k=-5;k<=5;k++){if(!k)continue;const m=new THREE.Mesh(new THREE.PlaneGeometry(30,1.8).rotateX(-Math.PI/2),thrM);m.position.set(x0+sg*15,.07,AP.rwZ+k*3.6);scene.add(m)}
   for(const g of AP.gates){const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,AP.twB-596).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#e2b02a',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));m.position.set(g,.06,(596+AP.twB)/2);scene.add(m)}
   /* runway edge, approach and taxiway lights */
   const LP=[];for(let x=AP.rwX[0];x<=AP.rwX[1];x+=30)for(const s of[-1,1])LP.push([x,AP.rwZ+s*24,0]);for(let x=AP.rwX[0]-30;x>AP.fence[0]+4;x-=30)for(let k=-3;k<=3;k++)LP.push([x,AP.rwZ+k*3,1]);
   for(let x=-400;x<=520;x+=40)for(const z of[AP.twA,AP.twB])for(const s of[-1,1])LP.push([x,z+s*11.5,2]);
   const lg=new THREE.BoxGeometry(.5,.35,.5);lg.translate(0,.18,0);const cl=[new THREE.Color('#fff3d6'),new THREE.Color('#ff5a3a'),new THREE.Color('#3a7bff')];
   const li=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:'#fff'}),LP.length);LP.forEach(([x,z,k],i)=>{m4.makeTranslation(x,0,z);li.setMatrixAt(i,m4);li.setColorAt(i,cl[k])});scene.add(li)}
  {/* control tower, hangars, windsock */
   cy(conc,-150,640,4.6,3.4,0,34,20);cy(dark,-150,640,6.4,6.4,34,35,20);cy(vaultM,-150,640,6.6,7.4,35,40,20,.1,.1,false);cy(dark,-150,640,7.6,1,40,42,20);cy(steel,-150,640,.15,.15,42,50,6);colC(-150,640,4.8);
   for(const x of[-370,-270]){walls(BB(FB.band,x,640),x,640,80,60,0,0,12,US,VS);barrel(steel,x,640,80,60,12,9);colB(x,640,81,61,0,'b');cube(dark,x,610.2,60,.3,0,.2,11);put(signP('Hangar '+(x<-300?1:2),'City Airport maintenance',10,2,'#f3a614'),x,13.5,609.6,Math.PI)}
   cy(steel,-60,730,.12,.12,0,9,6);cube(LED.p,-57,730,6,1.2,0,8.2,9.2)}
  /* landside: hotel, car park, bus depot; airside fence; cargo centre and fuel farm behind the runway */
  slab(20,548,56,30,0,9,FB.brick,{k:'b'});put(signP('Runway Hotel','Rooms by the night or the hour',12,2.2,'#e2432a'),20,40.5,532.9,Math.PI);
  {const cx=513,cz=540,w=90,d=70;for(const y of[0,3.6,7.2,10.8]){cube(conc,cx,cz,w,d,0,y,y+.4);if(y)walls(BB(trimM,cx,cz),cx,cz,w,d,0,y+.4,y+1.4,.1,.1)}for(let x=cx-w/2+3;x<cx+w/2;x+=14)for(let z=cz-d/2+3;z<cz+d/2;z+=16){cube(conc,x,z,.8,.8,0,0,11.2)}
   colB(cx,cz,w,d,0,'b');put(signP('P  Airport parking','Four levels · chargers on level 1',11,2,'#2a6bd1'),cx,6,cz-d/2-.2,Math.PI)}
  {const cx=-310,cz=540;walls(BB(FB.band,cx,cz),cx,cz,160,56,0,0,4,US,VS);cube(trimM,cx,cz,164,60,0,9,10);for(let x=cx-78;x<=cx+78;x+=26)for(const z of[cz-28,cz+28])cube(steel,x,z,.6,.6,0,4,9);cube(dark,cx,cz,160,56,0,8.8,9);
   colB(cx,cz,162,58,0,'b');put(signP('City Bus Depot','Eight lines to every district',16,2.6,'#17a865'),cx,6.6,cz-30.3,Math.PI)}
  {const[x0,x1,z0,z1]=AP.fence,seg=(xa,za,xb,zb)=>{const L=Math.hypot(xb-xa,zb-za),n=Math.ceil(L/36);for(let i=0;i<n;i++){const ax=xa+(xb-xa)*i/n,az=za+(zb-za)*i/n,bx=xa+(xb-xa)*(i+1)/n,bz=za+(zb-za)*(i+1)/n,cx=(ax+bx)/2,cz=(az+bz)/2,l=Math.hypot(bx-ax,bz-az),ry=Math.atan2(-(bz-az),bx-ax);
       cube(fenceM,cx,cz,l,.08,ry,0,2.8);cy(steel,ax,az,.07,.07,0,3,6);colB(cx,cz,l,.3,ry)}};
   seg(x0,z0,-107,z0);seg(-93,z0,x1,z0);seg(x1,z0,x1,z1);seg(x1,z1,x0,z1);seg(x0,z1,x0,z0)}
  for(const x of[20,150,280]){walls(BB(FB.band,x,912),x,912,110,70,0,0,13,US,VS);cube(roofM,x,912,112,72,0,13,13.6);colB(x,912,111,71,0,'b');put(signP('Cargo '+(x===20?'A':x===150?'B':'C'),'City Airport cargo centre',9,1.8,'#f3a614'),x,9,947.1,0)}
  for(const[x,z]of[[440,890],[480,890],[520,890],[440,935],[480,935],[520,935]]){cy(whiteM,x,z,13,13,0,12,24);cy(steel,x,z,13.1,12.5,12,13.5,24);colC(x,z,13.2)}
  put(signP('Fuel farm','Jet fuel · no entry',8,1.6,'#e2432a'),480,3,962.6,0);
  /* the sea port: container yard, six ship-to-shore cranes, a port authority, the ferry pier, a fish market; and a water works, a fuel and charge stop */
  const PORT={berths:[-300,-130,40],cranes:[-325,-275,-155,-105,15,65],ferry:{x:1262,z:300},board:{x:1236,z:300}};
  {const CT=tex(128,64,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.22)';for(let x=0;x<w;x+=6)g.fillRect(x,0,3,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)},1,1);
   const CM=M({map:CT,roughness:.7,metalness:.2}),cg=new THREE.BoxGeometry(2.44,2.6,12.2);cg.translate(0,1.3,0);PORT.cg=cg;PORT.cm=CM;
   const pal=['#b3402a','#2b5d8a','#d8a032','#2f6b4a','#8a8f93','#e6e2d8','#6a3b7a','#c4561f','#1f6f78'].map(c=>new THREE.Color(c));PORT.pal=pal;
   const L=[];for(const bx of[1150,1172,1194])for(let z=-345;z<110;z+=48){const hm=low?2:4;for(let r=0;r<3;r++)for(let c=0;c<6;c++){const h=1+((bx*7+z*3+r*5+c*11)%hm+hm)%hm;for(let k=0;k<h;k++)L.push([bx-6.3+c*2.52,k*2.6,z-12.6+r*12.6])}colB(bx,z,15.6,38.4)}
   const ci=new THREE.InstancedMesh(cg,CM,L.length);L.forEach(([x,y,z],i)=>{m4.makeTranslation(x,y,z);ci.setMatrixAt(i,m4);ci.setColorAt(i,pal[(i*7+((x*3)|0))%pal.length])});ci.castShadow=!low;ci.receiveShadow=!low;scene.add(ci);
   const yT=tex(64,64,(g,w,h)=>{g.fillStyle='#8f8a80';g.fillRect(0,0,w,h);noise(g,w,h,800,.25,['#7d786f','#a19c92']);g.fillStyle='#e2b02a';g.fillRect(0,0,w,2)},1,1),yM=M({map:yT,roughness:.9});
   {const g=new THREE.PlaneGeometry(116,560).rotateX(-Math.PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*116/12,u.getY(i)*560/12);const k=new THREE.Mesh(g,offM(yM,1,3));k.position.set(1190,.03,-140);k.receiveShadow=!low;scene.add(k)}
   for(const z of PORT.cranes){const B=(m)=>m;for(const x of[1222,1246])for(const s of[-1,1]){cube(B(YLW),x,z+s*8,1.4,1.4,0,0,40);cube(dark,x,z+s*8,2.2,3,0,0,1.2)}
     for(const s of[-1,1])cube(YLW,1234,z+s*8,26,1.2,0,38,40);for(const x of[1222,1246])cube(YLW,x,z,1.2,17.4,0,38,40);
     for(const s of[-1,1])cube(YLW,1258,z+s*1.6,92,1,0,43,44.4);cube(dark,1222,z,12,8,0,40,46);cube(steel,1222,z,2,2,0,46,58);for(const s of[-1,1]){cube(steel,1250+s*0,z,.3,.3,0,44,56)}
     for(const s of[-1,1])colC(1222,z+s*8,.95)}
   cube(dark,1188,-160,2,560,0,.03,.12);
   walls(BB(FB.band,1170,-396),1170,-396,64,30,0,0,12,US,VS);cube(roofM,1170,-396,66,32,0,12,12.6);colB(1170,-396,65,31,0,'b');put(signP('Container Terminal','Three berths · six cranes',11,2,'#f3a614'),1170,8,-380.8,0);
   slab(1175,232,30,26,0,10,FB.blue,{k:'b'});put(signP('Port Authority','Harbour master · customs',10,2,'#2a6bd1'),1159.9,9,232,-Math.PI/2);
   walls(BB(FB.curtain,1205,300),1205,300,38,26,0,0,9,US,VS);cube(trimM,1205,300,44,32,0,9,10);colB(1205,300,39,27,0,'b');put(signP('Harbour Ferry','Round trips to the lighthouse',10,2,'#17a865'),1185.8,7,300,-Math.PI/2);
   cube(timber,1244,300,8,30,0,-1,.32);
   walls(BB(FB.brick,1172,380),1172,380,44,30,0,0,6,US,VS);barrel(roofM,1172,380,44,30,6,5);colB(1172,380,45,31,0,'b');put(signP('Fish Market','Fresh at dawn',8,1.6,'#e2432a'),1149.8,4,380,-Math.PI/2)}
  {/* water works */const x=1054,z=-305;for(const[dx,dz]of[[-22,-20],[22,-20],[-22,20],[22,20]]){cy(conc,x+dx,z+dz,13,13,0,7,24);cy(LED.c,x+dx,z+dz,13.05,13.05,6.2,6.5,24,.1,.1,false);colC(x+dx,z+dz,13.2)}
   slab(x,z+52,40,18,0,3,FB.eco,{k:'b',shop:false});put(signP('Water Works','Clean water for the whole city',9,1.8,'#2a6bd1'),x,6,z+61.3,0)}
  {/* fuel and charge stop */const x=1054,z=250;cube(conc,x,z,40,24,0,6,6.8);walls(BB(LED.g,x,z),x,z,40.1,24.1,0,6.5,6.8,.1,.1);
   for(const dx of[-12,0,12])for(const dz of[-5,5]){cube(whiteM,x+dx,z+dz,1.2,.8,0,0,1.8);cube(LED.g,x+dx,z+dz+(dz>0?.41:-.41),.6,.02,0,1,1.5);colB(x+dx,z+dz,1.2,.8)}
   for(const dx of[-18,18])for(const dz of[-10,10])cy(steel,x+dx,z+dz,.25,.25,0,6,8);
   slab(x,z+34,22,12,0,1,FB.eco,{k:'b',shop:false});put(signP('Fuel and Charge','Open day and night',8,1.6,'#17a865'),x,8.4,z-12.2,Math.PI)}
  /* v26 metro: viaducts down the middle of the avenues on a single row of piers, stations with glass platform doors and a lit
     canopy, and glass stair and lift towers on the pavement. Built before the bus stops so the stops keep clear of the towers. */
  const TXS=[];
  const spotNear=(sx,sz,lat,dep,len,alongs)=>{for(const s of TR){if(segD(sx,sz,s)>1)continue;const[a,b,c,d]=s,L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L,nx=-tz,nz=tx;
      for(const al of alongs)for(const sd of[1,-1]){const x=sx+tx*al+nx*sd*lat,z=sz+tz*al+nz*sd*lat;
        if(TR.some(t=>segD(x,z,t)<lat-.5)||nearJn(x,z,12)||blocked(x,z,Math.max(dep,len)/2+.4))continue;return{x,z,tx,tz,nx:nx*sd,nz:nz*sd}}}return null};
  const MSTA=[],MPOOL=[];
  {const bedT=tex(256,128,(g,w,h)=>{g.fillStyle='#55585a';g.fillRect(0,0,w,h);g.fillStyle='#6a6d6e';for(let i=0;i<40;i++)g.fillRect((i*53)%w,(i*29)%h,3,2);
       g.fillStyle='#8b8d89';for(let x=6;x<w;x+=64){g.fillRect(x,10,40,h-20)}g.fillStyle='#4a4c4d';for(let x=6;x<w;x+=64)g.fillRect(x,h*.5-2,40,4)},1,1);
   const bedM=M({map:bedT,roughness:.9}),parM=M({color:'#d9dbd8',roughness:.7}),underL=M({color:'#d8d8d0',emissive:'#fff1d6',emissiveIntensity:.02,roughness:.5});underL.userData.lit=2.2;NIGHT.push(underL);
   const platM=M({color:'#c9c9c2',roughness:.78}),tactM=M({color:'#d9b13b',roughness:.85}),roofM=M({color:'#3a3f44',roughness:.45,metalness:.6}),
     ceilM=M({color:'#e9eaea',emissive:'#fff3e0',emissiveIntensity:.02,roughness:.6}),glassM=new THREE.MeshStandardMaterial({color:'#bcd7df',roughness:.05,metalness:.2,transparent:true,opacity:.28,envMapIntensity:1.5,depthWrite:false});
   ceilM.userData.lit=1.4;NIGHT.push(ceilM);
   const MC=MNET.map(Ln=>({led:ledM(Ln.c),paint:M({color:Ln.c,roughness:.45,metalness:.2})}));
   const pools=[],SGC=new Map(),sgC=(t,sub,w,h,c)=>{const k=[t,sub,w,h,c].join('|');let o=SGC.get(k);if(!o){o=signP(t,sub,w,h,c);SGC.set(k,o);return o}const m=new THREE.Mesh(o.geometry,o.material);return m};
   const Pt=(p,u,y)=>[p[0]+p[3]*u,y,p[1]-p[2]*u];
   const nearX=(li,s,r)=>MXS.some(X=>(X.a===li&&Math.abs(X.sa-s)<r)||(X.b===li&&Math.abs(X.sb-s)<r));
   const inArc=(Ln,s,r)=>Ln.arcs.some(([a,b])=>s>a-r&&s<b+r);
   const inSta=(Ln,s,r)=>Ln.S.some(s0=>Math.abs(s-s0)<r);
   const overRiver=(x,z)=>x>606&&x<714;
   MNET.forEach((Ln,li)=>{const L=Ln.L,mc=MC[li];
     /* sample points: every 4 m on the straights, every 2 m round the corners */
     const SS=[];for(let s=0;s<L;){SS.push(s);s+=inArc(Ln,s,3)?2:4}SS.push(L);
     for(let i=0;i<SS.length-1;i++){const s0=SS[i],s1=SS[i+1],a=Ln.at(s0),b=Ln.at(s1),Bc=BB(conc,a[0],a[1]),xg=nearX(li,(s0+s1)/2,5),xb=MXS.some(X=>X.b===li&&Math.abs(X.sb-(s0+s1)/2)<5);
       const q=(m,u0,y0,u1,y1,uv)=>quad(BB(m,a[0],a[1]),Pt(a,u0,y0),Pt(a,u1,y1),Pt(b,u1,y1),Pt(b,u0,y0),s0*(uv||.1),0,s1*(uv||.1),1);
       /* box girder: soffit, sloping webs, track slab, parapets with the line's light strip */
       if(!xb){q(conc,-2.6,5.3,2.6,5.3);q(bedM,-.8,6.42,-3.6,6.42,1/2.4);q(bedM,3.6,6.42,.8,6.42,1/2.4);q(conc,.8,6.4,-.8,6.4)}
       q(conc,-4.6,6.2,-2.6,5.3);q(conc,2.6,5.3,4.6,6.2);
       if(!xg){q(parM,-4.6,7.4,-4.6,6.2);q(parM,4.6,6.2,4.6,7.4);q(parM,-4.25,7.4,-4.6,7.4);q(parM,4.6,7.4,4.25,7.4);q(parM,-4.25,6.42,-4.25,7.4);q(parM,4.25,7.4,4.25,6.42);
         q(mc.led,-4.62,7.0,-4.62,6.86);q(mc.led,4.62,6.86,4.62,7.0)}
       /* running rails for both tracks, with the crossover rails near each end */
       const rail=(ua,ub)=>{for(const o of[-.75,.75]){quad(BB(steel,a[0],a[1]),Pt(a,ua+o+.04,6.6),Pt(a,ua+o-.04,6.6),Pt(b,ub+o-.04,6.6),Pt(b,ub+o+.04,6.6),0,0,1,1);
           quad(BB(steel,a[0],a[1]),Pt(a,ua+o+.04,6.42),Pt(a,ua+o+.04,6.6),Pt(b,ub+o+.04,6.6),Pt(b,ub+o+.04,6.42),0,0,1,1);quad(BB(steel,a[0],a[1]),Pt(a,ua+o-.04,6.6),Pt(a,ua+o-.04,6.42),Pt(b,ub+o-.04,6.42),Pt(b,ub+o-.04,6.6),0,0,1,1)}};
       rail(2.2,2.2);rail(-2.2,-2.2);
       const E0=Ln.S[Ln.N-1],S0=Ln.S[0];if(s1>E0-142&&s0<E0-73)rail(Ln.lat(s0,1),Ln.lat(s1,1));if(s1>S0+73&&s0<S0+142)rail(Ln.lat(s0,-1),Ln.lat(s1,-1));
       /* lights under the deck and the pools they throw on the road */
       if(Math.floor(s1/24)!==Math.floor(s0/24)&&!overRiver(a[0],a[1]))for(const u of[-2.3,2.3]){const p=Pt(a,u,5.3);cube(underL,p[0],p[2],1.4,.5,Math.atan2(-a[3],a[2]),5.22,5.3);pools.push([p[0],p[2]])}}
     /* buffer stops at both ends */
     for(const[s,k]of[[1.5,1],[L-1.5,-1]]){const p=Ln.at(s),ry=Math.atan2(-p[3],p[2]);for(const u of[-2.2,2.2]){const P=Pt(p,u,0);cube(YLW,P[0],P[2],.6,2.2,ry,6.42,7.5);cube(LED.p,P[0]+p[2]*k*.31,P[2]+p[3]*k*.31,.02,.5,ry,7.1,7.3)}
       const e=Ln.at(k>0?0:L),ry2=Math.atan2(-e[3],e[2]);cube(conc,e[0],e[1],.4,9.2,ry2,5.3,7.4)}
     /* piers: one column in the median, kept clear of junctions, corners, crossings, stations and the river */
     const pier=(s,wide)=>{const p=Ln.at(s),ry=Math.atan2(-p[3],p[2]);cube(conc,p[0],p[1],3.2,1.5,ry,0,.16);cube(conc,p[0],p[1],1.7,1.0,ry,0,5.0);cube(conc,p[0],p[1],2.0,wide?16.2:5.6,ry,4.55,wide?6.8:5.32);
       colB(p[0],p[1],3.2,1.5,ry)};
     for(let s=14;s<L-10;s+=30){let ok=-1;for(const o of[0,6,-6,12,-12]){const t=s+o,p=Ln.at(t);if(t<6||t>L-6||nearJn(p[0],p[1],15)||inArc(Ln,t,7)||nearX(li,t,12)||inSta(Ln,t,42)||overRiver(p[0],p[1])||(Math.abs(p[0]-340)<12&&p[1]>280))continue;ok=t;break}
       if(ok>=0)pier(ok,false)}
     /* stations */
     Ln.ST.forEach(st=>{const ry=Math.atan2(-st.tz,st.tx),F=(a,u)=>stF(st,a,u),C=(m,a,u,w,d,y0,y1)=>{const[x,z]=F(a,u);return cube(m,x,z,w,d,ry,y0,y1)};
       for(const a of[-24,0,24]){const[x,z]=F(a,0);if(!nearJn(x,z,12)){cube(conc,x,z,3.2,1.5,ry,0,.16);cube(conc,x,z,1.8,1.1,ry,0,5.0);cube(conc,x,z,2.2,16.4,ry,5.0,6.8);colB(x,z,3.2,1.5,ry)}}
       for(const sd of[-1,1]){C(platM,0,sd*5.81,72,4.18,6.8,7.6);C(tactM,0,sd*4.12,72,.4,7.6,7.615);C(conc,0,sd*7.95,72,.12,6.8,7.75);
         /* platform screen doors: glass with a gap at each of the train's doors */
         const gaps=[-26.7,-19.5,-11.3,-4.1,4.1,11.3,19.5,26.7];let a0=-35;for(const g of[...gaps,37]){const a1=g-.85;if(a1>a0+.2){C(glassM,(a0+a1)/2,sd*3.95,a1-a0,.04,7.62,9.1)}C(steel,a1,sd*3.95,.09,.14,7.6,9.12);a0=g+.85;if(g<37)C(steel,a0,sd*3.95,.09,.14,7.6,9.12)}
         C(steel,0,sd*3.95,72,.16,9.1,9.32);C(mc.led,0,sd*3.85,72,.02,9.16,9.24);
         for(let a=-30;a<=30;a+=12){const[x,z]=F(a,sd*7.55);cy(steel,x,z,.14,.14,7.6,10.85,10,.1,.1,false)}
         C(glassM,0,sd*7.86,72,.04,7.75,9.0);C(steel,0,sd*7.86,72,.06,9.0,9.06);
         C(mc.paint,0,sd*8.3,76,.14,10.5,11.06);C(mc.led,0,sd*8.38,76,.02,10.52,10.6);
         for(const a of[-22,22]){const sg=sgC(st.n,'Metro · '+Ln.n,7.4,1.5,Ln.c),[x,z]=F(a,sd*8.4);put(sg,x,9.7,z,Math.atan2(sd*st.lx,sd*st.lz))}
         {const tw=st.si===0?Ln.st[Ln.N-1][0]:st.si===Ln.N-1?Ln.st[0][0]:sd>0?Ln.st[Ln.N-1][0]:Ln.st[0][0];for(const a of[-12,12]){const[x,z]=F(a,sd*6.2);for(const f of[0,Math.PI]){const sg=sgC(st.n,Ln.n+' · towards '+tw,3.6,.8,Ln.c);put(sg,x,10.15,z,Math.atan2(-sd*st.lx,-sd*st.lz)+f)}
           C(steel,a,sd*6.2,.04,.04,10.55,10.85)}}
         for(const a of[-15,3,21]){C(dark,a,sd*7.3,2.2,.5,7.6,8.05);C(steel,a,sd*7.5,2.2,.06,8.05,8.6)}}
       C(roofM,0,0,76,16.8,10.9,11.08);C(ceilM,0,0,74,16.2,10.84,10.9);
       /* the stair and lift towers on the pavement, one for each platform */
       const tBl=(x,z,m)=>Math.abs(x-860)<9.5&&z>-392&&z<-56?COL.some(o=>Math.abs(o.x-x)<o.r+m&&Math.abs(o.z-z)<o.r+m&&hit(o,x,z,m)):blocked(x,z,m);/* the Solar Farm reserves its whole block, pavements included */
       for(const sd of[-1,1]){let tw=null;for(const a of(sd>0?[27,-27,20,-20,31,-31,13,-13,6,-6,34,-34]:[-27,27,-20,20,-31,31,-13,13,-6,6,-34,34])){const[x,z]=F(a,sd*7.3),[dx,dz]=F(a+Math.sign(a)*6.2,sd*7.3);
           if(nearJn(x,z,13)||tBl(x,z,2.4)||tBl(dx,dz,1.2))continue;tw={a,x,z,dx,dz};break}
         if(!tw)continue;const{a,x,z}=tw,o=Math.sign(a);
         cube(glassM,x,z,8.6,3.0,ry,.12,6.8);cube(conc,x,z,9.0,3.4,ry,0,.12);cube(roofM,x,z,9.0,3.4,ry,6.6,6.8);
         for(const[aa,uu]of[[-4.3,-1.5],[4.3,-1.5],[-4.3,1.5],[4.3,1.5]]){const[px,pz]=F(a+aa,sd*7.3+uu);cube(steel,px,pz,.14,.14,ry,0,6.8)}
         {const[px,pz]=F(a-o*1.8,sd*7.3);cube(dark,px,pz,4.4,1.3,ry,.12,6.6);const B=BB(vaultM,x,z),e0=F(a+o*3.9,sd*7.3-1.05),e1=F(a-o*3.7,sd*7.3-1.05),e2=F(a-o*3.7,sd*7.3+.25),e3=F(a+o*3.9,sd*7.3+.25);
          quad(B,[e0[0],.2,e0[1]],[e3[0],.2,e3[1]],[e2[0],6.7,e2[1]],[e1[0],6.7,e1[1]],0,0,1,1);quad(B,[e0[0],.2,e0[1]],[e1[0],6.7,e1[1]],[e2[0],6.7,e2[1]],[e3[0],.2,e3[1]],0,0,1,1)}
         {const[px,pz]=F(a+o*4.32,sd*7.3);cube(dark,px,pz,.06,1.8,ry,.12,2.5);const sg=sgC('M  '+Ln.n,st.n,3.0,.8,Ln.c);const[qx,qz]=F(a+o*4.36,sd*7.3);put(sg,qx,3.3,qz,Math.atan2(o*st.tx,o*st.tz))}
         colB(x,z,9.0,3.4,ry);{const c=[F(a-4.6,sd*7.3-1.8),F(a+4.6,sd*7.3+1.8)];RES.push([Math.min(c[0][0],c[1][0]),Math.max(c[0][0],c[1][0]),Math.min(c[0][1],c[1][1]),Math.max(c[0][1],c[1][1])])}
         const T={k:'metro',L:li,si:st.si,sd,n:st.n,x:tw.dx,z:tw.dz,st};st.T.push(T);TXS.push(T)}
       MSTA.push(st)})});
   /* light pools from the deck lights */
   {const g=new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2).translate(0,.07,0),im=new THREE.InstancedMesh(g,POOLM,pools.length);im.renderOrder=1;pools.forEach(([x,z],i)=>{m4.makeTranslation(x,0,z);im.setMatrixAt(i,m4)});scene.add(im)}}
  /* v25 bus network: eight lines that reach every district, with shared stops where lines meet and a stop on each side of the street
     where two lines run both ways. Every stop is a glass shelter with a lit canopy, benches, a network map light box, a totem with the
     badges of the lines it serves, a live arrival board and a bus bay painted on the road. */
  const BUSL=[
   {n:'Airport Line',c:'#e2432a',loop:[[220,-45],[460,-45],[460,492],[340,492],[340,280],[220,280]],stops:[[280,-45,'Station Square'],[400,-45,'Downtown'],[460,100,'Central Park East'],[460,220,'Garden Terraces'],[460,440,'Terraces South'],[400,492,'City Airport East'],[280,280,'Park Gate'],[220,120,'Central Park West'],[220,25,'Central Station']]},
   {n:'Harbour Line',c:'#2a6bd1',loop:[[460,-45],[1120,-45],[1120,160],[460,160]],stops:[[530,-45,'Riverside'],[800,-45,'Energy Coast'],[1000,-45,'Water Works'],[1120,60,'Sea Port'],[960,160,'Fuel and Charge'],[800,160,'Energy Coast South'],[530,160,'Riverside South']]},
   {n:'Old Town Circle',c:'#17a865',loop:[[-420,-400],[100,-400],[100,280],[-420,280]],stops:[[-360,-400,'Old Town'],[10,-400,'Innovation Campus'],[100,-200,'Medical'],[100,100,'Knowledge Quarter'],[100,215,'Garden Village Gate'],[-120,280,'Garden Village'],[-330,280,'Garden Village West'],[-420,0,'Arena West'],[-420,-220,'Arts Quarter West']]},
   {n:'Tech Park Line',c:'#8a4fd6',loop:[[220,-400],[580,-400],[580,48],[220,48]],stops:[[280,-400,'Tech Park West'],[400,-400,'Tech Park'],[580,-340,'Riverside North'],[580,-220,'Tech Park East'],[580,-100,'Riverside Walk'],[520,48,'Downtown East'],[280,48,'Central Park South'],[220,25,'Central Station'],[220,-100,'Downtown West'],[220,-220,'Medical East'],[220,-340,'Tech Park Gate']]},
   {n:'Crosstown Line',c:'#e8a317',loop:[[-300,-280],[220,-280],[220,-45],[-300,-45]],stops:[[-240,-280,'Arts Quarter North'],[-120,-280,'Old Town Gate'],[20,-280,'Innovation Campus South'],[160,-280,'Medical North'],[220,-220,'Medical East'],[220,-100,'Downtown West'],[0,-45,'Knowledge Quarter South'],[-120,-45,'Arts Quarter South'],[-250,-45,'Arena'],[-300,-100,'Arts Quarter Square'],[-300,-210,'Gallery Row']]},
   {n:'Garden Line',c:'#14a3a3',loop:[[100,48],[580,48],[580,400],[100,400]],stops:[[280,48,'Central Park South'],[400,48,'Exchange Plaza'],[520,48,'Downtown East'],[580,120,'Riverside Gardens'],[580,220,'Garden Terraces East'],[580,340,'Riverside Park'],[520,400,'Terraces Market'],[280,400,'Garden Terraces South'],[160,400,'Garden Village South'],[100,340,'Garden Village East'],[100,215,'Garden Village Gate'],[100,100,'Knowledge Quarter']]},
   {n:'Airport Loop',c:'#d6458f',loop:[[-100,492],[580,492],[580,978],[-100,978]],stops:[[-40,492,'Airport West'],[160,492,'Arrivals'],[290,492,'City Airport'],[400,492,'City Airport East'],[580,600,'Airport Business Park'],[580,760,'Cargo Terminal'],[580,900,'Airport South'],[400,978,'Hangar Row'],[150,978,'Runway View'],[-40,978,'Underpass South']]},
   {n:'Old Town Line',c:'#8d5a3b',loop:[[-420,-400],[-180,-400],[-180,-45],[-420,-45]],stops:[[-360,-400,'Old Town'],[-240,-400,'Old Town Market'],[-180,-340,'Old Town East'],[-180,-220,'Arts Quarter'],[-180,-100,'Studio Lane'],[-250,-45,'Arena'],[-360,-45,'Arena West Gate'],[-420,-220,'Arts Quarter West'],[-420,-330,'Old Town West']]}];
  const BSTOP=[],BSK=new Map(),bsP=(B,a,o)=>({x:B.sx+B.d[0]*(B.a+a)+B.lx*o,z:B.sz+B.d[1]*(B.a+a)+B.lz*o});
  BUSL.forEach((Ln,li)=>{const lp=Ln.loop;Ln.S=[];Ln.stops.forEach(([sx,sz,n])=>{let d=null;for(let i=0;i<lp.length;i++){const A=lp[i],B=lp[(i+1)%lp.length];if(segD(sx,sz,[A[0],A[1],B[0],B[1]])<1){const L=Math.hypot(B[0]-A[0],B[1]-A[1]);d=[(B[0]-A[0])/L,(B[1]-A[1])/L]}}if(!d)return;
      const lx=d[1],lz=-d[0],key=sx+','+sz+','+Math.round(d[0])+','+Math.round(d[1]);let B=BSK.get(key);
      if(!B){let at=null;for(const a of[0,6,-6,12,-12,18,-18,26,-26]){const x=sx+d[0]*a+lx*7.4,z=sz+d[1]*a+lz*7.4;if(!nearJn(x,z,15)&&!blocked(x,z,3.2)){at={x,z,a};break}}if(!at)return;
        B={n,x:at.x,z:at.z,a:at.a,d,lx,lz,sx,sz,lines:[],ry:Math.atan2(-d[1],d[0])};BSK.set(key,B);BSTOP.push(B);
        const q=[bsP(B,-4.2,5.6),bsP(B,5.2,5.6),bsP(B,-4.2,9),bsP(B,5.2,9)];RES.push([Math.min(...q.map(o=>o.x)),Math.max(...q.map(o=>o.x)),Math.min(...q.map(o=>o.z)),Math.max(...q.map(o=>o.z))]);
        B.T={k:'bus',L:li,si:Ln.S.length,n,x:at.x-lx*1.6,z:at.z-lz*1.6,lines:[],B};TXS.push(B.T)}
      B.lines.push(li);Ln.S.push({n:B.n,rx:B.sx+d[0]*B.a+lx*2.2,rz:B.sz+d[1]*B.a+lz*2.2,B});B.T.lines.push({L:li,si:Ln.S.length-1})})});
  /* the shelters, built once all the stops are known */
  const BSV=(()=>{const BR='#0e7c66',sgGlass=new THREE.MeshStandardMaterial({color:'#c4dbe2',roughness:.04,metalness:.2,transparent:true,opacity:.26,envMapIntensity:1.5,depthWrite:false}),
      aluM=M({color:'#b7bcc0',roughness:.28,metalness:.85}),padM=M({color:'#c9c8c2',roughness:.9}),tactM=M({color:'#d9b13b',roughness:.85}),brandM=new THREE.MeshBasicMaterial({color:BR}),
      canL=M({color:'#eef1f2',emissive:'#fff2dd',emissiveIntensity:.02,roughness:.4});canL.userData.lit=1.5;NIGHT.push(canL);
    const fnt=FONT2,plane=(w,h)=>new THREE.PlaneGeometry(w,h);
    const headT=tex(128,128,(g,w,h)=>{g.fillStyle=BR;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.roundRect(26,22,76,62,10);g.fill();g.fillStyle=BR;g.fillRect(34,30,60,24);g.fillRect(34,64,14,8);g.fillRect(80,64,14,8);
      g.fillStyle='#fff';g.fillRect(36,84,14,10);g.fillRect(78,84,14,10);g.font=`800 22px ${fnt}`;g.textAlign='center';g.textBaseline='middle';g.fillText('BUS',64,111)},1,1);
    const mapT=tex(512,704,(g,w,h)=>{g.fillStyle='#14181c';g.fillRect(0,0,w,h);g.fillStyle=BR;g.fillRect(0,0,w,64);g.fillStyle='#fff';g.font=`800 30px ${fnt}`;g.textBaseline='middle';g.fillText('City bus network',24,33);
      const X0=-460,X1=1150,Z0=-430,Z1=1000,sc=Math.min((w-40)/(X1-X0),(h-330)/(Z1-Z0)),ox=20,oz=80,X=x=>ox+(x-X0)*sc,Z=z=>oz+(z-Z0)*sc;
      g.fillStyle='#24455a';g.fillRect(X(615),Z(-430),(705-615)*sc,(1000+430)*sc);g.fillRect(X(1000),Z(-430),(1150-1000)*sc,(1000+430)*sc);
      g.lineCap=g.lineJoin='round';BUSL.forEach((L,i)=>{const o=(i-3.5)*1.7;g.strokeStyle=L.c;g.lineWidth=3.4;g.beginPath();L.loop.forEach(([x,z],k)=>{const px=X(x)+o,pz=Z(z)+o;k?g.lineTo(px,pz):g.moveTo(px,pz)});g.closePath();g.stroke()});
      g.fillStyle='#fff';for(const B of BSTOP){g.beginPath();g.arc(X(B.sx),Z(B.sz),2.6,0,7);g.fill()}
      let y=oz+(Z1-Z0)*sc+26;g.font=`700 19px ${fnt}`;BUSL.forEach((L,i)=>{const cx=24+(i%2)*240,cy=y+Math.floor(i/2)*34;g.fillStyle=L.c;g.beginPath();g.roundRect(cx,cy-11,30,22,5);g.fill();g.fillStyle='#fff';g.fillText(L.n,cx+40,cy+1)});
      g.fillStyle='rgba(255,255,255,.6)';g.font=`500 16px ${fnt}`;g.fillText('2 credits a ride · change at any shared stop',24,h-22)},1,1);
    const scrT=tex(512,176,(g,w,h)=>{g.fillStyle='#090c0e';g.fillRect(0,0,w,h);g.fillStyle='#ffb84a';g.font=`700 30px ${fnt}`;g.textBaseline='middle';g.fillText('City bus',22,40);g.fillStyle='rgba(255,184,74,.55)';g.font=`500 24px ${fnt}`;g.fillText('Live times at this stop',22,100);g.fillText('2 credits a ride',22,140)},1,1);
    const bayT=tex(1024,192,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#f2c230';g.lineWidth=12;g.strokeRect(8,8,w-16,h-16);g.lineWidth=10;for(let x=40;x<w-30;x+=46){g.beginPath();g.moveTo(x,20);g.lineTo(x+23,h-20);g.stroke()}
      g.fillStyle='#2e3032';g.fillRect(w/2-200,h/2-48,400,96);g.fillStyle='#f2c230';g.font=`800 84px ${fnt}`;g.textAlign='center';g.textBaseline='middle';g.fillText('BUS STOP',w/2,h/2+4)},1,1);
    for(const t of[headT,mapT,scrT,bayT])t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
    const mapM=M({map:mapT,emissive:'#ffffff',emissiveMap:mapT,emissiveIntensity:.02,roughness:.3});mapM.userData.lit=.75;NIGHT.push(mapM);
    const headM=M({map:headT,emissive:'#ffffff',emissiveMap:headT,emissiveIntensity:.02,roughness:.3});headM.userData.lit=.9;NIGHT.push(headM);
    const scrM=new THREE.MeshBasicMaterial({map:scrT}),bayM=new THREE.MeshStandardMaterial({map:bayT,transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6});
    const LM=[],q=new THREE.Quaternion(),qx=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2),Yv=V(0,1,0),mx=new THREE.Matrix4(),one3=V(1,1,1),cc=new THREE.Color();
    const L={map:[],head:[],scr:[],bay:[],badge:[]},at=(B,a,o,y,yaw,flat)=>{const p=bsP(B,a,o);q.setFromAxisAngle(Yv,yaw);if(flat)q.multiply(qx);return new THREE.Matrix4().compose(V(p.x,y,p.z),q.clone(),one3)};
    for(const B of BSTOP){const ry=B.ry,fd=Math.atan2(B.d[0],B.d[1]),fl=Math.atan2(-B.lx,-B.lz),c=(a,o,w,dp,y0,y1,m)=>{const p=bsP(B,a,o);cube(m,p.x,p.z,w,dp,ry,y0,y1)};
      c(0,7.3,7.6,3.3,0,.12,padM);c(0,5.95,7.6,.42,0,.135,tactM);
      c(0,8.38,6.2,.05,.14,2.6,sgGlass);c(-3.1,7.62,.05,1.45,.14,2.6,sgGlass);c(0,8.38,6.2,.08,.12,.2,aluM);
      for(const a of[-3.12,3.12])c(a,8.42,.1,.1,.12,2.74,aluM);
      c(0,7.45,6.7,2.55,2.74,2.86,vaultM);c(0,6.2,6.7,.06,2.74,2.86,brandM);c(0,7.45,6.2,1.8,2.7,2.74,canL);
      c(3.12,7.62,.12,1.5,.12,2.45,vaultM);L.map.push(at(B,3.19,7.62,1.32,fd,false),at(B,3.05,7.62,1.32,fd+Math.PI,false));
      c(1.6,8.24,1.3,.1,.78,.86,aluM);c(.9,6.55,1.74,.09,2.02,2.62,vaultM);for(const a of[.3,1.5])c(a,6.55,.03,.03,2.62,2.74,aluM);
      L.scr.push(at(B,.9,6.5,2.32,fl,false),at(B,.9,6.6,2.32,fl+Math.PI,false));
      c(4.5,6.05,.26,.36,.12,3.3,vaultM);L.head.push(at(B,4.5+.14,6.05,2.95,fd,false),at(B,4.5-.14,6.05,2.95,fd+Math.PI,false));
      B.lines.forEach((li,k)=>{for(const s of[1,-1]){const m=at(B,4.5+s*.15,6.05,2.5-k*.19,fd,false);L.badge.push([m,BUSL[li].c])}});
      L.bay.push(at(B,0,2.45,.062,ry,true))}
    const inst=(g,m,list,cast)=>{if(!list.length)return null;const im=new THREE.InstancedMesh(g,m,list.length);list.forEach((e,i)=>{if(Array.isArray(e)){im.setMatrixAt(i,e[0]);im.setColorAt(i,cc.set(e[1]))}else im.setMatrixAt(i,e)});im.castShadow=!low&&!!cast;im.receiveShadow=!low;scene.add(im);LM.push(im);return im};
    const bayG=plane(15,2.9);inst(plane(1.3,2.0),mapM,L.map);inst(plane(.58,.58),headM,L.head);inst(plane(1.6,.55),scrM,L.scr);inst(bayG,bayM,L.bay);
    inst(new THREE.BoxGeometry(.26,.15,.05),new THREE.MeshBasicMaterial({color:'#fff'}),L.badge);
    return{BR,LM,n:BSTOP.length}})();
  TXS.push({k:'fly',n:'City Airport',x:AP.board.x,z:AP.board.z},{k:'ferry',n:'Harbour Ferry pier',x:PORT.board.x,z:PORT.board.z});

  /* building details (v22, restyled in v23 for an international city): slim aluminium sun fins over the windows, balconies with
     glass balustrades, rooftop plant units, a stair core and the odd dish, and backlit shop signs in English. All drawn here and instanced. */
  BOOT(42,'Adding balconies and shop signs');
  const DET=await(async()=>{const hq=(a,b,c=0)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s)};
    const Yx=V(0,1,0),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),cc=new THREE.Color(),tv=V(),sv=V();
    const mg=(parts)=>{const P=[],N=[],U=[],C=[];for(const[g,col]of parts){const n=g.index?g.toNonIndexed():g,p=n.attributes.position,nn=n.attributes.normal,uu=n.attributes.uv;
        for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(nn.getX(i),nn.getY(i),nn.getZ(i));U.push(uu?uu.getX(i):0,uu?uu.getY(i):0);cc.set(col||'#ffffff');C.push(cc.r,cc.g,cc.b)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
    const mI=(g,m,L,sh)=>{if(!L.length)return null;const im=new THREE.InstancedMesh(g,m,L.length);
      L.forEach((o,i)=>{q.setFromAxisAngle(Yx,o.ry);m4.compose(tv.set(o.x,o.y,o.z),q,sv.set(o.sx||1,o.sy||1,o.sz||1));im.setMatrixAt(i,m4);if(o.c)im.setColorAt(i,cc.set(o.c))});
      im.castShadow=!low&&sh;im.receiveShadow=!low&&sh;scene.add(im);return im};
    /* painted parts */
    const grillT=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);g.lineWidth=3;
      for(let x=16;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}g.beginPath();g.moveTo(0,h*.36);g.lineTo(w,h*.36);g.moveTo(0,h*.64);g.lineTo(w,h*.64);g.stroke();
      g.lineWidth=2.5;for(let x=16;x<w;x+=32){g.beginPath();g.arc(x+8,h/2,8,0,7);g.stroke()}},1,1,false);
    const acT=tex(128,96,(g,w,h)=>{g.fillStyle='#d8d4cb';g.fillRect(0,0,w,h);noise(g,w,h,600,.25,['#b9b3a6','#e9e6df','#8f8a80']);g.fillStyle='#3a3936';
      g.beginPath();g.arc(w*.66,h/2,h*.38,0,7);g.fill();g.strokeStyle='#8b8a86';g.lineWidth=2;for(let r=6;r<h*.38;r+=6){g.beginPath();g.arc(w*.66,h/2,r,0,7);g.stroke()}
      g.fillStyle='#7c776d';for(let y=14;y<h-12;y+=7)g.fillRect(8,y,w*.3,3);g.fillStyle='rgba(80,60,40,.35)';g.fillRect(0,h-8,w,8)});
    const lauT=tex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#555';g.fillRect(0,2,w,2);const cs=['#b8322a','#1f7a7a','#e0b43a','#efe9dc','#2f4f9a','#7a2f6b','#3f8a3a','#d9772b'];let x=4;
      while(x<w-20){const ww=14+(hq(x,1)*34|0),hh=26+(hq(x,2)*32|0),c=cs[(hq(x,3)*cs.length)|0];g.fillStyle=c;g.fillRect(x,3,ww,hh);
        if(hq(x,4)<.4){g.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<ww;k+=6)g.fillRect(x+k,3,2,hh);for(let k=6;k<hh;k+=8)g.fillRect(x,3+k,ww,2)}x+=ww+3+(hq(x,5)*8|0)}},1,1);
    const shdM=M({color:'#aab0b4',roughness:.35,metalness:.6}),railM=M({color:'#a9c4cb',transparent:true,opacity:.3,roughness:.06,metalness:.3,side:THREE.DoubleSide,depthWrite:false}),slabM=M({color:'#d6d8d7',roughness:.7}),grillM=M({map:grillT,alphaTest:.5,side:THREE.DoubleSide,color:'#262626',metalness:.55,roughness:.5}),
      acM=M({map:acT,roughness:.6}),lauM=M({map:lauT,alphaTest:.45,side:THREE.DoubleSide,roughness:.9}),kitM=M({vertexColors:true,roughness:.6});
    /* the walls of every brick, band, eco and lattice building */
    const SPEC={brick:{bay:4,cen:2,w:1.75,s0:.9,s1:2.81,shd:1,gr:0,bal:.16,ac:0},band:{bay:2,cen:1,w:1.63,s0:.79,s1:2.36,shd:2,gr:0,bal:.07,ac:0},
      eco:{bay:4,cen:2.15,w:2.2,s0:.45,s1:3.04,shd:0,gr:0,bal:.12,ac:0},blue:{bay:2,cen:1,w:1.75,s0:.17,s1:3.43,shd:0,gr:0,bal:0,ac:0}};
    const SH=[],GR=[],BAL=[],LAU=[],AC=[],dn=low?.5:1;let nw=0;
    for(const R of FREC){const S=SPEC[R.f];if(!S)continue;const C=R.C;let u=0;
      for(let i=0;i<4;i++){const A=C[i],Q=C[(i+1)%4],L=Math.hypot(Q[0]-A[0],Q[1]-A[1]),dx=(Q[0]-A[0])/L,dz=(Q[1]-A[1])/L,nx=dz,nz=-dx,ry=Math.atan2(nx,nz);
        const at=(t,y,o)=>({x:A[0]+dx*t+nx*o,y,z:A[1]+dz*t+nz*o,ry});
        for(let m=Math.ceil((R.y0+.01)/FL);(m+1)*FL<=R.y1+.01;m++){const yf=m*FL;
          if(S.shd===2)SH.push({...at(L/2,yf+S.s1+.05,0),sx:L-.3,sz:1});
          for(let k=Math.ceil((u+.5-S.cen)/S.bay);;k++){const t=k*S.bay+S.cen-u;if(t+S.w/2>L-.35)break;if(t-S.w/2<.35)continue;const h=hq(A[0]+t*dx+m*.37,A[1]+t*dz,i);nw++;
            if(S.shd===1)SH.push({...at(t,yf+S.s1+.05,0),sx:S.w+.4,sz:1});
            if(m>=2&&h<S.bal*dn){BAL.push({...at(t,yf,0),sx:S.bay>3?1:.8});if(false)LAU.push({...at(t,yf+.38,1.02),sx:S.bay>3?1:.8});continue}
            if(h>1-S.gr*dn)GR.push({...at(t,yf+(S.s0+S.s1)/2,.05),sx:S.w+.1,sy:S.s1-S.s0+.08});
            const h2=hq(t,yf,i+3);if(h2<S.ac*dn)AC.push({...at(t+(h2<S.ac*.5?-1:1)*(S.w/2+.5),yf+(S.s0>.6?S.s0-.42:.12),0)})}}
        u+=L}}
    const shG=new THREE.BoxGeometry(1,.09,.52).translate(0,0,.26),grG=new THREE.PlaneGeometry(1,1).translate(0,0,0),acG=new THREE.BoxGeometry(.84,.56,.32).translate(0,.28,.2);
    const balS=new THREE.BoxGeometry(2.7,.14,1.15).translate(0,.07,.575),
      rail=mg([[new THREE.PlaneGeometry(2.7,1.05).translate(0,.66,1.14)],[new THREE.PlaneGeometry(1.15,1.05).rotateY(Math.PI/2).translate(-1.34,.66,.575)],[new THREE.PlaneGeometry(1.15,1.05).rotateY(Math.PI/2).translate(1.34,.66,.575)]]),
      lauG=new THREE.PlaneGeometry(2.4,.62).translate(0,.31,0);
    for(const g of[shG,acG,balS])g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(g.attributes.position.count*3).fill(1),3));
    mI(shG,shdM,SH,true);mI(grG,grillM,GR,false);mI(acG,acM,AC,false);mI(balS,slabM,BAL,true);mI(rail,railM,BAL,false);if(LAU.length)mI(lauG,lauM,LAU,false);
    /* roofs: the tallest part of each building */
    const TOPS=new Map();for(const R of FREC){if(!SPEC[R.f])continue;const k=Math.round(R.cx)+','+Math.round(R.cz),o=TOPS.get(k);if(!o||R.y1>o.y1)TOPS.set(k,R)}
    const tankG=mg([[new THREE.BoxGeometry(1.5,1.05,1.2).translate(0,.63,0),'#b7bcbf'],[new THREE.CylinderGeometry(.44,.44,.06,16).translate(0,1.18,0),'#25292c'],[new THREE.BoxGeometry(1.6,.1,1.3).translate(0,.05,0),'#80868a']]),
      hutG=new THREE.BoxGeometry(3,2.7,3.4).translate(0,1.35,0),
      dishG=mg([[new THREE.CylinderGeometry(.06,.06,1.1,6).translate(0,.55,0),'#77797b'],[new THREE.CylinderGeometry(.5,.08,.14,14).rotateX(-1.1).translate(0,1.15,.1),'#e8e6e1']]);
    const TK=[],HUT=[],DSH=[];
    for(const[key,R]of TOPS){const kind=RFK.get(key);if(!kind||kind==='solar'||kind==='pad'||kind==='spire')continue;const C=R.C,w=Math.hypot(C[1][0]-C[0][0],C[1][1]-C[0][1]),d=Math.hypot(C[3][0]-C[0][0],C[3][1]-C[0][1]);
      if(w<8||d<8)continue;const ry=Math.atan2(-(C[1][1]-C[0][1]),C[1][0]-C[0][0]),c=Math.cos(ry),s=Math.sin(ry),y=R.y1+.8+(kind==='garden'?.6:0),hw=w/2,hd=d/2;
      const P=(lx,lz)=>({x:R.cx+lx*c+lz*s,z:R.cz-lx*s+lz*c});const h=hq(R.cx,R.cz,9),nt=1+(h*3|0);
      for(let k=0;k<nt;k++){const p=P(hw-1.3-k*1.7,hd-1.3);TK.push({...p,y,ry,c:hq(k,R.cx)<.6?'#ffffff':'#d9dde0'})}
      if((R.f==='brick'||R.f==='band')&&h<.75)HUT.push({...P(-hw+2,-hd+2.2),y,ry,c:['#d8dad8','#c9ccca','#bfc3c4','#e2e4e2'][(h*16|0)%4]});
      if(hq(R.cz,R.cx,11)<.35)DSH.push({...P(hw-1,-hd+1.2),y,ry:ry+hq(R.cx,1)*1.5})}
    mI(tankG,kitM,TK,true);mI(hutG,conc,HUT,true);mI(dishG,kitM,DSH,false);
    /* shop signboards on the ground floor of local buildings */
    try{await Promise.race([document.fonts.load('700 60px "Schibsted Grotesk"','Shop'),new Promise(r=>setTimeout(r,2000))])}catch(e){}
    const SIGNS=['Book House','Corner Café','Pharmacy','Fresh Market','Bakery','Tailor','Kitchen & Bar','Phone Repair','Electronics','Studio Fashion','Salon','Cycle Works','Hardware','Opticians','Parcel Point','Stationery'];
    const BGS=[['#111418','#ffffff'],['#f2f3f1','#14181c'],['#0e5e6f','#ffffff'],['#22272e','#3fd8c8'],['#c8102e','#ffffff'],['#1d3f8f','#ffffff'],['#e9e4da','#262626'],['#0b0b0c','#f2b632']];
    const signT=tex(1024,1024,(g,w,h)=>{for(let i=0;i<16;i++){const x=(i%2)*512,y=(i>>1)*128,[bg,fg]=BGS[(i*3)%8];g.fillStyle=bg;g.fillRect(x,y,512,128);
        g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x,y,512,10);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
        g.font=`700 52px ${FONT2}`;g.fillText(SIGNS[i],x+256,y+60,440);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+120,512,8)}},1,1);
    signT.wrapS=signT.wrapT=THREE.ClampToEdgeWrapping;
    const signM=M({map:signT,emissive:'#ffffff',emissiveMap:signT,emissiveIntensity:.02,roughness:.35});signM.userData.lit=1.1;NIGHT.push(signM);
    const FK=new Map();for(const R of FREC){const k=Math.round(R.cx)+','+Math.round(R.cz);if(!FK.has(k))FK.set(k,R.f)}let ns=0;
    for(const P of PREC){const f=FK.get(Math.round(P.x)+','+Math.round(P.z));if(!SPEC[f])continue;const C=corners(P.x,P.z,P.w+.1,P.d+.1,P.ry);
      for(let i=0;i<4;i++){const A=C[i],Q=C[(i+1)%4],L=Math.hypot(Q[0]-A[0],Q[1]-A[1]),dx=(Q[0]-A[0])/L,dz=(Q[1]-A[1])/L,nx=dz,nz=-dx,n=Math.floor((L-.8)/4.65);if(n<1)continue;
        const t0=(L-n*4.65+.25)/2;for(let k=0;k<n;k++){const ta=t0+k*4.65,tb=ta+4.4,cell=(hq(P.x+ta,P.z+i,k)*16)|0,u0=(cell%2)*.5,v1=1-(cell>>1)*.125,v0=v1+.003-.125;
          const pa=[A[0]+dx*ta+nx*.2,A[1]+dz*ta+nz*.2],pb=[A[0]+dx*tb+nx*.2,A[1]+dz*tb+nz*.2],y0=3.72,y1=4.82;
          quad(BB(signM,P.x,P.z),[pa[0],y0,pa[1]],[pa[0],y1,pa[1]],[pb[0],y1,pb[1]],[pb[0],y0,pb[1]],u0+.002,v0,u0+.498,v1-.003);ns++}}}
    return{walls:FREC.length,windows:nw,shades:SH.length,grills:GR.length,balconies:BAL.length,washing:LAU.length,ac:AC.length,tanks:TK.length,huts:HUT.length,dishes:DSH.length,signs:ns}})();
  /* streets: granite kerbs (v23: no painted kerbs and no overhead wires, the cables run underground), 60 km/h signs after each junction, stop lines and lane arrows on every approach, benches and bins on the pavement,
     and steel foot overbridges with ad panels across the long avenues. */
  const STR=(()=>{const hq=(a,b,c=0)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s)},m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Yx=V(0,1,0),tv=V(),one1=V(1,1,1),st={};
    const kerbT=tex(256,32,(g,w,h)=>{g.fillStyle='#b9bbbc';g.fillRect(0,0,w,h);noise(g,w,h,900,.3,['#9fa2a4','#d3d5d6','#85888a']);g.fillStyle='#a5a8aa';g.fillRect(0,0,w/2,h);noise(g,w/2,h,300,.25,['#8c8f91','#c2c4c5']);g.fillStyle='rgba(30,32,34,.35)';for(let x=0;x<w;x+=64)g.fillRect(x,0,1.5,h)},1,1);
    const kerbY=tex(256,32,(g,w,h)=>{g.fillStyle='#e2b02a';g.fillRect(0,0,w,h);noise(g,w,h,900,.3,['#c99a22','#f0c64a','#8f7a3c']);g.fillStyle='#232220';g.fillRect(0,0,w/2,h);noise(g,w/2,h,300,.25,['#4a4640','#1a1918'])},1,1);
    const kM=M({map:kerbT,roughness:.85}),kY=M({map:kerbY,roughness:.8}),KH=.15;
    const segJ=s=>JN.filter(j=>segD(j.x,j.z,s)<.6);
    /* kerbs */let kl=0;
    for(const s of TR){const[a,b,c,d]=s,L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L,nx=-tz,nz=tx,js=segJ(s).map(j=>(j.x-a)*tx+(j.z-b)*tz).sort((p,r)=>p-r);
      const ex=js.map(sj=>[sj-5.25,sj+5.25]);for(const P of PATHS){const r=P===FLY?[P.x-7,P.x+7,P.z0-9,P.z1]:[P.x-7,P.x+7,P.z0-9,P.z1+9];const lo=Math.abs(tz)<.01?(r[0]-a)*tx:(r[2]-b)*tz,hi=Math.abs(tz)<.01?(r[1]-a)*tx:(r[3]-b)*tz,mid=Math.abs(tz)<.01?b:a,inb=Math.abs(tz)<.01?mid>r[2]-6&&mid<r[3]+6:mid>r[0]-6&&mid<r[1]+6;if(inb)ex.push([Math.min(lo,hi),Math.max(lo,hi)])}ex.sort((p,r)=>p[0]-r[0]);
      const cut=[];let s0=0;for(const[e0,e1]of ex){if(e0>s0+.5)cut.push([s0,e0]);s0=Math.max(s0,e1)}if(L-s0>.5)cut.push([s0,L]);
      const yel=false;
      for(const[p0,p1]of cut)for(const sd of[-1,1]){const P=(t,o)=>[a+tx*t+nx*o,b+tz*t+nz*o],B=BB(yel?kY:kM,a+tx*(p0+p1)/2,b+tz*(p0+p1)/2),oi=5*sd,oo=5.25*sd,lo=Math.min(oi,oo),hi=Math.max(oi,oo);
        const A0=P(p0,lo),A1=P(p0,hi),B1=P(p1,hi),B0=P(p1,lo),u0=p0/2,u1=p1/2;
        quad(B,[A0[0],KH,A0[1]],[A1[0],KH,A1[1]],[B1[0],KH,B1[1]],[B0[0],KH,B0[1]],u0,0,u1,.3);
        const fI=P(p0,oi),fI2=P(p1,oi),fO=P(p0,oo),fO2=P(p1,oo);
        if(sd>0){quad(B,[fI[0],0,fI[1]],[fI[0],KH,fI[1]],[fI2[0],KH,fI2[1]],[fI2[0],0,fI2[1]],u0,0,u1,1);quad(B,[fO2[0],0,fO2[1]],[fO2[0],KH,fO2[1]],[fO[0],KH,fO[1]],[fO[0],0,fO[1]],u1,0,u0,1)}
        else{quad(B,[fI2[0],0,fI2[1]],[fI2[0],KH,fI2[1]],[fI[0],KH,fI[1]],[fI[0],0,fI[1]],u1,0,u0,1);quad(B,[fO[0],0,fO[1]],[fO[0],KH,fO[1]],[fO2[0],KH,fO2[1]],[fO2[0],0,fO2[1]],u0,0,u1,1)}
        kl+=p1-p0}}
    st.kerbKm=+(kl/1000).toFixed(1);
    /* foot overbridges over the long avenues */
    const FBR=[];
    for(const s of TR){const[a,b,c,d]=s,L=Math.hypot(c-a,d-b);if(L<500)continue;const tx=(c-a)/L,tz=(d-b)/L,nx=-tz,nz=tx,ry=Math.atan2(-tz,tx);
      for(let sb=255;sb<L-60;sb+=260){const x=a+tx*sb,z=b+tz*sb;if(nearJn(x,z,34)||metroD(x,z)<20)continue;
        const box=[x-14,x+14,z-14,z+14];if(resHit(...box)||blocked(x+nx*10,z+nz*10,1.5)||blocked(x-nx*10,z-nz*10,1.5))continue;
        const P=(t,o)=>[x+tx*t+nx*o,z+tz*t+nz*o],y0=5.8,y1=6.15;
        cube(steel,x,z,2.6,19.6,ry,y0,y1);
        for(const sd of[-1,1]){const[fx,fz]=P(sd*1.4,0);cube(steel,fx,fz,.06,19.6,ry,y1,y1+1.1);}
        for(const sd of[-1,1]){const[ax,az]=P(sd*1.38,0);for(const k of[-1,1]){const[px,pz]=[ax+nx*k*4.9,az+nz*k*4.9];ad(px,pz,y0-.9,9.2,1.05,sd>0?Math.atan2(-tx,-tz):Math.atan2(tx,tz),(hq(x,z,k+sd*3)*8)|0)}}
        for(const sd of[-1,1]){const[cx,cz]=P(0,sd*9.6);cube(steel,cx,cz,2.6,.5,ry,0,y0);colB(cx,cz,2.6,.5,ry);
          const dir=sd,st0=1.3;for(let k=0;k<18;k++){const t=dir*(st0+k*.5+.25),[sx,sz]=P(t,sd*10.15);cube(conc,sx,sz,.5,1.6,ry,0,y0-k*(y0/18));}
          const[lx,lz]=P(dir*(st0+4.5),sd*10.15);colB(lx,lz,9,1.7,ry);const[rx,rz]=P(dir*(st0+4.5),sd*10.97);cube(steel,rx,rz,9,.05,ry,y0*.45,y0*.45+1.1);
          RES.push([Math.min(lx,cx)-6,Math.max(lx,cx)+6,Math.min(lz,cz)-6,Math.max(lz,cz)+6])}
        FBR.push({x,z,tx,tz,s,sb});
        for(let i=TP.length-1;i>=0;i--){const t=TP[i],ds=(t[0]-x)*tx+(t[1]-z)*tz,dn=Math.abs((t[0]-x)*nx+(t[1]-z)*nz);if(Math.abs(ds)<14&&dn<14)TP.splice(i,1)}}}
    st.bridges=FBR.length;
    /* benches and bins on every pavement */
    const PO=[],BEN=[],BIN=[],WIR=[],near=(arr,x,z,r)=>arr.some(p=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r);
    for(const s of TR){const[a,b,c,d]=s,L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L,nx=-tz,nz=tx,ry=Math.atan2(-tx,-tz),central=a>=100&&a<=580&&c<=580;
      const onBr=(x,z)=>FBR.some(f=>Math.hypot(f.x-x,f.z-z)<16);let last=null;
      for(let t=15;t<L-8;t+=30){const x=a+tx*t+nx*5.55,z=b+tz*t+nz*5.55;if(central||nearJn(x,z,12)||blocked(x,z,.5)||onBr(x,z)||near(LP2,x,z,2.5)){last=null;continue}
        last=null}
      for(let t=40;t<L-20;t+=48)for(const sd of[-1,1]){const x=a+tx*t+nx*5.8*sd,z=b+tz*t+nz*5.8*sd;if(nearJn(x,z,13)||blocked(x,z,1.4)||onBr(x,z)||near(LP2,x,z,2.6)||near(PO,x,z,2.6))continue;
        BEN.push([x,z,Math.atan2(-nx*sd,-nz*sd)]);colB(x,z,1.8,.5,Math.atan2(-tz,tx))}
      for(let t=16;t<L-20;t+=48)for(const sd of[-1,1]){const x=a+tx*t+nx*5.6*sd,z=b+tz*t+nz*5.6*sd;if(nearJn(x,z,13)||blocked(x,z,.6)||onBr(x,z)||near(LP2,x,z,2)||near(PO,x,z,2))continue;BIN.push([x,z,0]);colC(x,z,.3)}}
    const inst=(g,m,L,sh,f)=>{if(!L.length)return null;const im=new THREE.InstancedMesh(g,m,L.length);L.forEach((p,i)=>{q.setFromAxisAngle(Yx,p[2]||0);m4.compose(tv.set(p[0],0,p[1]),q,one1);im.setMatrixAt(i,m4)});im.castShadow=!low&&sh;scene.add(im);return im};
    const poleM=M({color:'#b9b2a4',roughness:.92}),poleG=new THREE.CylinderGeometry(.09,.15,9.2,8).translate(0,4.6,0),armG=new THREE.BoxGeometry(1.7,.12,.12).translate(0,8.55,0),
      insG=new THREE.CylinderGeometry(.05,.07,.22,6),trG=new THREE.BoxGeometry(.75,1.1,.55).translate(0,5.3,-.42);
    {const ig=[];for(const x of[-.75,0,.75]){const g=insG.clone().translate(x,8.72,0);ig.push(g)}const P=[],N=[];for(const g of ig){const n=g.toNonIndexed();P.push(...n.attributes.position.array);N.push(...n.attributes.normal.array)}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));inst(g,M({color:'#d8d2c4',roughness:.4}),PO,false)}
    inst(poleG,poleM,PO,true);inst(armG,dark,PO,false);inst(trG,M({color:'#59605d',roughness:.6,metalness:.4}),PO.filter(p=>p[3]),true);
    {const pts=[],arm=(p,o)=>{const c=Math.cos(p[2]),s=Math.sin(p[2]);return[p[0]+c*o,p[1]-s*o]};
     for(const[A,B]of WIR)for(const[o,h,sag]of[[-.75,8.66,.55],[0,8.66,.5],[.75,8.66,.55],[-.5,6.6,1.1],[.35,6.4,1.4]]){const[ax,az]=arm(A,o),[bx,bz]=arm(B,o);
       for(let k=0;k<8;k++){const u=k/8,v=(k+1)/8;pts.push(ax+(bx-ax)*u,h-sag*4*u*(1-u),az+(bz-az)*u,ax+(bx-ax)*v,h-sag*4*v*(1-v),az+(bz-az)*v)}}
     if(pts.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const w=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#1c1c1c'}));scene.add(w)}}
    {const slat=M({color:'#8a5a34',roughness:.7}),benG=new THREE.BoxGeometry(1.8,.05,.45).translate(0,.45,0),backG=new THREE.BoxGeometry(1.8,.4,.05).translate(0,.75,-.22),legG=new THREE.BoxGeometry(1.7,.45,.38).translate(0,.22,0);
     inst(benG,slat,BEN,true);inst(backG,slat,BEN,true);inst(legG,M({color:'#3b3d3f',roughness:.5,metalness:.6}),BEN,false);
     inst(new THREE.CylinderGeometry(.28,.24,.9,12).translate(0,.45,0),M({color:'#2f6b3f',roughness:.55,metalness:.2}),BIN,true)}
    st.poles=PO.length;st.wires=WIR.length;st.benches=BEN.length;st.bins=BIN.length;
    /* signs and paint at every junction approach */
    const sgT=tex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.strokeStyle='#c8231b';g.lineWidth=16;g.beginPath();g.arc(64,64,54,0,7);g.stroke();
      g.fillStyle='#151515';g.font=`800 52px ${FONT2}`;g.textAlign='center';g.textBaseline='middle';g.fillText('60',64,68)},1,1);sgT.wrapS=sgT.wrapT=THREE.ClampToEdgeWrapping;
    const arT=tex(64,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(24,70,16,180);g.beginPath();g.moveTo(32,4);g.lineTo(60,80);g.lineTo(4,80);g.closePath();g.fill()},1,1,false);
    const SG=[],SLN=[],ARW=[];
    for(const j of JN)for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]]){const fx=j.x+ax*14,fz=j.z+az*14;const seg=TR.find(s=>segD(fx,fz,s)<.6);if(!seg)continue;
      const lx=-az,lz=ax;/* approach: travelling toward j is direction -arm; its left is (-az,ax) */
      SLN.push([j.x+ax*12.75+lx*2.5,j.z+az*12.75+lz*2.5,Math.atan2(ax,az)]);
      if(!TR.some(s=>segD(j.x+ax*28,j.z+az*28,s)<.6)||nearJn(j.x+ax*30,j.z+az*30,20))continue;
      ARW.push([j.x+ax*26+lx*2.5,j.z+az*26+lz*2.5,Math.atan2(-ax,-az)]);
      /* leaving j along the arm: the driver's left is (az,-ax); the sign faces them */
      const sx=j.x+ax*21+az*5.7,sz=j.z+az*21-ax*5.7;if(!blocked(sx,sz,.4)&&!near(LP2,sx,sz,1.6)&&!near(PO,sx,sz,1.6)){SG.push([sx,sz,Math.atan2(-ax,-az)]);colC(sx,sz,.08)}}
    {const lm=new THREE.MeshStandardMaterial({color:'#ecebe4',roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
     const sl=new THREE.InstancedMesh(new THREE.PlaneGeometry(4.6,.4).rotateX(-Math.PI/2),lm,SLN.length);SLN.forEach((p,i)=>{q.setFromAxisAngle(Yx,p[2]);m4.compose(tv.set(p[0],.052,p[1]),q,one1);sl.setMatrixAt(i,m4)});sl.receiveShadow=!low;scene.add(sl);
     const am=new THREE.MeshStandardMaterial({map:arT,alphaTest:.5,color:'#ecebe4',roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
     const ar=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,4).rotateX(-Math.PI/2),am,ARW.length);ARW.forEach((p,i)=>{q.setFromAxisAngle(Yx,p[2]+Math.PI);m4.compose(tv.set(p[0],.052,p[1]),q,one1);ar.setMatrixAt(i,m4)});ar.receiveShadow=!low;scene.add(ar)}
    {const pg=new THREE.CylinderGeometry(.04,.04,2.6,6).translate(0,1.3,0),fg=new THREE.CircleGeometry(.36,24).translate(0,2.55,.05),bg=new THREE.CircleGeometry(.36,24).rotateY(Math.PI).translate(0,2.55,.04);
     inst(pg,steel,SG,false);inst(fg,M({map:sgT,roughness:.5}),SG,false);inst(bg,M({color:'#8d9194',roughness:.5,metalness:.6}),SG,false)}
    st.signs=SG.length;st.stopLines=SLN.length;st.arrows=ARW.length;return st})();
  /* bake every bucket into one mesh per material and tile */
  for(const b of BUCK.values()){if(!b.p.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,b.m);const basic=b.m.isMeshBasicMaterial;m.castShadow=!low&&!basic&&!b.m.transparent;m.receiveShadow=!low&&!basic;m.userData.dyn=1;scene.add(m)}
  BUCK.clear();

  /* the library: a drum of three levels around the atrium, glass at street level,
     oak fins above that turn slowly around the building, a glass skylight on top */
  const lib=new THREE.Group();scene.add(lib);
  const lathe=(r0,r1,y0,y1,mat,seg=72)=>{const g=new THREE.LatheGeometry([new THREE.Vector2(r0,y0),new THREE.Vector2(r1,y0),new THREE.Vector2(r1,y1),new THREE.Vector2(r0,y1),new THREE.Vector2(r0,y0)],seg);const m=new THREE.Mesh(g,mat);m.castShadow=!low;m.receiveShadow=!low;lib.add(m);return m};
  const cyl=(r,y0,y1,mat,seg=72)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,y1-y0,seg,1,true),mat);m.position.y=(y0+y1)/2;lib.add(m);return m};
  const libGlow=glow('#f4dcb0',3),libGlow2=glow('#e9cfa2',2);libGlow2.map.repeat.set(10,1);
  cyl(9.15,0,4.2,libGlow);cyl(9.7,.05,4.2,glass);
  for(const[y0]of[[4.65],[8.85]]){cyl(9.35,y0,y0+3.75,libGlow2);cyl(9.9,y0,y0+3.75,glass)}
  lathe(9.2,11.0,4.2,4.65,conc);lathe(9.2,11.0,8.4,8.85,conc);lathe(6.6,10.8,12.6,13.2,conc);lathe(10.45,10.8,13.2,14.0,conc);
  lathe(0,10.9,-.02,.06,conc,72).material=pave;
  {const NC=16;for(let i=0;i<NC;i++){const a=(i+.5)/NC*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a))-Math.PI/2)<.35)continue;box(lib,conc,Math.cos(a)*10.3,2.1,Math.sin(a)*10.3,.55,4.2,.55,-a);colC(Math.cos(a)*10.3,Math.sin(a)*10.3,.38)}colC(0,0,10.2)}
  {const NF=low?84:132,fg=new THREE.BoxGeometry(.07,3.75,.62),fins=new THREE.InstancedMesh(fg,oak,NF*2),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=V(1,1,1);let k=0;
   for(const y of[6.525,10.725])for(let i=0;i<NF;i++){const a=i/NF*Math.PI*2,tw=.55*Math.sin(a*3+(y>8?1.2:0));q.setFromAxisAngle(V(0,1,0),Math.PI/2-a+tw);m4.compose(V(Math.cos(a)*10.45,y,Math.sin(a)*10.45),q,s);fins.setMatrixAt(k++,m4)}
   fins.castShadow=!low;fins.receiveShadow=!low;lib.add(fins)}
  {const dome=new THREE.Mesh(new THREE.SphereGeometry(7,40,10,0,Math.PI*2,0,.5),glass);dome.position.y=13.2-7*Math.cos(.5);lib.add(dome);
   for(let i=0;i<12;i++){const a=i/12*Math.PI*2,rib=new THREE.Mesh(new THREE.TorusGeometry(7,.05,4,24,.5),steel);rib.rotation.set(0,-a,Math.PI/2-.5);rib.position.y=dome.position.y;lib.add(rib)}}
  /* entrance: a deep concrete canopy, sliding glass doors, the name in signal yellow */
  box(lib,conc,0,3.85,13.4,9,.45,7.6);
  for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.CircleGeometry(.12,12),new THREE.MeshBasicMaterial({color:'#fff3da'}));d.rotation.x=Math.PI/2;d.position.set(-2.5+(i%3)*2.5,3.62,11.6+Math.floor(i/3)*2.8);lib.add(d)}
  const signT=tex(1024,96,(g,w,h)=>{g.fillStyle='#1e1611';g.fillRect(0,0,w,h);g.fillStyle='#f3a614';g.fillRect(26,22,52,52);g.fillStyle='#1e1611';g.font=`800 40px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('S',52,50);
    g.fillStyle='#f6eedc';g.textAlign='left';g.font=`700 46px ${FONT}`;g.fillText('STACKS LIBRARY',104,50);g.fillStyle='#9ea3a8';g.font=`500 28px ${FONT}`;g.textAlign='right';g.fillText('North Campus',w-28,52)},1,1);
  signT.wrapS=signT.wrapT=THREE.ClampToEdgeWrapping;
  const sign=new THREE.Mesh(new THREE.BoxGeometry(7.6,.7,.12),[dark,dark,dark,dark,new THREE.MeshBasicMaterial({map:signT}),dark]);sign.position.set(0,4.45,17.15);lib.add(sign);
  box(lib,steel,0,2.75,9.95,3.4,.12,.3);for(const x of[-1.7,1.7])box(lib,steel,x,1.4,9.95,.12,2.8,.3);
  const doorM=new THREE.MeshStandardMaterial({color:'#2a3a44',roughness:.05,metalness:.9,transparent:true,opacity:.42});
  const doors=[-1,1].map(s=>{const d=new THREE.Group();const p=new THREE.Mesh(new THREE.BoxGeometry(1.62,2.66,.04),doorM);d.add(p);box(d,steel,0,1.33,0,1.66,.06,.06,0,false);box(d,steel,0,-1.33,0,1.66,.06,.06,0,false);d.position.set(s*.83,1.36,10.02);lib.add(d);return d});
  const doorGlow=new THREE.Mesh(new THREE.PlaneGeometry(3.3,2.7),new THREE.MeshBasicMaterial({color:'#f7e7c8'}));doorGlow.position.set(0,1.36,9.6);lib.add(doorGlow);
  /* plaza: paving, bollards, benches under trees, a wayfinding totem */
  {const pl=new THREE.Mesh(new THREE.PlaneGeometry(64,20),pave.clone());pl.material.map=pave.map.clone();pl.material.map.repeat.set(16,5);pl.material.map.needsUpdate=true;pl.rotation.x=-Math.PI/2;pl.position.set(0,.04,19.5);pl.receiveShadow=!low;scene.add(pl);
   const disc=new THREE.Mesh(new THREE.CircleGeometry(24,64),pl.material);disc.rotation.x=-Math.PI/2;disc.position.y=.035;disc.receiveShadow=!low;scene.add(disc);
   const bg=new THREE.CylinderGeometry(.11,.11,.9,10),bo=[];for(let x=-30;x<=30;x+=1.8)if(x<-1.8||x>3.6)bo.push(x);
   const bl=new THREE.InstancedMesh(bg,dark,bo.length),m4=new THREE.Matrix4();bo.forEach((x,i)=>{m4.makeTranslation(x,.45,28.9);bl.setMatrixAt(i,m4);colC(x,28.9,.14)});scene.add(bl);
   for(const[x,z]of[[-9,20],[9,20],[-14,14],[14,14]]){box(scene,conc,x,.22,z+3,3.2,.44,.8);box(scene,oak,x,.47,z+3,3.2,.07,.8);colB(x,z+3,3.2,.8)}
   const tt=tex(128,384,(g,w,h)=>{g.fillStyle='#1e1611';g.fillRect(0,0,w,h);g.fillStyle='#f3a614';g.fillRect(18,22,40,40);g.fillStyle='#1e1611';g.font=`800 30px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('S',38,43);
     g.fillStyle='#f6eedc';g.textAlign='left';g.font=`700 22px ${FONT}`;g.fillText('Library',18,100);g.fillStyle='#9ea3a8';g.font=`500 15px ${FONT}`;g.fillText('Levels 0 to 2',18,128);g.fillText('Open 08:00 to 22:00',18,150);
     g.fillStyle='#f3a614';g.fillRect(18,180,w-36,3)},1,1);tt.wrapS=tt.wrapT=THREE.ClampToEdgeWrapping;
   const tot=new THREE.Mesh(new THREE.BoxGeometry(.8,2.4,.22),[dark,dark,dark,dark,new THREE.MeshBasicMaterial({map:tt}),dark]);tot.position.set(5.2,1.2,24.5);tot.rotation.y=-.35;colB(5.2,24.5,.8,.25,-.35);tot.castShadow=!low;scene.add(tot)}

  /* trees and street lamps */
  for(const s of RS)if(s.d%14<2){for(const side of[-1,1]){const off=rb(8.2,10.5)*side,x=s.p.x-s.t.z*off,z=s.p.z+s.t.x*off;
    if(x*x+z*z<29*29||nearTown(x,z,8))continue;if(Math.abs(x-HOME.x)<10&&Math.abs(z-HOME.z)<14)continue;TP.push([x,z,rb(.85,1.25)])}}
  for(const[x,z]of[[-9,20],[9,20],[-14,14],[14,14],[-20,4],[20,4]])TP.push([x,z+1.2,1.1]);
  for(let i=0;i<(low?90:200);i++){const x=rb(-280,95),z=rb(-120,240);if(x*x+z*z<34*34||nearRoad(x,z,14)||nearTown(x,z,10)||blocked(x,z,3))continue;if(Math.abs(x-HOME.x)<30&&Math.abs(z-HOME.z)<20)continue;TP.push([x,z,rb(.9,1.6)])}
  /* trees, v22: eight kinds of tree grown for this town, each with a near model (bark-textured branches and photo leaf sprigs) and a
     far one (trunk, main limbs and canopy clumps): rain tree, mahogany, mango, krishnachura (flame tree), coconut and areca palms,
     banana and flowering shrubs. The branching follows the approach of ez-tree (MIT, Daniel Greenheck); bark photos are Poly Haven's
     (CC0) and the leaves are photo sprigs from ez-tree plus our own painting. They are planted by place: avenues get mahogany and
     krishnachura, parks rain trees, mango and banana, the riverside coconut palms, roof gardens shrubs, banana and areca. Every frame
     the trees near the camera take the near model, the rest the far one, and trees out of view are skipped. */
  {const keep=TP.filter(t=>t[4]||!blocked(t[0],t[1],1.1)&&metroD(t[0],t[1])>8.4);TP.length=0;TP.push(...keep)}
  BOOT(52,'Planting the trees');
  const TREES=await(async()=>{try{
    const tl=new THREE.TextureLoader(),[buf,tLf,...bk]=await Promise.all([fetch('town/veg.bin').then(r=>{if(!r.ok)throw new Error('veg '+r.status);return r.arrayBuffer()}),
      tl.loadAsync('town/leaves.webp'),...['o','o_n','w','w_n','p','p_n'].map(n=>tl.loadAsync(`town/bark_${n}.jpg`))]);
    tLf.colorSpace=THREE.SRGBColorSpace;tLf.anisotropy=4;
    bk.forEach((t,i)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(i%2===0)t.colorSpace=THREE.SRGBColorSpace});
    const hn=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hn))),o=4+hn;
    const geo=(s,leaf)=>{if(!s)return null;const n=s.n,P=new Int16Array(buf,o+s.p,n*3),Q=new Int8Array(buf,o+s.q,n*4),U=leaf?new Uint16Array(buf,o+s.u,n*2):new Int16Array(buf,o+s.u,n*2),
        C=new Uint8Array(buf,o+s.c,n),I=s.big?new Uint32Array(buf,o+s.i,s.m).slice():new Uint16Array(buf,o+s.i,s.m).slice(),dv=leaf?65535:256;
      const p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n*3);
      for(let k=0;k<n;k++){for(let j=0;j<3;j++){p[k*3+j]=P[k*3+j]/1000;q[k*3+j]=Q[k*4+j]/127;c[k*3+j]=C[k]/255}u[k*2]=U[k*2]/dv;u[k*2+1]=U[k*2+1]/dv}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));
      g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(I,1));return g};
    /* a soft sway in the wind; leaves keep their outward normals on both faces so a crown reads as one lit volume */
    const SW={value:0},patch=(m,leaf)=>{m.onBeforeCompile=sh=>{sh.uniforms.uSw=SW;
      sh.vertexShader='uniform float uSw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;float h=max(0.,position.y-2.5);transformed.x+=sin(uSw*1.1+ip.x*.07+ip.z*.05)*.016*h;transformed.z+=cos(uSw*.9+ip.z*.06+ip.x*.03)*.012*h;}\n#endif');
      if(leaf)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))};return m};
    const BKM={},bkM=k=>BKM[k]||(BKM[k]=patch(M({map:bk[k==='o'?0:k==='w'?2:4],normalMap:bk[k==='o'?1:k==='w'?3:5],normalScale:new THREE.Vector2(.9,.9),vertexColors:true,roughness:.96,color:k==='p'?'#c9bfb2':'#b5a99a'})));
    const LFM=patch(M({map:tLf,alphaTest:.47,side:THREE.DoubleSide,vertexColors:true,roughness:.78,metalness:0}),true),
      LFD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tLf,alphaTest:.5,side:THREE.DoubleSide});
    /* what grows where */
    const hs=(x,z,k=0)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s)};
    const pick=(x,z,y,fx)=>{const r=hs(x,z);
      if(y>0)return r<.5?'shrub':r<.75?'banana':'areca';
      if(Math.abs(x-598)<4||x>612)return r<.8?'coconut':'areca';
      if(fx)return r<.32?'rain':r<.56?'mango':r<.72?'flame':r<.85?'coconut':r<.93?'banana':'areca';
      if(nearTown(x,z,12)||nearRoad(x,z,12))return r<.42?'mahogany':r<.72?'flame':r<.9?'rain':'coconut';
      return r<.3?'mango':r<.48?'rain':r<.64?'coconut':r<.77?'banana':r<.88?'mahogany':'flame'};
    const FAC={rain:1,mahogany:.88,mango:1.05,flame:1,coconut:.9,areca:.8,banana:1,shrub:1},TRK={rain:.5,mahogany:.38,mango:.42,flame:.36,coconut:.24,areca:.14,banana:.2,shrub:0};
    const KD={};for(const[nm,S]of Object.entries(H.sp))KD[nm]=S.v.map(E=>({nm,bark:S.bark,E,list:[]}));
    const all=[],m4=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color(),Y=V(0,1,0);
    const plant=(t,roof)=>{const[x,z,s,y=0,fx]=t,nm=pick(x,z,y,fx),vs=KD[nm],K=vs[Math.floor(hs(x,z,1)*vs.length)%vs.length];
      let sc=s*FAC[nm]*(.92+.16*hs(x,z,2));if(y>0&&nm!=='areca')sc*=1.5;if(nm==='banana'||nm==='shrub')sc=Math.max(sc,.8);
      m4.compose(V(x,y,z),q.setFromAxisAngle(Y,hs(x,z,3)*6.283),V(sc,sc*(.94+.12*hs(x,z,4)),sc));
      const L=nm==='flame'?.92+.1*hs(x,z,5):.8+.22*hs(x,z,5);c.setRGB(L*(.92+.1*hs(x,z,6)),L,L*(.86+.1*hs(x,z,7)));
      const T={K,x,z,y,cy:y+K.E.h*sc*.5,rad:Math.max(K.E.h*.55,K.E.r)*sc+1.5,m:m4.toArray(new Float32Array(16)),c:[c.r,c.g,c.b],sc};K.list.push(T);all.push(T);
      if(!roof&&TRK[nm])colC(x,z,TRK[nm]*sc*1.05+.06)};
    for(const t of TP)plant(t,false);for(const t of TPR)plant(t,true);
    const NR=low?32:58,NCAP=low?8:26,FARR=low?380:720,SHR=low?0:46;
    const kinds=[];for(const vs of Object.values(KD))for(const K of vs){if(!K.list.length)continue;const n=K.list.length,nn=Math.min(n,NCAP);
      const mk=(g,mat,cap,leaf)=>{if(!g)return null;const im=new THREE.InstancedMesh(g,mat,cap);im.count=0;im.frustumCulled=false;im.castShadow=!low;im.receiveShadow=!low&&leaf;
        if(leaf){im.customDepthMaterial=LFD;for(let i=0;i<cap;i++)im.setColorAt(i,c.setRGB(1,1,1))}im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(im);return im};
      const bm=K.bark?bkM(K.bark):null;
      K.fb=bm&&mk(geo(K.E.far.b,0),bm,n,0);K.fl=mk(geo(K.E.far.l,1),LFM,n,1);K.nb=bm&&mk(geo(K.E.near.b,0),bm,nn,0);K.nl=mk(geo(K.E.near.l,1),LFM,nn,1);K.nn=nn;kinds.push(K)}
    if(low){const bm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),blobM,all.length);let k=0;
      for(const T of all){if(T.y>0)continue;const r=Math.min(9,T.K.E.r*T.sc*1.3);m4.compose(V(T.x+1.2,.04,T.z+1),q.identity(),V(r,1,r));bm.setMatrixAt(k++,m4)}bm.count=k;scene.add(bm)}
    const FR=new THREE.Frustum(),FM=new THREE.Matrix4(),SP=new THREE.Sphere(),lp=V(1e9,0,0),lq=new THREE.Quaternion(),st={near:0,far:0,skip:0,t:0};
    const put=(im,i,T)=>{if(!im)return;im.instanceMatrix.array.set(T.m,i*16);if(im.instanceColor)im.instanceColor.array.set(T.c,i*3)};
    const fin=(im,n)=>{if(!im)return;im.count=n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true};
    function step(dt,force){SW.value+=dt;const P=cam.position;
      if(!force&&lp.distanceToSquared(P)<1&&Math.abs(lq.dot(cam.quaternion))>.99985)return;lp.copy(P);lq.copy(cam.quaternion);
      cam.updateMatrixWorld();FM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(FM);
      for(const K of kinds){K.cn=K.cf=0}let nN=0,nF=0,nS=0;const N2=NR*NR,F2=FARR*FARR,S2=SHR*SHR;
      for(const T of all){const dx=T.x-P.x,dz=T.z-P.z,d2=dx*dx+dz*dz;if(d2>F2){nS++;continue}
        if(d2>S2){SP.center.set(T.x,T.cy,T.z);SP.radius=T.rad;if(!FR.intersectsSphere(SP)){nS++;continue}}
        const K=T.K;if(d2<N2&&K.cn<K.nn){put(K.nb,K.cn,T);put(K.nl,K.cn,T);K.cn++;nN++}else{put(K.fb,K.cf,T);put(K.fl,K.cf,T);K.cf++;nF++}}
      for(const K of kinds){fin(K.nb,K.cn);fin(K.nl,K.cn);fin(K.fb,K.cf);fin(K.fl,K.cf)}st.near=nN;st.far=nF;st.skip=nS;st.t++}
    const cnt={};for(const T of all)cnt[T.K.nm]=(cnt[T.K.nm]||0)+1;
    return{step,st,cnt,n:all.length,kinds:kinds.length}}catch(e){console.warn('trees',e);return null}})();
  if(!TREES){for(const[x,z,s]of TP)colC(x,z,.24*s+.12);for(const t of TPR)TP.push(t);
   const cg=new THREE.IcosahedronGeometry(1,low?1:2),p=cg.attributes.position;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),n=1+.18*Math.sin(v.x*5.1+v.y*3.3)*Math.cos(v.z*4.7-v.y*2)+.08*Math.sin(v.x*11+v.z*9);v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z)}cg.computeVertexNormals();
   const tg=new THREE.CylinderGeometry(.11,.19,3.4,7);tg.translate(0,1.7,0);
   const can=new THREE.InstancedMesh(cg,M({color:'#ffffff',roughness:.95}),TP.length*2),tr=new THREE.InstancedMesh(tg,M({color:'#5a4c3e',roughness:.95}),TP.length);
   const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();let k=0;
   TP.forEach(([x,z,s,y=0],i)=>{m4.compose(V(x,y,z),q.setFromAxisAngle(V(0,1,0),rr()*6),V(s,s*rb(.9,1.2),s));tr.setMatrixAt(i,m4);
     for(let j=0;j<2;j++){const sc=s*(j?rb(1.6,2.1):rb(2.4,3.0));m4.compose(V(x+(j?rb(-1,1):0),y+s*(3.6+(j?rb(1.2,2):0)),z+(j?rb(-1,1):0)),q.setFromEuler(new THREE.Euler(rr(),rr()*6,rr())),V(sc,sc*rb(.75,.95),sc));can.setMatrixAt(k,m4);
       c.setHSL(rb(.2,.27),rb(.28,.42),rb(.22,.32));can.setColorAt(k++,c)}});
   can.castShadow=tr.castShadow=!low;can.receiveShadow=!low;scene.add(can,tr);
   if(low){const bm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),blobM,TP.length);TP.forEach(([x,z,s,y=0],i)=>{m4.compose(V(x+1.2,.04,z+1),q.identity(),y?V(0,0,0):V(6*s,1,6*s));bm.setMatrixAt(i,m4)});scene.add(bm)}}
  {const LP=RS.filter(s=>s.d%30<2&&s.p.x<120&&(s.p.x+s.t.z*6.2)**2+(s.p.z-s.t.x*6.2)**2>14*14);const pg=new THREE.CylinderGeometry(.07,.09,6.5,8);pg.translate(0,3.25,0);const ag=new THREE.BoxGeometry(1.6,.08,.08);ag.translate(.8,6.4,0);
   const pol=new THREE.InstancedMesh(pg,dark,LP.length),arm=new THREE.InstancedMesh(ag,dark,LP.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion();
   LP.forEach((s,i)=>{const x=s.p.x+s.t.z*6.2,z=s.p.z-s.t.x*6.2;colC(x,z,.16);q.setFromAxisAngle(V(0,1,0),Math.atan2(-s.t.x,-s.t.z));m4.compose(V(x,0,z),q,V(1,1,1));pol.setMatrixAt(i,m4);arm.setMatrixAt(i,m4)});
   pol.castShadow=!low;scene.add(pol,arm)}



  /* ---------- life in the city ---------- */
  /* traffic, v23: every vehicle is built for this game by our own generator (lofted bodies with real see-through glass, cabins,
     wrapped lamps, alloy wheels with brake discs, baked shading): sedans, taxis, police cars, sports cars, hatchbacks, SUVs, city EVs,
     robotaxis, pickups, vans, ambulances, cab-over trucks, the fire engine, the city bus, motorbikes, scooters and e-bikes. One instanced mesh per vehicle type and material, so about a hundred and twenty vehicles cost about forty draw calls.
     They drive a lane graph of every street, the Garden Flyover and the Runway Underpass, keep left, turn on curves, obey the signals,
     queue, yield at unsignalled junctions, and get knocked about in crashes with mass-based impulses. */
  const NPC=[],TRAF={};let busI=[];const CHU={f:null};
  const ppos={x:0,z:0,on:false};const ZERO0=new THREE.Matrix4().makeScale(0,0,0),_v=V();
  BOOT(66,'Bringing in the cars, buses and trains');
  const VF=await(async()=>{try{
      const tl=new THREE.TextureLoader(),[buf,tA,tP,tO,tL]=await Promise.all([fetch('vehicles/fleet.bin?v=37').then(r=>{if(!r.ok)throw new Error('fleet '+r.status);return r.arrayBuffer()}),...['atlas','paint','orm','lights'].map(n=>tl.loadAsync(`vehicles/${n}.png?v=37`))]);
      const hn=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hn))),o=4+hn;
      const geo=s=>{if(!s)return null;const P=new Int16Array(buf.slice(o+s.p,o+s.p+s.n*6)),Q=new Int8Array(buf.slice(o+s.q,o+s.q+s.n*4)),U=new Uint16Array(buf.slice(o+s.u,o+s.u+s.n*4)),I=new Uint16Array(buf.slice(o+s.i,o+s.i+s.m*2));
        const p=new Float32Array(s.n*3),q=new Float32Array(s.n*3),u=new Float32Array(s.n*2);
        for(let k=0;k<s.n;k++){for(let c=0;c<3;c++){p[k*3+c]=P[k*3+c]/2000;q[k*3+c]=Q[k*4+c]/127}u[k*2]=U[k*2]/65535;u[k*2+1]=U[k*2+1]/65535}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(I,1));return g};
      for(const t of[tA,tP,tO,tL]){t.flipY=false;t.anisotropy=4;t.needsUpdate=true}tA.colorSpace=tL.colorSpace=THREE.SRGBColorSpace;
      const MD={};for(const[k,m]of Object.entries(H.m))MD[k]={...m,a:geo(m.a),w:geo(m.w),p:geo(m.p),g:geo(m.g),hl:geo(m.hl),hr:geo(m.hr)};
      return{MD,tA,tP,tO,tL}}catch(e){console.warn('Vehicle models did not load, using plain shapes',e);return null}})();
  /* plain stand-ins if the model file cannot load: a box per vehicle at the right size */
  const vBox=(L,W,H)=>{const lo=new THREE.BoxGeometry(L,H*.45,W);lo.translate(0,H*.225+.12,0);const hi=new THREE.BoxGeometry(L*.55,H*.5,W*.92);hi.translate(-L*.05,H*.7,0);return{kind:'box',L,W,H,x0:-L/2,x1:L/2,wx:[-L*.3,L*.3],wz:W*.4,r:.35,a:lo.toNonIndexed(),p:hi.toNonIndexed(),hl:null,hr:null}};
  const mergeIdx=gs=>{gs=gs.filter(Boolean);if(gs.length===1)return gs[0];let n=0,m=0;for(const g of gs){n+=g.attributes.position.count;m+=g.index.count}
    const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),I=new(n>65535?Uint32Array:Uint16Array)(m);let v=0,i=0;
    for(const g of gs){P.set(g.attributes.position.array,v*3);N.set(g.attributes.normal.array,v*3);U.set(g.attributes.uv.array,v*2);const ix=g.index.array;for(let k=0;k<ix.length;k++)I[i+k]=ix[k]+v;v+=g.attributes.position.count;i+=ix.length}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,3));o.setAttribute('uv',new THREE.BufferAttribute(U,2));o.setIndex(new THREE.BufferAttribute(I,1));return o};
  const VM={};{const F=VF,po=F?{map:F.tP}:{};
    VM.a=new THREE.MeshStandardMaterial(F?{map:F.tA,roughnessMap:F.tO,metalnessMap:F.tO,roughness:1,metalness:1,emissiveMap:F.tL,emissive:'#ffffff',emissiveIntensity:.15}:{color:'#2a2c2e',roughness:.6});
    VM.p=low?new THREE.MeshStandardMaterial({...po,roughness:.34,metalness:.35}):new THREE.MeshPhysicalMaterial({...po,roughness:.36,metalness:.5,clearcoat:1,clearcoatRoughness:.045,envMapIntensity:1.15});
    VM.pm=new THREE.MeshStandardMaterial({...po,roughness:.8,metalness:0});TRAF.am=VM.a;if(F)VM.a.alphaTest=.5;
    /* glass: dark, glossy and see-through, so the seats and dashboards show */
    VM.g=new THREE.MeshStandardMaterial({color:'#1b2329',roughness:.04,metalness:.6,transparent:true,opacity:low?.72:.55,depthWrite:false,envMapIntensity:1.4})}
  /* every kind of vehicle on the road: [desktop, phone] counts, paint colours, mass (a car is 1), top speed in m/s, and lane offset from the centre line */
  const CARC=['#d9d6cf','#2b3f58','#8c1f24','#1e1611','#6d7a5e','#e8e6e0','#3a4a55','#b8892f','#5a4a8a','#c2452d','#9aa3a8','#f2f0ea','#24324a'];
  const VT={sedan:{n:[16,7],c:CARC,m:1,pk:2,L:4.6,W:1.82,H:1.46},hatch:{mo:'hatchback-sports',n:[8,3],c:CARC,m:.9,pk:1,L:4.05,W:1.78,H:1.46},suv:{n:[8,3],c:CARC,m:1.3,pk:1,L:4.72,W:1.9,H:1.76},
    lux:{mo:'suv-luxury',n:[4,0],c:['#1e1611','#e8e6e0','#3a4a55','#24324a'],m:1.4,L:4.95,W:1.96,H:1.72},sport:{mo:'sedan-sports',n:[4,1],c:['#c2452d','#2a4bbd','#e8e6e0','#1e1611','#f3a614'],m:1,top:14,L:4.5,W:1.86,H:1.32},
    taxi:{n:[8,3],c:['#e8b62e','#e3ad24'],m:1,L:4.55,W:1.8,H:1.6},van:{n:[5,2],c:['#e8e6e0','#d9d6cf','#9aa3a8','#2b3f58'],m:1.6,top:11,L:4.95,W:1.92,H:1.98},
    delivery:{n:[4,2],c:['#e8e6e0','#c2452d','#f3a614','#3f6b3a'],m:2.2,top:10,kind:'van',L:5.7,W:2.02,H:2.45},dflat:{mo:'delivery-flat',n:[2,0],c:['#e8e6e0','#2b3f58'],m:2.2,top:10,L:5.7,W:2.02,H:2.05},
    pickup:{mo:'truck',n:[4,2],c:['#8c1f24','#d9d6cf','#3a4a55','#6d7a5e'],m:1.7,top:11,L:5.35,W:1.96,H:1.86},tflat:{mo:'truck-flat',n:[3,1],c:['#2a4bbd','#c2452d','#3f6b3a'],m:3,top:9,L:5.6,W:2,H:1.92},
    garbage:{mo:'garbage-truck',n:[1,1],c:['#3f6b3a'],m:4,top:6.5,kind:'garbage',L:7.6,W:2.45,H:3},fire:{mo:'firetruck',n:[1,1],c:['#b3221c'],m:5,top:11,kind:'fire',pk:1,L:8.1,W:2.5,H:3.1},
    amb:{mo:'ambulance',n:[2,1],c:['#f2f1ec'],m:2.2,top:12,kind:'amb',pk:2,L:6,W:2.1,H:2.6},police:{n:[4,3],c:['#f0efe9'],m:1.1,top:12.5,kind:'police',L:4.75,W:1.86,H:1.58},
    racer:{mo:'race-future',n:[2,0],c:['#c2452d','#e8e6e0','#1e1611'],m:.9,top:15,L:4.45,W:1.96,H:1.12},digger:{mo:'tractor-shovel',n:[1,0],c:['#f3a614'],m:5,top:5,ground:1,L:5.6,W:2.4,H:2.9},
    ev:{mo:'city-ev',n:[12,6],c:['#cfd8d3','#5f7f86','#e8e6e0','#2b3f58','#9bb8b0','#c2452d','#1e1611'],m:.8,top:12,L:3.63,W:1.76,H:1.62},robo:{mo:'robotaxi',n:[6,3],c:['#eef0f1','#e9ebec'],m:1,top:11,L:4.01,W:1.86,H:2.05},
    ebike:{n:[8,4],c:['#1d4e89','#2a2a2a','#c2452d','#3f6b3a','#e8e6e0'],m:.12,top:6.5,lane:4.4,nt:1,slow:1,L:1.79,W:.62,H:1.92},
    bike:{n:[8,4],c:['#1e1611','#c2452d','#2a4bbd','#d9d6cf','#3a4a55'],m:.2,top:12.5,lane:3.5,nt:1,L:2,W:.68,H:1.85},bike2:{n:[6,2],c:['#1e1611','#8c1f24','#2a4bbd','#3a4a55'],m:.25,top:11.5,lane:3.5,nt:1,L:2,W:.68,H:1.9}};
  const TY={};let ts20=91;const tr2=()=>(ts20=(ts20*16807)%2147483647)/2147483647;
  for(const k in VT){const t=VT[k];t.id=k;t.mo=t.mo||k;t.top=t.top||12.5;t.lane=t.lane||2.2;t.pk=t.pk||0;t.cnt=low?t.n[1]:t.n[0];const tot=t.cnt+t.pk;if(!tot)continue;
    const md=t.md=VF&&VF.MD[t.mo]?VF.MD[t.mo]:vBox(t.L,t.W,t.H);t.L=md.L;t.W=md.W;t.H=md.H;
    const mk=(g,m,sh)=>{const x=new THREE.InstancedMesh(g,m,tot);x.userData.dyn=1;x.frustumCulled=false;x.castShadow=sh&&!low;for(let i=0;i<tot;i++)x.setMatrixAt(i,ZERO0);scene.add(x);return x};
    t.A=mk(md.kind==='box'?md.a:mergeIdx([md.a,md.w]),VM.a,true);t.P=md.p?mk(md.p,VM[t.mat||'p'],true):null;t.G=md.g?mk(md.g,VM.g,false):null;if(t.G)t.G.renderOrder=2;t.used=t.cnt;t.tot=tot;
    if(t.P)for(let i=0;i<tot;i++)t.P.setColorAt(i,new THREE.Color(t.c[i%t.c.length]));
    const lx=t.kind==='amb'||t.kind==='fire'?md.x1-.9:(md.x0+md.x1)/2-md.L*.04;t.lbo=new THREE.Matrix4().makeTranslation(lx,md.H-.06,0);TY[k]=t}
  /* light bars: two halves that flash when a service vehicle is on a call */
  const _lbm=new THREE.Matrix4();
  function vPut(n,M,lb){const T=n.T;let Mi=M;if(M===ZERO0)n._v=0;else{(n._M||(n._M=new THREE.Matrix4())).copy(M);n._v=1}if(n.wk){const W=n.wk.g;W.visible=M!==ZERO0;if(W.visible){W.matrix.copy(M);W.matrixWorldNeedsUpdate=true}Mi=ZERO0;if(n.wr)lb=false}T.A.setMatrixAt(n.j,Mi);if(T.P)T.P.setMatrixAt(n.j,Mi);if(T.G)T.G.setMatrixAt(n.j,Mi);if(TRAF.lbA){if(lb){_lbm.multiplyMatrices(M,T.lbo);TRAF.lbA.setMatrixAt(n.i,_lbm);TRAF.lbB.setMatrixAt(n.i,_lbm)}else if(M===ZERO0||n.lbOn){TRAF.lbA.setMatrixAt(n.i,ZERO0);TRAF.lbB.setMatrixAt(n.i,ZERO0)}n.lbOn=!!lb}}
  const vPaint=(n,c)=>{if(n.wk&&n.wk.pm)n.wk.pm.color.copy(c);if(n.T.P){n.T.P.setColorAt(n.j,c);n.T.P.instanceColor.needsUpdate=true}},vGetPaint=(n,c)=>{if(n.wk&&n.wk.pm)return c.copy(n.wk.pm.color);if(n.T.P)n.T.P.getColorAt(n.j,c);else c.set('#888');return c};
  function vDirty(){for(const k in TY){const T=TY[k];T.A.instanceMatrix.needsUpdate=true;if(T.P)T.P.instanceMatrix.needsUpdate=true;if(T.G)T.G.instanceMatrix.needsUpdate=true}for(const m of busI)m.instanceMatrix.needsUpdate=true}
  function vStatic(k,x,z,ry,col){const T=TY[k];if(!T||T.used>=T.tot)return false;const j=T.used++;q4.setFromAxisAngle(Y,ry);m4.compose(_v.set(x,0,z),q4,one);T.A.setMatrixAt(j,m4);if(T.G)T.G.setMatrixAt(j,m4);if(T.P){T.P.setMatrixAt(j,m4);if(col)T.P.setColorAt(j,new THREE.Color(col))}return true}
  /* v24 lamp glow: every vehicle's headlamps and tail lamps get a soft halo after dark, strongest when the lamp faces you, and the
     tail lamps flare while a car brakes or waits. Robotaxis carry a teal sensor ring on the roof. The lamp spots are found from
     each model's own lamp faces, so the glow sits on the lamps. On wet roads the halos reflect as long streaks. */
  const GLW={lit:0,lk:0,step(){}};
  {const lampPts=md=>{const g=md&&md.a;if(!g||md.kind==='box'||!g.attributes.uv)return null;const P=g.attributes.position.array,U=g.attributes.uv.array,acc={};
     for(let k=0;k<U.length/2;k++){const u=U[k*2],v=U[k*2+1];if(v<.75)continue;const c=u>=.125&&u<.25?'h':u>=.25&&u<.375?'t':null;if(!c)continue;
       const z=P[k*3+2],key=c+(z>=0?1:0),a=acc[key]||(acc[key]=[0,0,0,0]);a[0]+=P[k*3];a[1]+=P[k*3+1];a[2]+=z;a[3]++}
     const out=[];for(const c of['h','t']){const a=acc[c+0],b=acc[c+1],A=a&&a[3]>=3?a:null,B=b&&b[3]>=3?b:null;
       if(A&&B&&Math.abs(A[2]/A[3]-B[2]/B[3])<.3){for(let i=0;i<4;i++)A[i]+=B[i];acc[c+1]=null}}
     for(const key in acc){const a=acc[key];if(!a||a[3]<3)continue;const x=a[0]/a[3],s=Math.sign(x)||1;out.push({h:key[0]==='h',s,p:V(x+s*.1,a[1]/a[3],a[2]/a[3])})}return out.length?out:null};
   for(const k in TY){const T=TY[k];T.lp=lampPts(T.md);if(k==='robo')T.ring=V((T.md.x0+T.md.x1)/2,T.md.H+.06,0)}
   const MX=low?260:560,pos=new Float32Array(MX*3),col=new Float32Array(MX*3),pg=new THREE.BufferGeometry();
   pg.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));pg.setAttribute('color',new THREE.BufferAttribute(col,3).setUsage(THREE.DynamicDrawUsage));pg.setDrawRange(0,0);
   const gt=tex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.75)');r.addColorStop(.45,'rgba(255,255,255,.16)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
   const pm=new THREE.PointsMaterial({size:1,map:gt,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,sizeAttenuation:true});
   const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.userData.dyn=1;pts.renderOrder=4;scene.add(pts);
   const w=V(),cp=V(),fw=V(),R=low?120:200;
   GLW.step=t=>{const L=GLW.lit;cp.setFromMatrixPosition(cam.matrixWorld);let k=0;
     const put=(x,y,z,r,g,b)=>{pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;col[k*3]=r;col[k*3+1]=g;col[k*3+2]=b;k++};
     for(const n of NPC){if(!n._v||n.off||n.wr||k>MX-6)continue;const T=n.T,e=n._M.elements,dx=e[12]-cp.x,dz=e[14]-cp.z,d2=dx*dx+dz*dz;if(d2>R*R)continue;
       const fade=1-Math.sqrt(d2)/R;
       if(T.lp&&L>.03){fw.set(e[0],e[1],e[2]).normalize();const br=(n.spd||0)<1.2?1:0;
         for(const l of T.lp){w.copy(l.p).applyMatrix4(n._M);const tx=cp.x-w.x,ty=cp.y-w.y,tz=cp.z-w.z,tl=Math.hypot(tx,ty,tz)||1,f=Math.max(0,l.s*(fw.x*tx+fw.y*ty+fw.z*tz)/tl);
           const a=(l.h?.18+f*f*1.25:(.3+f*.55)*(1+br*1.3))*L*fade;if(a<.012)continue;if(l.h)put(w.x,w.y,w.z,a,a*.93,a*.8);else put(w.x,w.y,w.z,a,a*.1,a*.05)}}
       if(T.ring){w.copy(T.ring).applyMatrix4(n._M);const a=(.22+.78*L)*fade*(.75+.25*Math.sin(t*3+n.j));put(w.x,w.y,w.z,a*.15,a*.85,a*.75)}}
     pg.setDrawRange(0,k);pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;pts.visible=k>0}}

  /* the lane graph: a node at every junction, corner and road end, plus the two ends of the flyover; each street gets one lane each way */
  const TG=[],TL=[];
  {const key=new Map(),add=(x,z)=>{const k=Math.round(x)+','+Math.round(z);let i=key.get(k);if(i==null){i=TG.length;key.set(k,i);TG.push({i,x,z,o:[],deg:0,J:null,res:null,rt:0})}return i};
   const X=[[FLY.x,280],[FLY.x,492]],E=[];
   for(const s of TR){const h=Math.abs(s[1]-s[3])<.01,ids=[add(s[0],s[1]),add(s[2],s[3])];for(const j of JN)if(segD(j.x,j.z,s)<.6)ids.push(add(j.x,j.z));for(const[x,z]of X)if(segD(x,z,s)<.6)ids.push(add(x,z));
     const u=[...new Set(ids)].sort((p,q)=>h?TG[p].x-TG[q].x:TG[p].z-TG[q].z);for(let k=1;k<u.length;k++)if(Math.hypot(TG[u[k]].x-TG[u[k-1]].x,TG[u[k]].z-TG[u[k-1]].z)>1)E.push([u[k-1],u[k],null])}
   E.push([add(FLY.x,280),add(FLY.x,492),FLY],[add(TUN.x,492),add(TUN.x,978),TUN]);
   for(const[a,b]of E){TG[a].deg++;TG[b].deg++}
   const sb=N=>N.deg>=3?9:N.deg===2?6.5:7;
   for(const[a,b,P]of E)for(const[f,t]of[[a,b],[b,a]]){const A=TG[f],B=TG[t],L=Math.hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/L,dz=(B.z-A.z)/L;
     const l={k:TL.length,f,t,dx,dz,lx:dz,lz:-dx,L,P,s0:Math.min(sb(A),L*.4),s1:Math.min(sb(B),L*.4),rev:-1,ry:Math.atan2(-dz,dx)};TL.push(l);A.o.push(l.k)}
   for(const l of TL)l.rev=TL.findIndex(m=>m.f===l.t&&m.t===l.f&&m.P===l.P)}
  const lpos=(l,s,off,o)=>{const A=TG[l.f];o.x=A.x+l.dx*s+l.lx*off;o.z=A.z+l.dz*s+l.lz*off;o.y=l.P?yAt(l.P,o.z):0;return o};
  const _bq={x:0,z:0,tx:0,tz:0},_lp={x:0,z:0,y:0};
  function bz(p,t,o){const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;o.x=a*p[0]+b*p[2]+c*p[4]+d*p[6];o.z=a*p[1]+b*p[3]+c*p[5]+d*p[7];
    const e=3*u*u,f=6*u*t,g=3*t*t;o.tx=e*(p[2]-p[0])+f*(p[4]-p[2])+g*(p[6]-p[4]);o.tz=e*(p[3]-p[1])+f*(p[5]-p[3])+g*(p[7]-p[5]);return o}
  /* the curve a vehicle follows through a junction, from the end of one lane to the start of the next */
  function mkTr(n,a,b){const A=TL[a],B=TL[b],N=TG[A.t],off=n.lo,x0=N.x-A.dx*A.s1+A.lx*off,z0=N.z-A.dz*A.s1+A.lz*off,x3=N.x+B.dx*B.s0+B.lx*off,z3=N.z+B.dz*B.s0+B.lz*off;
    const dot=A.dx*B.dx+A.dz*B.dz,d=Math.hypot(x3-x0,z3-z0),k=dot>.9?d/3:dot<-.9?Math.max(A.s1,B.s0)*1.05:d*.42;
    const tr={p:[x0,z0,x0+A.dx*k,z0+A.dz*k,x3-B.dx*k,z3-B.dz*k,x3,z3],L:0,turn:dot>.9?0:dot<-.9?2:1,N};let L=0,px=x0,pz=z0;
    for(let i=1;i<=12;i++){bz(tr.p,i/12,_bq);L+=Math.hypot(_bq.x-px,_bq.z-pz);px=_bq.x;pz=_bq.z}tr.L=Math.max(.5,L);return tr}
  /* which way next: straight on is likeliest; a vehicle far from you leans toward you so the streets near you stay busy */
  const _opt=[];
  function pickNext(n,lk){const A=TL[lk],N=TG[A.t];let tot=0;_opt.length=0;const far=ppos.on&&Math.hypot(N.x-ppos.x,N.z-ppos.z)>150;
    for(const k of N.o){const B=TL[k];if(k===A.rev&&N.o.length>1)continue;if(B.P&&(n.T.slow||n.T.ground))continue;const dot=A.dx*B.dx+A.dz*B.dz;let w=dot>.9?3:1;
      if(far){const e=TG[B.t];if(Math.hypot(e.x-ppos.x,e.z-ppos.z)<Math.hypot(N.x-ppos.x,N.z-ppos.z))w*=2.5}_opt.push(k,w);tot+=w}
    if(!_opt.length)return A.rev;let r=Math.random()*tot;for(let i=0;i<_opt.length;i+=2){r-=_opt[i+1];if(r<=0)return _opt[i]}return _opt[_opt.length-2]}
  const lanePick=n=>{for(let t=0;t<40;t++){const l=TL[(tr2()*TL.length)|0];if(l.P&&(n.T.slow||n.T.ground))continue;const span=l.L-l.s0-l.s1;if(span<4)continue;return l}return TL[0]};
  /* put a vehicle on a lane, at a spot with room around it */
  function vPlace(n,l,s){n.ln=l.k;n.ls=s;n.xt=null;n.xu=0;n.nx=pickNext(n,l.k);lpos(l,s,n.lo,_lp);n.p.x=_lp.x;n.p.z=_lp.z;n.y=_lp.y;n.ry=l.ry;n.fx=Math.cos(n.ry);n.fz=-Math.sin(n.ry);n.kx=n.kz=n.kvx=n.kvz=n.ka=n.kav=n.kt=0;if(n.wk||n.wr||n.dmg||n.rl)dmgReset(n)}
  const roomAt=(x,z,y,me,r)=>{for(const m of NPC)if(m!==me&&!m.off&&Math.abs(m.p.x-x)<r&&Math.abs(m.p.z-z)<r&&Math.abs((m.y||0)-y)<2.5)return false;return true};

  /* build the fleet, mixed in a shuffled order so that turning traffic down thins every kind evenly */
  {const ids=[];for(const k in TY)for(let j=0;j<TY[k].cnt;j++)ids.push(k);for(let i=ids.length-1;i>0;i--){const j=(tr2()*(i+1))|0;[ids[i],ids[j]]=[ids[j],ids[i]]}
   const jn={};ids.forEach((k,i)=>{const T=TY[k],j=jn[k]=(jn[k]||0),L=T.L,W=T.W;jn[k]++;
     const o={T,tid:k,j,i,p:{x:0,z:0},y:0,ry:0,fx:1,fz:0,spd:0,top:T.top*(.86+tr2()*.24),hold:0,wait:0,hw:L/2,wd:W,lo:T.lane+(tr2()-.5)*(T.nt?.3:.25),nt:T.nt,m:T.m,
       ln:0,ls:0,nx:0,xt:null,xu:0,kx:0,kz:0,kvx:0,kvz:0,ka:0,kav:0,kt:0,gh:0,legit:false};
     if(T.kind){o.kind=T.kind;o.resp=0;o.rt=10+i%9*7}
     o.col={c:0,x:0,z:0,y:0,hw:L/2+.02,hd:W/2+.04,co:1,si:0,r:Math.hypot(L/2,W/2),npc:o};NPC.push(o);
     for(let t=0;t<30;t++){const l=lanePick(o),s=l.s0+tr2()*(l.L-l.s0-l.s1);lpos(l,s,o.lo,_lp);if(t<29&&!roomAt(_lp.x,_lp.z,_lp.y,o,12))continue;vPlace(o,l,s);break}})}
  const NL=NPC.length;
  {const mkB=z=>{const g=new THREE.BoxGeometry(.3,.13,.5);g.translate(0,0,z);const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#fff',fog:true}),Math.max(1,NL));m.userData.dyn=1;m.frustumCulled=false;
     for(let i=0;i<Math.max(1,NL);i++){m.setMatrixAt(i,ZERO0);m.setColorAt(i,new THREE.Color('#333'))}scene.add(m);return m};TRAF.lbA=mkB(.27);TRAF.lbB=mkB(-.27)}
  parked.forEach(([c,p,r],i)=>vStatic(['sedan','hatch','suv','sedan'][i%4],p.x,p.z,r,c));
  /* city buses on their own loops with stops, using the bus built for this game */
  const mkCv=Lp=>{const pts=[],n=Lp.length;for(let i=0;i<n;i++){const c=V(Lp[i][0],0,Lp[i][1]),pv=V(Lp[(i+n-1)%n][0],0,Lp[(i+n-1)%n][1]),nx=V(Lp[(i+1)%n][0],0,Lp[(i+1)%n][1]);
      const di=c.clone().sub(pv).normalize(),dO=nx.clone().sub(c).normalize(),li2=V(di.z,0,-di.x).multiplyScalar(2.3),lo=V(dO.z,0,-dO.x).multiplyScalar(2.3);
      pts.push(c.clone().add(li2).addScaledVector(di,-8),c.clone().add(li2).add(lo).addScaledVector(dO.clone().sub(di),.9),c.clone().add(lo).addScaledVector(dO,8))}
    const cv=new THREE.CatmullRomCurve3(pts,true,'centripetal');return{cv,L:cv.getLength()}};
  /* v35: four bus companies share the network, each with its own bus. Meridian Transit runs 12 m electric buses on the Airport and
     Crosstown lines, Harbourlink 14.5 m three-axle buses on the Harbour Line and the Airport Loop (through the underpass), the Old Town
     Omnibus Company double-deckers on the two Old Town lines (no bridges there), and Campus Glide driverless shuttles on the Tech Park
     and Garden lines. Every bus still wears its line's colour; the company's band runs along its side. The depot by the airport keeps a
     spare of each. */
  const BOPS=[{k:'bus',n:'Meridian Transit',m:'Arc',w:2.55,ms:6},{k:'bus-tide',n:'Harbourlink',m:'Tideline',w:2.55,ms:7.5},{k:'bus-deck',n:'Old Town Omnibus Co.',m:'Heritage Decker',w:2.5,ms:7},{k:'bus-glide',n:'Campus Glide',m:'Glide',w:2.3,ms:4}],BOPL=[0,1,2,3,0,3,1,2];
  BUSL.forEach((Ln,i)=>{Ln.op=BOPL[i]});
  {const CVS=BUSL.map(Ln=>mkCv(Ln.loop)),PER=CVS.map(c=>low?(c.L>2000?2:1):c.L>2000?4:3),NBP=BOPS.length*2,bc=BOPS.map(()=>0);
   BUSL.forEach((Ln,li)=>{bc[Ln.op]+=PER[li]});
   const BTS=BOPS.map((O,oi)=>{const md=VF&&VF.MD[O.k]?VF.MD[O.k]:VF&&VF.MD.bus?VF.MD.bus:vBox(11.6,2.55,3.1),BT={md,L:md.L,W:md.W,H:md.H,m:O.ms,mo:O.k,op:oi,lbo:new THREE.Matrix4()},cap=bc[oi]+2;
     const I=[[md.w?mergeIdx([md.a,md.w]):md.a,VM.a],[md.p,VM.p],[md.g,VM.g]].filter(([g])=>g).map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,cap);x.userData.dyn=1;x.frustumCulled=false;x.castShadow=!low&&m!==VM.g;if(m===VM.g)x.renderOrder=2;scene.add(x);for(let j=0;j<cap;j++)x.setMatrixAt(j,ZERO0);return x});
     BT.A=I[0];BT.P=md.p?I[1]:null;BT.G=md.g?I[I.length-1]:null;BT.I=I;BT.nj=0;busI.push(...I);return BT});
   TRAF.BT=BTS[0];TRAF.BTS=BTS;
   BUSL.forEach((Ln,li)=>{const c=CVS[li],per=PER[li],pts=c.cv.getSpacedPoints(1600),BT=BTS[Ln.op],hl=BT.L/2;const S=Ln.S.map((s,si)=>{let bu=0,bd=1e9;pts.forEach((q,k)=>{const d=(q.x-s.rx)**2+(q.z-s.rz)**2;if(d<bd){bd=d;bu=k/1600}});return{u:bu%1,si,n:s.n}}).sort((a,b)=>a.u-b.u);
     for(let j=0;j<per;j++){const u=(j/per+.08+li*.13)%1,bj=BT.nj++,o={T:BT,j:bj,i:-1,cv:c.cv,L:c.L,u,spd:BT.op===3?6:7,hold:0,wait:0,bus:1,line:li,op:Ln.op,S,nsi:Math.max(0,S.findIndex(q=>q.u>u)),dw:0,at:-1,p:{x:0,z:0},y:0,ry:0,fx:1,fz:0,hw:hl-.3,wd:BT.W,top:BT.op===3?9:10.5,m:BT.m,
         kx:0,kz:0,kvx:0,kvz:0,ka:0,kav:0,kt:0,gh:0,legit:false};o.col={c:0,x:0,z:0,y:0,hw:hl-.2,hd:BT.W/2+.02,co:1,si:0,r:Math.hypot(hl,BT.W/2)+.1,npc:o};NPC.push(o);if(BT.P)BT.P.setColorAt(bj,new THREE.Color(Ln.c))}});
   for(let j=0;j<NBP;j++){const oi=j%BOPS.length,BT=BTS[oi],bj=BT.nj++,ls=BOPL.map((q,i)=>q===oi?i:-1).filter(i=>i>=0),li=ls[j<BOPS.length?0:ls.length-1];m4.compose(V(-392+j*20,0,548),q4.setFromAxisAngle(Y,0),one);for(const m of BT.I)m.setMatrixAt(bj,m4);if(BT.P)BT.P.setColorAt(bj,new THREE.Color(BUSL[li].c))}}
  /* sparks when metal meets metal */
  const SPRK=[];{const n=low?24:56,g=new THREE.BoxGeometry(.07,.07,.07),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#ffcf73',fog:true}),n);m.userData.dyn=1;m.frustumCulled=false;for(let i=0;i<n;i++){m.setMatrixAt(i,ZERO0);SPRK.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0})}scene.add(m);SPRK.I=m;SPRK.k=0}
  function sparkAt(x,y,z,nx,nz,k){const c=Math.min(SPRK.length,Math.round(4+k*2.2));for(let i=0;i<c;i++){const s=SPRK[SPRK.k=(SPRK.k+1)%SPRK.length],a=Math.random()*6.28,v=2+Math.random()*k*.7;
    s.x=x;s.y=y;s.z=z;s.vx=nx*v*.6+Math.cos(a)*v*.5;s.vz=nz*v*.6+Math.sin(a)*v*.5;s.vy=1.5+Math.random()*3;s.t=.35+Math.random()*.35}}
  function sparkStep(dt){let any=0;SPRK.forEach((s,i)=>{if(s.t<=0)return;s.t-=dt;any=1;if(s.t<=0){SPRK.I.setMatrixAt(i,ZERO0);return}s.vy-=9.8*dt;s.x+=s.vx*dt;s.y=Math.max(.03,s.y+s.vy*dt);s.z+=s.vz*dt;
      m4.makeTranslation(s.x,s.y,s.z);SPRK.I.setMatrixAt(i,m4)});if(any||SPRK.was)SPRK.I.instanceMatrix.needsUpdate=true;SPRK.was=any}
  /* a knock: the vehicle stops, slides and spins with what it was hit with, then rolls back into its lane */
  function vKnock(n,dvx,dvz,cx,cz){if(n.bus)return;if(n.rv){n.rv.rate*=.35;n.rv.hit=1.2;return}if(n.ch){n.p.x+=dvx*.12;n.p.z+=dvz*.12;n.v=(n.v||0)*.5;return}
    n.kvx+=dvx+n.fx*n.spd*.8;n.kvz+=dvz+n.fz*n.spd*.8;n.spd=0;const on=(cx-n.p.x)*n.fx+(cz-n.p.z)*n.fz;n.kav=Math.max(-3,Math.min(3,n.kav+on*(n.fz*dvx-n.fx*dvz)*.5));
    const dv=Math.hypot(dvx,dvz);n.kt=Math.max(n.kt,1.2+Math.min(1.6,dv*.18));n.hold=Math.max(n.hold,2.5);rollKick(n,dvx,dvz)}
  /* a spatial grid of every vehicle, rebuilt each frame, for following and knocks */
  const VG=new Map(),vgk=(x,z)=>(Math.floor(x/24)+200)*1000+Math.floor(z/24)+200;
  const vNear=(x,z,f)=>{const cx=Math.floor(x/24)+200,cz=Math.floor(z/24)+200;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=VG.get((cx+a)*1000+cz+b);if(l)for(const m of l)f(m)}};
  /* move a vehicle that has drifted far from you to a street nearer you, out of sight */
  function vRelocate(n,force){if(!ppos.on&&!force)return false;const lo=low?90:120,hi=low?200:260;
    for(let t=0;t<(force?40:6);t++){const l=lanePick(n),s=l.s0+Math.random()*(l.L-l.s0-l.s1);lpos(l,s,n.lo,_lp);const d=Math.hypot(_lp.x-ppos.x,_lp.z-ppos.z);
      if(!force||t<30){if(d<lo||d>hi)continue;if(seenBy(_lp.x,_lp.z))continue}if(!roomAt(_lp.x,_lp.z,_lp.y,n,14))continue;vPlace(n,l,s);n.spd=0;return true}return false}
  let vRR=0;const _qp=new THREE.Quaternion(),_ZA=V(0,0,1),_XA=V(1,0,0);
  var XA=[],PXT=new Map();
  function npcStep(dt){const now=performance.now()/1000;
    if(!TG.sj&&typeof SJ!=='undefined'){TG.sj=1;for(const N of TG)N.J=SJ.find(J=>Math.abs(J.x-N.x)<.7&&Math.abs(J.z-N.z)<.7)||null}
    for(const l of VG.values())l.length=0;for(const n of NPC){if(n.off)continue;const k=vgk(n.p.x,n.p.z);let l=VG.get(k);if(!l)VG.set(k,l=[]);l.push(n)}
    /* keep the streets around you busy: a few vehicles a frame that are far away and out of sight move closer */
    if(ppos.on&&!ppos.rd){const far=low?235:330;for(let c=0;c<4;c++){const n=NPC[vRR=(vRR+1)%NPC.length];if(!n||n.off||n.bus||n.ch||n.kt>0)continue;if(Math.hypot(n.p.x-ppos.x,n.p.z-ppos.z)>far&&!seenBy(n.p.x,n.p.z))vRelocate(n)}}
    const pedOK=pplOn>0;XA.length=0;for(const X of PX)if(X.on>0)XA.push(X);for(const X of PXT.values())if(X.on>0)XA.push(X);
    for(const n of NPC){if(n.off)continue;if(n.ch&&CHU.f){CHU.f(n,dt);continue}
      let want=n.top,legit=false,blk=null;if(n.hold>0){n.hold-=dt;want=0;legit=true}if(n.wr)want=0;
      const p=n.p,fx=n.fx,fz=n.fz,reach=n.hw+8+n.spd*.6,ny=n.y||0;
      /* you, on foot or driving */
      if(ppos.on&&!ppos.rd&&Math.abs((ppos.y||0)-ny)<1.6){const dx=ppos.x-p.x,dz=ppos.z-p.z,al=dx*fx+dz*fz,la=Math.abs(dx*fz-dz*fx);if(al>.1&&al<reach+(ppos.w?0:2)&&la<(ppos.w?.55:1.1)+n.wd/2){want=0;legit=true}}
      /* the vehicle ahead: follow it at a safe gap */
      if(!(n.gh>0)){n.gh=0;vNear(p.x,p.z,m=>{if(m===n||m.off||Math.abs((m.y||0)-ny)>2)return;const dx=m.p.x-p.x,dz=m.p.z-p.z,al=dx*fx+dz*fz;if(al<=.1)return;const la=Math.abs(dx*fz-dz*fx);if(la>(n.wd+m.wd)/2+.1)return;
          const gap=al-n.hw-m.hw;if(gap>5+n.spd*1.3)return;const mv=Math.max(0,(m.spd||0)*(m.fx*fx+m.fz*fz)),cap=gap<1.6?0:(gap-1.6)*1.15+mv*.8;if(cap<want){want=cap;blk=m}})}else n.gh-=dt;
      /* people crossing in front */
      if(pedOK&&ny<1&&ppos.on&&Math.abs(p.x-ppos.x)<170&&Math.abs(p.z-ppos.z)<170){for(let i=0;i<pplOn;i++){const a=AG[i];if(a.hid||a.st!=='walk'||a.wt)continue;const dx=a.x-p.x,dz=a.z-p.z;if(Math.abs(dx)>14||Math.abs(dz)>14)continue;const al=dx*fx+dz*fz;if(al>.1&&al<reach&&Math.abs(dx*fz-dz*fx)<n.wd/2+.55){want=0;legit=true;break}}}
      /* a crossing in use ahead: stop short of it, the way drivers give way at a zebra or on a green man */
      if(XA.length&&ny<1)for(const X of XA){const dx=X.x-p.x,dz=X.z-p.z;if(Math.abs(dx)>34||Math.abs(dz)>34)continue;if(Math.abs(fx*X.tx+fz*X.tz)<.6)continue;const al=dx*fx+dz*fz;
        if(al-n.hw<1.2||al>32||Math.abs(dx*fz-dz*fx)>X.hw+1)continue;const c=Math.sqrt(2*4.2*Math.max(0,al-n.hw-2.2));if(c<want){want=c;if(c<.3)legit=true}}
      if(blk&&want<.3){if(blk.legit)legit=true}
      /* service vehicles get called out now and then: lights on, faster, through the reds */
      if(n.kind&&n.kind!=='van'&&n.kind!=='garbage'){n.rt-=dt;if(n.rt<=0){if(n.resp>0){n.resp=0;n.rt=40+Math.random()*70}else{n.resp=1;n.rt=30+Math.random()*40}}}
      if(n.resp>0&&want>0)want=Math.max(want,15);
      if(n.bus){/* buses keep to their loops and stops */
        if(!(n.resp>0))want=Math.min(want,sigCap(n,fx,fz));
        if(n.S&&n.S.length){if(n.dw>0){n.dw-=dt;want=0;legit=true;if(n.dw<=0){n.at=-1;n.nsi=(n.nsi+1)%n.S.length}}else{const s=n.S[n.nsi],d=((s.u-n.u+1)%1)*n.L;if(d<45)want=Math.min(want,Math.max(1.2,Math.sqrt(2*1.6*Math.max(0,d-.5))));if(d<.8||d>n.L-.5){n.u=s.u;n.spd=0;want=0;n.dw=9;n.at=s.si}}}
      }else{const A=TL[n.ln],B=TL[n.nx];
        if(!n.xt){const d=A.L-A.s1-n.ls,dot=A.dx*B.dx+A.dz*B.dz,vt=dot>.9?99:dot<-.9?2.6:n.nt?4.5:5.4;if(vt<99)want=Math.min(want,Math.sqrt(vt*vt+2*3.2*Math.max(0,d)));
          const N=TG[A.t];
          if(!(n.resp>0)&&N.J&&sigOn&&d<34){const ph=sigPh(N.J,Math.abs(A.dx)>Math.abs(A.dz)?0:1);if(ph===0&&d>2.4||ph===1&&d>5){const c=Math.sqrt(2*4.5*Math.max(0,d-3.4));if(c<want){want=c;if(c<.3)legit=true}}}
          else if(!N.J&&N.deg>=3&&d<8&&N.res&&N.res!==n&&now-N.rt<5){const c=Math.sqrt(2*5*Math.max(0,d-1.2));if(c<want){want=c;if(c<.3)legit=true}}}
        else want=Math.min(want,n.xt.turn===0?99:n.xt.turn===2?2.6:n.nt?4.5:5.4)}
      if(want<.3&&n.hold<=0&&blk){n.wait+=dt;if(n.wait>(!legit?4.5:n.bus?7:18)){n.gh=2.5;n.wait=0}}else if(want>.3)n.wait=0;
      n.legit=legit;
      if(n.kt>0)want=0;
      const acc=want<n.spd?4.5:1.3/Math.sqrt(Math.max(.5,n.m||1));n.spd+=(want-n.spd)*Math.min(1,dt*acc);if(n.spd<.02&&want<.02)n.spd=0;
      let x,z,y=0,ry,pit=0;
      if(n.bus){n.u=(n.u+n.spd*dt/n.L)%1;const q=n.cv.getPointAt(n.u),t=n.cv.getTangentAt(n.u);x=q.x;z=q.z;ry=Math.atan2(-t.z,t.x);for(const P of PATHS)if(Math.abs(x-P.x)<P.hw&&z>P.z0-1&&z<P.z1+1){y=yAt(P,z);pit=Math.atan((yAt(P,z+.6)-yAt(P,z-.6))/1.2*t.z);break}}
      else{const ds=n.spd*dt;
        if(!n.xt){n.ls+=ds;const A=TL[n.ln],end=A.L-A.s1;if(n.ls>=end){const ex=n.ls-end;n.xt=mkTr(n,n.ln,n.nx);n.xu=Math.min(.99,ex/n.xt.L);const N=n.xt.N;if(N.deg>=3&&!N.J){N.res=n;N.rt=now}}}
        else{n.xu+=ds/n.xt.L;if(n.xu>=1){const ex=(n.xu-1)*n.xt.L,N=n.xt.N;if(N.res===n)N.res=null;n.ln=n.nx;n.ls=TL[n.ln].s0+ex;n.xt=null;n.nx=pickNext(n,n.ln)}}
        if(n.xt){bz(n.xt.p,n.xu,_bq);x=_bq.x;z=_bq.z;ry=Math.atan2(-_bq.tz,_bq.tx)}
        else{const A=TL[n.ln];lpos(A,n.ls,n.lo,_lp);x=_lp.x;z=_lp.z;y=_lp.y;ry=A.ry;if(A.P){const sl=(yAt(A.P,z+.6)-yAt(A.P,z-.6))/1.2*A.dz;pit=Math.atan(sl)}}}
      /* knock: integrate the slide and spin, then ease back into the lane */
      if(n.kt>0||n.kx||n.kz||n.ka||n.wr){if(n.kt>0){n.kt-=dt;n.kx+=n.kvx*dt;n.kz+=n.kvz*dt;n.ka+=n.kav*dt;const f=Math.exp(-dt*2.2);n.kvx*=f;n.kvz*=f;n.kav*=Math.exp(-dt*2.6);
          const km=Math.hypot(n.kx,n.kz);if(km>5){n.kx*=5/km;n.kz*=5/km}
          if(Math.hypot(n.kvx,n.kvz)>1.5)vNear(p.x,p.z,m=>{if(m===n||m.off||m.ch||Math.abs((m.y||0)-ny)>2)return;const dx=m.p.x-p.x,dz=m.p.z-p.z,d=Math.hypot(dx,dz),R=(n.hw+m.hw)*.5+.3;if(d>R||d<.01)return;
            const nx=dx/d,nz=dz/d,vr=(n.kvx+n.fx*n.spd-m.kvx-m.fx*m.spd)*nx+(n.kvz+n.fz*n.spd-m.kvz-m.fz*m.spd)*nz;if(vr<=0)return;const j=1.2*vr/(1/(n.m||1)+1/(m.m||1));
            n.kvx-=j/(n.m||1)*nx;n.kvz-=j/(n.m||1)*nz;vKnock(m,j/(m.m||1)*nx,j/(m.m||1)*nz,p.x+nx*n.hw*.5,p.z+nz*n.hw*.5);if(vr>2.6){const hx=p.x+nx*R*.5,hz=p.z+nz*R*.5;npcHurt(m,vr,hx,hz,-nx,-nz);npcHurt(n,vr,hx,hz,nx,nz)}if(j>2&&Math.hypot(m.p.x-ppos.x,m.p.z-ppos.z)<60)sparkAt(p.x+nx*R*.5,ny+.6,p.z+nz*R*.5,nx,nz,j)})}
        else if(n.wr)wrSettle(n,dt);else{const f=Math.exp(-dt*1.3);n.kx*=f;n.kz*=f;n.ka*=f;n.hold=Math.max(n.hold,.15);if(Math.abs(n.kx)+Math.abs(n.kz)+Math.abs(n.ka)<.03)n.kx=n.kz=n.ka=0}}
      x+=n.kx;z+=n.kz;ry+=n.ka;p.x=x;p.z=z;n.y=y;n.ry=ry;n.fx=Math.cos(ry);n.fz=-Math.sin(ry);
      if(n.rl||n.rlv||n.tip)rollStep(n,dt);q4.setFromAxisAngle(Y,ry);if(pit){_qp.setFromAxisAngle(_ZA,pit);q4.multiply(_qp)}if(n.rl){_qp.setFromAxisAngle(_XA,n.rl);q4.multiply(_qp);y+=Math.abs(Math.sin(n.rl))*n.wd*.5}m4.compose(_v.set(x,y,z),q4,one);
      vPut(n,m4,n.kind&&n.kind!=='van'&&n.kind!=='garbage');
      n.col.x=x;n.col.z=z;n.col.y=y;n.col.co=Math.cos(ry);n.col.si=Math.sin(ry)}
    lbStep();sparkStep(dt);vDirty()}
  let lbT=0;const LBC={r:new THREE.Color('#ff2a1a'),b:new THREE.Color('#2a6bff'),w:new THREE.Color('#fff4e0'),o:new THREE.Color('#2a2c2e')};
  function lbStep(){if(!TRAF.lbA)return;lbT+=1;const ph=Math.floor(performance.now()/130)%4;for(const n of NPC){if(!n.kind||n.kind==='van'||n.kind==='garbage'||n.i<0)continue;const on=n.resp>0;
      const A=on?(n.kind==='police'?(ph<2?LBC.b:LBC.o):(ph%2?LBC.r:LBC.w)):LBC.o,B=on?(n.kind==='police'?(ph<2?LBC.o:LBC.r):(ph%2?LBC.w:LBC.r)):LBC.o;TRAF.lbA.setColorAt(n.i,A);TRAF.lbB.setColorAt(n.i,B)}
    for(const m of[TRAF.lbA,TRAF.lbB]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
  /* after a chase, a police unit goes back to the nearest lane heading its way */
  function vSnap(n){let best=null,bs=0,bd=1e18;for(const l of TL){if(l.P)continue;const A=TG[l.f],s=Math.max(l.s0,Math.min(l.L-l.s1,(n.p.x-A.x)*l.dx+(n.p.z-A.z)*l.dz)),x=A.x+l.dx*s+l.lx*n.lo,z=A.z+l.dz*s+l.lz*n.lo,
      d=(x-n.p.x)**2+(z-n.p.z)**2+((n.fx*l.dx+n.fz*l.dz)<0?30:0);if(d<bd){bd=d;best=l;bs=s}}if(best)vPlace(n,best,bs);n.spd=0}

  /* air taxis and delivery drones */
  const SKY=[],DRN=[];let taxI=[],drnI=[];
  {const body=new THREE.SphereGeometry(1,18,10);body.scale(2.2,.75,1.15);const can=new THREE.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI/2);can.scale(1.1,.6,.85);can.translate(.5,.4,0);
   const arms=[],rot=[];for(const[x,z]of[[1.6,1.9],[1.6,-1.9],[-1.6,1.9],[-1.6,-1.9]]){const a=new THREE.BoxGeometry(.14,.1,1.8);a.translate(x,.2,z*.55);arms.push(a);const r=new THREE.CylinderGeometry(1.05,1.05,.05,18);r.translate(x,.36,z);rot.push(r)}
   const led=new THREE.TorusGeometry(1.25,.06,6,28);led.rotateX(Math.PI/2);led.scale(1.7,1,.95);led.translate(0,-.35,0);
   const n=low?4:8;taxI=[[body,whiteM],[can,vaultM],[mergeG([...arms,...rot]),steel],[led,LED.p]].map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.dyn=1;x.frustumCulled=false;scene.add(x);return x});
   const C=[[400,-40,180,92],[-100,-150,220,70],[300,150,160,108],[700,0,220,80],[0,0,320,100],[-250,50,140,66],[450,-300,120,76],[150,250,150,86]];for(let i=0;i<n;i++){const[cx,cz,R,h]=C[i];SKY.push({cx,cz,R,h,w:(i%2?1:-1)*q2(14,20)/R,a:r2()*6.28})}
   const dg=new THREE.BoxGeometry(.7,.16,.7),dr=[];for(const[x,z]of[[.45,.45],[.45,-.45],[-.45,.45],[-.45,-.45]]){const r=new THREE.CylinderGeometry(.24,.24,.03,10);r.translate(x,.1,z);dr.push(r)}dr.push(dg);
   const lg=new THREE.BoxGeometry(.22,.06,.22);lg.translate(0,-.1,0);const nd=low?12:30;
   drnI=[[mergeG(dr),dark],[lg,LED.g]].map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,nd);x.userData.dyn=1;x.frustumCulled=false;scene.add(x);return x});
   for(let i=0;i<nd;i++){const x=q2(-400,960),z=q2(-420,420);DRN.push({x,z,y:q2(24,46),tx:x,tz:z,v:q2(7,12),ph:r2()*6})}}


  /* ======== transport that runs on its own: eight bus lines, five metro lines, planes, ships, a harbour ferry, and traffic on the flyover and in the underpass ======== */
  const Z0=new THREE.Matrix4().makeScale(0,0,0),_xq=new THREE.Quaternion(),_xq2=new THREE.Quaternion(),_xv=V(),_xt=V();let PT=0;
  const yawPitchRoll=(q,yaw,pitch,roll)=>{q.setFromAxisAngle(Y,yaw);_xq2.setFromAxisAngle(ZAX,pitch);q.multiply(_xq2);if(roll){_xq2.setFromAxisAngle(XAX,roll);q.multiply(_xq2)}return q};
  const strip=(pos,uv,idx,A,B,C,D,u0,u1,v0,v1)=>{const b=pos.length/3;pos.push(...A,...B,...C,...D);uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(b,b+1,b+2,b,b+2,b+3)};
  const mkGeo=(pos,uv,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g};
  /* v26 metro trains: four-car sets on every line. They keep left, stop with their doors at the platform doors, wait their turn at
     the flat crossings and at the crossover before each end, and turn back at the ends. */
  let mtOn=true,MFREE=-1,PPLX=null;
  const MTR=[],MZ=MNET.map(()=>[]);
  MXS.forEach(X=>{const lk={o:null,x:1};MZ[X.a].push({lk,a:X.sa-6,b:X.sa+6,x:1});MZ[X.b].push({lk,a:X.sb-6,b:X.sb+6,x:1})});
  MNET.forEach((Ln,li)=>{const S0=Ln.S[0],E0=Ln.S[Ln.N-1];MZ[li].push({lk:{o:null},a:E0-150,b:Ln.L+60},{lk:{o:null},a:-60,b:S0+150})});
  const MDOOR=[-3.6,3.6],MI={};
  {const bodyM=M({color:'#e7eaec',roughness:.3,metalness:.35}),stripeM=M({color:'#ffffff',roughness:.4}),detM=M({color:'#2a2e31',roughness:.6,metalness:.4}),leafM=M({color:'#cfd3d6',roughness:.3,metalness:.4});
   const winT=tex(512,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1d2a31');gr.addColorStop(1,'#0e1418');g.fillStyle=gr;g.fillRect(0,0,w,h);
       for(let i=0;i<26;i++){const x=8+((i*97)%496),hh=18+(i*7)%10,c=['#3a3430','#2b2f36','#4a3a32','#24282c'][i%4];g.fillStyle=c;g.beginPath();g.arc(x,h-hh-4,5,0,7);g.fill();g.fillRect(x-7,h-hh+2,14,hh)}
       g.fillStyle='rgba(255,236,200,.08)';g.fillRect(0,4,w,6);g.fillStyle='#0b0f12';for(let x=0;x<w;x+=74)g.fillRect(x,0,4,h)},1,1);winT.wrapS=winT.wrapT=THREE.ClampToEdgeWrapping;
   const winE=tex(512,64,(g,w,h)=>{g.fillStyle='#ffe7c0';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=8+((i*97)%496),hh=18+(i*7)%10;g.fillStyle='#2a2420';g.beginPath();g.arc(x,h-hh-4,5,0,7);g.fill();g.fillRect(x-7,h-hh+2,14,hh)}
       g.fillStyle='#0b0f12';for(let x=0;x<w;x+=74)g.fillRect(x,0,4,h)},1,1);winE.wrapS=winE.wrapT=THREE.ClampToEdgeWrapping;
   const winM=M({map:winT,emissive:'#ffffff',emissiveMap:winE,emissiveIntensity:.02,roughness:.12,metalness:.5});winM.userData.lit=.9;NIGHT.push(winM);
   const sh=new THREE.Shape();sh.moveTo(-1.38,.55);sh.lineTo(1.38,.55);sh.lineTo(1.45,1.0);sh.lineTo(1.45,3.15);sh.quadraticCurveTo(1.43,3.72,.9,3.78);sh.lineTo(-.9,3.78);sh.quadraticCurveTo(-1.43,3.72,-1.45,3.15);sh.lineTo(-1.45,1.0);sh.closePath();
   const bg=new THREE.ExtrudeGeometry(sh,{depth:15,bevelEnabled:false,curveSegments:5});bg.rotateY(Math.PI/2);bg.translate(-7.5,0,0);
   const bx=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
   const det=[bx(14.4,.5,2.6,0,.45,0),bx(3,.3,1.5,-3.2,3.9,0),bx(2.2,.24,1.2,3.4,3.88,0)];for(const x of[-5.6,5.6]){det.push(bx(2.7,.55,2.35,x,.3,0));for(const k of[-.85,.85])for(const s of[-1,1]){const w=new THREE.CylinderGeometry(.42,.42,.12,12);w.rotateX(Math.PI/2);w.translate(x+k,.42,s*.72);det.push(w)}}
   for(const x of MDOOR)det.push(bx(1.34,2.16,2.94,x,1.73,0));
   const ndet=g=>{const k=g.index?g.toNonIndexed():g;if(k.attributes.uv)k.deleteAttribute('uv');return k};
   const nose=new THREE.Shape();nose.moveTo(0,.55);nose.lineTo(1.25,.55);nose.lineTo(1.7,1.25);nose.lineTo(1.62,2.05);nose.lineTo(0,2.05);nose.closePath();
   const ng=new THREE.ExtrudeGeometry(nose,{depth:2.84,bevelEnabled:false});ng.translate(0,0,-1.42);
   const top=new THREE.Shape();top.moveTo(0,2.05);top.lineTo(1.62,2.05);top.lineTo(.95,3.5);top.lineTo(0,3.76);top.closePath();const tg=new THREE.ExtrudeGeometry(top,{depth:2.7,bevelEnabled:false});tg.translate(0,0,-1.35);
   const lamp=mergeG([bx(.06,.16,.42,1.66,1.42,.88),bx(.06,.16,.42,1.66,1.42,-.88)].map(ndet));
   const nT=MNET.reduce((s,Ln,li)=>s+(low?[2,2,2,2,1]:[4,4,3,3,2])[li],0),nC=nT*4;
   const mk=(g,m,n,sh)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.dyn=1;x.frustumCulled=false;x.castShadow=!low&&!!sh;for(let i=0;i<n;i++)x.setMatrixAt(i,Z0);scene.add(x);return x};
   MI.body=mk(bg,bodyM,nC,1);MI.det=mk(mergeG(det.map(ndet)),detM,nC);MI.win=mk(bx(13.9,1.0,2.93,0,2.55,0),winM,nC);MI.stripe=mk(bx(15.02,.24,2.94,0,1.62,0),stripeM,nC);
   MI.leaf=mk(bx(.66,2.16,2.96,0,1.73,0),leafM,nC*4);MI.nose=mk(ng,bodyM,nT*2,1);MI.glass=mk(tg,vaultM,nT*2);MI.lamp=mk(lamp,new THREE.MeshBasicMaterial({color:'#ffffff'}),nT*2);
   let ti=0;MNET.forEach((Ln,li)=>{const n=(low?[2,2,2,2,1]:[4,4,3,3,2])[li],col=new THREE.Color(Ln.c);
     for(let j=0;j<n;j++){const si=1+Math.floor(j*(Ln.N-2)/n),d=j%2?-1:1;const tr={Ln,li,i:ti,d,s:Ln.S[si]+d*MTL/2,v:0,at:si,nx:si+d,dw:5+j*6,door:0,hid:true,lc:0};MTR.push(tr);
       for(let k=0;k<4;k++)MI.stripe.setColorAt(ti*4+k,col);MI.lamp.setColorAt(ti*2,new THREE.Color('#fff6e0'));MI.lamp.setColorAt(ti*2+1,new THREE.Color('#ff2a1a'));ti++}})}
  /* when the next train reaches a platform: distance at cruising speed plus a stop at every station on the way */
  function mtEta(li,si,dA){const Ln=MNET[li],N=Ln.N,E0=Ln.S[N-1],S0=Ln.S[0];let best=1e9;
    for(const tr of MTR){if(tr.Ln!==Ln)continue;if(tr.at===si&&tr.dw>0&&(tr.d===dA||si===0||si===N-1))return 0;
      const c=tr.s-tr.d*MTL/2,tgt=Ln.S[si];let dist,stops=0;
      if(tr.d===dA&&(tgt-c)*dA>-1){dist=(tgt-c)*dA;for(const s of Ln.S)if((s-c)*dA>1&&(tgt-s)*dA>1)stops++}
      else if(tr.d!==dA){const end=tr.d>0?E0:S0;dist=Math.abs(end-c)+Math.abs(end-tgt);stops=Ln.S.filter(s=>(s-c)*tr.d>1&&(end-s)*tr.d>1).length+Ln.S.filter(s=>(s-end)*dA>1&&(tgt-s)*dA>1).length+1}
      else continue;const t=dist/11+stops*20+(tr.dw>0?tr.dw:0);if(t<best)best=t}return best}
  const mtSide=(st,sd)=>{const Ln=MNET[st.li],N=Ln.N;return st.si===N-1?{dA:1,to:Ln.st[0][0]}:st.si===0?{dA:-1,to:Ln.st[N-1][0]}:{dA:sd,to:sd>0?Ln.st[N-1][0]:Ln.st[0][0]}};
  const _mq=new THREE.Quaternion(),_mv=V(),_mf=V();
  function mtStep(dt){const cx=cam.position.x,cz=cam.position.z,R2=(low?650:1000)**2;
    for(const tr of MTR){const Ln=tr.Ln,N=Ln.N;let d=tr.d;
      if(tr.dw>0){if(mtOn||tr.dw>2.6)tr.dw-=dt;tr.door=tr.dw>2.6||!mtOn?Math.min(1,tr.door+dt/1.4):Math.max(0,tr.door-dt/1.4);
        if(tr.dw<=2.6&&mtOn&&!tr.chime){tr.chime=1;{const hp=mtP(Ln,tr.s-d*MTL/2,d);if(Math.hypot(hp[0]-cx,hp[1]-cz)<70)beep(880,700,.4)}}
        if(tr.dw<=0&&tr.door<=0){tr.dw=0;tr.at=-1;tr.chime=0;mcDepart(tr)}else if(tr.dw<=0)tr.dw=.01}
      else{const stopS=Ln.S[tr.nx]+d*MTL/2,dist=(stopS-tr.s)*d;let lim=dist;
        for(const o of MTR)if(o!==tr&&o.Ln===Ln&&o.d===d){const g=((o.s-d*MTL)-tr.s)*d;if(g>-1&&g-22<lim)lim=g-22}
        /* a train takes a crossing or an end section only when it can clear it, together with any section it would still be standing in */
        const zl=MZ[tr.li];for(const Z of zl)if(Z.lk.o===tr){const ze=d>0?Z.b:Z.a;if(((tr.s-d*MTL)-ze)*d>0)Z.lk.o=null}
        for(const Z of zl){const zs=d>0?Z.a:Z.b,ze=d>0?Z.b:Z.a;if(Z.lk.o===tr)continue;
          const ahead=(zs-tr.s)*d;if(ahead<-.5||ahead>170)continue;if(dist+1<ahead)continue;
          const ch=[Z];for(const Z2 of zl)if(Z2!==Z){const s2=d>0?Z2.a:Z2.b;if((s2-zs)*d>0&&(s2-ze)*d<MTL+8)ch.push(Z2)}
          let free=ch.every(c=>!c.lk.o||c.lk.o===tr);
          if(free&&Z.x)for(const o of MTR)if(o!==tr&&o.Ln===Ln&&o.d===d){const g=((o.s-d*MTL)-tr.s)*d;if(g>0&&g<(ze-tr.s)*d+MTL+8){free=false;break}}
          if(free&&ahead<150)for(const c of ch)c.lk.o=tr;if(Z.lk.o!==tr)lim=Math.min(lim,ahead-8)}
        let vc=15.5;const tail=tr.s-d*MTL;for(const[a,b]of Ln.arcs){const ent=d>0?a:b,ext=d>0?b:a;if((tr.s-ent)*d>0&&(tail-ext)*d<0)vc=Math.min(vc,7.5);else{const dd=(ent-tr.s)*d;if(dd>0)vc=Math.min(vc,Math.sqrt(56+2.2*dd))}}
        const E0=Ln.S[N-1],S0=Ln.S[0];if(d>0&&tr.s>E0-150&&tail<E0-70||d<0&&tr.s<S0+150&&tail>S0+70)vc=Math.min(vc,9);
        const vt=Math.min(vc,Math.sqrt(2*1.2*Math.max(0,lim-.3)));tr.v=tr.v<vt?Math.min(vt,tr.v+.9*dt):Math.max(vt,tr.v-2.6*dt);tr.s+=tr.v*d*dt;
        if(dist-tr.v*dt<.4&&tr.v<1.2&&dist<=lim+.01){tr.s=stopS;tr.v=0;tr.at=tr.nx;if(tr.at===N-1&&d>0||tr.at===0&&d<0){tr.s-=d*MTL;tr.d=d=-d;tr.dw=26}else tr.dw=17;tr.nx=tr.at+d;tr.chime=0;mcArrive(tr)}}
      /* draw the train when it is near enough to see */
      const hx=Ln.at(tr.s);if((hx[0]-cx)**2+(hx[1]-cz)**2>R2){if(!tr.hid){tr.hid=true;for(let k=0;k<4;k++){const c=tr.i*4+k;for(const m of[MI.body,MI.det,MI.win,MI.stripe])m.setMatrixAt(c,Z0);for(let j=0;j<4;j++)MI.leaf.setMatrixAt(c*4+j,Z0)}
          for(const e of[0,1])for(const m of[MI.nose,MI.glass,MI.lamp])m.setMatrixAt(tr.i*2+e,Z0)}continue}
      tr.hid=false;for(let k=0;k<4;k++){const sc=tr.s-d*(k*MCAR+MCAR/2),A=mtP(Ln,sc+6,d),B=mtP(Ln,sc-6,d),fx=(A[0]-B[0])*d,fz=(A[1]-B[1])*d,fl=Math.hypot(fx,fz)||1,ux=fx/fl,uz=fz/fl,yaw=Math.atan2(-uz,ux);
        _mq.setFromAxisAngle(Y,yaw);const px=(A[0]+B[0])/2,pz=(A[1]+B[1])/2,c=tr.i*4+k;m4.compose(_mv.set(px,MDK,pz),_mq,one);for(const m of[MI.body,MI.det,MI.win,MI.stripe])m.setMatrixAt(c,m4);
        let j=0;for(const dx of MDOOR)for(const s of[-1,1]){const o=dx+s*(.33+tr.door*.64);m4.compose(_mv.set(px+ux*o,MDK,pz+uz*o),_mq,one);MI.leaf.setMatrixAt(c*4+j++,m4)}
        if(k===0||k===3){const e=k?1:0,sg=k?-1:1;_mf.set(px+ux*7.5*sg,MDK,pz+uz*7.5*sg);_mq.setFromAxisAngle(Y,k?yaw+Math.PI:yaw);m4.compose(_mf,_mq,one);for(const m of[MI.nose,MI.glass,MI.lamp])m.setMatrixAt(tr.i*2+e,m4)}}
      if(tr.lc!==d){tr.lc=d;MI.lamp.setColorAt(tr.i*2,_mc.set('#fff6e0'));MI.lamp.setColorAt(tr.i*2+1,_mc.set('#ff2a1a'));MI.lamp.instanceColor.needsUpdate=true}}
    for(const m of Object.values(MI))m.instanceMatrix.needsUpdate=true;mcStep(dt);}
  const _mc=new THREE.Color();
  /* people on the platforms: they wait at the doors, get on, get off and head for the stairs */
  const MCR={n:low?64:176,P:[],act:[],t:0,rnd:(()=>{let a=9871;return()=>{a=(a*1103515245+12345)&2147483647;return a/2147483647}})()};
  function mcInit(){if(MCR.im||!PPLX)return;const N=MCR.n,R=MCR.rnd,G1=new THREE.BufferGeometry();for(const k of['position','normal','color','aPC'])G1.setAttribute(k,PPLX.G0.attributes[k]);
    const bot=new Float32Array(N*3),skin=new Float32Array(N*3),ph=new Float32Array(N),sp=new Float32Array(N);MCR.mv=new THREE.InstancedBufferAttribute(new Float32Array(N),1);MCR.pose=new THREE.InstancedBufferAttribute(new Float32Array(N),1);
    const prop=new THREE.InstancedBufferAttribute(new Float32Array(N),1);MCR.mv.setUsage(THREE.DynamicDrawUsage);MCR.pose.setUsage(THREE.DynamicDrawUsage);
    const im=new THREE.InstancedMesh(G1,PPLX.mat,N);im.userData.dyn=1;im.frustumCulled=false;
    for(let i=0;i<N;i++){const pk=a=>a[Math.floor(R()*a.length)];_mc.set(pk(PBOT)).toArray(bot,i*3);_mc.set(pk(PSKIN)).toArray(skin,i*3);ph[i]=R()*6.28;sp[i]=1.3*4.6;
      prop.array[i]=(R()<.35?32:0)|(R()<.3?256:0);im.setColorAt(i,_mc.set(pk(PTOP)));im.setMatrixAt(i,Z0);MCR.P.push({i,st:0,S:null,sd:1,a:0,u:0,ta:0,tu:0,ry:0,w:0,ph:R()<.45})}
    G1.setAttribute('aBot',new THREE.InstancedBufferAttribute(bot,3));G1.setAttribute('aSkin',new THREE.InstancedBufferAttribute(skin,3));{const ps=new Float32Array(N*2);for(let i=0;i<N;i++){ps[i*2]=ph[i];ps[i*2+1]=sp[i]}G1.setAttribute('aPS',new THREE.InstancedBufferAttribute(ps,2))}
    G1.setAttribute('aMv',MCR.mv);G1.setAttribute('aPose',MCR.pose);G1.setAttribute('aProp',prop);scene.add(im);MCR.im=im}
  const MGAP=[-26.7,-19.5,-11.3,-4.1,4.1,11.3,19.5,26.7];
  const mcTower=(S,sd)=>{const T=S.T.find(t=>t.sd===sd)||S.T[0];if(!T)return 30*sd;const ax=(T.x-S.x)*S.tx+(T.z-S.z)*S.tz;return ax-Math.sign(ax)*6.2};
  const mcFree=()=>MCR.P.find(p=>p.st===0);
  function mcGo(p,S,sd,a,u,ta,tu,st){p.S=S;p.sd=sd;p.a=a;p.u=u;p.ta=ta;p.tu=tu;p.st=st}
  function mcArrive(tr){if(!MCR.im)return;const S=tr.Ln.ST[tr.at];if(!MCR.act.includes(S))return;const sd=tr.d,R=MCR.rnd,ta=mcTower(S,sd);
    const off=2+Math.floor(R()*4);for(let k=0;k<off;k++){const p=mcFree();if(!p)break;const g=MGAP[Math.floor(R()*8)];mcGo(p,S,sd,g,sd*3.7,ta+(R()-.5)*2,sd*(6.4+R()*.8),4);p.w=-(1.2+k*.6)}
    for(const p of MCR.P)if(p.S===S&&p.sd===sd&&p.st===1&&R()<.85){let g=MGAP[0];for(const q of MGAP)if(Math.abs(q-p.a)<Math.abs(g-p.a))g=q;p.ta=g;p.tu=sd*3.7;p.st=3;p.w=-(.8+R()*2.4);p.tr=tr}}
  function mcDepart(tr){for(const p of MCR.P)if(p.st===3&&p.tr===tr){p.st=2;p.ta=p.a;p.tu=p.sd*(4.8+MCR.rnd()*1.5)}}
  function mcStep(dt){if(!PPLX)return;mcInit();if(!MCR.im)return;const R=MCR.rnd,cx=cam.position.x,cz=cam.position.z;MCR.t-=dt;
    if(MCR.t<=0){MCR.t=1;const act=MSTA.map(S=>[S,Math.hypot(S.x-cx,S.z-cz)]).filter(o=>o[1]<(low?220:300)).sort((a,b)=>a[1]-b[1]).slice(0,low?2:4).map(o=>o[0]);
      for(const p of MCR.P)if(p.st&&!act.includes(p.S)){p.st=0;MCR.im.setMatrixAt(p.i,Z0)}MCR.act=act;
      const q=Math.floor(MCR.n/Math.max(1,act.length)/2*.72);
      for(const S of act)for(const sd of[-1,1]){const n=MCR.P.filter(p=>p.S===S&&p.sd===sd&&(p.st===1||p.st===2)).length;if(n>=q)continue;const p=mcFree();if(!p)break;
        const fresh=!S.seen;const ta=mcTower(S,sd),a=(R()-.5)*56,u=sd*(4.7+R()*2.2);if(fresh||n<q/3)mcGo(p,S,sd,a,u,a,u,1);else mcGo(p,S,sd,ta,sd*6.9,a,u,2)}
      for(const S of act)S.seen=true}
    let dirty=false;for(const p of MCR.P){if(!p.st)continue;const S=p.S;if(p.w<0){p.w+=dt;if(p.st===4){MCR.im.setMatrixAt(p.i,Z0);dirty=true;continue}}
      let mv=0;if(p.st>=2&&p.w>=0){const dA=p.ta-p.a,dU=p.tu-p.u,dl=Math.hypot(dA,dU);if(dl<.15){if(p.st===2)p.st=1;else{p.st=0;MCR.im.setMatrixAt(p.i,Z0);dirty=true;continue}}
        else{const k=Math.min(1,1.3*dt/dl);p.a+=dA*k;p.u+=dU*k;mv=1;p.ry=Math.atan2(S.tx*dA+S.lx*dU,S.tz*dA+S.lz*dU)}}
      if(!mv&&p.st===1)p.ry=Math.atan2(-p.sd*S.lx,-p.sd*S.lz)+(p.i%5-2)*.18;
      if(MCR.mv.array[p.i]!==mv){MCR.mv.array[p.i]=mv;MCR.mv.needsUpdate=true}const pose=!mv&&p.ph?3:0;if(MCR.pose.array[p.i]!==pose){MCR.pose.array[p.i]=pose;MCR.pose.needsUpdate=true}
      const[x,z]=stF(S,p.a,p.u);_mq.setFromAxisAngle(Y,p.ry);m4.compose(_mv.set(x,MPL,z),_mq,one);MCR.im.setMatrixAt(p.i,m4);dirty=true}
    if(dirty)MCR.im.instanceMatrix.needsUpdate=true}
  /* live departure boards over each platform of the stations nearest the camera */
  const MBD={pool:[],t:-9};
  function mbStep(t){if(t-MBD.t<1)return;MBD.t=t;if(!MBD.pool.length){for(let i=0;i<(low?2:4);i++){const c=document.createElement('canvas');c.width=512;c.height=160;const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
        const m=new THREE.MeshBasicMaterial({map:tx}),g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1),m),b=a.clone();a.position.z=.04;b.position.z=-.04;b.rotation.y=Math.PI;g.add(a,b,new THREE.Mesh(new THREE.BoxGeometry(3.3,1.08,.06),dark));g.visible=false;scene.add(g);MBD.pool.push({c,tx,g,k:null})}}
    const cx=cam.position.x,cz=cam.position.z,near=[];for(const S of MSTA){const dd=Math.hypot(S.x-cx,S.z-cz);if(dd<140)for(const sd of[-1,1])near.push([S,sd,dd])}near.sort((a,b)=>a[2]-b[2]);
    MBD.pool.forEach((P,i)=>{const o=near[i];if(!o){P.g.visible=false;P.k=null;return}const[S,sd]=o,Ln=MNET[S.li],k=S.li+'.'+S.si+'.'+sd;if(P.k!==k){P.k=k;const[x,z]=stF(S,0,sd*6.2);P.g.position.set(x,9.95,z);P.g.rotation.y=Math.atan2(-sd*S.lx,-sd*S.lz)}P.g.visible=true;
      const g=P.c.getContext('2d'),W=512,H=160,sx=mtSide(S,sd);g.fillStyle='#07090b';g.fillRect(0,0,W,H);g.fillStyle=Ln.c;g.fillRect(0,0,W,44);g.fillStyle='#fff';g.font=`700 24px ${FONT2}`;g.textBaseline='middle';g.textAlign='left';
      g.fillText(Ln.n+' · '+S.n,14,23);g.fillStyle='#ffb84a';g.font=`600 26px ${FONT2}`;g.fillText('To '+sx.to,14,82);g.textAlign='right';g.fillText(mtOn?etaTxt(mtEta(S.li,S.si,sx.dA)):'no service',W-14,82);
      g.textAlign='left';g.font=`500 20px ${FONT2}`;g.fillStyle='rgba(255,184,74,.7)';g.fillText('Stand clear of the doors · 4 credits a ride',14,130);P.tx.needsUpdate=true})}
  let GXR=null;const NG={walk:false,ride:null,dk:null,x:1e6,z:1e6,y:0},gx=()=>{if(!GXR)try{GXR=G}catch(e){return NG}return GXR};
  /* planes: four airliners on one timetable, parked at a gate, pushed back, taxied, airborne over the city and landing again */
  const PLN=[];{const B=[],Wn=[],A=[];const cyl=(r0,r1,l,seg=14)=>new THREE.CylinderGeometry(r0,r1,l,seg);
   const fu=cyl(2.1,2.1,30);fu.rotateZ(Math.PI/2);B.push(fu);const no=new THREE.SphereGeometry(2.1,14,10,0,Math.PI*2,0,Math.PI/2);no.rotateZ(-Math.PI/2);no.scale(2.1,1,1);no.translate(15,0,0);B.push(no);
   const tc=cyl(.5,2.1,10);tc.rotateZ(Math.PI/2);tc.translate(-20,.6,0);B.push(tc);const wi=new THREE.BoxGeometry(6.5,.45,36);wi.translate(-1,-.7,0);B.push(wi);const st=new THREE.BoxGeometry(3.6,.3,12);st.translate(-22.5,1.2,0);B.push(st);
   for(const s of[-1,1]){const e=cyl(1.1,1.1,4.6,12);e.rotateZ(Math.PI/2);e.translate(1.6,-1.95,s*7.5);B.push(e)}
   for(const[x,z]of[[11,0],[-2,2.6],[-2,-2.6]]){const l=cyl(.22,.22,2.5,6);l.translate(x,-3.05,z);B.push(l);const w=cyl(.55,.55,.6,10);w.rotateX(Math.PI/2);w.translate(x,-3.75,z);B.push(w)}
   const wn=new THREE.BoxGeometry(24,.42,4.27);wn.translate(1,.75,0);Wn.push(wn);const fn=new THREE.BoxGeometry(5.6,6.4,.4);fn.translate(-22.3,4.6,0);fn.applyMatrix4(new THREE.Matrix4().makeShear(0,0,0,-.35,0,0));A.push(fn);
   const bl=new THREE.BoxGeometry(31,.32,4.25);bl.translate(0,-.35,0);A.push(bl);
   const sh=g=>{const m=mergeG(g);m.translate(0,4.3,0);return m},n=4,pal=['#c2452d','#2a64c8','#17a865','#f3a614'].map(c=>new THREE.Color(c));
   PLN.I=[[sh(B),M({color:'#f4f3ef',roughness:.35,metalness:.2})],[sh(Wn),M({color:'#1f262c',roughness:.2})],[sh(A),M({color:'#ffffff',roughness:.4})]].map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.dyn=1;x.frustumCulled=false;x.castShadow=!low;scene.add(x);return x});
   for(let i=0;i<n;i++){PLN.I[2].setColorAt(i,pal[i]);PLN.push({i,g:AP.gates[i],tau:0,ph:'',x:0,y:0,z:0,yaw:0,code:'SC '+(204+i*37)})}
   const C=(a)=>new THREE.CatmullRomCurve3(a.map(([x,y,z])=>V(x,y,z)),false,'centripetal');
   for(const p of PLN){const g=p.g;p.cin=C([[430,0,780],[462,0,776],[476,0,758],[470,0,744],[452,0,740],[g+40,0,740],[g+14,0,734],[g,0,716],[g,0,690],[g,0,622]]);
     p.cpb=C([[g,0,622],[g,0,660],[g+4,0,688],[g+18,0,699],[g+30,0,700]]);p.cout=C([[g+30,0,700],[g-60,0,700],[-380,0,700],[-400,0,712],[-405,0,740],[-404,0,766],[-392,0,779],[-385,0,780]])}
   PLN.air=C([[525,51,780],[950,110,800],[1250,180,1050],[1000,240,1450],[200,260,1650],[-700,230,1550],[-1350,170,1250],[-1750,110,950],[-1650,80,790],[-1490,70,780]])}
  const ease=k=>k*k*(3-2*k);
  function planePose(p){const T=p.tau;let x,y=0,z=780,yaw=0,pitch=0,roll=0,cv=null,k=0,back=false;
    if(T<14){k=T/14;x=-1490+1120*k;y=70*(1-k)*(1-k*.25);pitch=.05;p.ph='land'}
    else if(T<34){k=(T-14)/20;x=-370+800*(1-(1-k)*(1-k));p.ph='roll'}
    else if(T<74){cv=p.cin;k=ease((T-34)/40);p.ph='taxi'}
    else if(T<118){cv=p.cin;k=1;p.ph='gate'}
    else if(T<136){cv=p.cpb;k=ease((T-118)/18);back=true;p.ph='push'}
    else if(T<186){cv=p.cout;k=ease((T-136)/50);p.ph='taxi'}
    else if(T<202){k=Math.min(1,(T-186)/6);x=-385+10*ease(k);p.ph='hold'}
    else if(T<220){k=(T-202)/18;x=-375+900*k*k;y=Math.max(0,x-100)*.12;pitch=y>0?.16:Math.max(0,(x-40)/60)*.12;p.ph='up'}
    else{k=(T-220)/80;const q=PLN.air.getPointAt(k),t=PLN.air.getTangentAt(k),t2=PLN.air.getTangentAt(Math.min(1,k+.01));x=q.x;y=q.y;z=q.z;yaw=Math.atan2(-t.z,t.x);pitch=Math.atan2(t.y,Math.hypot(t.x,t.z));
      let dy=Math.atan2(-t2.z,t2.x)-yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));roll=-Math.max(-.55,Math.min(.55,dy*9));p.ph='air'}
    if(cv){const q=cv.getPointAt(k),t=cv.getTangentAt(Math.min(.999,Math.max(.001,k)));x=q.x;z=q.z;yaw=back?Math.atan2(t.z,-t.x):Math.atan2(-t.z,t.x)}
    p.x=x;p.y=y;p.z=z;p.yaw=yaw;yawPitchRoll(q4,yaw,pitch,roll);m4.compose(_xv.set(x,y,z),q4,one);for(const m of PLN.I)m.setMatrixAt(p.i,m4)}
  /* ships: three container ships call at three berths in turn; the cranes work while a ship is alongside */
  const SHIPS=[];{const hullS=new THREE.Shape([[-72,-11],[52,-11],[74,0],[52,11],[-72,11]].map(([a,b])=>new THREE.Vector2(a,b))),mkH=(d)=>{const g=new THREE.ExtrudeGeometry(hullS,{depth:d,bevelEnabled:false});g.rotateX(-Math.PI/2);return g};
   const hl=mkH(4.6),hu=mkH(4.4);hu.translate(0,4.6,0);const redM=M({color:'#8c2a22',roughness:.7}),blkM=M({color:'#23292e',roughness:.6});
   const brg=[new THREE.BoxGeometry(11,15,20),new THREE.BoxGeometry(4,6,4)];brg[0].translate(-62,16.5,0);brg[1].translate(-66,27,0);const brM=mergeG(brg),wb=new THREE.BoxGeometry(11.2,1.2,20.2);wb.translate(-62,21.5,0);
   const pal=PORT.pal;
   PORT.berths.forEach((zb,i)=>{const grp=new THREE.Group();grp.userData.dyn=1;scene.add(grp);grp.add(new THREE.Mesh(hl,redM),new THREE.Mesh(hu,blkM),new THREE.Mesh(brM,whiteM),new THREE.Mesh(wb,dark));
     const L=[];for(let x=-50;x<=44;x+=12.8)for(let c=0;c<7;c++){const h=1+((x*3+c*5+i*7)%(low?2:3)+3)%(low?2:3);for(let t=0;t<h;t++)L.push([x,9+t*2.6,-7.56+c*2.52])}
     const ci=new THREE.InstancedMesh(PORT.cg,PORT.cm,L.length);L.forEach(([x,y,z],k)=>{m4.compose(_xv.set(x,y,z),q4.setFromAxisAngle(Y,Math.PI/2),one);ci.setMatrixAt(k,m4);ci.setColorAt(k,pal[(k*5+i*3+(k>>3))%pal.length])});grp.add(ci);
     for(const o of grp.children)o.castShadow=!low;
     const cv=new THREE.CatmullRomCurve3([V(2100,0,zb-520),V(1640,0,zb-320),V(1340,0,zb-130),V(1270,0,zb-40),V(1264,0,zb)],false,'centripetal');SHIPS.push({grp,cv,zb,i,on:false})})}
  const CRN=[];{const tg=new THREE.BoxGeometry(5,3,4);tg.translate(0,-1.5,0);const sg=new THREE.BoxGeometry(3,.8,13);const kg=new THREE.BoxGeometry(.12,1,.12);kg.translate(0,-.5,0);
   CRN.I=[[tg,dark],[sg,YLW],[kg,steel],[PORT.cg,PORT.cm]].map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,PORT.cranes.length);x.userData.dyn=1;x.frustumCulled=false;scene.add(x);return x});
   PORT.cranes.forEach((z,i)=>{CRN.push({z,i,b:Math.floor(i/2),ph:i*1.7});CRN.I[3].setColorAt(i,PORT.pal[(i*4+1)%PORT.pal.length])})}
  /* the harbour ferry: a round trip from its pier past the lighthouse */
  const FER={tau:0,dw:0,x:0,z:0,yaw:0};{const fs=new THREE.Shape([[-17,-4.6],[12,-4.6],[18,0],[12,4.6],[-17,4.6]].map(([a,b])=>new THREE.Vector2(a,b))),h=new THREE.ExtrudeGeometry(fs,{depth:3.4,bevelEnabled:false});h.rotateX(-Math.PI/2);
   const c=new THREE.BoxGeometry(22,2.6,7.4);c.translate(-2,4.7,0);const r=new THREE.BoxGeometry(24,.35,8.4);r.translate(-2,6.2,0);const gw=new THREE.BoxGeometry(22.2,1.2,7.6);gw.translate(-2,5,0);
   const grp=new THREE.Group();grp.userData.dyn=1;grp.add(new THREE.Mesh(h,whiteM),new THREE.Mesh(mergeG([c,r]),M({color:'#17a865',roughness:.5})),new THREE.Mesh(gw,M({color:'#1f262c',roughness:.2})));for(const o of grp.children)o.castShadow=!low;scene.add(grp);FER.grp=grp;
   FER.cv=new THREE.CatmullRomCurve3([[1262,300],[1330,236],[1392,140],[1442,62],[1500,84],[1514,124],[1488,44],[1408,26],[1352,112],[1300,226]].map(([x,z])=>V(x,0,z)),true,'centripetal')}
  const beamG=new THREE.Group();{const g=new THREE.CylinderGeometry(.6,10,150,14,1,true);g.translate(0,75,0);g.rotateZ(-Math.PI/2);const bm=new THREE.MeshBasicMaterial({color:'#fff1c4',transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
   for(const s of[0,Math.PI]){const k=new THREE.Mesh(g,bm);k.rotation.y=s;beamG.add(k)}beamG.position.set(1440,29.5,120);beamG.userData.dyn=1;beamG.userData.m=bm;scene.add(beamG)}
  /* cars on the flyover and in the underpass, kept to their own lanes */
  const XC=[];{const n=0,lay=[],tot=PATHS.length*n,cols=['#d9d6cf','#2b3f58','#8c1f24','#6d7a5e','#e8e6e0','#3a4a55','#b8892f','#c2452d'];
   XC.I=lay.map(l=>{const m=new THREE.InstancedMesh(l.g,l.m,tot);m.userData.dyn=1;m.frustumCulled=false;scene.add(m);return m});let k=0;
   PATHS.forEach((P,pi)=>{for(let j=0;j<n;j++){const dir=j%2?-1:1,f=(Math.floor(j/2)+.3)/Math.ceil(n/2),zz=dir>0?P.z0+(P.z1-P.z0)*f:P.z1-(P.z1-P.z0)*f;
     XC.push({c:0,x:0,z:0,y:0,hw:2.35,hd:1.02,co:1,si:0,r:2.6,npc:{hold:0},P,dir,zz,v:9,hid:0,i:k});lay.forEach((l,q)=>{if(l.paint)XC.I[q].setColorAt(k,new THREE.Color(cols[(k*3+pi)%cols.length]))});k++}})}
  function xcStep(dt){const g=gx();for(const c of XC){const P=c.P;
      if(c.hid>0){c.hid-=dt;if(c.hid<=0){c.dir=-c.dir;c.zz=c.dir>0?P.z0+.5:P.z1-.5;if(Math.hypot((g.walk?W.x:g.x)-(P.x+c.dir*2.5),(g.walk?W.z:g.z)-c.zz)<18)c.hid=1.5;else c.v=7}
        if(c.hid>0){for(const m of XC.I)m.setMatrixAt(c.i,Z0);c.x=1e6;continue}}
      let want=P===TUN?13:11;if(c.npc.hold>0){c.npc.hold-=dt;want=0;if(!g.walk&&(g.z-c.zz)*c.dir<0&&Math.abs(g.x-c.x)<2.6)c.npc.hold=0,want=P===TUN?13:11}
      if(!g.walk&&g.dk===P&&Math.sign(g.x-P.x)===c.dir){const a=(g.z-c.zz)*c.dir;if(a>0&&a<12)want=0}
      for(const o of XC)if(o!==c&&o.P===P&&o.dir===c.dir&&!(o.hid>0)){const a=(o.zz-c.zz)*c.dir;if(a>0&&a<11)want=0}
      c.v+=(want-c.v)*Math.min(1,dt*(want<c.v?4:1.2));c.zz+=c.v*dt*c.dir;
      if(c.dir>0&&c.zz>P.z1+1||c.dir<0&&c.zz<P.z0-1){c.hid=3+r2()*3;for(const m of XC.I)m.setMatrixAt(c.i,Z0);c.x=1e6;continue}
      const y=yAt(P,c.zz),sl=(yAt(P,c.zz+.6)-yAt(P,c.zz-.6))/1.2,yaw=c.dir>0?-Math.PI/2:Math.PI/2;
      c.x=P.x+c.dir*2.5;c.z=c.zz;c.y=y;c.co=Math.cos(yaw);c.si=Math.sin(yaw);yawPitchRoll(q4,yaw,Math.atan(sl*c.dir),0);m4.compose(_xv.set(c.x,y,c.z),q4,one);for(const m of XC.I)m.setMatrixAt(c.i,m4)}
    for(const m of XC.I)m.instanceMatrix.needsUpdate=true}
  function xStep(dt,t){PT+=dt;mtStep(dt);xcStep(dt);
    for(const p of PLN){p.tau=(PT+75*p.i)%300;planePose(p)}for(const m of PLN.I)m.instanceMatrix.needsUpdate=true;
    for(const s of SHIPS){const T=(PT+120*s.i)%360;let k,rev=false;if(T<120)k=1-(1-T/120)**2;else if(T<220)k=1;else if(T<330){k=1-((T-220)/110)**2;rev=true}else k=0;
      const q=s.cv.getPointAt(k),tn=s.cv.getTangentAt(Math.max(.002,Math.min(.998,k)));s.grp.position.set(q.x,-5.9+.12*Math.sin(t*.6+s.i),q.z);s.grp.rotation.y=Math.atan2(-tn.z,tn.x);s.on=T>=118&&T<222;s.grp.visible=T<345}
    CRN.forEach(c=>{const on=SHIPS[c.b].on,x=on?1268+20*Math.sin(t*.22+c.ph):1226,y=on?24+11*Math.sin(t*.35+c.ph*1.3):36;
      m4.makeTranslation(x,43,c.z);CRN.I[0].setMatrixAt(c.i,m4);m4.makeTranslation(x,y,c.z);CRN.I[1].setMatrixAt(c.i,m4);m4.makeTranslation(x,y-3.1,c.z);CRN.I[3].setMatrixAt(c.i,on&&Math.sin(t*.22+c.ph)>0?m4:Z0);
      m4.compose(_xv.set(x,41.5,c.z),_xq.identity(),_xt.set(1,41.5-y,1));CRN.I[2].setMatrixAt(c.i,m4)});for(const m of CRN.I)m.instanceMatrix.needsUpdate=true;
    {FER.tau=PT%105;let k;if(FER.tau<25){k=0;FER.dw=1}else{k=ease((FER.tau-25)/80);FER.dw=0}const q=FER.cv.getPointAt(k%1),tn=FER.cv.getTangentAt(k%1);FER.x=q.x;FER.z=q.z;FER.yaw=Math.atan2(-tn.z,tn.x);
     FER.grp.position.set(q.x,-2.9+.1*Math.sin(t*.9),q.z);FER.grp.rotation.y=FER.yaw}
    beamG.rotation.y=t*.9;beamG.userData.m.opacity=.32*dayK;beamG.visible=dayK>.05}
  /* your rides on all of it: wait at a stop, board, ride, step off */
  /* when the next bus of a line reaches a stop: distance along the loop at cruising speed, plus a dwell at each stop on the way */
  function busEta(li,si){let best=1e9;for(const n of NPC){if(!n.bus||n.off||n.line!==li)continue;if(n.dw>0&&n.at===si)return 0;const s=n.S.find(o=>o.si===si);if(!s)continue;
      const f=(s.u-n.u+1)%1;let k=0;for(const o of n.S)if(o.si!==si&&(o.u-n.u+1)%1<f)k++;const t=f*n.L/6.2+k*13+(n.dw>0?n.dw:0);if(t<best)best=t}return best}
  /* live arrival boards: the stops nearest the camera get a lit board with the next bus of each line, redrawn every second */
  const BSL={pool:[],t:-9};
  function bsStep(t){if(t-BSL.t<1)return;BSL.t=t;if(!BSL.pool.length){for(let i=0;i<(low?2:4);i++){const c=document.createElement('canvas');c.width=512;c.height=176;const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
        const m=new THREE.MeshBasicMaterial({map:tx}),g=new THREE.Group(),a=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.55),m),b=a.clone();a.position.z=.052;b.position.z=-.052;b.rotation.y=Math.PI;g.add(a,b);g.visible=false;scene.add(g);BSL.pool.push({c,tx,g,B:null})}}
    const cx=cam.position.x,cz=cam.position.z,near=BSTOP.map(B=>[B,Math.hypot(B.x-cx,B.z-cz)]).filter(o=>o[1]<110).sort((a,b)=>a[1]-b[1]).slice(0,BSL.pool.length).map(o=>o[0]);
    BSL.pool.forEach((P,i)=>{const B=near[i];if(!B){P.g.visible=false;P.B=null;return}if(P.B!==B){P.B=B;const p=bsP(B,.9,6.55);P.g.position.set(p.x,2.32,p.z);P.g.rotation.y=Math.atan2(-B.lx,-B.lz)}P.g.visible=true;
      const g=P.c.getContext('2d'),W=512,H=176;g.fillStyle='#090c0e';g.fillRect(0,0,W,H);g.fillStyle=BSV.BR;g.fillRect(0,0,W,40);g.fillStyle='#fff';g.font=`700 24px ${FONT2}`;g.textBaseline='middle';g.textAlign='left';
      g.fillText(B.n.length>26?B.n.slice(0,25)+'…':B.n,14,21);const rows=B.T.lines.slice(0,3);rows.forEach((q,k)=>{const y=66+k*40,L=BUSL[q.L];g.fillStyle=L.c;g.fillRect(14,y-13,26,26);g.fillStyle='#ffb84a';g.font=`600 24px ${FONT2}`;g.textAlign='left';g.fillText(L.n,52,y);
        g.textAlign='right';g.fillText(busOn?etaTxt(busEta(q.L,q.si)):'no service',W-14,y)});P.tx.needsUpdate=true})}
  const etaTxt=t=>t>=1e8?'not running':t<1?'boarding':t<35?'due':Math.ceil(t/60)+' min';
  const KN={bus:'City bus',metro:'Metro',fly:'City Airport',ferry:'Harbour ferry'},FARE={bus:2,metro:4,ferry:12,fly:80};
  const txLabel=T=>T.k==='bus'?(T.lines.length>1?`Take the next bus at ${T.n} (${FARE.bus} credits)`:`Take the ${BUSL[T.lines[0].L].n}, run by ${BOPS[BUSL[T.lines[0].L].op].n}, at ${T.n} (${FARE.bus} credits)`):T.k==='metro'?`Take the ${MNET[T.L].n} towards ${mtSide(T.st,T.sd).to} at ${T.n} (${PT<MFREE?'free change':FARE.metro+' credits'})`:T.k==='fly'?`Fly over the city (${FARE.fly} credits)`:`Take the harbour ferry (${FARE.ferry} credits)`;
  function txStart(T){TXC.on=false;if(v4CH.on||wanted())return'wanted';if(T.k==='bus'&&!busOn||T.k==='metro'&&!mtOn)return'off';const f=T.k==='metro'&&PT<MFREE?0:FARE[T.k];if(STATS.cr<f)return'cash';G.ride={k:T.k,L:T.L,si:T.si,T,tr:null,off:false,f};AV.visible=true;return'wait'}
  function txOff(T,msg){W.x=T.x;W.z=T.z;W.sp=0;G.ride=null;AV.visible=true;if(msg)flash=msg;crowdHere(W.x,W.z)}
  const txPay=R=>{cev('ride',{k:R.k});STATS.cr-=ecoO('ride_'+(R.k||'x'),R.f);saveStats();AV.visible=false;TXC.on=false};
  function txStep(R){const k=R.k;
    if(k==='bus'){if(!R.tr){for(const n of NPC)if(n.bus&&!n.off&&n.dw>0&&R.T.lines.some(q=>q.L===n.line&&q.si===n.at)){R.tr=n;R.L=n.line;R.b=n.at;txPay(R);break}return}const Ln=BUSL[R.L];
      const n=R.tr;if(n.off){txOff({x:n.p.x+Math.sin(n.ry)*4,z:n.p.z+Math.cos(n.ry)*4},'The buses stopped, so you got off');return}W.x=n.p.x;W.z=n.p.z;W.h=n.ry;
      if(n.dw>0&&n.at!==R.b&&R.off){txOff(TXS.find(t=>t.k==='bus'&&t.lines.some(q=>q.L===R.L&&q.si===n.at))||{x:n.p.x,z:n.p.z},'Off at '+Ln.S[n.at].n);return}if(n.dw<=0)R.b=-1;return}
    if(k==='metro'){const T=R.T;
      if(!R.tr){if(!mtOn){txOff(T,'The metro stopped, so you left the platform');return}const N=MNET[T.L].N;
        for(const tr of MTR)if(tr.li===T.L&&tr.dw>2.6&&tr.at===T.si&&(T.si===0||T.si===N-1||tr.d===T.sd)){R.tr=tr;R.b=T.si;txPay(R);break}return}
      const tr=R.tr,Ln=tr.Ln,N=Ln.N,c=mtP(Ln,tr.s-tr.d*MCAR*1.5,tr.d);W.x=c[0];W.z=c[1];W.h=Math.atan2(-c[3]*tr.d,c[2]*tr.d);
      if(tr.dw>0&&tr.at>=0&&tr.at!==R.b&&(R.off||tr.at===0||tr.at===N-1||!mtOn)){const S=Ln.ST[tr.at],T2=S.T.find(t=>t.sd===tr.d)||S.T[0];MFREE=PT+600;
        const ch=MSTA.filter(o=>o.li!==tr.li&&Math.hypot(o.x-S.x,o.z-S.z)<160).map(o=>MNET[o.li].n+(o.n===S.n?'':' at '+o.n));
        const msg='Off at '+S.n+(ch.length?' · change for the '+ch.join(' or the ')+', free for 10 minutes':'');
        if(T2)txOff(T2,msg);else{const[x,z]=stF(S,40,9);txOff({x,z},msg)}return}if(tr.dw<=0)R.b=-1;return}
    if(k==='fly'){if(!R.tr){for(const p of PLN)if(p.ph==='gate'&&p.tau<114){R.tr=p;txPay(R);break}return}const p=R.tr;W.x=p.x;W.z=p.z;if(p.ph==='air')R.air=true;
      if(R.air&&p.ph==='gate'){txOff(TXS.find(t=>t.k==='fly'),'Flight '+p.code+' is back at City Airport');return}return}
    if(k==='ferry'){if(!R.tr){if(FER.dw>0&&FER.tau<21){R.tr=FER;txPay(R)}return}W.x=FER.x;W.z=FER.z;if(!FER.dw)R.sail=true;if(R.sail&&FER.dw>0)txOff(TXS.find(t=>t.k==='ferry'),'The ferry is back at its pier');return}}
  function txText(R){const T=R.T;
    if(R.k==='bus'){if(!R.tr)return'Waiting at '+T.n+' · '+T.lines.map(q=>BUSL[q.L].n+' '+etaTxt(busEta(q.L,q.si))).join(' · ');const Ln=BUSL[R.L];const n=R.tr,nx=n.S[n.dw>0?(n.nsi+1)%n.S.length:n.nsi];return'Riding the '+Ln.n+' with '+BOPS[Ln.op].n+' · next stop '+nx.n+(R.off?' · getting off':'')}
    if(R.k==='metro'){const T=R.T,Ln=MNET[T.L],sx=mtSide(T.st,T.sd);if(!R.tr)return'Waiting for the '+Ln.n+' towards '+sx.to+' · '+(mtOn?etaTxt(mtEta(T.L,T.si,sx.dA)):'no service');
      const tr=R.tr,L2=tr.Ln,nx=L2.ST[Math.max(0,Math.min(L2.N-1,tr.nx))];return'Riding the '+L2.n+' towards '+(tr.d>0?L2.st[L2.N-1][0]:L2.st[0][0])+' · next stop '+nx.n+(R.off?' · getting off':'')}
    if(R.k==='fly'){if(!R.tr)return'Waiting at the gate for the next flight';const p=R.tr;return'Riding flight '+p.code+' · '+(p.ph==='air'?'over the city':p.ph==='up'?'taking off':p.ph==='land'||p.ph==='roll'?'landing':p.ph==='gate'?'at the gate':'taxiing')}
    return R.tr?'Riding the harbour ferry · round trip past the lighthouse':'Waiting on the pier for the harbour ferry'}
  const txAct=R=>!R.tr?'Leave the platform':R.k==='fly'?'Skip to landing':R.k==='ferry'?'':R.off?'':'Get off at the next stop';
  const TXC={on:false};
  function txCam(dt){const R=G.ride,k=R.k;
    if(k==='metro'){const T=R.T;
      if(!R.tr){const S=T.st,sd=T.sd,[px,pz]=stF(S,sd*33,sd*6.6),[lx,lz]=stF(S,-sd*24,sd*2.4);cTP.set(px,MPL+1.75,pz);cTL.set(lx,MPL+1.2,lz)}
      else{const tr=R.tr,Ln=tr.Ln,d=tr.d,a=mtP(Ln,tr.s-d*(MTL+16),d),b=mtP(Ln,tr.s+d*22,d),sx=a[3]*d*3.2,sz=-a[2]*d*3.2;cTP.set(a[0]+sx,MDK+8.2,a[1]+sz);cTL.set(b[0],MDK+2.6,b[1])}
      if(!TXC.on){P.copy(cTP);L.copy(cTL);TXC.on=true}else{const k2=Math.min(1,dt*2.4);P.lerp(cTP,k2);L.lerp(cTL,k2)}return}
    let x,y,z,fx,fz,back,up;if(k==='bus'){const n=R.tr;x=n.p.x;z=n.p.z;y=0;fx=Math.cos(n.ry);fz=-Math.sin(n.ry);back=15;up=6.5}
    else if(k==='fly'){const p=R.tr;x=p.x;y=p.y;z=p.z;fx=Math.cos(p.yaw);fz=-Math.sin(p.yaw);back=p.ph==='air'?62:48;up=p.ph==='air'?16:12}
    else{x=FER.x;z=FER.z;y=0;fx=Math.cos(FER.yaw);fz=-Math.sin(FER.yaw);back=30;up=10}
    cTP.set(x-fx*back,y+up,z-fz*back);cTL.set(x+fx*12,y+(k==='fly'?5:2),z+fz*12);if(!TXC.on){P.copy(cTP);L.copy(cTL);TXC.on=true}else{const a=Math.min(1,dt*2.2);P.lerp(cTP,a);L.lerp(cTL,a)}}
  /* the flyover and the underpass for you: your car follows the deck, walls keep you on it */
  function pathC(){if(G.walk)return;if(G.dk&&Math.hypot(G.x-G.px,G.z-G.pz)>8){G.dk=null;G.y=0}G.px=G.x;G.pz=G.z;if(!G.dk){for(const P of PATHS){if(Math.abs(G.x-P.x)>=P.hw-1)continue;if((G.z>=P.z0-1&&G.z<=P.z0+12)||(G.z>=P.z1-12&&G.z<=P.z1+1)){if(Math.abs(yAt(P,G.z))<=1.2){G.dk=P;break}}}if(!G.dk){G.y=0;return}}
    const P=G.dk;if(G.z<P.z0-.5||G.z>P.z1+.5||Math.abs(G.x-P.x)>P.hw+1){G.dk=null;G.y=0;return}
    G.y=yAt(P,G.z);const lim=P.hw-1.3,dx=G.x-P.x;if(Math.abs(dx)>lim){G.x=P.x+Math.sign(dx)*lim;if(G.vx*Math.sign(dx)>0)G.vx*=-.2}}
  function noGo(o){if(Math.abs(o.x-340)<6.6&&((o.z>298&&o.z<342)||(o.z>444&&o.z<484)))o.x=340+(o.x<340?-6.6:6.6);if(Math.abs(o.x+100)<6.6&&o.z>499&&o.z<969)o.x=-100+(o.x<-100?-6.6:6.6)}

  /* everything that moves on its own, in story and in play */
  const _e=new THREE.Euler(),ZAX=V(0,0,1),XAX=V(1,0,0),_sc=V(),_qb=new THREE.Quaternion();let dayK=0;
  function cityStep(dt,t){
    if(TREES)TREES.step(dt);
    wheel.rotation.z=t*.045;for(let i=0;i<16;i++){const c=wheel.cabins[i],a=i/16*Math.PI*2;c.position.set(Math.cos(a)*27,Math.sin(a)*27-1.8,0);c.rotation.z=-wheel.rotation.z}
    globe.rotation.y=t*.25;
    for(let i=0;i<ROT.length;i++){const r=ROT[i];r.a+=dt*r.v;q4.setFromAxisAngle(ZAX,r.a);m4.compose(_v.set(r.x,62.8,r.z),q4,one);rotI.setMatrixAt(i,m4)}rotI.instanceMatrix.needsUpdate=true;
    for(const s of STEAM){const u=s.userData;u.k=(u.k+dt*.045)%1;const k=u.k;s.position.set(u.x+k*8,46+k*44,u.z+k*3);s.scale.setScalar(12+k*34);s.material.opacity=.3*Math.sin(k*Math.PI)*(1-dayK*.6)}
    for(const tr of TRAINS){if(!mgOn){tr.v=Math.max(0,tr.v-3*dt);tr.s+=tr.v*dt;continue}const st=MST[tr.nx],d=((st.s-tr.s)%MGL+MGL)%MGL;
      if(tr.dw>0){tr.dw-=dt;if(tr.dw<=0)tr.nx=(tr.nx+1)%MST.length}
      else{const vm=Math.min(22,Math.sqrt(2*1.2*Math.max(0,d-.3)));tr.v+=Math.max(-2.6*dt,Math.min(1.5*dt,vm-tr.v));tr.s+=tr.v*dt;if(d<.6&&tr.v<1){tr.v=0;tr.s=st.s;tr.dw=8}}}
    TRAINS.forEach((tr,j)=>{for(let k=0;k<3;k++){const[x,z,tx,tz]=mgAt(tr.s-k*18.6);q4.setFromAxisAngle(Y,Math.atan2(-tz,tx));m4.compose(_v.set(x,14.4,z),q4,one);for(const m of[trBody,trWin,trLed])m.setMatrixAt(j*3+k,m4)}});
    for(const m of[trBody,trWin,trLed])m.instanceMatrix.needsUpdate=true;
    BOATS.forEach((b,i)=>{if(b.m){b.z+=b.v*dt;if(b.z>445)b.z=-445;if(b.z<-445)b.z=445}q4.setFromAxisAngle(Y,b.m?(b.v>0?-Math.PI/2:Math.PI/2):0);m4.compose(_v.set(b.x,-1.7+.08*Math.sin(t*1.3+i),b.z),q4,_sc.set(b.s,b.s,b.s));boatHull.setMatrixAt(i,m4);boatTop.setMatrixAt(i,m4)});
    boatHull.instanceMatrix.needsUpdate=boatTop.instanceMatrix.needsUpdate=true;
    for(const r of HUBR){r.ic.rotation.y=t*.8;r.ic.position.y=9+.35*Math.sin(t*1.6+r.h.i);r.rg.material.opacity=.5+.3*Math.sin(t*2.4+r.h.i)}
    SKY.forEach((s,i)=>{s.a+=s.w*dt;const x=s.cx+Math.cos(s.a)*s.R,z=s.cz+Math.sin(s.a)*s.R,y=s.h+4*Math.sin(t*.3+i),hx=-Math.sin(s.a)*Math.sign(s.w),hz=Math.cos(s.a)*Math.sign(s.w);
      _e.set(0,Math.atan2(-hz,hx),.0);q4.setFromEuler(_e);_qb.setFromAxisAngle(XAX,-.12*Math.sign(s.w));q4.multiply(_qb);m4.compose(_v.set(x,y,z),q4,one);for(const m of taxI)m.setMatrixAt(i,m4)});
    for(const m of taxI)m.instanceMatrix.needsUpdate=true;
    DRN.forEach((d,i)=>{const dx=d.tx-d.x,dz=d.tz-d.z,l=Math.hypot(dx,dz);if(l<3){d.tx=Math.max(-440,Math.min(990,d.x+q2(-220,220)));d.tz=Math.max(-430,Math.min(430,d.z+q2(-220,220)))}else{d.x+=dx/l*d.v*dt;d.z+=dz/l*d.v*dt}
      q4.setFromAxisAngle(Y,Math.atan2(-dz,dx));m4.compose(_v.set(d.x,d.y+.5*Math.sin(t*2+d.ph),d.z),q4,one);for(const m of drnI)m.setMatrixAt(i,m4)});
    for(const m of drnI)m.instanceMatrix.needsUpdate=true;
    pplU.value=t;simPeople(dt,ppos);rbStep(dt);sigStep(dt);cityLife(dt,t);xStep(dt,t)}
  /* ---------- the living city: a street graph for walkers, people with jobs and daily routines, traffic signals, weather ---------- */
  const CLK={h:10,sp:30,run:false,tm:0};
  const DIST=[['Tech Park',220,580,-400,-160,'#cdd3dc'],['Downtown',220,580,-160,48,'#d5cdc4'],['Medical',100,220,-280,-45,'#dbe1e3'],['Central Station',100,220,-45,48,'#d5cdc4'],
    ['Central Park',220,460,48,280,'#b5cc95'],['Garden Terraces',100,580,280,400,'#cfd8bd'],['Garden Terraces',460,580,48,280,'#cfd8bd'],['Garden Terraces',100,220,48,280,'#cfd8bd'],
    ['Arts Quarter',-420,-70,-280,-45,'#e0d2c6'],['Innovation Campus',-70,100,-400,-45,'#d3dad6'],['Old Town',-420,-70,-400,-280,'#d9c5b8'],['Knowledge Quarter',-70,100,-45,160,'#e6dcc2'],
    ['Garden Village',-440,100,160,320,'#cfd8bd'],['Arena',-325,-175,-8,108,'#cbd4c5'],['Energy Coast',740,1000,-400,400,'#d6dcc8'],['Riverside',580,615,-450,450,'#d8d4cb'],['City Airport',-440,580,486,1000,'#dcd6c6'],['Sea Port',1000,1250,-450,450,'#cdd5d6']];
  const distAt=(x,z)=>{for(const d of DIST)if(x>=d[1]&&x<=d[2]&&z>=d[3]&&z<=d[4])return d[0];return'the city'};
  let s3=11;const r3=()=>(s3=(s3*16807)%2147483647)/2147483647,q3=(a,b)=>a+(b-a)*r3(),pk3=a=>a[(r3()*a.length)|0];
  const colAt=(x,z,r)=>{for(const o of COL)if(Math.abs(o.x-x)<o.r+r+1&&Math.abs(o.z-z)<o.r+r+1&&hit(o,x,z,r))return true;return false};
  const onRoad=(x,z,m)=>TR.some(s=>segD(x,z,s)<m);

  /* walkers' graph: every junction, every street end and the lane past the library */
  const PN=[],PE=[];
  /* the library lane, sampled every 10 m, with a node wherever it crosses a street so walkers meet a crossing there */
  const RX=[],RWK=(()=>{const L=road.getLength(),n=Math.max(2,Math.round(L/10)),o=[];for(let i=0;i<=n;i++){const p=road.getPointAt(i/n);o.push([p.x,p.z])}o[0]=[RP[0].x,RP[0].z];o[n]=[RP[RP.length-1].x,RP[RP.length-1].z];
    const hs=o.map(()=>[]),add=(i,t,p)=>{if(RX.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1))return;p.x=1;hs[i].push([t,p]);RX.push(p)};
    for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i],ex=b[0]-a[0],ez=b[1]-a[1],L2=ex*ex+ez*ez;for(const s of TR){const fx=s[2]-s[0],fz=s[3]-s[1],dn=ex*fz-ez*fx;
        for(const e of[[s[0],s[1]],[s[2],s[3]]]){const t=((e[0]-a[0])*ex+(e[1]-a[1])*ez)/L2;if(t<=0||t>=1)continue;if(Math.hypot(a[0]+ex*t-e[0],a[1]+ez*t-e[1])<3&&Math.hypot(e[0]-o[0][0],e[1]-o[0][1])>1&&Math.hypot(e[0]-o[n][0],e[1]-o[n][1])>1)add(i,t,[e[0],e[1]])}
        if(Math.abs(dn)<1e-9)continue;const t=((s[0]-a[0])*fz-(s[1]-a[1])*fx)/dn,u=((s[0]-a[0])*ez-(s[1]-a[1])*ex)/dn;if(t>.02&&t<.98&&u>.02&&u<.98)add(i,t,[a[0]+ex*t,a[1]+ez*t])}}
    const out=[];for(let i=0;i<o.length;i++){hs[i].sort((p,q)=>p[0]-q[0]);for(const[,p]of hs[i])out.push(p);out.push(o[i])}
    return out.filter((p,i)=>p.x||i===0||i===out.length-1||!out.some(q=>q.x&&Math.hypot(q[0]-p[0],q[1]-p[1])<4))})();
  const pnAt=(x,z)=>{for(let i=0;i<PN.length;i++)if(Math.abs(PN[i].x-x)<.7&&Math.abs(PN[i].z-z)<.7)return i;PN.push({x,z,e:[]});return PN.length-1};
  const pedge=(a,b,w)=>{if(a===b)return;const A=PN[a],B=PN[b],L=Math.hypot(B.x-A.x,B.z-A.z);if(L<1)return;const k=PE.length;PE.push({a,b,L,w,tx:(B.x-A.x)/L,tz:(B.z-A.z)/L});A.e.push([b,k]);B.e.push([a,k])};
  {const P0=[...JN.map(j=>[j.x,j.z]),...TR.flatMap(([a,b,c,d])=>[[a,b],[c,d]]),[RP[RP.length-1].x,RP[RP.length-1].z],...RX];
   for(const s of TR){const[a,b,c,d]=s,L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L;const on=P0.filter(([x,z])=>segD(x,z,s)<.7).map(([x,z])=>[(x-a)*tx+(z-b)*tz,pnAt(x,z)]).sort((p,q)=>p[0]-q[0]);
     for(let i=1;i<on.length;i++)pedge(on[i-1][1],on[i][1],6.9)}
   for(let i=1;i<RWK.length;i++)pedge(pnAt(RWK[i-1][0],RWK[i-1][1]),pnAt(RWK[i][0],RWK[i][1]),4.8)}
  /* walkers keep to the pavements and cross only at crossings. Every node gets a slot at the end of each pavement, two per street end;
     slots join along a pavement, round a corner, or across the road at a crossing. Junction crossings are zebras with green-man signals. */
  const PS=[],PX=[],PG=[];XA=[];
  const RDS=[...TR.map(([a,b,c,d])=>[a,b,c,d,5.1]),...RWK.slice(1).map((p,i)=>[RWK[i][0],RWK[i][1],p[0],p[1],3.6])];
  const ssd=(ax,az,bx,bz,r)=>{const o=(px,pz,qx,qz,sx,sz)=>(qx-px)*(sz-pz)-(qz-pz)*(sx-px);const d1=o(ax,az,bx,bz,r[0],r[1]),d2=o(ax,az,bx,bz,r[2],r[3]),d3=o(r[0],r[1],r[2],r[3],ax,az),d4=o(r[0],r[1],r[2],r[3],bx,bz);
    if(d1*d2<0&&d3*d4<0)return 0;return Math.min(segD(r[0],r[1],[ax,az,bx,bz]),segD(r[2],r[3],[ax,az,bx,bz]),segD(ax,az,r),segD(bx,bz,r))};
  function crossRoad(ax,az,bx,bz,sh=0){for(const r of RDS){const h=r[4]-sh;if(Math.max(ax,bx)<Math.min(r[0],r[2])-h||Math.min(ax,bx)>Math.max(r[0],r[2])+h||Math.max(az,bz)<Math.min(r[1],r[3])-h||Math.min(az,bz)>Math.max(r[1],r[3])+h)continue;if(ssd(ax,az,bx,bz,r)<h)return true}return false}
  {for(let i=0;i<PN.length;i++){const N=PN[i];const ar=N.e.map(([nb,k])=>{const E=PE[k],f=E.a===i?1:-1;return{k,nb,tx:E.tx*f,tz:E.tz*f,w:E.w,L:E.L}}).sort((p,q)=>Math.atan2(p.tz,p.tx)-Math.atan2(q.tz,q.tx));
     const d=ar.length;N.ty=d>=3?'J':d===2?(ar[0].tx*ar[1].tx+ar[0].tz*ar[1].tz<-.97?'line':'bend'):'end';N.ar=ar;
     const mw=Math.max(...ar.map(r=>r.w));for(const r of ar)r.m=N.ty==='J'?(mw>6.5?7.75:6.2):N.ty==='bend'?mw:N.ty==='end'?1.5:0}
   for(let k=0;k<PE.length;k++){const E=PE[k],ra=PN[E.a].ar.find(r=>r.k===k),rb=PN[E.b].ar.find(r=>r.k===k),t=ra.m+rb.m;if(t>E.L*.9){ra.m*=E.L*.9/t;rb.m*=E.L*.9/t}}
   for(let i=0;i<PN.length;i++){const N=PN[i];for(const r of N.ar){const m=r.m;r.sl={};
       for(const s of[1,-1]){const id=PS.length;PS.push({id,n:i,r,s,x:N.x+r.tx*m+r.tz*s*r.w,z:N.z+r.tz*m-r.tx*s*r.w,g:[]});r.sl[s]=id}}}
   const link=(a,b,c,k,ref)=>{PS[a].g.push([b,c,k,ref]);PS[b].g.push([a,c,k,ref])},dst=(a,b)=>Math.hypot(PS[a].x-PS[b].x,PS[a].z-PS[b].z);
   for(let k=0;k<PE.length;k++){const E=PE[k],ra=PN[E.a].ar.find(r=>r.k===k),rb=PN[E.b].ar.find(r=>r.k===k);
     for(const s of[1,-1]){const a=ra.sl[s],b=rb.sl[-s];link(a,b,dst(a,b),0,null);PG.push({a,b,ax:PS[a].x,az:PS[a].z,bx:PS[b].x,bz:PS[b].z})}}
   for(let i=0;i<PN.length;i++){const N=PN[i],ar=N.ar,d=ar.length;
     if(d>=2)for(let q=0;q<d;q++){const A=ar[q],B=ar[(q+1)%d],C={n:i,A,B},p=cornerPt(C,0),a=A.sl[-1],b=B.sl[1];link(a,b,Math.hypot(PS[a].x-p[0],PS[a].z-p[1])+Math.hypot(PS[b].x-p[0],PS[b].z-p[1]),1,C)}
     if(N.ty!=='line')for(const r of ar){const hw=r.w>6.5?5:3.5,X={n:i,x:N.x+r.tx*r.m,z:N.z+r.tz*r.m,tx:r.tx,tz:r.tz,hw,L:2*hw+1.1,ax:Math.abs(r.tx)>.98?0:Math.abs(r.tz)>.98?1:-1,zeb:N.ty==='J',J:undefined,on:0};
       PX.push(X);link(r.sl[1],r.sl[-1],2*r.w+(N.ty==='J'?9:24),2,X)}}}
  /* the inside corner where two pavements meet, for a walker dw metres further from the kerb than the middle of the pavement */
  function cornerPt(C,dw){const N=PN[C.n],A=C.A,B=C.B,ax=-A.tz,az=A.tx,bx=B.tz,bz=-B.tx,wa=A.w+dw*A.w/6.9,wb=B.w+dw*B.w/6.9,det=ax*bz-az*bx;
    let px,pz;if(Math.abs(det)<.08){px=ax*wa;pz=az*wa}else{px=(wa*bz-az*wb)/det;pz=(ax*wb-bx*wa)/det}const l=Math.hypot(px,pz),cap=3*Math.max(wa,wb);if(l>cap){px*=cap/l;pz*=cap/l}return[N.x+px,N.z+pz]}
  const PGG=new Map(),pgk=(x,z)=>Math.floor(x/30)*4096+Math.floor(z/30);
  PG.forEach((g,ix)=>{for(let cx=Math.floor((Math.min(g.ax,g.bx)-14)/30);cx<=Math.floor((Math.max(g.ax,g.bx)+14)/30);cx++)for(let cz=Math.floor((Math.min(g.az,g.bz)-14)/30);cz<=Math.floor((Math.max(g.az,g.bz)+14)/30);cz++){const k=cx*4096+cz;let l=PGG.get(k);if(!l)PGG.set(k,l=[]);l.push(ix)}});
  function pSeg(x,z){const l=PGG.get(pgk(x,z));let best=null,bd=1e18;for(const ix of(l&&l.length?l:PG.keys())){const g=PG[ix],dx=g.bx-g.ax,dz=g.bz-g.az,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-g.ax)*dx+(z-g.az)*dz)/L2)),px=g.ax+dx*t,pz=g.az+dz*t,d=(px-x)**2+(pz-z)**2;
      if(d<bd){bd=d;best={g,px,pz}}}return best}
  const sPos=(id,dw,jt)=>{const S=PS[id],N=PN[S.n],r=S.r,w=r.w+dw*r.w/6.9,m=r.m+(PN[S.n].ty==='J'?jt:0);return[N.x+r.tx*m+r.tz*S.s*w,N.z+r.tz*m-r.tx*S.s*w]};
  const outN=id=>{const S=PS[id];return[S.r.tz*S.s,-S.r.tx*S.s]};
  let PGs=null,PFr,PFe,PDn;const PH=[];
  /* the best way on foot from (sx,sz) to (tx,tz): pavements, corners and crossings; crossing marks land in xo by waypoint index */
  function pRoute(sx,sz,tx,tz,out,xo,dw,jt){const S=pSeg(sx,sz),T=pSeg(tx,tz);if(!S||!T)return false;const n=PS.length,NS=n,NT=n+1;
    if(!PGs){PGs=new Float64Array(n+2);PFr=new Int32Array(n+2);PFe=new Array(n+2);PDn=new Uint8Array(n+2)}PGs.fill(1e18);PFr.fill(-1);PDn.fill(0);PH.length=0;
    const H=i=>i===NT?0:Math.hypot(PS[i].x-T.px,PS[i].z-T.pz)*.98;
    const push=(i,f)=>{PH.push([f,i]);let c=PH.length-1;while(c>0){const p=(c-1)>>1;if(PH[p][0]<=PH[c][0])break;[PH[p],PH[c]]=[PH[c],PH[p]];c=p}};
    const pop=()=>{const top=PH[0],last=PH.pop();if(PH.length){PH[0]=last;let c=0;for(;;){const l=c*2+1,r=l+1;let m=c;if(l<PH.length&&PH[l][0]<PH[m][0])m=l;if(r<PH.length&&PH[r][0]<PH[m][0])m=r;if(m===c)break;[PH[m],PH[c]]=[PH[c],PH[m]];c=m}}return top};
    const relax=(u,v,c,e)=>{const g=PGs[u]+c;if(g<PGs[v]){PGs[v]=g;PFr[v]=u;PFe[v]=e;push(v,g+H(v))}};
    PGs[NS]=0;push(NS,0);
    while(PH.length){const[,u]=pop();if(PDn[u])continue;PDn[u]=1;if(u===NT)break;
      if(u===NS){for(const id of[S.g.a,S.g.b])relax(NS,id,Math.hypot(PS[id].x-S.px,PS[id].z-S.pz),null);if(S.g===T.g)relax(NS,NT,Math.hypot(S.px-T.px,S.pz-T.pz),null);continue}
      for(const[v,c,k,ref]of PS[u].g)relax(u,v,c,k?[k,ref]:null);
      if(u===T.g.a||u===T.g.b)relax(u,NT,Math.hypot(PS[u].x-T.px,PS[u].z-T.pz),null)}
    if(PFr[NT]<0)return false;const path=[];for(let v=NT;v!==NS;v=PFr[v])path.push(v);path.reverse();
    const put0=(x,z)=>{const L=out.length;if(L>=2&&Math.abs(out[L-2]-x)<.15&&Math.abs(out[L-1]-z)<.15)return;out.push(x,z)};
    const put=(x,z)=>{const L=out.length,ax=L?out[L-2]:sx,az=L?out[L-1]:sz;legX(ax,az,x,z,out,xo);put0(x,z)};
    {const[ox,oz]=outN(S.g.a);put(S.px+ox*dw,S.pz+oz*dw)}
    let u=NS;for(const v of path){const e=PFe[v];
      if(v===NT){const[ox,oz]=outN(T.g.a);put(T.px+ox*dw,T.pz+oz*dw)}
      else if(e&&e[0]===1){const p=cornerPt(e[1],dw);put(p[0],p[1]);const q=sPos(v,dw,jt);put(q[0],q[1])}
      else if(e&&e[0]===2){const X=e[1],su=PS[u].s,sv=PS[v].s,k=X.hw+.55,nx=X.tz,nz=-X.tx,cx=X.x+X.tx*(PN[X.n].ty==='J'?jt:0),cz=X.z+X.tz*(PN[X.n].ty==='J'?jt:0);
        put(cx+nx*su*k,cz+nz*su*k);out.push(cx+nx*sv*k,cz+nz*sv*k);xo[(out.length>>1)-1]=X;const q=sPos(v,dw,jt);put(q[0],q[1])}
      else{const q=sPos(v,dw,jt);put(q[0],q[1])}u=v}
    {const L=out.length;legX(out[L-2],out[L-1],tx,tz,out,xo)}out.push(tx,tz);return true}
  /* a pavement leg that runs over a lane (where the library lane cuts across a street corner, or out to a spot in the road) becomes a crossing too */
  function legX(ax,az,bx,bz,out,xo){const L=Math.hypot(bx-ax,bz-az);if(L<.3||!crossRoad(ax,az,bx,bz,.15))return;
    /* every lane this leg runs over, in the order the walker meets them (a leg can cross two), each one its own crossing */
    const hits=[];for(const r of RDS){if(ssd(ax,az,bx,bz,r)>=r[4]-.15)continue;const n=Math.ceil(L/.25),k=r[4]+.5;let t0=-1,t1=-1;for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(segD(x,z,r)<k){if(t0<0)t0=t;t1=t}}if(t0>=0)hits.push([t0,t1,r])}
    hits.sort((p,q)=>p[0]-q[0]);const run=[];for(const h of hits){const c=run[run.length-1];if(c&&h[0]<=c[1]+.02){c[1]=Math.max(c[1],h[1])}else run.push(h.slice())}
    for(const[t0,t1,r]of run){const ex=ax+(bx-ax)*t0,ez=az+(bz-az)*t0,fx=ax+(bx-ax)*t1,fz=az+(bz-az)*t1,key=RDS.indexOf(r)+':'+Math.round((ex+fx)/4)+','+Math.round((ez+fz)/4);let X=PXT.get(key);
      if(!X){const dx=r[2]-r[0],dz=r[3]-r[1],l=Math.hypot(dx,dz)||1;X={n:-1,x:(ex+fx)/2,z:(ez+fz)/2,tx:dx/l,tz:dz/l,hw:r[4],L:Math.hypot(fx-ex,fz-ez)+.6,ax:-1,zeb:false,J:null,on:0};PXT.set(key,X)}
      const Lo=out.length;if(!(Lo>=2&&Math.abs(out[Lo-2]-ex)<.15&&Math.abs(out[Lo-1]-ez)<.15))out.push(ex,ez);out.push(fx,fz);xo[(out.length>>1)-1]=X}}
  /* may this walker step off the kerb now? signals where there are any, otherwise a gap in the traffic */
  const redLeft=(J,ax)=>{const c=(sgT+J.off)%26,o=ax?c-13<0?c+13:c-13:c;return o>=13?26-o:0};
  function pCan(a,X,dt){a.wq=(a.wq||0)+dt;const N=PN[X.n];
    if(X.J===undefined)X.J=X.ax<0?null:(SJ.find(J=>Math.abs(J.x-N.x)<.7&&Math.abs(J.z-N.z)<.7)||null);
    const need=X.L/Math.max(a.spd,1.45)+.6;
    if(sigOn&&X.J){const ok=sigPh(X.J,X.ax)===0&&redLeft(X.J,X.ax)>need;if(ok)a.wq=0;return ok}
    if((a.wc=(a.wc||0)-dt)>0)return false;a.wc=.3;
    if(a.wq<40){for(const n of NPC){if(n.off||(n.y||0)>1.5)continue;const dx=X.x-n.p.x,dz=X.z-n.p.z;if(Math.abs(dx)>42||Math.abs(dz)>42)continue;const d=Math.hypot(dx,dz);if(d<X.hw+3.5)return false;
        const al=dx*n.fx+dz*n.fz;if(al>0&&al/Math.max(n.spd,.4)<need+2&&Math.abs(dx*n.fz-dz*n.fx)<X.hw+5)return false}
      if(ppos.on&&!ppos.w&&!ppos.rd&&Math.hypot(ppos.x-X.x,ppos.z-X.z)<(ppos.v>3?32:9))return false}
    a.wq=0;return true}

  /* places: front doors, stalls, seats */
  const SPOT={home:[],work:[],shop:[],any:[]};
  for(const e of PE){if(e.w<6.5)continue;const A=PN[e.a],lx=e.tz,lz=-e.tx;for(let s=16;s<e.L-16;s+=22)for(const sd of[-1,1]){
      const wx=A.x+e.tx*s+lx*6.9*sd,wz=A.z+e.tz*s+lz*6.9*sd,dx=A.x+e.tx*s+lx*8.7*sd,dz=A.z+e.tz*s+lz*8.7*sd;if(dx<-450||dx>990)continue;
      if(colAt(wx,wz,.45))continue;const sp={x:wx,z:wz,dx,dz,nx:lx*sd,nz:lz*sd,d:distAt(dx,dz)};SPOT.any.push(sp);
      if(!colAt(dx+lx*sd*3.4,dz+lz*sd*3.4,1.6))continue;sp.bld=1;
      if(/Garden|Village/.test(sp.d))SPOT.home.push(sp);else if(/Tech|Downtown|Innovation|Medical|Station|Knowledge/.test(sp.d))SPOT.work.push(sp);
      if(/Old Town|Arts|Station|Downtown|Knowledge/.test(sp.d))SPOT.shop.push(sp)}}
  if(SPOT.home.length<20)for(const s of SPOT.any)if(s.bld&&r3()<.3)SPOT.home.push(s);
  const LIBDOOR={x:0,z:26.5,dx:0,dz:13.2,nx:0,nz:-1,d:'the library'},HOSP={x:160,z:-153.1,dx:160,dz:-151.6,nx:0,nz:1,d:'Medical'};
  const SEAT=[],STALL=[];
  for(const B of BSTOP)for(const a of[-1.9,-.2]){const p=bsP(B,a,7.92);SEAT.push({x:p.x,z:p.z,ry:Math.atan2(-B.lx,-B.lz),tag:'bus',busy:0,n:B.n});colC(p.x,p.z,.55)}
  {const tryS=(x,z,ry,tag)=>{if(onRoad(x,z,6)||colAt(x,z,.9)||SEAT.some(s=>Math.hypot(s.x-x,s.z-z)<1.8))return;SEAT.push({x,z,ry,tag,busy:0});colC(x,z,.55)};
   for(const h of HUBS){const cx=(h.x+h.px)/2,cz=(h.z+h.pz)/2;for(let k=0;k<10;k++){const a=k/10*Math.PI*2,x=cx+Math.cos(a)*10.4,z=cz+Math.sin(a)*10.4;if(Math.hypot(x-h.x,z-h.z)<6.6)continue;tryS(x,z,Math.atan2(cx-x,cz-z),'hub'+h.i)}}
   for(const x of[-21,-17,-13,13,17,21])tryS(x,24.4,Math.PI,'lib');
   for(let k=0;k<12;k++){const x=362+(k%6)*9,z=k<6?-24:28;tryS(x,z,k<6?0:Math.PI,'plaza')}
   for(const[a,b,c,d]of[[300,62,300,138],[302,62,378,62],[232,200,268,200],[420,212,420,268],[150,95,190,95]]){const L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L;for(let s=8;s<L-4;s+=14)tryS(a+tx*s-tz*2.4,b+tz*s+tx*2.4,Math.atan2(tz,-tx),'park')}
   const shops=SPOT.shop.filter(s=>!colAt(s.x+s.nx*1.1,s.z+s.nz*1.1,1.3));for(let k=0;k<shops.length&&STALL.length<(low?12:22);k+=2){const s=shops[k];STALL.push(s);s.stall=1;colB(s.x+s.nx*1.05,s.z+s.nz*1.05,2.4,1,Math.atan2(-s.nz,s.nx)+Math.PI/2)}}
  const seatG=new THREE.BoxGeometry(1.5,.08,.55);seatG.translate(0,.45,0);const seatB=new THREE.BoxGeometry(1.5,.5,.07);seatB.translate(0,.74,-.25);const seatL=new THREE.BoxGeometry(.08,.45,.5);
  {const legs=[];for(const x of[-.66,.66]){const g=seatL.clone();g.translate(x,.225,0);legs.push(g)}const sI=new THREE.InstancedMesh(mergeG([seatG,seatB]),trimM,SEAT.length),lI=new THREE.InstancedMesh(mergeG(legs),steel,SEAT.length);
   SEAT.forEach((s,i)=>{q4.setFromAxisAngle(Y,s.ry);m4.compose(_v.set(s.x,0,s.z),q4,one);sI.setMatrixAt(i,m4);lI.setMatrixAt(i,m4)});for(const m of[sI,lI]){m.userData.dyn=1;m.castShadow=!low;scene.add(m)}}
  {const cG=new THREE.BoxGeometry(2.4,1,1);cG.translate(0,.5,0);const aG=new THREE.BoxGeometry(2.8,.08,1.7);aG.rotateX(-.18);aG.translate(0,2.35,-.25);const pG=[];for(const x of[-1.3,1.3]){const g=new THREE.BoxGeometry(.07,2.3,.07);g.translate(x,1.15,.5);pG.push(g)}
   const cols=['#c2452d','#2f5d50','#d8a03a','#24466b','#7b2f45','#e8e6e0'],aw=new THREE.MeshStandardMaterial({color:'#fff',roughness:.7});
   const ci=new THREE.InstancedMesh(cG,M({color:'#9a8b74',roughness:.8}),STALL.length),ai=new THREE.InstancedMesh(aG,aw,STALL.length),pi=new THREE.InstancedMesh(mergeG(pG),steel,STALL.length);
   STALL.forEach((s,i)=>{const x=s.x+s.nx*1.05,z=s.z+s.nz*1.05;q4.setFromAxisAngle(Y,Math.atan2(s.nx,s.nz)+Math.PI);m4.compose(_v.set(x,0,z),q4,one);ci.setMatrixAt(i,m4);ai.setMatrixAt(i,m4);pi.setMatrixAt(i,m4);ai.setColorAt(i,new THREE.Color(cols[i%cols.length]))});
   for(const m of[ci,ai,pi]){m.userData.dyn=1;m.castShadow=!low;scene.add(m)}}

  /* traffic signals: a head on the left kerb of every arm; traffic keeps left, as in London, Tokyo or Singapore */
  const SIG=[],SJ=[];let sgR,sgA,sgG,sigOn=true;
  {for(const j of JN){const arms=[];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(TR.some(s=>segD(j.x+dx*12,j.z+dz*12,s)<.7))arms.push([dx,dz]);if(arms.length<3)continue;
     const J={x:j.x,z:j.z,off:((j.x*7.3+j.z*3.1)%26+26)%26};SJ.push(J);for(const[dx,dz]of arms){const lx=-dz,lz=dx,x=j.x+dx*10.9+lx*5.7,z=j.z+dz*10.9+lz*5.7;if(colAt(x,z,.3))continue;SIG.push({J,x,z,ax:dx?0:1,ry:Math.atan2(dx,dz),lx,lz})}}
   const pole=new THREE.CylinderGeometry(.08,.1,4.9,8);pole.translate(0,2.45,0);const arm=new THREE.BoxGeometry(.08,.08,3.8);arm.translate(0,4.7,0);const head=new THREE.BoxGeometry(.34,1.05,.3);head.translate(0,4.05,0);
   const n=SIG.length,mk=(g,m)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.dyn=1;scene.add(x);return x};
   const pI=mk(mergeG([pole]),dark),aI=mk(arm,dark),hI=mk(head,dark);const lg=new THREE.SphereGeometry(.11,8,6);const lm=c=>new THREE.MeshBasicMaterial({color:'#fff',fog:true});
   sgR=mk(lg.clone().translate(0,4.38,.16),lm());sgA=mk(lg.clone().translate(0,4.05,.16),lm());sgG=mk(lg.clone().translate(0,3.72,.16),lm());
   const AM=new THREE.Matrix4();SIG.forEach((s,i)=>{q4.setFromAxisAngle(Y,s.ry);m4.compose(_v.set(s.x,0,s.z),q4,one);pI.setMatrixAt(i,m4);
     const ax=s.x-s.lx*1.9,az=s.z-s.lz*1.9;AM.compose(_v.set(ax,0,az),q4.setFromAxisAngle(Y,Math.atan2(s.lx,s.lz)),one);aI.setMatrixAt(i,AM);
     const hx=s.x-s.lx*3.5,hz=s.z-s.lz*3.5;q4.setFromAxisAngle(Y,s.ry);m4.compose(_v.set(hx,0,hz),q4,one);hI.setMatrixAt(i,m4);for(const m of[sgR,sgA,sgG])m.setMatrixAt(i,m4)});
   for(const m of[pI,aI,hI]){m.castShadow=!low}}
  const sgGrid=new Map(),sgk=(x,z)=>Math.floor(x/40)*1000+Math.floor(z/40);for(const J of SJ)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=Math.floor(J.x/40+a)*1000+Math.floor(J.z/40+b);let l=sgGrid.get(k);if(!l)sgGrid.set(k,l=[]);l.push(J)}
  let sgT=0;const sigPh=(J,ax)=>{const c=(sgT+J.off)%26,o=ax?c-13<0?c+13:c-13:c;return o<10.5?2:o<13?1:0};/* 2 go, 1 amber, 0 stop */
  /* zebra crossings on every junction arm, and a walk signal at each end of the ones the lights control */
  const PSIG=[];let psR=null,psG=null;
  {const ZS=[];for(const X of PX){if(!X.zeb)continue;const nx=X.tz,nz=-X.tx,n=Math.floor((2*X.hw-1.2)/1.1)+1,ry=Math.atan2(X.tx,X.tz);for(let k=0;k<n;k++){const o=-(n-1)*.55+k*1.1;ZS.push([X.x+nx*o,X.z+nz*o,ry])}
     const N=PN[X.n];X.J=X.ax<0?null:(SJ.find(J=>Math.abs(J.x-N.x)<.7&&Math.abs(J.z-N.z)<.7)||null);if(!X.J)continue;
     for(const s of[1,-1]){const px=X.x-X.tx*2.1+nx*s*(X.hw+.55),pz=X.z-X.tz*2.1+nz*s*(X.hw+.55);if(colAt(px,pz,.12))continue;PSIG.push({X,x:px,z:pz,ry:Math.atan2(-s*nx,-s*nz)})}}
   const zm=new THREE.MeshStandardMaterial({color:'#ecebe4',roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
   const zi=new THREE.InstancedMesh(new THREE.PlaneGeometry(.55,3).rotateX(-Math.PI/2),zm,Math.max(1,ZS.length));zi.count=ZS.length;ZS.forEach((p,i)=>{q4.setFromAxisAngle(Y,p[2]);m4.compose(_v.set(p[0],.053,p[1]),q4,one);zi.setMatrixAt(i,m4)});zi.receiveShadow=!low;zi.userData.dyn=1;scene.add(zi);
   const n=PSIG.length;if(n){const mk=(g,m)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.dyn=1;scene.add(x);return x};
     const post=new THREE.CylinderGeometry(.045,.05,2.55,8).translate(0,1.275,0),head=new THREE.BoxGeometry(.3,.62,.2).translate(0,2.2,0),lamp=new THREE.PlaneGeometry(.2,.22);
     const pI=mk(post,dark),hI=mk(head,dark);psR=mk(lamp.clone().translate(0,2.36,.102),new THREE.MeshBasicMaterial({color:'#fff',fog:true}));psG=mk(lamp.clone().translate(0,2.06,.102),new THREE.MeshBasicMaterial({color:'#fff',fog:true}));
     PSIG.forEach((s,i)=>{q4.setFromAxisAngle(Y,s.ry);m4.compose(_v.set(s.x,0,s.z),q4,one);for(const m of[pI,hI,psR,psG])m.setMatrixAt(i,m4)});pI.castShadow=hI.castShadow=!low}}
  const PW_R=new THREE.Color('#ff4b2e'),PW_G=new THREE.Color('#e9fff4'),PW_OFF=new THREE.Color('#1b1d1f');
  const C_ON={r:new THREE.Color('#ff3a2a'),a:new THREE.Color('#ffb21a'),g:new THREE.Color('#2bff8a')},C_OFF=new THREE.Color('#202325');
  function sigStep(dt){sgT+=dt;SIG.forEach((s,i)=>{const p=sigOn?sigPh(s.J,s.ax):-1;sgR.setColorAt(i,p===0?C_ON.r:C_OFF);sgA.setColorAt(i,p===1?C_ON.a:C_OFF);sgG.setColorAt(i,p===2?C_ON.g:C_OFF)});
    for(const m of[sgR,sgA,sgG])if(m.instanceColor)m.instanceColor.needsUpdate=true;
    if(psR){const bl=(sgT*2.2)%1<.55;PSIG.forEach((s,i)=>{const X=s.X;let r=0,g=0;if(sigOn){if(sigPh(X.J,X.ax)===0){const rl=redLeft(X.J,X.ax);g=rl>5||bl?1:0}else r=1}
      psR.setColorAt(i,r?PW_R:PW_OFF);psG.setColorAt(i,g?PW_G:PW_OFF)});psR.instanceColor.needsUpdate=psG.instanceColor.needsUpdate=true}}
  /* how fast may this car go, given the light ahead */
  function sigCap(n,fx,fz){if(!sigOn)return 99;const l=sgGrid.get(sgk(n.p.x,n.p.z));if(!l)return 99;for(const J of l){const dx=J.x-n.p.x,dz=J.z-n.p.z,al=dx*fx+dz*fz,la=Math.abs(dx*fz-dz*fx);
      if(al<10.5||al>26||la>5.5)continue;const ph=sigPh(J,Math.abs(fx)>Math.abs(fz)?0:1);if(ph===2)return 99;if(ph===1&&al<15)return 99;return Math.max(0,(al-12.5)*.9)}return 99}

  /* weather: rain streaks that follow the camera, wet streets, fog and cloud */
  const WX={k:'clear',rain:0,cloud:0,fog:0,tr:0,tc:0,tf:0};let rainL;
  {const n=low?900:2200,pos=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random(),y=Math.random(),z=Math.random();pos.set([x,y,z,x,y,z],i*6);e[i*2]=0;e[i*2+1]=1}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aE',new THREE.BufferAttribute(e,1));
   const rm=new THREE.ShaderMaterial({uniforms:{uC:{value:V()},uT:{value:0},uA:{value:0}},transparent:true,depthWrite:false,
     vertexShader:'attribute float aE;uniform vec3 uC;uniform float uT;varying float vE;void main(){vec3 S=vec3(70.,32.,70.);vec3 p=position*S+vec3(uT*2.,-uT*24.,uT*.6);p=mod(p-uC+S*.5,S)-S*.5+uC;p+=vec3(.05,.75,.02)*aE;vE=aE;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
     fragmentShader:'uniform float uA;varying float vE;void main(){gl_FragColor=vec4(.78,.84,.9,uA*(.25+.5*vE));}'});
   rainL=new THREE.LineSegments(g,rm);rainL.frustumCulled=false;rainL.visible=false;rainL.userData.dyn=1;rainL.renderOrder=3;scene.add(rainL)}
  const WET=[asph,asphC,asphP,pave,pave2].map(m=>({m,r:m.roughness,c:m.color.clone()}));
  /* v24 wet streets: after rain the road turns into a rough mirror. The city is drawn a second time from under the road, at a
     third of the screen size; the road shader reads that picture through the mirrored camera, smears it along the view into the
     long streaks that lamps and headlights leave on wet asphalt, keeps a sharper mirror in puddles and ripples it while it rains.
     The roads stay wet for a couple of minutes after the rain stops. Desktop only. */
  const RFL={U:{tR:{value:null},tM:{value:new THREE.Matrix4()},wet:{value:0},tm:{value:0},ok:{value:0},rn:{value:0}},draw(){}};
  {const blank=new THREE.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;RFL.U.tR.value=blank;
   const Y0=.05,FS='uniform sampler2D tR;uniform mat4 tM;uniform float wet,tm,ok,rn;varying vec3 vRw;\n'+
     'float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1.,0.)),f.x),mix(rh(i+vec2(0.,1.)),rh(i+1.),f.x),f.y);}\n';
   const BODY=`if(ok*wet>.002){
     float fl=1.-smoothstep(.12,.5,abs(vRw.y-${Y0.toFixed(2)}));
     float pd=smoothstep(.56,.74,rv(vRw.xz*.08)*.62+rv(vRw.xz*.33+7.)*.38);
     vec3 Vd=normalize(cameraPosition-vRw);float fr=.05+.95*pow(1.-clamp(Vd.y,0.,1.),4.);
     vec4 pc=tM*vec4(vRw,1.);vec2 uv=pc.xy/pc.w;
     float rp=rn*(rv(vRw.xz*7.+vec2(tm*3.1,-tm*2.3))-.5)*(.004+pd*.004);uv+=vec2(rp,rp*.6)+(rv(vRw.xz*2.3)-.5)*.006*(1.-pd);
     float sp=mix(.075,.014,pd)*(1.-.5*Vd.y);vec3 r=vec3(0.);float ws=0.;
     for(int i=-4;i<=4;i++){float o=float(i)/4.;float w=1.-abs(o)*.75;r+=texture2D(tR,clamp(uv+vec2(0.,o*sp),.001,.999)).rgb*w;ws+=w;}r/=ws;
     float k=wet*fl*mix(.42,.95,pd)*clamp(fr*1.5,0.,1.);
     outgoingLight=outgoingLight*(1.-wet*fl*(.25+pd*.3))+r*k;}`;
   const patch=m=>{const pc=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(pc)pc(s,r);Object.assign(s.uniforms,RFL.U);
     s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRw;').replace('#include <project_vertex>','#include <project_vertex>\nvRw=(modelMatrix*vec4(transformed,1.0)).xyz;');
     s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FS).replace('#include <opaque_fragment>',BODY+'\n#include <opaque_fragment>')};
     m.customProgramCacheKey=()=>'wetroad';m.needsUpdate=true};
   if(!low){for(const m of[asph,asphC,asphP,pave,pave2])patch(m);
     const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:true});rt.texture.generateMipmaps=false;
     const rc=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),v4=new THREE.Vector4(),q=new THREE.Vector4(),dv=new THREE.Vector2(),dd=V(),tt=V(),pp=V(),
       BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
     RFL.draw=()=>{const U=RFL.U,w=U.wet.value=Math.min(1,WX.wet||0);U.tm.value=performance.now()/1000;U.rn.value=Math.min(1,WX.rain*1.3);
       if(w<.02||RFL.off){U.ok.value=0;return}cam.updateMatrixWorld();pp.setFromMatrixPosition(cam.matrixWorld);if(pp.y<Y0+.15){U.ok.value=0;return}
       renderer.getDrawingBufferSize(dv);const W=Math.max(96,dv.x*.36|0),H=Math.max(64,dv.y*.36|0);if(rt.width!==W||rt.height!==H)rt.setSize(W,H);
       cam.getWorldDirection(dd);const e=cam.matrixWorld.elements;rc.position.set(pp.x,2*Y0-pp.y,pp.z);tt.copy(pp).add(dd);tt.y=2*Y0-tt.y;rc.up.set(e[4],-e[5],e[6]);rc.lookAt(tt);
       rc.fov=cam.fov;rc.aspect=cam.aspect;rc.near=cam.near;rc.far=Math.min(cam.far,420);rc.updateProjectionMatrix();rc.updateMatrixWorld();rc.matrixWorldInverse.copy(rc.matrixWorld).invert();
       U.tM.value.copy(BIAS).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
       pl.setFromNormalAndCoplanarPoint(dd.set(0,1,0),tt.set(0,Y0,0));pl.applyMatrix4(rc.matrixWorldInverse);v4.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);
       const P=rc.projectionMatrix.elements;q.set((Math.sign(v4.x)+P[8])/P[0],(Math.sign(v4.y)+P[9])/P[5],-1,(1+P[10])/P[14]);v4.multiplyScalar(2/v4.dot(q));P[2]=v4.x;P[6]=v4.y;P[10]=v4.z+1-.003;P[14]=v4.w;
       rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();
       U.tR.value=blank;U.ok.value=0;const au=renderer.shadowMap.autoUpdate,rv=rainL&&rainL.visible,pr=renderer.getRenderTarget();renderer.shadowMap.autoUpdate=false;if(rainL)rainL.visible=false;
       try{renderer.setRenderTarget(rt);renderer.render(scene,rc)}finally{renderer.setRenderTarget(pr);renderer.shadowMap.autoUpdate=au;if(rainL)rainL.visible=rv}
       U.tR.value=rt.texture;U.ok.value=1}}}

  /* places for the people who keep the city running: building sites, food carts, busking spots, the fire station, park beds, guard posts */
  const SUBN=i=>(SUBJ[i]||{n:'a subject'}).n;
  const nearPick=(l,x,z,r)=>{if(!l.length)return null;for(let k=0;k<24;k++){const s=pk3(l);if(Math.hypot(s.x-x,s.z-z)<r)return s}let b=l[0],bd=1e18;for(const s of l){const d=(s.x-x)**2+(s.z-z)**2;if(d<bd){bd=d;b=s}}return b};
  const BLDS=SPOT.any.filter(s=>s.bld);
  const PARKW=[];for(let x=232;x<452;x+=16)for(let z=62;z<272;z+=16)if(!onRoad(x,z,8)&&!colAt(x,z,1.4))PARKW.push({x,z,d:'Central Park'});
  const SITES=[],CARTS=[],BUSK=[],POSTS=[];let FIRE=null;
  {const MGs=MG.filter((p,i)=>i%5===0),fr=(x,z,r)=>!onRoad(x,z,r+9)&&!colAt(x,z,r)&&!RES.some(q=>x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r)&&Math.hypot(x,z-40)>120&&!HUBS.some(h=>Math.hypot(h.px-x,h.pz-z)<45)&&!MGs.some(p=>Math.hypot(p.x-x,p.z-z)<32)&&!(x>220&&x<460&&z>48&&z<280)&&!(x>360&&x<450&&z>-60&&z<40)&&distAt(x,z)!=='the city'&&Math.abs(z)<330;
   const cand=[];for(let x=-400;x<555;x+=10)for(let z=-385;z<385;z+=10)if(fr(x,z,13))cand.push([x,z]);
   for(let k=0;k<400&&SITES.length<(low?1:3)&&cand.length;k++){const[x,z]=pk3(cand);if(SITES.some(s=>Math.hypot(s.cx-x,s.cz-z)<240))continue;
     let bt=null,bd=1e9;for(const t of TR){const d=segD(x,z,t);if(d<bd){bd=d;bt=t}}const[a,b,c,d]=bt,L=Math.hypot(c-a,d-b),tx=(c-a)/L,tz=(d-b)/L,al=(x-a)*tx+(z-b)*tz,ex=a+tx*al-x,ez=b+tz*al-z,el=Math.hypot(ex,ez)||1;
     const S={cx:x,cz:z,ox:ex/el,oz:ez/el,d:distAt(x,z),wp:[],n:['Helix','Meridian','Orbit','Lumen','Cedar','Atlas'][SITES.length]+' Tower'};for(const[u,v]of[[-6,-6],[6,-6],[-6,6],[6,6],[0,-8],[-8,0],[8,0],[0,0],[3,-3],[-3,4]])S.wp.push({x:x+u,z:z+v});SITES.push(S);colB(x,z,24,24,0)}
   const ok=(x,z,r)=>!onRoad(x,z,6)&&!colAt(x,z,r)&&!SEAT.some(s=>Math.hypot(s.x-x,s.z-z)<2.2)&&!CARTS.some(c=>Math.hypot(c.x-x,c.z-z)<6)&&!SITES.some(s=>Math.hypot(s.cx-x,s.cz-z)<18);
   const ITEMS=['Fuchka','Coffee','Jhalmuri','Ice cream','Dumplings','Fresh juice','Tea','Kebab rolls','Pitha','Lemonade','Noodles','Fruit cups'];
   const cc=[[-30,21],[30,21],[372,-9],[396,14],[300,96],[340,64],[255,198],[150,4],[-240,-30],[160,-138],[418,236],[-150,150]];for(const h of HUBS){const cx=(h.x+h.px)/2,cz=(h.z+h.pz)/2;cc.push([cx+(cx-h.x)*.0+14,cz+4],[cx-14,cz-4])}
   for(const[x,z]of cc){if(CARTS.length>=(low?6:14))break;for(const[u,v]of[[0,0],[3,0],[-3,0],[0,3],[0,-3],[5,5]]){if(ok(x+u,z+v,1.6)){const ry=r3()*6.28;CARTS.push({x:x+u,z:z+v,ry,fx:Math.sin(ry),fz:Math.cos(ry),item:ITEMS[CARTS.length%ITEMS.length],d:distAt(x+u,z+v)});colB(x+u,z+v,1.9,1.1,ry);break}}}
   for(const[x,z]of[[384,5],[318,104],[-38,32],[160,-10],[-250,-24],[270,210]]){if(BUSK.length>=(low?2:4))break;if(ok(x,z,1.2))BUSK.push({x,z,d:distAt(x,z),busy:0})}
   for(const h of HUBS){const mx=(h.x+h.px)/2,mz=(h.z+h.pz)/2,dx=h.px-h.x,dz=h.pz-h.z,l=Math.hypot(dx,dz)||1;for(const k of[9,7,5]){const x=mx+dx/l*k+dz/l*2,z=mz+dz/l*k-dx/l*2;if(!colAt(x,z,.4)){POSTS.push({x,z,fx:-dx/l,fz:-dz/l,n:'the '+SUBN(h.i)+' hub'});break}}}
   POSTS.push({x:6,z:27,fx:0,fz:-1,n:'the library'},{x:-6,z:27,fx:0,fz:-1,n:'the library'},{x:166,z:-153.4,fx:0,fz:-1,n:'the hospital'});
   const fs=BLDS.filter(s=>/Medical|Station|Downtown/.test(s.d)&&Math.hypot(s.x-160,s.z+153)>70);FIRE=fs.length?fs[(fs.length*.37)|0]:BLDS[0];
   if(FIRE){const sg=signP('Fire Station 3','City Fire and Rescue',7,1.7,'#ff5a3a');put(sg,FIRE.dx+FIRE.nx*.25,4.2,FIRE.dz+FIRE.nz*.25,Math.atan2(-FIRE.nx,-FIRE.nz))}}
  /* building sites: hoarding, a half-built frame, a tower crane, cones and stacked materials */
  const CRANES=[];
  {const fence=[],frame=[],slab=[],mast=[],cones=[],pal=[],hz=[];const B=(l,w,h,d,x,y,z,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y,z);l.push(g)};
   for(const S of SITES){const{cx,cz,ox,oz}=S;for(const[sx,sz]of[[1,0],[-1,0],[0,1],[0,-1]]){const face=sx*ox+sz*oz>.7;if(face){for(const k of[-1,1])B(fence,sz?8:.12,2.4,sz?.12:8,cx+sx*12+(sz?k*8:0),1.2,cz+sz*12+(sx?k*8:0))}else B(fence,sz?24:.12,2.4,sz?.12:24,cx+sx*12,1.2,cz+sz*12)}
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const h=i+j>0?6.4:9.6;B(frame,.5,h,.5,cx+i*7,h/2,cz+j*7)}B(slab,16,.4,16,cx,3.2,cz);B(slab,16,.4,8,cx,6.4,cz-4);B(slab,8,.4,8,cx-4,9.6,cz-4);
     const mx=cx-ox*-7+oz*7,mz=cz-oz*-7-ox*7;B(mast,1.3,34,1.3,mx-ox*14,17,mz-oz*14);for(let k=0;k<11;k++)B(hz,1.36,.12,1.36,mx-ox*14,1.6+k*3,mz-oz*14);
     const g=new THREE.Group();g.position.set(mx-ox*14,34,mz-oz*14);const jm=M({color:'#e0b31a',roughness:.6});const j=new THREE.Mesh(new THREE.BoxGeometry(30,.9,.9).translate(8,0,0),jm);const cw=new THREE.Mesh(new THREE.BoxGeometry(3,1.6,1.6).translate(-6.5,-.8,0),conc);
     const cab=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.6,1.6).translate(0,-1.2,.9),jm);const hk=new THREE.Mesh(new THREE.BoxGeometry(.06,16,.06).translate(16,-8,0),dark);const ld=new THREE.Mesh(new THREE.BoxGeometry(2.4,.8,1.2).translate(16,-16.4,0),M({color:'#7b2f45',roughness:.7}));
     g.add(j,cw,cab,hk,ld);g.userData.dyn=1;g.traverse(o=>{if(o.isMesh)o.castShadow=!low});scene.add(g);CRANES.push({g,v:q3(.05,.12)*(r3()<.5?-1:1),ph:r3()*6});
     for(let k=-3;k<=3;k++)cones.push([cx+ox*13.4+oz*k*1.6,cz+oz*13.4-ox*k*1.6]);B(pal,2.2,.9,1.6,cx+5,.45,cz+8.5);B(pal,2.2,1.4,1.6,cx-6,.7,cz+8.5);B(pal,1.6,.6,2.4,cx+8.5,.3,cz-5)}
   if(SITES.length){const hoard=M({map:tex(256,64,(g2,w,h)=>{g2.fillStyle='#e9e4d8';g2.fillRect(0,0,w,h);g2.fillStyle='#e0812a';g2.fillRect(0,h-10,w,10);g2.fillStyle='#2f5d50';g2.font='700 22px sans-serif';g2.fillText('Building the future of the city',10,30)},1,1),roughness:.9});
     const yel=M({color:'#e0b31a',roughness:.55,metalness:.2});for(const[l,m]of[[fence,hoard],[frame,conc],[slab,conc],[mast,yel],[hz,yel],[pal,M({color:'#9a7b55',roughness:.9})]]){if(!l.length)continue;const o=new THREE.Mesh(mergeG(l),m);o.castShadow=!low;o.receiveShadow=true;scene.add(o)}
     const cg=new THREE.ConeGeometry(.22,.7,10);cg.translate(0,.35,0);const ci=new THREE.InstancedMesh(cg,M({color:'#ff6a1a',roughness:.6}),cones.length);cones.forEach(([x,z],i)=>{m4.makeTranslation(x,0,z);ci.setMatrixAt(i,m4)});ci.userData.dyn=1;scene.add(ci)}}
  /* food carts */
  {const n=CARTS.length;if(n){const bg=new THREE.BoxGeometry(1.8,.95,1);bg.translate(0,.62,0);const ug=new THREE.ConeGeometry(1.5,.5,10,1,true);ug.translate(0,2.55,0);const pg=new THREE.CylinderGeometry(.03,.03,2.2,6);pg.translate(0,1.25,0);
     const wg=new THREE.CylinderGeometry(.2,.2,.08,12);wg.rotateX(Math.PI/2);const ws=[];for(const x of[-.6,.6]){const g=wg.clone();g.translate(x,.2,.52);ws.push(g)}const sg=new THREE.BoxGeometry(1.5,.32,.04);sg.translate(0,1.3,.52);
     const mk=(g,m)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.dyn=1;x.castShadow=!low;scene.add(x);return x};const bi=mk(bg,M({map:rickT,roughness:.55})),ui=mk(ug,new THREE.MeshStandardMaterial({color:'#fff',roughness:.7,side:THREE.DoubleSide})),pi=mk(mergeG([pg,...ws]),dark),si=mk(sg,M({color:'#fff',roughness:.6}));
     const UC=['#e2432a','#17a865','#f3a614','#2a4bbd','#e64d8a','#7a2fa0'];CARTS.forEach((c,i)=>{q4.setFromAxisAngle(Y,c.ry);m4.compose(_v.set(c.x,0,c.z),q4,one);for(const m of[bi,ui,pi,si])m.setMatrixAt(i,m4);ui.setColorAt(i,new THREE.Color(UC[i%UC.length]));si.setColorAt(i,new THREE.Color(UC[(i+2)%UC.length]))})}}
  /* parked service vehicles: a fire engine at the station, ambulances at the hospital */
  {const P=[];if(FIRE){const rx=FIRE.x-FIRE.nx*2.6,rz=FIRE.z-FIRE.nz*2.6;P.push(['fire',rx,rz,Math.atan2(FIRE.nx,FIRE.nz)])}P.push(['amb',150,-155.6,0],['amb',172,-155.6,Math.PI]);
   P.forEach(([k,x,z,ry])=>{vStatic(k,x,z,ry);const L=TY[k]?TY[k].L:6,ca=Math.cos(ry),sa=-Math.sin(ry);for(const u of[-.3,0,.3])colC(x+ca*u*L,z+sa*u*L,1.25)})}
  function cityLife(dt,t){for(const c of CRANES){c.g.rotation.y=c.ph+Math.sin(t*c.v)*1.4}}

  /* people: roles, names and a day plan for each */
  const PB=p=>2**(p-6),HAT=PB(6),CAP=PB(7),BROOM=PB(8),VEST=PB(9),GUIT=PB(10),PACK=PB(11),BIKE=PB(12),DOG=PB(13),BAG=PB(14),CAM=PB(15),CANE=PB(16),RED=PB(17),ROB=PB(18),WHAT=PB(19),CHEF=PB(20),SKIN=PB(21);/* SKIN: drawn as a skinned person, so the simple body hides; keep it above every prop bit */
  const ROLE=[{n:'Student',w:15,pr:[[PACK,.65]]},{n:'Office worker',w:11,pr:[[BAG,.3]]},{n:'Resident',w:8},{n:'Shopkeeper',w:5},{n:'Courier',w:4,top:'#d8a03a',pr:[[CAP,.5]]},{n:'Street cleaner',w:4,top:'#e0812a',bot:'#2f3e52',pr:[[BROOM|VEST,1]]},
    {n:'Officer',w:5,top:'#1f3557',bot:'#1d2633',pr:[[CAP,1]]},{n:'Medic',w:3,top:'#eef1f2',bot:'#2e6f8e'},{n:'Teacher',w:4,pr:[[BAG,.5]]},{n:'Runner',w:3,top:'#e04a5f'},{n:'Visitor',w:6,pr:[[CAM,.55],[PACK,.3]]},
    {n:'Construction worker',w:7,top:'#e0812a',bot:'#3c4f6b',pr:[[HAT|VEST,1]],bound:1},{n:'Traffic officer',w:2,top:'#1f3557',bot:'#1d2633',pr:[[CAP|VEST,1]]},{n:'Gardener',w:3,top:'#4f7a3a',bot:'#3b4a2e',pr:[[BROOM|CAP,1]]},
    {n:'Food vendor',w:3,top:'#f2efe8',bot:'#2b2e31',pr:[[CHEF,1]],bound:1},{n:'Busker',w:2,pr:[[GUIT,1]],bound:1},{n:'Security guard',w:3,top:'#2a2d33',bot:'#2a2d33',pr:[[CAP,1]],bound:1},{n:'Dog walker',w:4,pr:[[DOG,1]]},
    {n:'Parent',w:4},{n:'Elderly',w:4,pr:[[CANE,.7]]},{n:'Cyclist',w:4,pr:[[BIKE,1],[PACK,.4]]},{n:'Mail carrier',w:2,top:'#3a6ea5',bot:'#1d2633',pr:[[BAG|CAP,1]]},{n:'Technician',w:2,top:'#3c4f6b',bot:'#2b2e31',pr:[[WHAT|VEST,1]]},
    {n:'Firefighter',w:2,top:'#2b2b2b',bot:'#2b2b2b',pr:[[RED|VEST,1]],bound:1},{n:'Delivery robot',w:0,pr:[[ROB,1]]},{n:'Librarian',w:2,top:'#5a4a8a',bound:1},{n:'Child',w:0}];
  const RI=n=>ROLE.findIndex(r=>r.n===n);
  const NAMES=['Ayaan','Nadia','Rafi','Tania','Imran','Sadia','Arif','Mitu','Farhan','Lamia','Zara','Omar','Priya','Leo','Mina','Kenji','Sara','Noah','Ana','Tariq','Rumi','Hasan','Joya','Sami','Elena','Ibrahim','Nusrat','Tom','Lina','Arjun','Maya','Yusuf','Ria','Daniel','Fatima','Kabir','Sofia','Rahim','Anika','Jamal','Sumaiya','Tahsin','Mehedi','Ishrat','Kai','Amara','Riya','Shuvo','Nabil','Tasnim','Rehan','Aisha','Luca','Mei','Ola','Sabbir','Puja','Hiro','Nina','Fahim','Ines','Rakib','Lea','Zubair','Tanvir','Mira','Ezra','Dina'];
  const BOTN=['Pip','Rolo','Bix','Dot','Nib','Zed','Quill','Tock'];
  const AG=[];let pplI,pplU={value:0},aPose,aMv,aBotA,aSkinA,aProp,pplN=0,pplOn=0,watchI=-1;
  const PSKIN=['#f1d3b8','#e0b593','#c68b62','#8d5a3b','#5b3a26','#f5dcc6'],PTOP=['#c2452d','#2f5d50','#24466b','#e8e6e0','#1e1611','#b7832f','#7b2f45','#5a4a8a','#8fb3bb','#d8a03a'],PBOT=['#2b2e31','#3c4f6b','#5b5f64','#1e1611','#6b5a46','#2f3e52'];
  {const parts=[],add=(g,part,cl,col)=>{const k=g.index?g.toNonIndexed():g,n=k.attributes.position.count;k.setAttribute('aPart',new THREE.Float32BufferAttribute(new Float32Array(n).fill(part),1));
      k.setAttribute('aCl',new THREE.Float32BufferAttribute(new Float32Array(n).fill(cl),1));const c=new THREE.Color(col),ca=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(ca,i*3);k.setAttribute('color',new THREE.Float32BufferAttribute(ca,3));if(!k.attributes.normal)k.computeVertexNormals();if(k.attributes.uv)k.deleteAttribute('uv');parts.push(k)},
     bx=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d,1,2,1);g.translate(x,y,z);return g},bs=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g},
     rod=(a,b,r)=>{const A=V(...a),Bv=V(...b),L=A.distanceTo(Bv),g=new THREE.CylinderGeometry(r,r,L,4,1,true);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),Bv.clone().sub(A).normalize()));g.translate(...a);return g},
     cap=(r,y)=>{const g=new THREE.SphereGeometry(r,8,3,0,Math.PI*2,0,Math.PI*.5);g.translate(0,y,0);return g};
   for(const s of[-1,1]){add(bx(.16,.86,.18,s*.11,.47,0),s<0?1:2,2,'#fff');add(bx(.17,.09,.27,s*.11,.045,.04),s<0?1:2,0,'#222428');add(bx(.11,.58,.13,s*.28,1.19,0),s<0?3:4,1,'#fff');add(bx(.09,.1,.1,s*.28,.86,0),s<0?3:4,3,'#fff')}
   add(bx(.42,.62,.24,0,1.2,0),0,1,'#fff');{const g=new THREE.SphereGeometry(.115,10,8);g.translate(0,1.66,0);add(g,0,3,'#fff')}{const g=new THREE.SphereGeometry(.122,10,6,0,Math.PI*2,0,Math.PI*.55);g.translate(0,1.68,-.01);add(g,0,0,'#2a211b')}
   add(bs(.42,.34,.34,0,1.12,.42),5,0,'#b88a55');
   add(cap(.138,1.69),6,0,'#f2c230');{const g=new THREE.CylinderGeometry(.17,.17,.02,10,1,true);g.translate(0,1.7,0);add(g,6,0,'#f2c230')}
   add(cap(.13,1.69),7,0,'#1d2633');add(bs(.16,.02,.1,0,1.71,.12),7,0,'#1d2633');
   add(rod([0,1.12,.44],[0,.06,.95],.018),8,0,'#8a6a3f');add(bs(.42,.07,.12,0,.05,.97),8,0,'#3b3b3b');
   add(bs(.445,.5,.265,0,1.24,0),9,0,'#d9f23a');add(bs(.45,.05,.27,0,1.12,0),9,0,'#c8ccd0');add(bs(.45,.05,.27,0,1.32,0),9,0,'#c8ccd0');
   {const g=new THREE.SphereGeometry(.17,8,5);g.scale(1,1.2,.35);g.translate(.05,1.02,.21);add(g,10,0,'#a0522d')}add(rod([.08,1.08,.22],[-.4,1.34,.26],.022),10,0,'#3b2a1e');
   add(bs(.32,.4,.16,0,1.22,-.2),11,0,'#2f3e52');
   {const w=new THREE.TorusGeometry(.33,.03,3,12);w.rotateY(Math.PI/2);for(const z of[-.55,.55]){const g=w.clone();g.translate(0,.33,z);add(g,12,0,'#1e1611')}
    for(const[a,b]of[[[0,.33,-.55],[0,.92,-.12]],[[0,.92,-.12],[0,1.0,.4]],[[0,1.0,.4],[0,.33,.55]],[[0,.33,-.55],[0,.45,.1]],[[0,.45,.1],[0,.92,-.12]],[[0,1.0,.4],[0,1.15,.45]]])add(rod(a,b,.025),12,0,'#2b6f8e');
    add(bs(.5,.03,.03,0,1.15,.45),12,0,'#1e1611');add(bs(.12,.04,.22,0,.94,-.14),12,0,'#1e1611')}
   add(bs(.18,.2,.5,.62,.36,.45),13,0,'#8b5a2b');add(bs(.15,.15,.18,.62,.5,.76),13,0,'#8b5a2b');add(bs(.08,.07,.1,.62,.47,.88),13,0,'#3b2a1e');for(const[u,v]of[[-.06,-.18],[.06,-.18],[-.06,.18],[.06,.18]])add(bs(.05,.26,.05,.62+u,.13,.45+v),13,0,'#6b4523');
   add(rod([.62,.4,.2],[.62,.55,.08],.02),13,0,'#8b5a2b');add(rod([.3,.86,.02],[.62,.5,.68],.008),13,0,'#c2452d');
   add(bs(.26,.3,.1,-.27,.98,.08),14,0,'#6b4a2e');add(rod([.2,1.44,0],[-.24,1.1,.06],.012),14,0,'#6b4a2e');
   add(bs(.13,.09,.08,0,1.36,.15),15,0,'#1e1611');
   add(rod([.33,.84,.06],[.37,0,.17],.016),16,0,'#4a3424');add(bs(.12,.03,.03,.31,.85,.06),16,0,'#4a3424');
   add(cap(.142,1.69),17,0,'#c4241c');add(bs(.2,.03,.14,0,1.68,-.12),17,0,'#c4241c');
   /* part 18 was a delivery robot; the city has none (v43), so it has no mesh */
   add(cap(.138,1.69),19,0,'#f4f4f0');{const g=new THREE.CylinderGeometry(.17,.17,.02,10,1,true);g.translate(0,1.7,0);add(g,19,0,'#f4f4f0')}
   {const g=new THREE.CylinderGeometry(.11,.1,.2,8,1,true);g.translate(0,1.83,0);add(g,20,0,'#f6f6f2');const t=new THREE.SphereGeometry(.13,8,3);t.scale(1,.55,1);t.translate(0,1.94,0);add(t,20,0,'#f6f6f2')}
   let n=0;for(const p of parts)n+=p.attributes.position.count;const G0=new THREE.BufferGeometry();
   for(const[name,sz]of[['position',3],['normal',3],['color',3],['aPart',1],['aCl',1]]){const a=new Float32Array(n*sz);let i=0;for(const p of parts){a.set(p.attributes[name].array,i*sz);i+=p.attributes.position.count}G0.setAttribute(name,new THREE.BufferAttribute(a,sz))}
   /* browsers allow 16 vertex inputs, so the crowd packs its single numbers in pairs */
   {const pa=G0.attributes.aPart.array,ca=G0.attributes.aCl.array,pc=new Float32Array(n*2);for(let i=0;i<n;i++){pc[i*2]=pa[i];pc[i*2+1]=ca[i]}G0.deleteAttribute('aPart');G0.deleteAttribute('aCl');G0.setAttribute('aPC',new THREE.BufferAttribute(pc,2))}
   /* who lives here: pick roles first, then give every parent a child */
   const base=low?130:340,wsum=ROLE.reduce((s,r)=>s+r.w,0),picks=[];for(let i=0;i<base;i++){let pick=r3()*wsum,ro=0;for(;ro<ROLE.length-1;ro++){if(pick<ROLE[ro].w)break;pick-=ROLE[ro].w}picks.push(ro);if(ROLE[ro].n==='Parent')picks.push(RI('Child'))}
   const N=picks.length;pplN=pplOn=N;aBotA=new Float32Array(N*3);aSkinA=new Float32Array(N*3);const aP=new Float32Array(N),aSp=new Float32Array(N);aPose=new THREE.InstancedBufferAttribute(new Float32Array(N),1);aMv=new THREE.InstancedBufferAttribute(new Float32Array(N),1);aProp=new THREE.InstancedBufferAttribute(new Float32Array(N),1);
   aPose.setUsage(THREE.DynamicDrawUsage);aMv.setUsage(THREE.DynamicDrawUsage);
   const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
   mat.onBeforeCompile=sh=>{sh.uniforms.uT=pplU;sh.vertexShader='attribute vec2 aPC;attribute vec2 aPS;attribute vec3 aBot;attribute vec3 aSkin;\n#define aPart aPC.x\n#define aCl aPC.y\n#define aPh aPS.x\n#define aSp aPS.y\nattribute float aMv;attribute float aPose;attribute float aProp;uniform float uT;\n'+sh.vertexShader
      .replace('#include <begin_vertex>',`vec3 transformed=vec3(position);float mv=min(aMv,1.),amp=aMv>1.5?1.35:1.;float sw=sin(uT*aSp*(aMv>1.5?1.6:1.)+aPh);float pb=floor(aPart+.5);
        if(pb>4.5&&pb<5.5&&abs(aPose-3.)>.1)transformed*=0.;
        if(pb>5.5){float bt=exp2(pb-6.);if(mod(floor(aProp/bt+.01),2.)<.5)transformed*=0.;}
        if(mod(floor(aProp/32768.+.01),2.)>.5&&pb<5.5)transformed*=0.;
        if(pb>.5&&pb<2.5){float sg=pb<1.5?1.:-1.;float hip=sw*.55*sg*mv*amp,kn=max(0.,-sw*sg)*.7*mv*amp;if(aPose>.5&&aPose<1.5){hip=-1.5708;kn=1.5708;}
          if(aPose>5.5&&aPose<6.5){float pd=uT*7.+aPh;hip=-1.05+.42*sin(pd)*sg*mv;kn=1.15+.42*cos(pd)*sg*mv;}
          if(position.y<.48){vec3 q=transformed-vec3(0.,.48,0.);transformed=vec3(q.x,.48+q.y*cos(kn)-q.z*sin(kn),q.y*sin(kn)+q.z*cos(kn));}
          vec3 q=transformed-vec3(0.,.9,0.);transformed=vec3(q.x,.9+q.y*cos(hip)-q.z*sin(hip),q.y*sin(hip)+q.z*cos(hip));}
        if(pb>2.5&&pb<4.5){float sg=pb<3.5?-1.:1.;float an=sw*.45*sg*mv*amp;
          if(aPose>1.5&&aPose<2.5)an=-1.05+.28*sin(uT*7.+aPh+sg);else if(aPose>2.5&&aPose<3.5)an=-1.2;else if(aPose>3.5&&aPose<4.5){if(pb<3.5)an=-2.5;}else if(aPose>.5&&aPose<1.5)an=-.5;
          else if(aPose>4.5&&aPose<5.5)an=pb>3.5?-1.45+.45*sin(uT*3.2+aPh):-.15;else if(aPose>5.5&&aPose<6.5)an=-1.12;else if(aPose>7.5&&aPose<8.5)an=pb<3.5?-1.0:-.78+.14*sin(uT*9.+aPh);else if(aPose>8.5)an=-2.65+.12*sin(uT*4.+aPh+sg);
          vec3 q=transformed-vec3(0.,1.46,0.);transformed=vec3(q.x,1.46+q.y*cos(an)-q.z*sin(an),q.y*sin(an)+q.z*cos(an));}
        if(pb>7.5&&pb<8.5&&aPose>1.5&&aPose<2.5){float s2=.42*sin(uT*3.+aPh);vec3 q=transformed-vec3(0.,0.,.44);transformed=vec3(q.x*cos(s2)+q.z*sin(s2),q.y,-q.x*sin(s2)+q.z*cos(s2))+vec3(0.,0.,.44);}
        if(pb>12.5&&pb<13.5)transformed.y+=abs(sin(uT*9.+aPh))*.035*mv;
        if(aPose>.5&&aPose<1.5)transformed.y-=.45;
        if(pb<17.5||pb>18.5)transformed.y+=abs(sw)*.035*mv*amp*(aPose>5.5&&aPose<6.5?0.:1.);`)
      .replace('#include <color_vertex>',`#if defined(USE_COLOR)&&defined(USE_INSTANCING_COLOR)
        vec3 pc=aCl>2.5?aSkin:aCl>1.5?aBot:aCl>.5?instanceColor.rgb:color.rgb;
        vColor=vec4(pc,1.0);
        #endif`)};
   pplI=new THREE.InstancedMesh(G0,mat,N);pplI.userData.dyn=1;pplI.frustumCulled=false;pplI.castShadow=false;
   const BI=RI('Busker'),FV=RI('Food vendor'),CW=RI('Construction worker'),SG=RI('Security guard'),RES2=RI('Resident');let ci=0,bi=0,si=0,par=null;
   for(let i=0;i<N;i++){let ro=picks[i],R=ROLE[ro];const rob=R.n==='Delivery robot';
     const a={i,ro,name:rob?BOTN[i%BOTN.length]+'-'+(10+i%90):NAMES[(i*7)%NAMES.length],sub:(r3()*8)|0,home:pk3(SPOT.home),work:pk3(SPOT.work.length?SPOT.work:SPOT.any),x:0,z:0,ry:0,wp:[],wi:0,v:q3(1.15,1.55),st:'idle',act:'',until:0,pose:0,mv:0,seat:null,lat:0,hid:0,tag:'',
       top:R.top||pk3(PTOP),bot:R.bot||pk3(PBOT),skin:pk3(PSKIN),shift:r3()<.4,sc:1,pr:0};
     if(R.n==='Shopkeeper'){const s=STALL.find(s=>!s.own);if(s){s.own=a;a.stall=s}else a.ro=RES2}
     if(ro===FV){if(ci<CARTS.length){a.cart=CARTS[ci++];a.cart.own=a}else a.ro=RES2}
     if(ro===BI){if(bi<BUSK.length)a.busk=BUSK[bi++];else a.ro=RES2}
     if(ro===CW){if(SITES.length)a.site=SITES[i%SITES.length];else a.ro=RES2}
     if(ro===SG)a.post=POSTS[(si++)%POSTS.length];
     R=ROLE[a.ro];for(const[b,p]of R.pr||[])if(r3()<p)a.pr|=b;
     if(R.n==='Elderly'){a.v=q3(.6,.85);a.top=pk3(['#8f8a80','#6b5a46','#5a6b70','#a89f8f'])}
     if(R.n==='Parent')par=a;if(R.n==='Child'){a.kid=par;par.child=a;a.sc=.62;a.v=par.v;a.name=NAMES[(i*11+3)%NAMES.length];a.top=pk3(PTOP);a.home=par.home}
     if(rob){a.v=1.35;a.skin='#e8e6e0'}
     AG.push(a);new THREE.Color(a.bot).toArray(aBotA,i*3);new THREE.Color(a.skin).toArray(aSkinA,i*3);aP[i]=r3()*6.28;aSp[i]=a.v*4.6*(a.kid?1.45:1);aProp.array[i]=a.pr;pplI.setColorAt(i,new THREE.Color(a.top))}
   G0.setAttribute('aBot',new THREE.InstancedBufferAttribute(aBotA,3));G0.setAttribute('aSkin',new THREE.InstancedBufferAttribute(aSkinA,3));{const ps=new Float32Array(N*2);for(let i=0;i<N;i++){ps[i*2]=aP[i];ps[i*2+1]=aSp[i]}G0.setAttribute('aPS',new THREE.InstancedBufferAttribute(ps,2))}
   G0.setAttribute('aMv',aMv);G0.setAttribute('aPose',aPose);G0.setAttribute('aProp',aProp);scene.add(pplI);PPLX={G0,mat}}
  const EVT={on:false,x:0,z:0,r:0,until:0,n:''};
  const hourNow=()=>CLK.run?CLK.h:10;
  const minsTo=(h)=>{const n=hourNow();let d=h-n;if(d<=0)d+=24;return d*60};
  const between=(h,a,b)=>a<b?h>=a&&h<b:h>=a||h<b;
  function freeSeat(tag,x,z){const l=SEAT.filter(s=>!s.busy&&(!tag||s.tag===tag||(tag==='hub'&&s.tag.startsWith('hub'))));if(!l.length)return null;if(x==null)return pk3(l);
    let b=null,bd=1e18;for(const s of l){const d=Math.hypot(s.x-x,s.z-z)+r3()*40;if(d<bd){bd=d;b=s}}return b}
  const busker=a=>{let b=null,bd=180;for(const o of AG){if(!o.busk||o.st!=='do'||o.pose!==8)continue;const d=Math.hypot(o.x-a.x,o.z-a.z);if(d<bd){bd=d;b=o}}return b};
  /* what should this person do next */
  function plan(a){const h=hourNow(),R=ROLE[a.ro].n,dz=a.work?a.work.d:'the city';if(a.seat){a.seat.busy=0;a.seat=null}
    const home=()=>({k:'in',p:a.home,t:minsTo(R==='Officer'?14:a.shift?8:7.2)+q3(0,40),s:'At home in '+(a.home?a.home.d:'the city')});
    const near=(l,r)=>nearPick(l,a.x,a.z,r||230)||pk3(SPOT.any);
    const wander=(s)=>{const sp=near(SPOT.any,260);return{k:'walk',p:sp,t:q3(15,40),s:s||'Taking a walk in '+sp.d}};
    const sitAt=(tag,s,t)=>{let st=freeSeat(tag,a.x,a.z);if(st&&Math.hypot(st.x-a.x,st.z-a.z)>320&&a.loc)st=freeSeat(null,a.x,a.z);return st?{k:'sit',seat:st,t,s}:wander()};
    const cartNear=()=>{let c=null,bd=260;for(const k of CARTS){if(!k.own||k.own.st!=='do')continue;const d=Math.hypot(k.x-a.x,k.z-a.z);if(d<bd){bd=d;c=k}}return c};
    const buy=()=>{const c=cartNear();if(!c)return null;const j=q3(-1.1,1.1);return{k:'stand',p:{x:c.x+c.fx*1.9+c.fz*j,z:c.z+c.fz*1.9-c.fx*j},face:[c.x,c.z],t:q3(3,7),s:'Buying '+c.item.toLowerCase()+' from '+c.own.name+"'s cart"}};
    const listen=()=>{const b=busker(a);if(!b)return null;const an=r3()*2.4-1.2+Math.atan2(Math.sin(b.ry),Math.cos(b.ry)),r=q3(2.6,4.2);return{k:'stand',p:{x:b.x+Math.sin(an)*r,z:b.z+Math.cos(an)*r},face:[b.x,b.z],t:q3(5,15),s:'Listening to '+b.name+' play guitar',phone:r3()<.3}};
    const treat=()=>(r3()<.3&&buy())||(r3()<.25&&listen())||null;
    /* street life: window shopping, waiting at the lights, a chat on the pavement, or just walking the block */
    const street=()=>{const r=r3();if(r<.24){const s=near(SPOT.shop.length?SPOT.shop:SPOT.any,130);return{k:'stand',p:{x:s.x,z:s.z},face:[s.dx,s.dz],t:q3(2,6),s:'Looking in a shop window in '+s.d,phone:r3()<.15}}
      if(r<.42){const J=near(SJ,160);if(J)return{k:'stand',p:{x:J.x+pk3([-7.6,7.6])+q3(-.9,.9),z:J.z+pk3([-7.6,7.6])+q3(-.9,.9)},face:[J.x,J.z],t:q3(.6,1.6),s:'Waiting to cross',phone:r3()<.3}}
      if(r<.54){const s=near(SPOT.any,110);return{k:'stand',p:{x:s.x+q3(-1,1),z:s.z+q3(-1,1)},t:q3(3,9),s:'Chatting on the pavement',phone:r3()<.5}}
      if(r<.63){const st=freeSeat('bus',a.x,a.z);if(st&&Math.hypot(st.x-a.x,st.z-a.z)<190)return{k:'sit',seat:st,t:q3(25,70),s:'Waiting for the bus at '+st.n}}
      const sp=near(SPOT.any,230);return{k:'walk',p:sp,t:q3(.5,3),s:'Walking along the street in '+sp.d}};
    if(a.loc&&/^(Student|Office worker|Resident|Visitor|Parent|Dog walker)$/.test(R)&&between(h,7,22.5)&&r3()<.5&&!(R==='Office worker'&&(between(h,8.5,12)||between(h,13,17.5))))return street();
    if(EVT.on&&CLK.tm<EVT.until&&/Student|Resident|Visitor|Runner|Office|Parent|Elderly/.test(R)&&r3()<.55&&!(R==='Office worker'&&between(h,8,12)))return{k:'stand',p:{x:EVT.x+q3(-EVT.r,EVT.r),z:EVT.z+q3(-EVT.r,EVT.r)},t:q3(25,60),s:'At the '+EVT.n,face:[EVT.fx,EVT.fz]};
    switch(R){
      case'Student':{if(!between(h,7,21))return home();const tr=treat();if(tr)return tr;if(h<11.5){if(a.loc){let b=HUBS[0],bd=1e9;for(const x of HUBS){const d=Math.hypot(x.x-a.x,x.z-a.z);if(d<bd){bd=d;b=x}}a.sub=b.i}return sitAt('hub'+a.sub,'Studying '+SUBN(a.sub)+' at the hub',q3(40,90))}
        if(h<13)return r3()<.5?sitAt('plaza','Having lunch at Exchange Plaza',q3(30,50)):wander('Getting lunch');
        if(h<16)return r3()<.35?{k:'in',p:LIBDOOR,t:q3(40,90),s:'Studying inside the library'}:sitAt('lib','Reading outside the library',q3(30,70));return r3()<.4?sitAt('park','Relaxing in Central Park',q3(20,50)):wander()}
      case'Office worker':{if(!between(h,7.5,20.5))return home();if(between(h,8,12)||between(h,13,17.5)){if(r3()<.3)return buy()||{k:'stand',p:a.work,t:q3(6,12),s:'On a coffee break',phone:1};return{k:'in',p:a.work,t:q3(25,70),s:'At work in '+dz}}
        if(h<13)return buy()||sitAt('plaza','On lunch break',q3(25,45));return treat()||(r3()<.5?wander('Heading out after work'):{k:'in',p:near(SPOT.shop.length?SPOT.shop:SPOT.any),t:q3(15,30),s:'Shopping after work'})}
      case'Shopkeeper':if(!between(h,8,21)||!a.stall)return home();return{k:'work',p:{x:a.stall.x+a.stall.nx*2.05,z:a.stall.z+a.stall.nz*2.05},face:[-a.stall.nx,-a.stall.nz],t:q3(60,140),s:'Running a stall in '+a.stall.d};
      case'Courier':if(!between(h,7,22))return home();return{k:'carry',p:near(SPOT.any,300),t:q3(1,3),s:'Delivering a parcel'};
      case'Street cleaner':if(!between(h,5.5,15))return home();return{k:'sweep',p:near(SPOT.any,200),t:q3(2,5),s:'Cleaning the streets'};
      case'Officer':{const J=near(SJ,320);if(!J)return wander('On patrol');return r3()<.5?{k:'walk',p:near(SPOT.any,260),t:q3(5,15),s:'On patrol'}:{k:'stand',p:{x:J.x+pk3([-7.6,7.6]),z:J.z+pk3([-7.6,7.6])},t:q3(15,35),s:'Watching the junction',face:[J.x,J.z]}}
      case'Medic':{const on=a.shift?between(h,19,7):between(h,7,19);if(!on)return home();return r3()<.25?{k:'stand',p:HOSP,t:q3(8,15),s:'On a break outside the hospital',phone:1}:{k:'in',p:HOSP,t:q3(40,110),s:'On shift at the hospital'}}
      case'Teacher':if(!between(h,7.5,18))return home();if(h<16){const hb=HUBS.find(x=>x.i===a.sub)||HUBS[0];return{k:'stand',p:{x:hb.x+q3(-3,3),z:hb.z+q3(-3,3)},face:[(hb.x+hb.px)/2,(hb.z+hb.pz)/2],t:q3(40,90),s:'Teaching '+SUBN(a.sub)}}return{k:'in',p:LIBDOOR,t:q3(40,90),s:'Planning lessons at the library'};
      case'Runner':if(between(h,6,8.5)||between(h,17,20)||r3()<.35)return{k:'jog',p:a.loc?near(SPOT.any,300):pk3(SPOT.any.filter(s=>/Park|Garden/.test(s.d))),t:5,s:'Out for a run'};if(between(h,9,17))return{k:'in',p:a.work,t:q3(40,90),s:'At work in '+dz};return home();
      case'Construction worker':{if(!between(h,7,18)||!a.site)return home();const S=a.site;if(between(h,12,13))return buy()||{k:'stand',p:pk3(S.wp),t:q3(10,25),s:'On lunch break at the '+S.n+' site',phone:1};
        return r3()<.28?{k:'carry',p:pk3(S.wp),t:q3(1,3),s:'Carrying materials on the '+S.n+' site'}:{k:'work',p:pk3(S.wp),faceAt:[S.cx+.01,S.cz],t:q3(20,60),s:'Building the '+S.n+' in '+S.d}}
      case'Traffic officer':{if(!between(h,7,21))return home();const J=near(SJ,400);if(!J)return wander('On patrol');const sx=pk3([-1,1]),sz=pk3([-1,1]);return{k:'direct',p:{x:J.x+sx*8.4,z:J.z+sz*8.4},faceAt:[J.x,J.z],t:q3(30,80),s:'Directing traffic at a junction in '+distAt(J.x,J.z)}}
      case'Gardener':{if(!between(h,7,17))return home();const p=a.loc&&Math.hypot(a.x-340,a.z-165)>400?near(SPOT.any,200):pk3(PARKW);return{k:'garden',p,face:[r3()-.5,r3()-.5],t:q3(12,35),s:'Tending the gardens in '+(p.d||'the park')}}
      case'Food vendor':{const c=a.cart;if(!c||!between(h,7.5,22))return home();return{k:'serve',p:{x:c.x-c.fx*1.05,z:c.z-c.fz*1.05},face:[c.fx,c.fz],t:q3(60,140),s:'Selling '+c.item.toLowerCase()+' from a cart in '+c.d}}
      case'Busker':{const b=a.busk;if(!b||!between(h,10.5,22.5))return home();return r3()<.15?buy()||wander('Taking a break from playing'):{k:'play',p:b,face:[r3()-.5,r3()-.5],t:q3(40,100),s:'Playing guitar in '+b.d}}
      case'Security guard':{const on=a.shift?between(h,20,8):between(h,8,20);const P=a.post;if(!on||!P)return home();return r3()<.25?{k:'walk',p:{x:P.x+q3(-14,14),z:P.z+q3(-14,14)},t:q3(1,3),s:'Patrolling outside '+P.n}:{k:'stand',p:P,dir:[P.fx,P.fz],t:q3(25,60),s:'Guarding '+P.n}}
      case'Dog walker':if(!between(h,6,21.5))return home();return{k:'walk',p:a.loc||r3()<.4?near(SPOT.any,200):pk3(PARKW),t:q3(1,5),s:'Walking the dog'};
      case'Parent':{if(!between(h,8,20))return home();const kn=a.child?a.child.name:'the kids';const r=r3();if(r<.3)return sitAt('park','At the park with '+kn,q3(20,45));if(r<.45)return buy()||wander('Out with '+kn);if(r<.6)return{k:'in',p:LIBDOOR,t:q3(25,60),s:'Reading with '+kn+' at the library'};if(r<.7)return listen()||wander('Out with '+kn);return wander('Out with '+kn)}
      case'Elderly':if(!between(h,7,19.5))return home();return r3()<.55?sitAt(r3()<.5?'park':r3()<.5?'plaza':'lib','Resting on a bench',q3(30,80)):(treat()||{k:'walk',p:near(SPOT.any,140),t:q3(5,15),s:'Taking a slow walk',slow:1});
      case'Cyclist':if(!between(h,6,22.5))return home();return{k:'ride',p:near(SPOT.any,420),t:q3(.3,1),s:'Cycling through the city'};
      case'Mail carrier':if(!between(h,8,16.5))return home();{const s=near(BLDS,140);return{k:'mail',p:s,face:[s.nx,s.nz],t:q3(.4,1.2),s:'Delivering mail in '+s.d}}
      case'Technician':{const on=a.shift?between(h,21,5):between(h,8,18);if(!on)return home();const s=near(SIG,300);if(!s)return wander();return{k:'reach',p:{x:s.x-s.lx*.7,z:s.z-s.lz*.7},face:[s.lx,s.lz],t:q3(20,50),s:'Repairing a traffic light in '+distAt(s.x,s.z)}}
      case'Firefighter':{const on=a.shift?between(h,20,8):between(h,8,20);const F=FIRE;if(!on||!F)return home();const r=r3();if(r<.45)return{k:'in',p:F,t:q3(30,80),s:'On duty at Fire Station 3'};
        if(r<.8)return{k:'work',p:{x:F.x-F.nx*1.2+F.nz*q3(-3,3),z:F.z-F.nz*1.2-F.nx*q3(-3,3)},face:[-F.nx,-F.nz],t:q3(10,25),s:'Checking the fire engine'};return{k:'stand',p:{x:F.x+F.nz*5,z:F.z-F.nx*5},t:q3(5,12),s:'On a break outside the fire station',phone:1}}
      case'Delivery robot':if(!between(h,7,23.5))return{k:'in',p:near(BLDS,200),t:minsTo(7)+q3(0,30),s:'Charging overnight'};{const s=near(BLDS,260);return{k:'roll',p:s,face:[s.nx,s.nz],t:q3(.3,1),s:'Delivering a package in '+s.d}}
      case'Librarian':{if(!between(h,8,19))return home();if(r3()<.5)return{k:'in',p:LIBDOOR,t:q3(30,80),s:'Helping readers at the library'};const hb=pk3(HUBS);return{k:'carry',p:{x:(hb.x+hb.px)/2+q3(-3,3),z:(hb.z+hb.pz)/2+q3(-3,3)},t:q3(1,3),s:'Taking new books to the '+SUBN(hb.i)+' hub'}}
      case'Child':return{k:'follow',p:{x:a.x,z:a.z},t:5,s:'Out with '+(a.kid?a.kid.name:'family')};
      default:{if(!between(h,8.5,23))return home();if(h>=19)return treat()||(r3()<.5?sitAt(r3()<.5?'plaza':'park','Out for the evening',q3(20,45)):wander('Out for the evening'));
        return treat()||(r3()<.35?sitAt(r3()<.5?'park':'plaza',r3()<.5?'Sitting in Central Park':'People-watching at the plaza',q3(20,45)):wander())}}}
  /* walking round things: a leg of a walk that would pass through a stair tower, a kiosk or a building corner bends round the side that is free */
  let BXG=null;const BXC=16,bxk=(x,z)=>x*8192+z;
  function bxGrid(){BXG=new Map();for(const o of COL){if(o.c||(o.hw<.1&&o.hd<.1))continue;const R=o.r+.6;
      for(let x=Math.floor((o.x-R)/BXC);x<=Math.floor((o.x+R)/BXC);x++)for(let z=Math.floor((o.z-R)/BXC);z<=Math.floor((o.z+R)/BXC);z++){const k=bxk(x,z);let l=BXG.get(k);if(!l)BXG.set(k,l=[]);l.push(o)}}}
  const _bxs=new Set();
  function bxNear(x0,z0,x1,z1){if(!BXG)bxGrid();_bxs.clear();const cx0=Math.floor(Math.min(x0,x1)/BXC),cx1=Math.floor(Math.max(x0,x1)/BXC),cz0=Math.floor(Math.min(z0,z1)/BXC),cz1=Math.floor(Math.max(z0,z1)/BXC);
    if((cx1-cx0+1)*(cz1-cz0+1)>400)return _bxs;for(let x=cx0;x<=cx1;x++)for(let z=cz0;z<=cz1;z++){const l=BXG.get(bxk(x,z));if(l)for(const o of l)_bxs.add(o)}return _bxs}
  const loc=(o,x,z)=>{const dx=x-o.x,dz=z-o.z;return[dx*o.co-dz*o.si,dx*o.si+dz*o.co]},wld=(o,lx,lz)=>[o.x+lx*o.co+lz*o.si,o.z-lx*o.si+lz*o.co];
  const inBox=(o,x,z,m)=>{const[lx,lz]=loc(o,x,z);return Math.abs(lx)<o.hw+m&&Math.abs(lz)<o.hd+m};
  /* where a straight walk from P to Q first enters a box grown by m, as a fraction of the way, or -1 */
  function segBox(o,px,pz,qx,qz,m){const[ax,az]=loc(o,px,pz),[bx,bz]=loc(o,qx,qz),ew=o.hw+m,ed=o.hd+m;let t0=0,t1=1;
    for(const[p,d,e]of[[ax,bx-ax,ew],[az,bz-az,ed]]){if(Math.abs(d)<1e-9){if(p<-e||p>e)return -1;continue}let u=(-e-p)/d,v=(e-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return -1}return t0}
  const footOK=(x,z,skip)=>{if(RDS.some(r=>segD(x,z,r)<r[4]+.2))return false;for(const o of bxNear(x,z,x,z))if(o!==skip&&inBox(o,x,z,.3))return false;return true};
  const PM=.45,kidWall=(x,z)=>{for(const o of bxNear(x,z,x,z))if(inBox(o,x,z,.25))return true;return false};
  function detour(a){const P=[a.x,a.z],pts=[];for(let k=0;k<a.wp.length;k+=2)pts.push({x:a.wp[k],z:a.wp[k+1],X:a.wx[k>>1]});
    let px=a.x,pz=a.z,po=null,adds=0;
    for(let k=0;k<pts.length&&adds<16;k++){const Q=pts[k];if(Q.X){px=Q.x;pz=Q.z;po=null;continue}
      let best=null,bt=2;for(const o of bxNear(px,pz,Q.x,Q.z)){if(o===po||o===Q.o||inBox(o,px,pz,.05)||inBox(o,Q.x,Q.z,.05))continue;const t=segBox(o,px,pz,Q.x,Q.z,PM-.12);if(t>=0&&t<bt){bt=t;best=o}}
      if(!best){px=Q.x;pz=Q.z;po=Q.o;continue}
      const o=best,ew=o.hw+PM,ed=o.hd+PM,[ax,az]=loc(o,px,pz),[bx,bz]=loc(o,Q.x,Q.z),dx=bx-ax,dz=bz-az;let opt=null;
      for(const sd of[1,-1]){const cs=[[-ew,-ed],[ew,-ed],[ew,ed],[-ew,ed]].filter(([cx,cz])=>((cx-ax)*dz-(cz-az)*dx)*sd>0).sort((p,q)=>(p[0]*dx+p[1]*dz)-(q[0]*dx+q[1]*dz));
        if(!cs.length)continue;const w=cs.map(([cx,cz])=>wld(o,cx,cz));let L=0,lx=px,lz=pz,bad=0;for(const[x,z]of w){L+=Math.hypot(x-lx,z-lz);lx=x;lz=z;if(!footOK(x,z,o))bad++}L+=Math.hypot(Q.x-lx,Q.z-lz);
        if(!bad&&(!opt||L<opt.L))opt={L,w}}
      if(!opt){px=Q.x;pz=Q.z;po=Q.o;continue}
      pts.splice(k,0,...opt.w.map(([x,z])=>({x,z,X:undefined,o})));adds+=opt.w.length;k--}
    if(!adds)return;a.wp.length=0;a.wx.length=0;for(let k=0;k<pts.length;k++){a.wp.push(pts[k].x,pts[k].z);if(pts[k].X)a.wx[k]=pts[k].X}}
  function go(a,tx,tz){a.wp.length=0;a.wi=0;a.cg=-1;a.wq=0;if(a.wt){a.wt=0}if(a.xg){a.xg.on=Math.max(0,a.xg.on-1);a.xg=null;a.spd=a.sp0||a.spd}if(!a.wx)a.wx=[];a.wx.length=0;
    if(a.dw==null){a.dw=(Math.random()-.45)*1.5;a.jt=(Math.random()-.5)*2}
    if(Math.hypot(tx-a.x,tz-a.z)<35&&!crossRoad(a.x,a.z,tx,tz))a.wp.push(tx,tz);
    else if(!pRoute(a.x,a.z,tx,tz,a.wp,a.wx,a.dw,a.jt)){legX(a.x,a.z,tx,tz,a.wp,a.wx);a.wp.push(tx,tz)}detour(a)}
  const POSEK={carry:3,sweep:2,ride:6};
  function startPlan(a){if(a.kid){a.st='follow';a.act='Out with '+a.kid.name;return}const P=plan(a);a.P=P;a.act=P.s;a.hid=0;a.mv=P.k==='roll'?0:1;a.pose=POSEK[P.k]||0;if(P.k==='jog')a.mv=2;
    const tgt=P.seat?{x:P.seat.x+Math.sin(P.seat.ry)*.15,z:P.seat.z+Math.cos(P.seat.ry)*.15}:P.p;if(P.seat)P.seat.busy=1,a.seat=P.seat;a.st='walk';
    const sp=P.k==='jog'?3.1:P.k==='sweep'?.75:P.k==='carry'?1.75:P.k==='ride'?5.2:P.k==='roll'?1.35:P.slow?a.v*.75:a.v;a.spd=sp;go(a,tgt.x,tgt.z);if(P.k==='in')a.wp.push(tgt.dx,tgt.dz)}
  const POSEA={work:2,serve:2,garden:2,direct:5,play:8,reach:9};
  function arrive(a){const P=a.P;a.mv=0;a.until=CLK.tm+P.t;
    if(P.k==='in'){a.st='in';a.hid=1;a.pose=0}else if(P.k==='sit'){a.st='do';a.pose=1;a.ry=P.seat.ry}else if(POSEA[P.k]!=null){a.st='do';a.pose=POSEA[P.k];if(P.faceAt)a.ry=Math.atan2(P.faceAt[0]-a.x,P.faceAt[1]-a.z);else if(P.face)a.ry=Math.atan2(P.face[0],P.face[1])}
    else if(P.k==='stand'){a.st='do';a.pose=P.phone&&r3()<.6?4:0;if(P.dir)a.ry=Math.atan2(P.dir[0],P.dir[1]);else if(P.face)a.ry=Math.atan2(P.face[0]-a.x,P.face[1]-a.z)}
    else if(P.k==='mail'||P.k==='roll'){a.st='do';a.pose=0;if(P.face)a.ry=Math.atan2(P.face[0],P.face[1])}
    else if(P.k==='ride'){a.st='do';a.pose=6;a.until=CLK.tm+q3(.2,.6)}
    else if(P.k==='carry'){a.st='do';a.pose=3;a.until=CLK.tm+q3(.6,1.5)}else{a.st='do';a.pose=P.k==='sweep'?2:0;if(P.k==='jog'||P.k==='sweep'||P.k==='walk')a.until=CLK.tm+(P.k==='walk'?q3(1,4):.2)}}
  /* spread everyone across the city as if the day were already under way */
  function seedPeople(){for(const a of AG){if(a.seat){a.seat.busy=0;a.seat=null}if(a.kid)continue;const P=plan(a);a.P=P;a.act=P.s;
      const tgt=P.seat?{x:P.seat.x,z:P.seat.z}:P.k==='in'?{x:P.p.dx,z:P.p.dz}:P.p;if(P.seat){P.seat.busy=1;a.seat=P.seat}
      if(r3()<.55||P.k==='in'||P.seat||POSEA[P.k]!=null||P.k==='stand'){a.x=tgt.x;a.z=tgt.z;a.wp.length=0;arrive(a);a.until=CLK.tm+q3(1,P.t)}
      else{const sp=pk3(SPOT.any);a.x=sp.x;a.z=sp.z;startPlan(a)}}
    for(const a of AG)if(a.kid){a.x=a.kid.x+.6;a.z=a.kid.z;a.st='follow'}}
  /* keep the crowd where you are: people far out of sight step out of a door near you instead, like a camera that never runs out of extras */
  const INSIDE={on:false,x:0,z:0};const FOC={x:0,z:0,fx:0,fz:1};let recT=0,recI=0,doorN=0;const FRU=new THREE.Frustum(),_fm=new THREE.Matrix4(),_fs=new THREE.Sphere(new THREE.Vector3(),4);
  const canMove=(a,i)=>!a.off&&!a.ctl&&!a.kid&&i!==watchI&&!ROLE[a.ro].bound&&!/Teacher|Medic|Shopkeeper/.test(ROLE[a.ro].n);
  function focusAt(){FRU.setFromProjectionMatrix(_fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));FOC.x=cam.position.x;FOC.z=cam.position.z;cam.getWorldDirection(_v);const l=Math.hypot(_v.x,_v.z)||1;FOC.fx=_v.x/l;FOC.fz=_v.z/l;if(INSIDE.on){FOC.x=INSIDE.x;FOC.z=INSIDE.z}}
  function relocate(a,lo,hi,hide){for(let k=0;k<30;k++){const s=pk3(SPOT.any),dx=s.x-FOC.x,dz=s.z-FOC.z,d=Math.hypot(dx,dz);if(d<lo||d>hi)continue;let door=0;if(hide&&d<118){_fs.center.set(s.x,1,s.z);if(FRU.intersectsSphere(_fs)){if(!s.bld||d<20||doorN<1)continue;door=1;doorN--}else if(r3()>32/d)continue}else if(!hide&&r3()>26/d)continue;
      if(a.seat){a.seat.busy=0;a.seat=null}a.x=s.x;a.z=s.z;a.wp.length=0;a.wi=0;a.wt=0;if(a.xg){a.xg.on=Math.max(0,a.xg.on-1);a.xg=null;a.spd=a.sp0||a.spd}a.loc=1;a.home=nearPick(SPOT.home.length?SPOT.home:BLDS,s.x,s.z,260)||a.home;a.work=nearPick(SPOT.work.length?SPOT.work:BLDS,s.x,s.z,260)||a.work;
      if(door){a.x=s.dx;a.z=s.dz}a.hid=0;a.st='idle';if(a.child){a.child.x=a.x+.6;a.child.z=a.z}return true}return false}
  function recycle(dt){recT+=dt;if(recT<.15)return;recT=0;focusAt();const RF=low?140:170;let n=0,lim=low?6:14;doorN=low?1:2;
    for(let c=0;c<AG.length&&n<lim;c++){recI=(recI+1)%AG.length;const a=AG[recI];if(recI>=pplOn||!canMove(a,recI))continue;const d=Math.hypot(a.x-FOC.x,a.z-FOC.z);if(d<RF)continue;if(relocate(a,12,RF-15,true))n++}}
  function crowdHere(x,z){focusAt();if(x!=null){FOC.x=x;FOC.z=z}for(let i=0;i<pplOn;i++){const a=AG[i];if(!canMove(a,i))continue;if(Math.hypot(a.x-FOC.x,a.z-FOC.z)<(low?140:170))continue;if(relocate(a,8,low?130:160,false)){const P=plan(a);a.P=P;a.act=P.s;const t=P.seat?{x:P.seat.x,z:P.seat.z}:P.k==='in'?null:P.p;
        if(P.seat){P.seat.busy=1;a.seat=P.seat}if(t&&Math.hypot(t.x-a.x,t.z-a.z)<200&&r3()<.6){a.x=t.x;a.z=t.z;arrive(a);a.until=CLK.tm+q3(1,P.t)}else startPlan(a)}}
    for(const a of AG)if(a.kid){a.x=a.kid.x+.6;a.z=a.kid.z}}
  const _pm=new THREE.Matrix4(),ZERO=new THREE.Matrix4().makeScale(0,0,0),_ks=V();let pDirty=1;
  /* personal space: people near the camera never stand or walk inside each other. Two who pick the same spot end up side by side */
  const SPG=new Map(),SPL=[];let spT=0;
  function space(dt){if((spT+=dt)<.05)return;const h=spT;spT=0;const cx=cam.position.x,cz=cam.position.z,R=low?45:70;SPG.clear();SPL.length=0;
    for(let i=0;i<pplOn;i++){const a=AG[i];if(a.off||a.hid||a.ctl||a.pose===1||a.pose===6||a.seat)continue;if(Math.abs(a.x-cx)>R||Math.abs(a.z-cz)>R)continue;
      const k=Math.floor(a.x/2.5)*8192+Math.floor(a.z/2.5);let l=SPG.get(k);if(!l)SPG.set(k,l=[]);l.push(i);SPL.push(i)}
    const mx=Math.min(.12,h*1.6),sd=Math.min(.06,h*.9);
    for(const i of SPL){const a=AG[i];if(a.kid)continue;const gx=Math.floor(a.x/2.5),gz=Math.floor(a.z/2.5),ra=.34*(a.sc||1),wa=a.st==='walk'&&!a.wt,va=wa?a.spd||1.2:0,avx=Math.sin(a.ry)*va,avz=Math.cos(a.ry)*va;
      for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const l=SPG.get((gx+ox)*8192+gz+oz);if(!l)continue;
        for(const j of l){const b=AG[j];if(b.kid?b.kid===a:j<=i)continue;const m=ra+.34*(b.sc||1);let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>2.6)continue;
          const wb=b.st==='walk'&&!b.wt;
          /* about to walk into each other: both ease sideways a little, each to their own right, well before they meet */
          if(d>=m){if(!wa&&!wb)continue;const vb=wb?b.spd||1.2:0,wx=Math.sin(b.ry)*vb-avx,wz=Math.cos(b.ry)*vb-avz,w2=wx*wx+wz*wz,dw=dx*wx+dz*wz;if(dw>=0||w2<.04)continue;
            const t=Math.min(1.6,-dw/w2),qx=dx+wx*t,qz=dz+wz*t,q=Math.hypot(qx,qz),need=m+.12;if(q>=need)continue;
            let ux,uz;if(q>.05){ux=qx/q;uz=qz/q}else{const wl=Math.sqrt(w2);ux=wz/wl;uz=-wx/wl}
            const f=sd*(need-q)/need,ka=wa?(wb&&!b.kid?.5:1):0,kb=wb&&!b.kid?(wa?.5:1):0;a.x-=ux*f*ka*2;a.z-=uz*f*ka*2;b.x+=ux*f*kb*2;b.z+=uz*f*kb*2;continue}
          if(d<1e-3){const t=(i*2.399+j*.7)%6.283;dx=Math.cos(t);dz=Math.sin(t)}else{dx/=d;dz/=d}
          const push=Math.min(mx,m-d),pa=wa?1:.4,pb=b.kid?0:wb?1:.4,f=push/(pa+pb);a.x-=dx*f*pa;a.z-=dz*f*pa;b.x+=dx*f*pb;b.z+=dz*f*pb}}
      /* and nobody is ever pushed into a wall, a stair tower or a kiosk */
      if(BXG)for(const o of bxNear(a.x,a.z,a.x,a.z)){if(a.st==='walk'&&a.wi<a.wp.length&&inBox(o,a.wp[a.wi],a.wp[a.wi+1],.4))continue;if(hit(o,a.x,a.z,.22)&&hN.d<.6){a.x+=hN.x*hN.d;a.z+=hN.z*hN.d}}}}
  /* your car coming: people in its way step aside instead of being driven through */
  function dodge(dt,me){if(me.v<.8)return;const fx=me.fx,fz=me.fz,ahead=2.6+me.v*1.3;
    for(let i=0;i<pplOn;i++){const a=AG[i];if(a.off||a.hid||a.ctl||a.kid)continue;const dx=a.x-me.x,dz=a.z-me.z;if(Math.abs(dx)>ahead+3||Math.abs(dz)>ahead+3)continue;
      const al=dx*fx+dz*fz;if(al<-2.6||al>ahead)continue;const la=dx*fz-dz*fx,need=1.75;if(Math.abs(la)>=need)continue;
      const sg=Math.abs(la)<.05?((i&1)?1:-1):Math.sign(la),inside=al<2.6;
      const nl=inside?sg*need:sg*Math.min(need,Math.abs(la)+dt*(me.v>8?5.5:3.6));const d=nl-la;a.x+=fz*d;a.z+=-fx*d;
      if(a.seat&&inside){a.seat.busy=0;a.seat=null;a.pose=0;a.st='idle'}
      if(a.st!=='walk')a.ry=Math.atan2(-dx,-dz)}}
  function simPeople(dt,me){const gm=dt*(CLK.run?CLK.sp:30)/60;CLK.tm+=gm;let ch=0;recycle(dt);
    space(dt);if(me&&me.on&&!me.w&&!me.rd)dodge(dt,me);
    for(let i=0;i<AG.length;i++){const a=AG[i];if(i>=pplOn){if(!a.off){a.off=1;pplI.setMatrixAt(i,ZERO);if(a.seat){a.seat.busy=0;a.seat=null}}continue}if(a.off){a.off=0;if(!a.kid)startPlan(a)}
      if(a.ctl){continue}
      if(a.kid){const p=a.kid;if(p.off){a.hid=1}else{const sx=Math.cos(p.ry),sz=-Math.sin(p.ry);const kb=a.kb=BXG&&kidWall(p.x+sx*.62,p.z+sz*.62)?-1:1;a.x=p.x+sx*.62*kb-Math.sin(p.ry)*.05;a.z=p.z+sz*.62*kb-Math.cos(p.ry)*.05;a.ry=p.ry;a.hid=p.hid;a.mv=p.mv;a.pose=p.pose===1||p.pose===4||p.pose>4?0:p.pose===3?0:p.pose;a.st=p.st==='walk'?'walk':'do';a.act=p.ctl?'Waiting for '+p.name:'Out with '+p.name}}
      else if(a.st==='idle'){startPlan(a)}
      else if(a.st==='walk'){let step=a.spd*dt;while(step>0&&a.wi<a.wp.length){const tx=a.wp[a.wi],tz=a.wp[a.wi+1],dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);
          const X=a.wx&&a.wx[a.wi>>1];if(X&&a.cg!==a.wi){if(!pCan(a,X,dt)){if(!a.wt){a.wt=1;a.mv0=a.mv;a.mv=0}if(d>.05)a.ry=Math.atan2(dx,dz);break}
            a.cg=a.wi;a.xg=X;X.on++;a.sp0=a.spd;a.spd=Math.max(a.spd,1.45);step=Math.max(step,a.spd*dt);if(a.wt){a.wt=0;a.mv=a.mv0||1}}
          if(d<(a.wi+2<a.wp.length?.3:.05)){a.wi+=2;continue}
          const s=Math.min(step,d);a.x+=dx/d*s;a.z+=dz/d*s;step-=s;a.ry=Math.atan2(dx,dz);if(s>=d-1e-6)a.wi+=2}
        if(a.xg&&a.wi>a.cg){a.xg.on=Math.max(0,a.xg.on-1);a.xg=null;a.spd=a.sp0||a.spd}
        /* never stall: a walker held in place by the crowd for 2.5 s moves on to the next point */
        if(a.wt||a.xg){a.sk=0}else if((a.sk=(a.sk||0)+dt)>2.5){if(Math.hypot(a.x-a.skx,a.z-a.skz)<.3&&a.wi<a.wp.length&&!(a.wx&&a.wx[(a.wi>>1)+1]))a.wi+=2;a.sk=0;a.skx=a.x;a.skz=a.z}
        if(a.wi>=a.wp.length)arrive(a)}
      else if(CLK.tm>=a.until){if(a.st==='do'&&a.P&&(a.P.k==='jog'||a.P.k==='sweep')&&CLK.tm<(a.P.end||(a.P.end=a.until+(a.P.k==='jog'?q3(25,50):q3(60,140))))){const sp=nearPick(SPOT.any.filter(s=>a.P.k!=='jog'||!a.loc?true:true),a.x,a.z,160)||pk3(SPOT.any);a.st='walk';a.mv=a.P.k==='jog'?2:1;go(a,sp.x,sp.z)}
        else{a.hid=0;startPlan(a)}}
      if(a.pose!==aPose.array[i]||a.mv!==aMv.array[i]){aPose.array[i]=a.pose;aMv.array[i]=a.mv;ch=1}
      if(a.hid){pplI.setMatrixAt(i,ZERO);continue}
      let x=a.x,z=a.z;if(me&&me.on&&me.w&&a.st==='walk'&&!a.kid){const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz),r=1.1;if(d<r&&d>.01){x+=dx/d*(r-d);z+=dz/d*(r-d);a.x=x;a.z=z}}
      q4.setFromAxisAngle(Y,a.ry);_pm.compose(_v.set(x,0,z),q4,a.sc!==1?_ks.setScalar(a.sc):one);pplI.setMatrixAt(i,_pm)}
    if(ch){aPose.needsUpdate=true;aMv.needsUpdate=true}pplI.instanceMatrix.needsUpdate=true}
  function setProp(i,b){AG[i].pr=b;if(typeof rbProp==='function')rbProp(i);else{aProp.array[i]=b;aProp.needsUpdate=true}}
  function census(){const c={};for(let i=0;i<pplOn;i++){const a=AG[i];if(a.off)continue;const k=a.ro;if(!c[k])c[k]={n:0,near:0,out:0};c[k].n++;if(!a.hid){c[k].out++;if(Math.hypot(a.x-FOC.x,a.z-FOC.z)<300)c[k].near++}}return c}
  function findRole(ro){focusAt();let b=-1,bd=1e18;for(let i=0;i<pplOn;i++){const a=AG[i];if(a.ro!==ro||a.hid||a.off||a.ctl)continue;const d=Math.hypot(a.x-FOC.x,a.z-FOC.z);if(d<bd){bd=d;b=i}}return b}
  /* a person you can wear: same build as everyone in the street */
  function setLook(i,top,bot,skin){const a=AG[i];a.top=top;a.bot=bot;a.skin=skin;pplI.setColorAt(i,new THREE.Color(top));new THREE.Color(bot).toArray(aBotA,i*3);new THREE.Color(skin).toArray(aSkinA,i*3);
    pplI.instanceColor.needsUpdate=true;pplI.geometry.attributes.aBot.needsUpdate=true;pplI.geometry.attributes.aSkin.needsUpdate=true}
  function nearestPerson(x,z,r){let b=-1,bd=r;for(let i=0;i<pplOn;i++){const a=AG[i];if(a.hid||a.ctl||a.off||a.kid||a.pr&ROB)continue;const d=Math.hypot(a.x-x,a.z-z);if(d<bd){bd=d;b=i}}return b}
  function makeAvatar(){const g=new THREE.Group(),mk=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),mt={top:mk('#2f5d50'),bot:mk('#2b2e31'),skin:mk('#c68b62',.6),hair:mk('#2a211b'),shoe:mk('#222428',.5)};
    const B=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=!low;(p||g).add(o);return o};
    const piv=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);return p};
    const legs=[-1,1].map(s=>{const hip=piv(s*.11,.9),kn=new THREE.Group();kn.position.set(0,-.42,0);hip.add(kn);B(.16,.44,.18,mt.bot,0,-.2,0,hip);B(.15,.42,.16,mt.bot,0,-.2,0,kn);B(.17,.09,.27,mt.shoe,0,-.4,.04,kn);return{hip,kn}});
    const arms=[-1,1].map(s=>{const sh=piv(s*.28,1.46);B(.11,.58,.13,mt.top,0,-.27,0,sh);B(.09,.1,.1,mt.skin,0,-.6,0,sh);return sh});
    B(.42,.62,.24,mt.top,0,1.2,0);B(.12,.08,.12,mt.skin,0,1.53,0);const hd=new THREE.Mesh(new THREE.SphereGeometry(.118,16,12),mt.skin);hd.position.y=1.66;hd.castShadow=!low;g.add(hd);
    const hr=new THREE.Mesh(new THREE.SphereGeometry(.125,16,8,0,Math.PI*2,0,Math.PI*.55),mt.hair);hr.position.set(0,1.68,-.01);g.add(hr);g.add(blob(.9,.9));
    g.userData={mt,legs,arms};return g}
  let mgOn=true,busOn=true,lampMode='auto';
  seedPeople();sigStep(0);npcStep(0);cityStep(0,0);
  /* camera keys */
  const P=V(),L=V(),pa=V(),la=V(),pb=V(),lb=V(),cpos=V(),fwd=V(),side=V();
  let lastU=-1,dist=0;
  function carAt(u){const p=carPath.getPointAt(u),t=carPath.getTangentAt(u);hero.car.position.copy(p);hero.car.rotation.y=Math.atan2(-t.z,t.x);fwd.set(t.x,0,t.z).normalize();side.set(-fwd.z,0,fwd.x);return p}
  function homeCam(e,P,L){const k=E(e);P.set(-139+k*3,1.75-k*.1,166+k*7);L.set(-151.5-k*1.5,3.2-k*.5,192);}
  function chaseCam(P,L,k=1){const p=hero.car.position;P.copy(p).addScaledVector(fwd,-7.4).addScaledVector(side,1.4*k);P.y=2.5;L.copy(p).addScaledVector(fwd,7);L.y=1.1}
  function aerialCam(P,L){P.set(-34,15,58);L.set(0,6.5,6)}
  function arriveCam(P,L){P.set(11,2.1,41.5);L.set(-.5,5.2,6)}
  function walkCam(w,P,L){const z=29.2-w*(29.2-9.0),x=1.6*(1-E(w*1.6));P.set(x,1.62+.022*Math.sin(w*42),z);L.set(x*.3,1.75+(1-w)*.6,z-8)}
  const lerp2=(a1,b1,a2,b2,k)=>{P.lerpVectors(a1,a2,k);L.lerpVectors(b1,b2,k)};
  let lastT=null;
  function update(e,t){const dtn=lastT==null?0:Math.max(0,Math.min(.05,t-lastT));lastT=t;npcStep(dtn);cityStep(dtn,t);GLW.step(t);bsStep(t);mbStep(t);sky.position.set(0,0,0);
    const ue=e<1?0:e<3.3?E((e-1)/2.3)*uStop:uStop;
    const p=carAt(ue);if(lastU>=0)dist+=Math.abs(ue-lastU)*CL;lastU=ue;for(const w of hero.wheels)w.rotation.z=-dist/.35;
    hero.body.position.y=.006*Math.sin(dist*2.3)*(e>1&&e<3.3?1:0);
    const lights=C01((e-.55)/.3)*(1-C01((e-3.6)/.3));hero.hl.emissiveIntensity=lights*2.4;hero.tl.emissiveIntensity=.25+lights*1.6;
    if(e<1){homeCam(e,P,L)}
    else if(e<2.6){homeCam(1,pa,la);chaseCam(pb,lb);lerp2(pa,la,pb,lb,E((e-1)/.4))}
    else if(e<3.3){chaseCam(pa,la);aerialCam(pb,lb);lerp2(pa,la,pb,lb,E((e-2.6)/.7))}
    else if(e<4.05){aerialCam(pa,la);arriveCam(pb,lb);lerp2(pa,la,pb,lb,E((e-3.3)/.6))}
    else{const w=C01((e-4.05)/.95);arriveCam(pa,la);walkCam(w,pb,lb);lerp2(pa,la,pb,lb,E((e-4.05)/.3))}
    const op=E((e-4.5)/.3);doors[0].position.x=-.83-op*1.6;doors[1].position.x=.83+op*1.6;
    cam.position.copy(P);cam.lookAt(L);
    /* keep the shadow box around what the camera looks at */
    const f=e<1?HOME:e<3.3?p:V(0,0,14);sun.target.position.copy(f);sun.position.copy(f).addScaledVector(SUN,90);
  }



  /* ---------- open world: a live city you can drive, walk, run and take charge of ---------- */
  const GRID=new Map(),CELL=16,gk=(ix,iz)=>(ix+500)*2000+(iz+500);let gridOK=false,stamp=0;const near=[];const HLM={m:0};
  function gridBuild(){for(const o of COL)for(let ix=Math.floor((o.x-o.r)/CELL);ix<=Math.floor((o.x+o.r)/CELL);ix++)for(let iz=Math.floor((o.z-o.r)/CELL);iz<=Math.floor((o.z+o.r)/CELL);iz++){const k=gk(ix,iz);let a=GRID.get(k);if(!a)GRID.set(k,a=[]);a.push(o)}gridOK=true}
  function gather(x,z,r){stamp++;near.length=0;for(let ix=Math.floor((x-r)/CELL);ix<=Math.floor((x+r)/CELL);ix++)for(let iz=Math.floor((z-r)/CELL);iz<=Math.floor((z+r)/CELL);iz++){const a=GRID.get(gk(ix,iz));if(a)for(const o of a)if(o._s!==stamp){o._s=stamp;near.push(o)}}
    for(const n of NPC)if(!n.off&&Math.abs(n.col.x-x)<r+7&&Math.abs(n.col.z-z)<r+7)near.push(n.col);for(const c of XC)if(c.x<1e5&&Math.abs(c.x-x)<r+7&&Math.abs(c.z-z)<r+7&&Math.abs(c.y-(G.walk?0:G.y))<2)near.push(c)}

  const G={on:false,x:0,z:0,h:0,vx:0,vz:0,vf:0,steer:0,acc:0,lat:0,cm:0,shake:0,zone:false,cy:0,hub:-1,walk:false,fp:false,watch:-1,ride:null,job:null,y:0,dk:null,px:0,pz:0,spin:0,slip:0};
  const W={x:0,z:0,h:0,p:0,bob:0,sp:0,face:0,ph:0,mx:0,mz:1};
  const VP={top:34,acc:10,grip:10};const ME={name:'You',title:null,ro:10,top:'#2f5d50',bot:'#2b2e31',skin:'#c68b62',sub:0,stall:null,pr:0,av:null};
  const WB=2.72,CO=[-1.45,0,1.45],CR=.98,ZC=V(1,0,19.8);
  function physics(dt,inp){let fx=Math.cos(G.h),fz=-Math.sin(G.h),rx=-fz,rz=fx;
    let vf=G.vx*fx+G.vz*fz,vl=G.vx*rx+G.vz*rz;
    G.steer+=(inp.steer*.62/(1+Math.abs(vf)*.075)-G.steer)*Math.min(1,dt*7);
    let a=0;
    if(inp.thr>0)a+=vf<-.4?17*inp.thr:VP.acc*inp.thr*Math.max(0,1-Math.max(0,vf)/VP.top);
    if(inp.brk>0)a-=vf>.4?19*inp.brk:(vf>-7?5.5*inp.brk:0);
    a-=vf*.075+Math.sign(vf)*Math.min(.7,Math.abs(vf)*4);
    if(inp.hb)a-=Math.sign(vf)*7;
    const nv=vf+a*dt;vf=(!(inp.thr>0)&&!(inp.brk>0)&&Math.sign(nv)!==Math.sign(vf))?0:nv;
    let yaw=vf/WB*Math.tan(G.steer);const lim=VP.grip/Math.max(1,Math.abs(vf));
    if(Math.abs(yaw)>lim){vl+=(Math.abs(yaw)-lim)*Math.abs(vf)*Math.sign(yaw)*dt*.6;yaw=Math.sign(yaw)*lim}
    if(inp.hb)yaw*=1.3;
    vl*=Math.exp(-(inp.hb?1.6:G.slip>0?2.2:8)*dt);if(G.slip>0)G.slip-=dt;
    G.h+=(yaw+G.spin)*dt;G.spin*=Math.exp(-dt*2.6);if(Math.abs(G.spin)<.01)G.spin=0;fx=Math.cos(G.h);fz=-Math.sin(G.h);rx=-fz;rz=fx;
    G.vx=fx*vf+rx*vl;G.vz=fz*vf+rz*vl;G.x+=G.vx*dt;G.z+=G.vz*dt;
    G.acc+=(a-G.acc)*Math.min(1,dt*6);G.lat+=(vf*yaw-G.lat)*Math.min(1,dt*6);G.vf=vf}
  const heroCol={c:0,x:0,z:0,hw:2.3,hd:1.02,co:1,si:0,r:2.6};
  const paintM=hero.body.children[0].material;
  function clampB(o){if(o.x<BND[0])o.x=BND[0];if(o.x>BND[1])o.x=BND[1];if(o.z<BND[2])o.z=BND[2];if(o.z>BND[3])o.z=BND[3]}
  function collide(){let imp=0;gather(G.x,G.z,3);
    for(let it=0;it<2;it++){const fx=Math.cos(G.h),fz=-Math.sin(G.h);for(const o of CO)for(const c of near){if(Math.abs((c.y||0)-G.y)>1.6||!hit(c,G.x+fx*o,G.z+fz*o,CR))continue;
      G.x+=hN.x*hN.d;G.z+=hN.z*hN.d;const vn=G.vx*hN.x+G.vz*hN.z;
      if(vn<0){const n=c.npc&&c.npc.T?c.npc:null,cx=G.x+fx*o-hN.x*CR,cz=G.z+fz*o-hN.z*CR;if(n){const mn=n.m||1,sv=n.ch?(n.v||0):(n.spd||0),vr=(G.vx-n.fx*sv-(n.kvx||0))*hN.x+(G.vz-n.fz*sv-(n.kvz||0))*hN.z;if(vr<0){const e=Math.max(.08,.25+vr*.008),im=1/heroM+1/mn,j=-(1+e)*vr/im,tx=-hN.z,tz=hN.x,vt=(G.vx-n.fx*sv-(n.kvx||0))*tx+(G.vz-n.fz*sv-(n.kvz||0))*tz,jt=Math.max(-.35*j,Math.min(.35*j,-vt/im)),jx=j*hN.x+jt*tx,jz=j*hN.z+jt*tz,dvx=jx/heroM,dvz=jz/heroM;G.vx+=dvx;G.vz+=dvz;G.vx*=.97;G.vz*=.97;G.spin=Math.max(-3,Math.min(3,G.spin+o*(fz*dvx-fx*dvz)*.35));const dv=Math.hypot(dvx,dvz);G.slip=Math.max(G.slip,Math.min(1.2,dv*.12));imp=Math.max(imp,dv/.8);LIFE.carImp=Math.max(LIFE.carImp||0,-vr);vKnock(n,-jx/mn,-jz/mn,cx,cz);if(-vr>2.5)sparkAt(cx,G.y+.55,cz,hN.x,hN.z,-vr);dmgTilt(dvx,dvz);dmgNote(-vr,cx,cz,-hN.x,-hN.z,n)}LIFE.carNpc=n}else{G.vx-=1.3*vn*hN.x;G.vz-=1.3*vn*hN.z;G.vx*=.93;G.vz*=.93;imp=Math.max(imp,-vn);if(-vn>4)sparkAt(cx,G.y+.5,cz,hN.x,hN.z,-vn*.7);dmgTilt(-1.3*vn*hN.x,-1.3*vn*hN.z);dmgNote(-vn,cx,cz,-hN.x,-hN.z,null);if(c.npc){c.npc.hold=2.5;LIFE.carNpc=c.npc}}}}}
    if(G.x<BND[0]){G.x=BND[0];G.vx=Math.max(0,G.vx)}if(G.x>BND[1]){G.x=BND[1];G.vx=Math.min(0,G.vx)}if(G.z<BND[2]){G.z=BND[2];G.vz=Math.max(0,G.vz)}if(G.z>BND[3]){G.z=BND[3];G.vz=Math.min(0,G.vz)}
    const fx=Math.cos(G.h),fz=-Math.sin(G.h);G.vf=G.vx*fx+G.vz*fz;return imp}

  /* your own character: the same build as everyone in the street, animated by hand */
  const AV=makeAvatar();AV.visible=false;AV.userData.dyn=1;scene.add(AV);
  function dressAV(){const m=AV.userData.mt;m.top.color.set(ME.top);m.bot.color.set(ME.bot);m.skin.color.set(ME.skin)}
  /* ---------- realistic people: Microsoft Rocketbox avatars (MIT) moved by its motion-capture clips ----------
     Everyone near the camera is a skinned, textured person; far away the crowd stays one instanced mesh, so phones keep up. */
  const RBG={p0:'f',p1:'f',p2:'f',p3:'f',p4:'f',p5:'m',p6:'m',p7:'m',p8:'m',p9:'m',q0:'m',q1:'m',q2:'f',q3:'m',q4:'m',q5:'m',q6:'m',q7:'m',q8:'f',q9:'m',q10:'m',q11:'f',q12:'m',q13:'f',q14:'m',q15:'f'};
  const RBCAS=['p0','p5','p1','p6','p2','p7','p3','p8','p4','p9'];
  const RBPOOL={'Officer':['q0'],'Traffic officer':['q1'],'Medic':['q2','q3'],'Construction worker':['q4'],'Technician':['q4','q9'],'Firefighter':['q5'],'Security guard':['q6'],'Gardener':['q7'],
    'Street cleaner':['q7'],'Food vendor':['q8'],'Courier':['q9'],'Mail carrier':['q9'],'Office worker':['q10','q11','q10','q11','p1','p7'],'Teacher':['q11','q10','p3','p6'],'Runner':['q12','q13'],
    'Librarian':['p2','p8','q11'],'Child':['q14','q15']};
  const RBPICK={student:['p7','p5','p6','p8'],medic:['q2','p1'],courier:['q9','p9'],driver:['p0','p4','p3'],teacher:['q11','p2'],visitor:['p8','p9','p6']};
  const RBIDLE=['idle','look','wait','idle','listen','talk','idle','phone'];
  const _rbS=new THREE.Sphere(new THREE.Vector3(),1.5);
  var RB={st:0,TPL:{},load:{},Q:{},C:{},slots:[],t:0,me:null,meId:null,keep:DOG};
  const rbOf=i=>{const a=AG[i];if(a.av&&RBG[a.av])return a.av;const p=RBPOOL[ROLE[a.ro].n]||RBCAS;return a.av=p[(i*7919+13)%p.length]};
  async function rbBoot(){if(RB.st)return;RB.st=1;try{
      const[{GLTFLoader},SU,{MeshoptDecoder},pm,pf]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js'),import('three/addons/libs/meshopt_decoder.module.js'),import('./data/anim_m.js'),import('./data/anim_f.js')]);
      RB.gl=new GLTFLoader();RB.gl.setMeshoptDecoder(MeshoptDecoder);RB.SU=SU;RB.tl=new THREE.TextureLoader();RB.P={m:pm,f:pf};RB.st=2}catch(e){RB.st=-1;console.warn('people',e)}}
  /* the motion packs: delta-coded 16-bit keys, decoded once per gender; only the hip height is scaled per body */
  function rbDec(g){if(RB.Q[g])return RB.Q[g];const pk=RB.P[g],M=pk.meta,s=atob(pk.data),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);const d=new Int16Array(u.buffer),out={};
    for(const c of M.clips){const tr=[];let root=null;
      for(const[b,kind,n,off]of c.t){const sz=kind?3:4,m=n===1?2:n,tm=new Float32Array(m),v=new Float32Array(m*sz),acc=[0,0,0,0];
        for(let f=0;f<n;f++){for(let j=0;j<sz;j++){acc[j]+=d[off+f*sz+j];v[f*sz+j]=kind?acc[j]/10:acc[j]/32767}tm[f]=f/c.f}
        if(n===1){tm[1]=c.d;for(let j=0;j<sz;j++)v[sz+j]=v[j]}
        if(!kind)for(let f=0;f<m;f++){const o=f*4,l=Math.hypot(v[o],v[o+1],v[o+2],v[o+3])||1;for(let j=0;j<4;j++)v[o+j]/=l}
        const nm=M.bones[b]+(kind?'.position':'.quaternion');if(kind)root={nm,tm,v};else tr.push(new THREE.QuaternionKeyframeTrack(nm,tm,v))}
      out[c.k]={tr,root,d:c.d,s:c.s}}
    return RB.Q[g]=out}
  function rbClips(id){if(RB.C[id])return RB.C[id];const T=RB.TPL[id],Q=rbDec(T.g),out={};
    for(const k in Q){const q=Q[k],tr=q.tr.slice();if(q.root){const v=q.root.v.slice();for(let i=1;i<v.length;i+=3)v[i]*=T.r;tr.push(new THREE.VectorKeyframeTrack(q.root.nm,q.root.tm,v))}
      out[k]={clip:new THREE.AnimationClip(k,q.d,tr),s:q.s*T.r}}
    return RB.C[id]=out}
  async function rbGlb(id){return RB.gl.loadAsync(`people/${id}.glb`)}
  function rbTpl(id){if(RB.TPL[id])return RB.TPL[id];if(RB.load[id]||RB.st!==2)return null;RB.load[id]=1;
    Promise.all([rbGlb(id),RB.tl.loadAsync(`people/${id}.webp`)]).then(([g,tex])=>{tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
      const m=new THREE.MeshStandardMaterial({map:tex,roughness:.82,metalness:0,alphaTest:.5,side:THREE.DoubleSide});g.scene.traverse(o=>{if(o.isMesh)o.material=m});
      const root=g.scene.getObjectByName('Bip01');RB.TPL[id]={sc:g.scene,g:RBG[id],r:root?root.position.y/RB.P[RBG[id]].meta.refY:1}}).catch(e=>{console.warn('person',id,e);RB.load[id]=2});
    return null}
  function rbMake(id){const T=RB.TPL[id],av=RB.SU.clone(T.sc),w=new THREE.Group();w.add(av);w.scale.setScalar(.01);w.userData.dyn=1;
    av.traverse(o=>{if(o.isSkinnedMesh){o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false}});return{id,w,av,mx:new THREE.AnimationMixer(av),act:{},cur:null,old:null,k:'',ag:-1,lod:0,acc:0}}
  function rbPlay(s,k,ts){const C=rbClips(s.id),c=C[k]?k:'idle';let a=s.act[c];if(!a){a=s.act[c]=s.mx.clipAction(C[c].clip)}a.timeScale=ts;if(s.k===c)return;
    a.reset();a.time=c==='walk'||c==='run'||c==='slow'?0:Math.random()*C[c].clip.duration;a.play();if(s.old&&s.old!==a)s.old.stop();s.old=null;
    if(s.cur&&s.cur!==a){if(s.k){s.cur.crossFadeTo(a,.3,false);s.old=s.cur}else s.cur.stop()}s.cur=a;s.k=c}
  /* what a citizen's body is doing, from the same state the instanced crowd shows */
  function rbState(a,i){const run=a.mv===2,walk=(a.st==='walk'&&!a.wt)||(a.kid&&a.st==='walk'&&!a.kid.wt);
    if(walk){const sp=a.kid?(a.kid.spd||1.2):(a.spd||1.2);return run||sp>2.6?['run',sp]:[sp<.9?'slow':'walk',sp]}
    switch(a.pose){case 1:return['sit'];case 2:return[a.P&&a.P.k==='garden'?'crouch':'work'];case 4:return['phone'];case 5:return['wave'];case 8:return['dance'];case 9:return['work'];case 3:return['idle']}
    if(a.st==='do'&&a.P&&a.P.k==='watch')return['clap'];return[RBIDLE[(i*31+(a.P?a.P.s.length:0))%RBIDLE.length]]}
  function rbProp(i){if(!RB)return;const a=AG[i];aProp.array[i]=a.rbs?(a.pr&RB.keep)|SKIN:a.pr;aProp.needsUpdate=true}
  function rbFree(s){if(s.ag>=0){const a=AG[s.ag];if(a&&a.rbs===s){a.rbs=null;rbProp(s.ag)}}s.ag=-1;s.w.visible=false}
  function rbAssign(){const MAX=low?10:28,R=low?28:44,cx=cam.position.x,cz=cam.position.z;
    FRU.setFromProjectionMatrix(_fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const want=[];
    for(let i=0;i<pplOn;i++){const a=AG[i];if(a.off||a.hid||a.pr&(ROB|BIKE)||a.pose===6)continue;const d=Math.hypot(a.x-cx,a.z-cz);if(d>R)continue;
      _rbS.center.set(a.x,1,a.z);if(d>5&&!FRU.intersectsSphere(_rbS))continue;want.push([d,i])}
    want.sort((p,q)=>p[0]-q[0]);if(want.length>MAX)want.length=MAX;const on=new Set(want.map(w=>w[1]));
    for(const s of RB.slots)if(s.ag>=0&&(!on.has(s.ag)||AG[s.ag].av!==s.id))rbFree(s);
    let made=0;for(const[,i]of want){const a=AG[i];if(a.rbs)continue;const id=rbOf(i);let s=RB.slots.find(s=>s.ag<0&&s.id===id);
      if(!s){if(!rbTpl(id)||made>=(low?1:3))continue;if(RB.slots.length>=MAX+6){const v=RB.slots.findIndex(s=>s.ag<0);if(v>=0){const o=RB.slots.splice(v,1)[0];scene.remove(o.w);o.mx.stopAllAction()}else continue}
        s=rbMake(id);RB.slots.push(s);scene.add(s.w);made++}
      s.ag=i;s.k='';a.rbs=s;s.w.visible=true;rbProp(i);rbSet(s,a,i,0)}}
  function rbSet(s,a,i,dt){const[k,sp]=rbState(a,i),C=rbClips(s.id),base=C[k]&&C[k].s;rbPlay(s,k,base?Math.max(.5,Math.min(2.2,sp/base)):1);
    const w=s.w;w.position.set(a.x,0,a.z);w.rotation.y=a.ry;const sc=s.id==='q14'||s.id==='q15'?1:(a.sc||1);w.scale.setScalar(.01*sc);if(dt)s.mx.update(dt)}
  function rbStep(dt){if(!RB)return;if(RB.st===0)rbBoot();if(RB.st!==2)return;if((RB.t-=dt)<=0){RB.t=.2;rbAssign()}
    const cx=cam.position.x,cz=cam.position.z;
    for(const s of RB.slots){if(s.ag<0)continue;const a=AG[s.ag];if(a.hid||a.off){rbFree(s);continue}
      const far=Math.hypot(a.x-cx,a.z-cz)>(low?14:22);s.acc+=dt;if(far&&(s.lod^=1))continue;rbSet(s,a,s.ag,s.acc);s.acc=0}
    rbMe(dt)}
  /* you: the same realistic body, walking, jogging and idling with the mocap clips */
  function rbMe(dt){const id=ME.av&&RBG[ME.av]?ME.av:null;if(!id||RB.st!==2)return;if(RB.meId!==id){const T=rbTpl(id);if(!T)return;if(RB.me){AV.remove(RB.me.w);RB.me.mx.stopAllAction()}
      RB.me=rbMake(id);RB.me.w.userData.dyn=0;RB.me.w.scale.setScalar(.01/AV.scale.x);AV.add(RB.me.w);RB.meId=id;for(const c of AV.children)if(c!==RB.me.w&&!(c.material&&c.material.transparent))c.visible=false}
    if(!AV.visible)return;const s=RB.me,sp=W.sp,C=rbClips(id);
    if(sp>3)rbPlay(s,'run',Math.max(.6,Math.min(2.1,sp/C.run.s)));else if(sp>.25)rbPlay(s,'walk',Math.max(.4,Math.min(1.9,sp/C.walk.s)));else rbPlay(s,W.idleK||'idle',1);
    s.mx.update(dt);AV.position.y=0}
  const PPC=[];
  function walkStep(dt,inp){const run=inp.sprint?6.2:inp.run?4.6:1.75,fw=(inp.thr>0?1:0)-(inp.brk>0?1:0),sd=inp.strafe||0;
    W.h+=(inp.turn||0)*2.1*dt;const fx=Math.cos(W.h),fz=-Math.sin(W.h),rx=Math.sin(W.h),rz=Math.cos(W.h);let mx=fx*fw+rx*sd,mz=fz*fw+rz*sd;const ml=Math.hypot(mx,mz);
    const tgt=ml>0?run:0;W.sp+=(tgt-W.sp)*Math.min(1,dt*8);if(ml>0){W.mx=mx/ml;W.mz=mz/ml}
    if(W.sp>.02){W.x+=W.mx*W.sp*dt;W.z+=W.mz*W.sp*dt;W.bob+=W.sp*dt*2.2}
    gather(W.x,W.z,1.2);heroCol.x=G.x;heroCol.z=G.z;heroCol.co=Math.cos(G.h);heroCol.si=Math.sin(G.h);near.push(heroCol);
    /* people standing, working or waiting are solid too: you step round them, not through them */
    {let n=0;for(let i=0;i<pplOn&&n<8;i++){const a=AG[i];if(a.off||a.hid||a.ctl||a.seat||(a.st==='walk'&&!a.wt))continue;if(Math.abs(a.x-W.x)>1.2||Math.abs(a.z-W.z)>1.2)continue;const c=PPC[n]||(PPC[n]={c:1,x:0,z:0,r:.28});c.x=a.x;c.z=a.z;near.push(c);n++}}
    for(let it=0;it<2;it++)for(const c of near)if(hit(c,W.x,W.z,.35)){W.x+=hN.x*hN.d;W.z+=hN.z*hN.d}
    if(INSIDE.on)intWalk();else{noGo(W);clampB(W)}
    if(W.sp>.1){const tf=Math.atan2(W.mx,W.mz);let d=tf-W.face;d=Math.atan2(Math.sin(d),Math.cos(d));W.face+=d*Math.min(1,dt*10)}
    W.ph+=W.sp*dt*(W.sp>3?2.1:2.9);const k=Math.min(1,W.sp/1.75),sw=Math.sin(W.ph)*k*(W.sp>3?.85:.5),U=AV.userData;
    U.legs[0].hip.rotation.x=sw;U.legs[1].hip.rotation.x=-sw;U.legs[0].kn.rotation.x=Math.max(0,sw)*1.1;U.legs[1].kn.rotation.x=Math.max(0,-sw)*1.1;
    U.arms[0].rotation.x=-sw*.9;U.arms[1].rotation.x=sw*.9;AV.position.set(W.x,RB.me?0:Math.abs(Math.sin(W.ph))*.04*k,W.z);AV.rotation.y=W.face}

  /* the library's drop-off ring, and a second beacon for jobs */
  const mkBeam=(col,r,h)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24,1,true),new THREE.MeshBasicMaterial({color:col,alphaMap:beamT,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));b.visible=false;b.userData.dyn=1;scene.add(b);return b};
  const mkRing=(col,a,b)=>{const r=new THREE.Mesh(new THREE.RingGeometry(a,b,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.7,depthWrite:false}));r.visible=false;r.userData.dyn=1;scene.add(r);return r};
  const beam=mkBeam('#f3a614',1.25,34),ring=mkRing('#f3a614',3.1,3.55);beam.position.set(ZC.x,17,ZC.z);ring.position.set(ZC.x,.075,ZC.z);
  const jBeam=mkBeam('#21c37a',1.6,60),jRing=mkRing('#21c37a',5.2,6);
  const eRing=mkRing('#ff7ad9',10,11.2);
  /* night driving: a pair of headlamps that light the street */
  const hsp=new THREE.SpotLight('#fff1d8',0,70,.55,.55,1.1);hsp.position.set(2.2,.9,0);hsp.target.position.set(18,0,0);hero.car.add(hsp,hsp.target);

  /* the clock: sun, sky, fog and every lit window follow the hour, and the weather on top */
  const PR={night:{sun:[-.3,.55,-.6],sc:'#8f8fd8',si:.3,hs:'#3b3768',hg:'#1a1414',hi:.38,fog:'#1c1830',zen:[.012,.014,.05],hor:[.10,.07,.15],gnd:[.045,.035,.04],sg:.12,env:.16,k:1},
    dawn:{sun:[.75,.1,.5],sc:'#ffa070',si:1.7,hs:'#b5a8c4',hg:'#5e4638',hi:.62,fog:'#d8a88e',zen:[.28,.3,.5],hor:[1,.7,.52],gnd:[.45,.36,.32],sg:1.4,env:.4,k:.55},
    morn:{sun:[.62,.36,.7],sc:'#ffd8a4',si:3.0,hs:'#dcdcd6',hg:'#8a7458',hi:1.05,fog:'#e8d9bf',zen:[.46,.58,.72],hor:[.96,.88,.74],gnd:[.80,.74,.64],sg:1.1,env:.7,k:0},
    noon:{sun:[.25,.9,.35],sc:'#fff0d6',si:3.2,hs:'#e2e0d6',hg:'#8c7a5c',hi:1.1,fog:'#e9e0cc',zen:[.44,.58,.74],hor:[.93,.9,.82],gnd:[.82,.76,.66],sg:.9,env:.75,k:0},
    aft:{sun:[-.6,.42,.65],sc:'#ffcc90',si:3,hs:'#dcd8cc',hg:'#8a7458',hi:1,fog:'#e8d4b6',zen:[.42,.54,.72],hor:[.98,.84,.66],gnd:[.8,.72,.62],sg:1.1,env:.7,k:0},
    dusk:{sun:[-.72,.13,.45],sc:'#ff8250',si:2.1,hs:'#b49ab8',hg:'#5e4038',hi:.62,fog:'#c88274',zen:[.26,.2,.44],hor:[1,.52,.38],gnd:[.44,.32,.3],sg:1.5,env:.42,k:.6}};
  const KF=[[0,'night'],[4.8,'night'],[6,'dawn'],[7.4,'morn'],[12,'noon'],[16.4,'aft'],[18.2,'dusk'],[19.6,'night'],[24,'night']];
  const _c1=new THREE.Color(),_c2=new THREE.Color(),GREY=new THREE.Color('#9aa1a8');let envAt=-9,envK=-9,lightT=0;
  const lc=(a,b,k)=>_c1.set(a).lerp(_c2.set(b),k),lerA=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  function lightAt(h,force){let i=0;while(i<KF.length-2&&h>=KF[i+1][0])i++;const[h0,a]=KF[i],[h1,b]=KF[i+1],k=E(C01((h-h0)/(h1-h0))),A=PR[a],B=PR[b],cl=WX.cloud,fg=WX.fog;
    const kk=A.k+(B.k-A.k)*k;dayK=kk;SUN.set(...lerA(A.sun,B.sun,k)).normalize();sun.color.copy(lc(A.sc,B.sc,k));sun.intensity=(A.si+(B.si-A.si)*k)*(1-.78*cl);
    hemi.color.copy(lc(A.hs,B.hs,k)).lerp(GREY,cl*.5);hemi.groundColor.copy(lc(A.hg,B.hg,k));hemi.intensity=(A.hi+(B.hi-A.hi)*k)*(1+.35*cl);
    const fc=lc(A.fog,B.fog,k).clone();fc.lerp(_c2.set('#8d949b').multiplyScalar(1-kk*.8),Math.max(cl*.6,fg*.7));HZ.copy(fc);
    const g3=(v,s)=>{const l=(v[0]+v[1]+v[2])/3*s;return v.map(x=>x+(l-x)*cl*.75)};
    skyMat.uniforms.zen.value.set(...g3(lerA(A.zen,B.zen,k),.95));skyMat.uniforms.hor.value.set(...g3(lerA(A.hor,B.hor,k),.9));skyMat.uniforms.gnd.value.set(...lerA(A.gnd,B.gnd,k));skyMat.uniforms.sg.value=(A.sg+(B.sg-A.sg)*k)*(1-cl*.85);
    scene.environmentIntensity=(A.env+(B.env-A.env)*k)*(1-.3*cl);scene.fog.density=.0019+fg*.0065+WX.rain*.0012+cl*.0003;
    const lit=Math.max(kk,cl*.35);for(const m of NIGHT)m.emissiveIntensity=.02+lit*1.15*m.userData.lit;const lk=lampMode==='on'?1:lampMode==='off'?0:Math.max(kk,cl*.5);for(const m of LAMPS)m.emissiveIntensity=.05+lk*3;POOLM.opacity=lk*.42;GLW.lit=lit;GLW.lk=lk;ENVB.w.color.copy(HZ).multiplyScalar(.8*(1-lit*.88));ENVB.l.color.setScalar(lit*1.4);STUDM.color.setScalar(.1+lk*2.6);
    if(TRAF.am)TRAF.am.emissiveIntensity=.12+lit*1.9;hsp.intensity=(G.on&&!G.walk&&!G.ride?(HLM.m===1?60:HLM.m===2?0:lit*60):0)*(DMG?DMG.hk:1);
    const key=kk*.6+cl*.3+(A.sg+B.sg)*.05,now=performance.now();if(force||(Math.abs(key-envK)>.05&&now-envAt>1500)){envK=key;envAt=now;const pm=new THREE.PMREMGenerator(renderer),old=scene.environment;scene.environment=pm.fromScene(envScene,0,.1,100).texture;pm.dispose();if(old)old.dispose()}}
  function wxStep(dt,t){const k=Math.min(1,dt*.5);WX.rain+=(WX.tr-WX.rain)*k;WX.cloud+=(WX.tc-WX.cloud)*k;WX.fog+=(WX.tf-WX.fog)*k;
    rainL.visible=WX.rain>.02;const u=rainL.material.uniforms;u.uA.value=WX.rain*.85;u.uC.value.copy(cam.position);u.uT.value=t;
    WX.wet=Math.max(Math.min(1,WX.rain*1.2),(WX.wet||0)-dt*.008);const wet=WX.wet;for(const w of WET){w.m.roughness=w.r*(1-wet*.62);w.m.color.copy(w.c).multiplyScalar(1-wet*.35)}}
  function setWeather(k){WX.k=k;WX.tr=k==='rain'?1:0;WX.tc=k==='rain'?.85:k==='cloud'?.7:k==='fog'?.4:0;WX.tf=k==='fog'?1:0;return k}
  const hhmm=h=>{const m=Math.floor(h*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
  function setClock(h){CLK.h=((h%24)+24)%24;seedPeople();crowdHere();lightAt(CLK.h,true)}

  /* city controls */
  function setTraffic(f){const cars=NPC.filter(n=>!n.bus),on=Math.round(cars.length*f);cars.forEach((n,j)=>{const off=j>=on&&!n.ch;if(off&&!n.off){vPut(n,ZERO,false);n.col.x=1e6}n.off=off});
    for(const n of NPC)if(n.bus){n.off=!busOn;if(n.off){for(const m of n.T.I)m.setMatrixAt(n.j,ZERO);n.col.x=1e6}}vDirty();return on}
  let trafF=1;
  function setCrowd(f){pplOn=Math.round(pplN*f);GOV.user=pplOn;return pplOn}
  function cityEvent(k){if(k==='rush'){setClock(8);trafF=1;setTraffic(1);return'Rush hour: it is 8:00 and every car is out'}
    const E2=k==='fair'?{x:378,z:2,r:11,fx:425,fz:10,n:'course fair at Exchange Plaza'}:{x:-250,z:50,r:18,fx:-250,fz:20,n:'concert at the Arena'};
    Object.assign(EVT,E2,{on:true,until:CLK.tm+360});eRing.position.set(EVT.x,.09,EVT.z);eRing.scale.setScalar(EVT.r/10);eRing.visible=true;
    for(const a of AG)if(!a.hid&&!a.off&&!a.ctl&&r3()<.6&&/Student|Resident|Visitor|Runner/.test(ROLE[a.ro].n))startPlan(a);return'People are heading to the '+EVT.n}

  /* take over anyone: your old body walks off as a stranger with your old life */
  const pName=()=>NAMES[(Math.random()*NAMES.length)|0];
  function becomeLook(){dressAV()}
  function takeover(i){const a=AG[i];if(!a||a.hid)return null;if(INSIDE.on)intLeave();const was={top:ME.top,bot:ME.bot,skin:ME.skin,ro:ME.ro,stall:ME.stall,sub:ME.sub,pr:ME.pr};
    const ax=a.x,az=a.z,ary=a.ry,wasAv=ME.av;ME.av=rbOf(i);a.av=wasAv&&RBG[wasAv]?wasAv:null;ME.top=a.top;ME.bot=a.bot;ME.skin=a.skin;ME.name=a.name;ME.ro=a.ro;ME.title=null;ME.stall=a.stall;ME.sub=a.sub;ME.pr=a.pr;
    if(G.walk){a.x=W.x;a.z=W.z}else{a.x=G.x+Math.sin(G.h)*2.4;a.z=G.z+Math.cos(G.h)*2.4}
    setLook(i,was.top,was.bot,was.skin);setProp(i,was.pr);a.ro=was.ro;if(a.cart&&a.cart.own===a)a.cart.own=null;if(a.busk)a.busk.busy=0;a.cart=a.busk=a.site=a.post=null;a.stall=was.stall;if(a.stall)a.stall.own=a;a.sub=was.sub;a.name=pName();if(a.seat){a.seat.busy=0;a.seat=null}a.st='idle';a.hid=0;
    W.x=ax;W.z=az;W.face=ary;W.h=ary-Math.PI/2;W.p=0;W.sp=0;G.walk=true;G.watch=-1;G.ride=null;dressAV();AV.visible=true;hsp.intensity=0;
    c0P.copy(cam.position);c0L.copy(cam.position).add(cam.getWorldDirection(tmpV).multiplyScalar(8));blend=.25;return{name:ME.name,role:ROLE[ME.ro].n}}
  function watch(i){if(i==='next'){const l=[];for(let k=0;k<pplOn;k++)if(!AG[k].hid&&!AG[k].ctl&&k!==G.watch)l.push(k);if(!l.length)return-1;
      const ref=G.watch>=0?AG[G.watch]:{x:ppos.x,z:ppos.z};l.sort((p,q)=>Math.hypot(AG[p].x-ref.x,AG[p].z-ref.z)-Math.hypot(AG[q].x-ref.x,AG[q].z-ref.z));i=l[Math.min(l.length-1,(Math.random()*Math.min(6,l.length))|0)]}
    G.watch=i;watchI=i;if(i>=0){c0P.copy(cam.position);c0L.copy(cam.position).add(cam.getWorldDirection(tmpV).multiplyScalar(8));blend=.2}return i}
  /* borrow a car from the traffic: the driver hands it over and your own car joins the traffic */
  function takeCar(n){const pc=new THREE.Color();vGetPaint(n,pc);const old=paintM.color.clone();paintM.color.copy(pc);vPaint(n,old);const tmo=n.T.mo;
    G.x=n.p.x;G.z=n.p.z;G.h=n.ry;G.vx=G.vz=G.vf=G.steer=0;G.cy=G.h;G.y=n.y||0;G.spin=G.slip=0;if(!vRelocate(n,true)){vPut(n,ZERO,false);n.col.x=1e6;n.off=true}n.spd=0;n.hold=1;
    const d=AG.find((a,k)=>k<pplOn&&a.hid&&!a.ctl&&ROLE[a.ro].n!=='Shopkeeper');if(d){d.x=G.x-Math.sin(G.h)*2.6;d.z=G.z-Math.cos(G.h)*2.6;d.hid=0;d.st='idle';d.act='Walking away after lending a car'}
    G.walk=false;AV.visible=false;hsp.intensity=dayK*60;setBody('m:'+tmo);return true}
  function callCar(){if(!G.walk||INSIDE.on)return false;if(impounded(STATS,STATS.car))return'impound';applyCar();const best=roadNear(W.x,W.z),tx=best.t.x,tz=best.t.z;G.x=best.p.x+tz*2.2;G.z=best.p.z-tx*2.2;G.h=Math.atan2(-tz,tx);G.vx=G.vz=G.vf=0;G.cy=G.h;return Math.round(Math.hypot(W.x-G.x,W.z-G.z))}

  /* the maglev: wait at a station, board, ride, step off at the next stop */
  const BOARD=MST.map(st=>{const p=st.p,nx=-p.tz,nz=p.tx,x=p.x+p.tx*19+nx*6,z=p.z+p.tz*19+nz*6;if(!TR.some(t=>segD(x,z,t)<12))return{x:x+nx*3.6,z:z+nz*3.6,n:st.n};let bx=p.x+nx*10,bz=p.z+nz*10;return{x:bx,z:bz,n:st.n}});
  function stationAt(x,z){for(let i=0;i<BOARD.length;i++)if(Math.hypot(BOARD[i].x-x,BOARD[i].z-z)<8)return i;for(let j=0;j<TXS.length;j++)if(Math.hypot(TXS[j].x-x,TXS[j].z-z)<(TXS[j].k==='fly'?12:7))return 100+j;return-1}
  function rideStart(si){if(si>=100)return txStart(TXS[si-100]);if(v4CH.on||wanted())return'wanted';if(!mgOn)return'off';G.ride={si,tr:null,off:false};AV.visible=true;return'wait'}
  function rideToggle(){if(!G.ride)return;if(!G.ride.tr){G.ride=null;return'cancel'}if(G.ride.k==='fly'){txOff(TXS.find(t=>t.k==='fly'));return'skip'}if(G.ride.k==='ferry')return'stay';G.ride.off=true;return'off'}
  function rideStep(){const R=G.ride;if(R.k){txStep(R);return}if(!R.tr){for(const tr of TRAINS)if(tr.dw>0&&tr.nx===R.si){R.tr=tr;R.boarded=tr.nx;AV.visible=false;break}return}
    const tr=R.tr;if(tr.dw>0&&tr.nx!==R.boarded&&(R.off||!mgOn)){const b=BOARD[tr.nx];W.x=b.x;W.z=b.z;W.sp=0;G.ride=null;AV.visible=true;flash='Off at '+b.n+' station';return}
    if(tr.dw<=0)R.boarded=-1}

  /* jobs that keep you moving between the library and its hubs */
  const SLOTK=i=>i===0?'stacks-city':'stacks-city-'+i;let SLOT=0;try{SLOT=Math.min(2,Math.max(0,(+localStorage.getItem('stacks-city-last'))|0))}catch(e){}
  const STATS={cr:0,hrs:0,jobs:0};try{Object.assign(STATS,JSON.parse(localStorage.getItem(SLOTK(SLOT))||'{}'))}catch(e){}
  const SAVEI={n:0},CLOUDH={save:null,del:null,race:null,ev:null};const saveStats=()=>{try{STATS.at=Date.now();localStorage.setItem(SLOTK(SLOT),JSON.stringify(STATS));localStorage.setItem('stacks-city-last',String(SLOT));SAVEI.n++}catch(e){}if(CLOUDH.save&&STATS.started)try{CLOUDH.save(SLOT)}catch(e){}};let flash='';
  const DEST=()=>{const h=pk3(HUBS);return r3()<.25?{x:ZC.x,z:ZC.z+6,n:'the library'}:{x:h.x,z:h.z,n:'the '+SUBN(h.i)+' hub',hub:h.i}};
  /* v47: taxi and bus shifts, and the mission chain (rules/work.ts). A shift keeps going until you end it; each fare or stop pays as you go. */
  const WKH={n:0,why:''};
  function msEv(evs){const r=missionEvents(cleanMissions(STATS.ms),evs);STATS.ms=r.st;if(!r.done)return'';STATS.cr+=ecoI('mission',r.done.r);cev('mission',{id:r.done.id});saveStats();return`Mission done: ${r.done.n}. +${r.done.r} credits`}
  const wkMult=k=>{const v=vehOf(STATS.car),own=!(curBody&&curBody.startsWith('m:'));return(STATS.perk==='driver'?1.25:1)*(k==='taxi'?own?v.ride||1:curBody==='m:taxi'?1.3:1:1)};
  const roadAt=(x,z)=>{const b=roadNear(x,z);return{x:b.p.x,z:b.p.z}};
  function taxiPick(J){const px=ppos.x,pz=ppos.z,c=[],c2=[];for(let i=0;i<pplOn;i++){const a=AG[i];if(a.hid||a.ctl||a.kid||a.child||a.pr&ROB)continue;const d=Math.hypot(a.x-px,a.z-pz);if(d>TAXI.pick[0]&&d<TAXI.pick[1])c.push(i);else if(d>25&&d<600)c2.push(i)}if(!c.length)c.push(...c2);
    if(!c.length){Object.assign(J,{stage:2,wait:2,t:'Taxi shift: waiting for someone to hail you'});return false}const i=pk3(c),a=AG[i];a.ctl=1;a.st='do';a.mv=0;a.pose=4;a.act='Waiting for a taxi';
    Object.assign(J,{stage:0,pass:i,x:a.x,z:a.z,t:`Taxi: ${a.name} is waving near ${distAt(a.x,a.z)}. Pick them up`});return true}
  function taxiDest(x,z){const c=SPOT.any.filter(s=>{const d=Math.hypot(s.x-x,s.z-z);return d>TAXI.trip[0]&&d<TAXI.trip[1]});if(c.length){const s=pk3(c),r=roadAt(s.x,s.z);return{x:r.x,z:r.z,sx:s.x,sz:s.z,n:s.d}}const D=DEST();return{x:D.x,z:D.z,sx:D.x,sz:D.z,n:D.n}}
  function busNearest(px,pz){let best=null,bd=1e18;BUSL.forEach((Ln,li)=>Ln.S.forEach((s,si)=>{const d=(s.rx-px)**2+(s.rz-pz)**2;if(d<bd){bd=d;best={li,si,d:Math.sqrt(d)}}}));return best}
  function jobStart(k){jobStop(true);WKH.why='';const px=ppos.x,pz=ppos.z;let J;
    if((k==='taxi'||k==='bus')&&(G.walk||INSIDE.on)){WKH.why=k==='bus'?'Get in your car first: you drive to the bus stop to take over a bus':'Get in your car first: taxi work needs a car';return null}
    if((k==='taxi'||k==='bus'||k==='ride'||k==='medic')&&(v4CH.on||LIFE.pull)){WKH.why='No one will ride with you while the police are after you';return null}
    if((k==='taxi'||k==='bus')&&V5.race){WKH.why='Finish or leave the race first';return null}
    if(k==='taxi'){J={k,shift:1,car:1,fares:0,earned:0,t0:performance.now()};G.job=J;if(!taxiPick(J))J.wait=.1;jBeam.visible=jRing.visible=true;return'Taxi shift started. '+J.t}
    if(k==='bus'){const b=busNearest(px,pz);if(!b){WKH.why='No bus stop found nearby';return null}const Ln=BUSL[b.li],s=Ln.S[b.si];
      J={k,shift:1,car:1,li:b.li,si:b.si,stage:0,x:s.rx,z:s.rz,t:`Bus: drive to ${s.n} to take over the ${Ln.n} bus`,earned:0,t0:performance.now()};G.job=J;jBeam.visible=jRing.visible=true;return J.t}
    if(k==='ride'){const c=[];for(let i=0;i<pplOn;i++){const a=AG[i];if(a.hid||a.ctl||a.kid||a.child||a.pr&ROB)continue;const d=Math.hypot(a.x-px,a.z-pz);if(d>120&&d<520)c.push(i)}if(!c.length)return null;const i=pk3(c),a=AG[i];a.ctl=1;a.st='do';a.mv=0;a.pose=4;
      J={k,stage:0,pass:i,x:a.x,z:a.z,t:'Pick up '+a.name+' near '+distAt(a.x,a.z),car:1}}
    else if(k==='kit')J={k,stage:0,x:ZC.x,z:ZC.z,t:'Collect a course kit at the library'};
    else{const s=pk3(SPOT.any.filter(s=>{const d=Math.hypot(s.x-px,s.z-pz);return d>150&&d<600}));if(!s)return null;J={k,stage:0,x:s.x,z:s.z,t:'Someone feels unwell near '+s.d+'. Drive there',car:1}}
    J.t0=performance.now();G.job=J;jBeam.visible=jRing.visible=true;return J.t}
  function jobStop(quiet){const J=G.job;if(!J)return;if(J.pass!=null){const a=AG[J.pass];a.ctl=0;a.hid=0;a.st='idle';a.act=''}G.job=null;jBeam.visible=jRing.visible=false;if(J.drv)applyCar();
    if(!quiet&&J.shift&&J.earned>0&&!flash)flash=`Shift over: you earned ${J.earned} credits`}
  function pay(n,evs){const k=G.job&&G.job.k,v=vehOf(STATS.car),pk=STATS.perk;n=Math.round(LIVE.pay*n*(k==='kit'?(pk==='courier'?1.25:1)*(v.kit||1):k==='ride'?(pk==='driver'?1.25:1)*(v.ride||1):k==='medic'&&pk==='medic'?1.25:1));STATS.cr+=ecoI('job_'+(k||'x'),n);STATS.jobs++;saveStats();cev('job',{k:k||'',n});flash='Job done: +'+n+' credits';const mt=evs?msEv(evs):'';if(mt)flash+='. '+mt;jobStop(true)}
  function shiftEnd(why){const J=G.job;if(!J)return;flash=why+(J.earned>0?`. You earned ${J.earned} credits this shift`:'');jobStop(true)}
  function taxiStep(J,dt,d,slow){const px=ppos.x,pz=ppos.z;
    if(J.stage===2){if((J.wait-=dt)<=0&&!taxiPick(J))J.wait=2;return}
    const a=AG[J.pass];if(!a){taxiPick(J);return}
    if(J.stage===0){J.x=a.x;J.z=a.z;if(G.walk)return;if(d>10||!slow)return;a.hid=1;pplI.setMatrixAt(J.pass,ZERO);const D2=taxiDest(a.x,a.z),dist=Math.hypot(D2.x-a.x,D2.z-a.z);
      Object.assign(J,{stage:1,x:D2.x,z:D2.z,sx:D2.sx,sz:D2.sz,dn:D2.n,dist,lim:taxiLimit(dist),el:0,h0:WKH.n});flash=`${a.name} got in. Take them to ${D2.n}`;return}
    J.el+=dt;if(G.walk){a.x=px+2;a.z=pz;a.hid=0;a.ctl=0;a.st='idle';a.act='';J.pass=null;shiftEnd('Your passenger got out when you left the car, so the fare was lost');return}
    const left=Math.max(0,Math.ceil(J.lim-J.el)),hits=WKH.n-J.h0,meter=Math.round(TAXI.flag+J.dist*TAXI.perM);
    J.t=`Taxi: take ${a.name} to ${J.dn} · meter ${meter}`+(hits?' · no tip after the knock':left?` · ${left} s for a full tip`:' · running late');
    if(d>10||!slow)return;const P=taxiPay(J.dist,J.el,hits,LIVE.pay,wkMult('taxi'));a.x=J.sx;a.z=J.sz;a.ctl=0;a.hid=0;a.st='idle';a.act='';J.pass=null;
    STATS.cr+=ecoI('job_taxi',P.total);STATS.jobs++;J.fares++;J.earned+=P.total;cev('job',{k:'taxi',n:P.total});
    flash=`Fare done: +${P.total} credits`+(P.tip?` with a ${P.clean?'full ':''}tip`:hits?'. No tip after the knock':'. No tip, the ride ran late');const mt=msEv(P.clean?['taxi','taxi_clean']:['taxi']);if(mt)flash+='. '+mt;saveStats();
    Object.assign(J,{stage:2,wait:2.5,x:px,z:pz,t:'Taxi shift: looking for the next fare'})}
  function busTake(J){const Ln=BUSL[J.li],O=BOPS[Ln.op];if(STATS.dent)delete STATS.dent['m:'+O.k];setBody('m:'+O.k);if(curBody!=='m:'+O.k)return false;heroM=O.ms;paintM.color.set(Ln.c);VP.grip=6.5;
    Object.assign(J,{drv:1,body:curBody,stage:1,q:shiftStops(Ln.S.length,J.si+1),n:0,on:0,el:0,dw:0,h0:WKH.n,fx:Ln.S[J.si].rx,fz:Ln.S[J.si].rz});busLeg(J);return true}
  function busLeg(J){const Ln=BUSL[J.li],s=Ln.S[J.q[J.n]];J.x=s.rx;J.z=s.rz;J.lim=legLimit(Math.abs(s.rx-J.fx)+Math.abs(s.rz-J.fz));J.el=0;J.dw=0}
  function busStep(J,dt,d){const Ln=BUSL[J.li];
    if(J.stage===0){if(G.walk||d>12||Math.abs(G.vf)>1.5)return;if(!busTake(J)){shiftEnd('That bus is not ready yet. Try again in a moment');return}flash=`You took over the ${Ln.n} bus (${BOPS[Ln.op].n}). Stop at the next ${J.q.length} stops`;return}
    if(G.walk){shiftEnd('You left the bus, so the shift ended');return}if(curBody!==J.body){shiftEnd('The bus shift ended');return}
    J.el+=dt;const s=Ln.S[J.q[J.n]],left=Math.max(0,Math.ceil(J.lim-J.el));
    if(d<10&&Math.abs(G.vf)<1){J.dw+=dt;J.t=`${Ln.n} bus: doors open at ${s.n}`}else{J.dw=0;J.t=`${Ln.n} bus: stop ${J.n+1} of ${J.q.length}, ${s.n}`+(left?` · ${left} s to be on time`:' · running late')}
    if(J.dw<2)return;const onT=J.el<=J.lim,p=Math.round(busStopPay(onT,LIVE.pay)*wkMult('bus'));STATS.cr+=ecoI('job_bus',p);J.earned+=p;J.on+=onT?1:0;J.fx=s.rx;J.fz=s.rz;J.n++;
    if(J.n<J.q.length){flash=`${s.n}: ${onT?'on time':'late'}, +${p} credits`;busLeg(J);saveStats();return}
    const hits=WKH.n-J.h0,b=Math.round(busBonus(J.q.length,J.on,hits,LIVE.pay)*wkMult('bus'));STATS.cr+=ecoI('job_bus',b);J.earned+=b;STATS.jobs++;cev('job',{k:'bus',n:J.earned,on:J.on,h:hits});
    const clean=J.on>=J.q.length&&!hits;flash=`Bus shift done: ${J.on} of ${J.q.length} stops on time, +${J.earned} credits`+(b?` with a ${b} credit bonus`:hits>=BUS.maxHits?'. No bonus after too many knocks':'');const mt=msEv(clean?['bus_shift','bus_clean']:['bus_shift']);if(mt)flash+='. '+mt;saveStats();jobStop(true)}
  function jobStep(dt){const J=G.job;if(!J)return;dt=dt||0;const px=ppos.x,pz=ppos.z,d=Math.hypot(px-J.x,pz-J.z),slow=G.walk||Math.abs(G.vf)<2,inCar=!G.walk;
    jBeam.position.set(J.x,30,J.z);jRing.position.set(J.x,.09,J.z);jBeam.visible=jRing.visible=!(J.k==='taxi'&&J.stage===2);
    if(J.shift&&(v4CH.on||LIFE.pull)){if(J.pass!=null&&J.stage===1){const a=AG[J.pass];a.x=px+2;a.z=pz}shiftEnd(J.k==='bus'?'The bus shift ended when the police came after you':'Your passenger left when the police came after you');return}
    if(J.k==='taxi'){taxiStep(J,dt,d,slow&&inCar);return}if(J.k==='bus'){busStep(J,dt,d);return}
    if(d>(J.car?8:6)||!slow)return;if(J.car&&!inCar&&J.stage<2){flash='This job needs your car';return}
    const el=(performance.now()-J.t0)/1000;
    if(J.k==='ride'){const a=AG[J.pass];if(J.stage===0){a.hid=1;pplI.setMatrixAt(J.pass,ZERO);const D2=DEST();Object.assign(J,{stage:1,x:D2.x,z:D2.z,dn:D2.n,t:'Take '+a.name+' to '+D2.n,dist:Math.hypot(D2.x-px,D2.z-pz),t1:performance.now()})}
      else{a.x=px+3;a.z=pz;a.ctl=0;a.hid=0;a.st='idle';J.pass=null;pay(Math.round(30+J.dist/12+Math.max(0,120-(performance.now()-J.t1)/1000)/3))}}
    else if(J.k==='kit'){if(J.stage===0){const h=pk3(HUBS);Object.assign(J,{stage:1,x:h.x,z:h.z,hub:h.i,t:'Deliver the '+SUBN(h.i)+' kit to its hub'})}else{visit(J.hub);pay(Math.round(45+el/8),['kit'])}}
    else{if(J.stage===0)Object.assign(J,{stage:1,x:160,z:-160,t:'Drive them to the hospital',t1:performance.now()});else pay(Math.round(60+Math.max(0,150-(performance.now()-J.t1)/1000)/2))}}
  function study(i){STATS.hrs++;passTime(60);if(STATS.perk==='student')STATS.cr+=ecoI('study',15);saveStats();if(CLK.run){CLK.h=(CLK.h+1)%24;lightAt(CLK.h,true)}return STATS.hrs}
  /* ---------- your life in the city: who you are, what you drive, where you live, and the rules of the road ---------- */
  const LIMIT=60;
  const CHARS=[{id:'student',n:'Rafi',t:'Student',ro:0,top:'#3b6ea5',bot:'#2b2e31',skin:'#c68b62',pr:PACK,perk:'Each hour of study at a hub pays 15 credits'},
    {id:'medic',n:'Nadia',t:'Medic',ro:7,top:'#eef1f2',bot:'#2e6f8e',skin:'#a86b45',pr:0,perk:'Medic runs pay a quarter more'},
    {id:'courier',n:'Tanvir',t:'Courier',ro:4,top:'#d8a03a',bot:'#3c4f6b',skin:'#7d4a2e',pr:CAP,perk:'Course deliveries pay a quarter more'},
    {id:'driver',n:'Maya',t:'Driver',ro:10,top:'#1e1611',bot:'#5b4a3a',skin:'#e0a97e',pr:0,perk:'Ride shares pay a quarter more'},
    {id:'teacher',n:'Sara',t:'Teacher',ro:8,top:'#6b4c9a',bot:'#2b2e31',skin:'#f1c9a5',pr:BAG,perk:'Traffic fines cost a quarter less'},
    {id:'visitor',n:'Arif',t:'Newcomer',ro:10,top:'#2f5d50',bot:'#7a7f86',skin:'#5a3420',pr:CAM,perk:'Arrives with 600 extra credits'}];
  const LOOKS={top:['#3b6ea5','#2f5d50','#c2452d','#e8b62e','#6b4c9a','#eef1f2','#1e1611','#d87a3a'],bot:['#2b2e31','#3c4f6b','#5b4a3a','#7a7f86','#1f3557','#4f5a3a'],skin:['#f1c9a5','#e0a97e','#c68b62','#a86b45','#7d4a2e','#5a3420']};
  const vtop=(v,a)=>a*v/(a-.075*v-.7);
  const VEH=[{id:'pip',n:'Pip compact',k:'Small and nimble',p:0,col:'#c8d33a',sc:[.88,.94,.94],v:25,a:11,g:11.5},
    {id:'arc',n:'Arc sedan',k:'Balanced all-rounder',p:0,col:'#2f5d8a',sc:[1,1,1],v:30.5,a:10,g:10},
    {id:'tern',n:'Tern utility',k:'Tough: crashes cost half',p:0,col:'#5d6b52',sc:[1.04,1.16,1.06],v:24,a:8.5,g:9,tough:1},
    {id:'cargo',n:'Cargo van',k:'Course deliveries pay 30% more',p:1800,col:'#f1f1ec',sc:[1.12,1.3,1.08],v:25,a:7.5,g:8,kit:1.3},
    {id:'lumen',n:'Lumen electric coupe',k:'Quick off the line',p:2500,col:'#e8e6df',sc:[1,.9,1.02],v:36,a:14,g:12},
    {id:'cab',n:'City cab',k:'Ride shares pay 30% more',p:3200,col:'#e8b62e',sc:[1,1.02,1],v:30.5,a:10,g:10,ride:1.3},
    {id:'vela',n:'Vela sports car',k:'The fastest car in the city',p:6000,col:'#c2452d',sc:[1.05,.8,1.08],v:47,a:17,g:14}];
  for(const v of VEH){v.top=vtop(v.v,v.a);v.kmh=Math.round(v.v*3.6)}
  const HDEF=[{id:'hostel',n:'Hostel bunk',re:/Central Station/,tx:150,tz:30,p:0,r:0,g:1,k:'Free. One parking space'},
    {id:'studio',n:'Garden studio',re:/Garden Village/,tx:-170,tz:240,p:1000,r:60,g:2,k:'Quiet streets. Two parking spaces'},
    {id:'terrace',n:'Terrace flat',re:/Garden Terraces/,tx:340,tz:330,p:2600,r:140,g:2,k:'By the park. Two parking spaces'},
    {id:'loft',n:'Old Town loft',re:/Old Town/,tx:-245,tz:-340,p:4200,r:220,g:3,k:'Character and cafés. Three parking spaces'},
    {id:'river',n:'Riverside apartment',re:/Riverside|Energy Coast/,tx:760,tz:100,p:7000,r:350,g:4,k:'Water views. Four parking spaces'},
    {id:'sky',n:'Downtown sky suite',re:/Downtown/,tx:400,tz:-60,p:15000,r:700,g:6,k:'The top of the city. Six parking spaces'}];
  const taken=[];const spotFor=(re,tx,tz)=>{let b=null,bd=1e18;for(const s of SPOT.any){if(!s.bld||s.stall||(re&&!re.test(s.d)))continue;
      if(taken.some(t=>Math.hypot(t.x-s.x,t.z-s.z)<30)||CARTS.some(c=>Math.hypot(c.x-s.x,c.z-s.z)<8)||BUSK.some(c=>Math.hypot(c.x-s.x,c.z-s.z)<8)||colAt(s.x,s.z,.6))continue;const d=(s.x-tx)**2+(s.z-tz)**2;if(d<bd){bd=d;b=s}}
    if(!b&&re)return spotFor(null,tx,tz);if(b)taken.push(b);return b};
  const HOMES=HDEF.map(h=>{const s=spotFor(h.re,h.tx,h.tz);return Object.assign({},h,{x:s.x,z:s.z,d:s.d})});
  const DEAL=(s=>({k:'deal',n:'Northline Motors',x:s.x,z:s.z,d:s.d}))(spotFor(/Tech Park/,400,-280));
  const HQ=(s=>({k:'hq',n:'City Police HQ',x:s.x,z:s.z,d:s.d}))(spotFor(/Central Station|Medical/,150,-60));
  /* speed cameras on every third junction with signals */
  const CAMS=[];SJ.forEach((J,i)=>{if(i%3)return;for(const[u,v]of[[-9.4,-9.4],[9.4,9.4],[-9.4,9.4],[9.4,-9.4]]){if(!colAt(J.x+u,J.z+v,.4)){J.cam=1;CAMS.push({J,x:J.x+u,z:J.z+v});break}}});
  {const pole=new THREE.CylinderGeometry(.07,.09,5,6);pole.translate(0,2.5,0);const box=new THREE.BoxGeometry(.7,.42,.42);box.translate(0,5,0);
   const pI=new THREE.InstancedMesh(pole,dark,CAMS.length),bI=new THREE.InstancedMesh(box,new THREE.MeshStandardMaterial({color:'#f3a614',roughness:.5}),CAMS.length);
   CAMS.forEach((c,i)=>{m4.makeRotationY(Math.atan2(c.J.x-c.x,c.J.z-c.z)-Math.PI/2);m4.setPosition(c.x,0,c.z);pI.setMatrixAt(i,m4);bI.setMatrixAt(i,m4)});for(const m of[pI,bI]){m.userData.dyn=1;scene.add(m)}}
  const hRing=mkRing('#21c37a',3.4,4),hBeam=mkBeam('#21c37a',1.1,40),dRing=mkRing('#b9a7ff',4.4,5.1),dBeam=mkBeam('#b9a7ff',1.2,40),qRing=mkRing('#4a8cff',3.4,4),qBeam=mkBeam('#4a8cff',1.1,40),rBeam=mkBeam('#ffffff',1.4,70);
  dRing.position.set(DEAL.x,.09,DEAL.z);dBeam.position.set(DEAL.x,20,DEAL.z);qRing.position.set(HQ.x,.09,HQ.z);qBeam.position.set(HQ.x,20,HQ.z);
  const OFFR=new Set(ROLE.map((r,i)=>/^(Officer|Traffic officer)$/.test(r.n)?i:-1));
  const LIVE={fine:1,pay:1,race:1};const cev=(n,p)=>{if(CLOUDH.ev)try{CLOUDH.ev(n,p)}catch(e){}};
  /* v31: credits earned and spent by source, sent with the play statistics */
  const ECO={};const ecoI=(k,n)=>{n=+n||0;ECO[k]=(ECO[k]||0)+n;return n};const ecoO=(k,n)=>{n=+n||0;ECO[k]=(ECO[k]||0)-n;return n};
  const ecoFlush=()=>{const o={};for(const k of Object.keys(ECO)){if(ECO[k])o[k]=ECO[k];delete ECO[k]}return o};const pxz=()=>({x:Math.round(ppos.x||0),z:Math.round(ppos.z||0)});let crashT=-9;
  const LIFE={home:null,route:null,pull:null,ticket:null,offT:{},chk:0,wchk:0,pav:0,lastH:-1,carNpc:null,carImp:0};
  /* v44: rules run on play time, which only moves forward; changing the time of day only changes the light */
  const gmin=()=>playMinute(STATS,CLK.h),later=m=>timeLeft(m,gmin()),passTime=m=>advancePlay(STATS,m,CLK.h);
  function dayTick(){let n=daysDue(STATS);if(n>1){STATS.day=(STATS.day||0)+n-1;n=1}if(n)newDay()}
  const vehOf=id=>VEH.find(v=>v.id===id)||VEH[1],homeOf=id=>HOMES.find(h=>h.id===id)||HOMES[0],chOf=id=>CHARS.find(c=>c.id===id)||CHARS[5];
  function applyCar(){const v=vehOf(STATS.car);VP.top=v.top;VP.acc=v.a;VP.grip=v.g;paintM.color.set((STATS.paints&&STATS.paints[STATS.car])||v.col);setBody(v.id)}
  function applyMe(){const L=STATS.look||{};const c=chOf(STATS.perk);ME.name=STATS.name||c.n;ME.title=c.t;ME.ro=c.ro;ME.top=L.top||c.top;ME.bot=L.bot||c.bot;ME.skin=L.skin||c.skin;ME.pr=c.pr;const pk=RBPICK[c.id]||RBCAS;ME.av=L.av&&pk.includes(L.av)?L.av:pk[0];dressAV()}
  function applyHome(){const h=homeOf(STATS.home);LIFE.home=h;hRing.position.set(h.x,.09,h.z);hBeam.position.set(h.x,20,h.z)}
  function newGame(o){cev('new_game',{perk:String(o&&o.perk||'')});const keepVis=STATS.hrs;for(const k of Object.keys(STATS))delete STATS[k];
    Object.assign(STATS,{started:1,cr:1200+(o.perk==='visitor'?600:0),hrs:0,jobs:0,name:(o.name||'').trim().slice(0,18)||chOf(o.perk).n,perk:o.perk,look:o.look,cars:[o.car],car:o.car,homes:[],home:'hostel',rentH:null,pts:0,debt:0,log:[],day:0,susp:0,wanted:0,fines:0,lastOff:0});
    const r=o.home&&o.home!=='hostel'?(o.buy?buyHome(o.home):rentHome(o.home)):null;applyAll();saveStats();return r}
  function applyAll(){applyMe();applyCar();applyHome()}
  function owned(){return STATS.cars||(STATS.cars=['arc'])}
  function buyCar(id){const v=vehOf(id);if(owned().includes(id))return'have';if(owes(STATS)&&v.p>0)return'debt';if(STATS.cr<v.p)return'cash';if(owned().length>=homeOf(STATS.home).g)return'space';STATS.cr-=ecoO('car_buy',v.p);owned().push(id);cev('car_buy',{id});STATS.car=id;applyCar();saveStats();return'ok'}
  function sellCar(id){const v=vehOf(id);if(impounded(STATS,id))return'held';if(!owned().includes(id)||owned().length<2)return'last';STATS.cars=owned().filter(x=>x!==id);STATS.cr+=ecoI('car_sell',Math.round(v.p*.5));if(STATS.car===id){STATS.car=STATS.cars[0];applyCar()}saveStats();return'ok'}
  function setCar(id){if(!owned().includes(id))return false;STATS.car=id;applyCar();saveStats();return true}
  function buyHome(id){const h=homeOf(id);STATS.homes=STATS.homes||[];if(STATS.homes.includes(id))return'have';if(owes(STATS))return'debt';if(STATS.cr<h.p)return'cash';STATS.cr-=ecoO('home_buy',h.p);STATS.homes.push(id);cev('home_buy',{id});if(STATS.rentH===id)STATS.rentH=null;if(owned().length>h.g){saveStats();return'bought'}STATS.home=id;applyHome();saveStats();return'ok'}
  function rentHome(id){const h=homeOf(id);if(owned().length>h.g)return'space';if(STATS.cr<h.r)return'cash';STATS.cr-=ecoO('rent',h.r);STATS.rentH=id;cev('home_rent',{id});STATS.home=id;applyHome();saveStats();return'ok'}
  function moveIn(id){const ok=id==='hostel'||(STATS.homes||[]).includes(id)||STATS.rentH===id;if(!ok)return'no';if(owned().length>homeOf(id).g)return'space';STATS.home=id;applyHome();saveStats();return'ok'}
  function endRent(){if(!STATS.rentH)return;if(STATS.home===STATS.rentH){STATS.home=(STATS.homes&&STATS.homes[0])||'hostel';applyHome()}STATS.rentH=null;saveStats()}
  function newDay(){STATS.day=(STATS.day||0)+1;if(STATS.rentH){const h=homeOf(STATS.rentH);if(STATS.cr>=h.r){STATS.cr-=ecoO('rent',h.r);flash='Rent paid for the '+h.n+': '+h.r+' credits'}else{STATS.rentH=null;if(!(STATS.homes||[]).includes(STATS.home)){STATS.home=(STATS.homes&&STATS.homes[0])||'hostel';applyHome()}flash='You could not pay the rent, so you are back at the '+homeOf(STATS.home).n}}saveStats()}
  function sleep(){if(v4CH.on||wanted())return'wanted';const was=CLK.h;STATS.en=100;V5.lastM=null;gMark('sleep');passTime(minutesUntil(was,7));dayTick();CLK.h=7;LIFE.lastH=7;seedPeople();crowdHere();lightAt(7,true);STATS.h=7;saveStats();return hhmm(7)}
  function susp(){return(STATS.susp||0)>gmin()}function wanted(){return(STATS.wanted||0)>gmin()}
  function witness(x,z,cam){for(const n of NPC)if(n.kind==='police'&&!n.off&&Math.hypot(n.p.x-x,n.p.z-z)<60)return'police';
    for(let i=0;i<pplOn;i++){const a=AG[i];if(a.hid||a.off||!OFFR.has(a.ro))continue;if(Math.hypot(a.x-x,a.z-z)<34)return'police'}
    if(cam)for(const c of CAMS)if(Math.hypot(c.x-x,c.z-z)<18&&(cam===true||c.J===cam))return'camera';return null}
  function fine(n,f,p,by){cev('fine',{f,by:by||'',...pxz()});
    const T=recordFine(STATS,{n,f,p,by},gmin(),hhmm(CLK.h));ecoO('fine_'+(by||'other'),f-(T.owed||0));if(T.susp!=null){T.susp=later(T.susp);if(!G.walk)forceOut()}LIFE.ticket=T;saveStats();return T}
  function offence(k,ex,by){const now=performance.now()/1000;if(!mayFine(k,LIFE.offT,now,!!(V5.race&&V5.race.go)))return;LIFE.offT[k]=now;const o=FINES[k];const f=fineAmount(k,ex,{perk:STATS.perk,tough:!!vehOf(STATS.car).tough,live:LIVE.fine});
    if(by==='police'&&v4CH.on)return;if(by==='police'&&!LIFE.pull&&!G.walk){LIFE.pull={n:o.n,f,p:o.p,t:now+9};LIFE.ticket={n:o.n,f,p:o.p,by,pull:1};return}fine(o.n,f,o.p,by)}
  function forceOut(){G.vx=G.vz=G.vf=0;toggleWalk()}
  function toHQ(){if(INSIDE.on)intLeave();travel(HQ.x,HQ.z);G.vx=G.vz=G.vf=0;toggleWalk();W.x=HQ.x;W.z=HQ.z}
  function hqPay(k){if(k==='impound'){const r=payImpound(STATS);if(r==='ok'){ecoO('impound',IMPOUND_FEE);cev('impound',{f:IMPOUND_FEE});saveStats()}return r}
    if(k==='wanted'){if(!wanted())return'none';const c=300*Math.max(1,v4CH.heat);if(STATS.cr<c)return'cash';STATS.cr-=ecoO('wanted_pay',c);chaseEnd();return'ok'}
    if(k==='debt'){if(!owes(STATS))return'none';if(!(STATS.cr>0))return'cash';const paid=payDebt(STATS);ecoO('fine_debt',paid);saveStats();return owes(STATS)?'part':'ok'}
    if(k==='class'){if(!(STATS.pts>0))return'none';if(STATS.cr<150)return'cash';STATS.cr-=ecoO('driving_class',150);STATS.pts=Math.max(0,STATS.pts-3);saveStats();return'ok'}}
  function lifeStep(dt,imp){const now=performance.now()/1000,px=ppos.x,pz=ppos.z,kmh=G.walk?0:Math.abs(G.vf)*3.6,inCar=!G.walk&&!G.ride&&G.watch<0;
    if(STATS.started){if(STATS.cr<0)settleNegative(STATS);passTime(dt*.5);dayTick()}/* play time runs at the normal Fast speed (30 game seconds a second) whatever the clock is set to, so Pause or Very fast in Run the city change only the light */LIFE.lastH=CLK.h;
    if(decayPoints(STATS,gmin()))saveStats();
    if(STATS.wanted&&!wanted()){STATS.wanted=0;flash='The police have stopped looking for you';saveStats()}
    if(STATS.started&&trackDebt(STATS,gmin()))saveStats();
    if((LIFE.wchk-=dt)<=0){LIFE.wchk=1;if(STATS.started&&!v4CH.on&&!INSIDE.on&&!G.ride&&G.watch<0&&warrant(STATS,gmin())&&Math.hypot(px-HQ.x,pz-HQ.z)>90&&witness(px,pz,false)==='police'){cev('warrant',{d:STATS.debt|0,...pxz()});chaseStart(1,`An officer spotted you. You have owed ${STATS.debt|0} credits in fines for over a day, so the police are after you. Lose them, or pay at City Police HQ`)}}
    if(inCar&&STATS.started){
      if(susp()&&kmh>8)offence('susp',0,'police');
      if((LIFE.chk-=dt)<=0){LIFE.chk=.25;if(kmh>LIMIT+6){const w=witness(px,pz,true);if(w)offence('speed',Math.round((kmh-LIMIT)/5)*10,w)}}
      if(kmh>11&&sigOn){const l=sgGrid.get(sgk(G.x,G.z));if(l){const fx=Math.cos(G.h),fz=-Math.sin(G.h);for(const J of l){const dx=J.x-G.x,dz=J.z-G.z,al=dx*fx+dz*fz,la=Math.abs(dx*fz-dz*fx);
        if(la<5.5&&al>8.5&&al<11.5&&sigPh(J,Math.abs(fx)>Math.abs(fz)?0:1)===0&&now-(J.red||-99)>6){J.red=now;const w=witness(px,pz,J.cam?J:false);if(w)offence('red',0,w)}}}}
      if((LIFE.pav-=dt)<=0){LIFE.pav=.5;if(kmh>14&&Math.hypot(px,pz-20)>48&&!HUBS.some(h=>Math.hypot(h.x-px,h.z-pz)<16)&&Math.hypot(px-160,pz+160)>30){let d=1e9;for(const s of TR)d=Math.min(d,segD(px,pz,s));if(d>7.8){const b=roadNear(px,pz);d=Math.min(d,Math.hypot(b.p.x-px,b.p.z-pz)-1);if(d>7.8){const w=witness(px,pz,false);if(w)offence('pave',0,w)}}}}
      if(kmh>22){const fx=Math.cos(G.h),fz=-Math.sin(G.h),hx=G.x+fx*1.3,hz=G.z+fz*1.3,i=nearestPerson(hx,hz,1.6);if(i>=0){const a=AG[i];const s=(a.x-G.x)*fz-(a.z-G.z)*fx>0?1:-1;a.x+=fz*s*2.2;a.z-=fx*s*2.2;a.st='do';a.mv=0;a.pose=1;a.wp.length=0;a.until=CLK.tm+20;a.act='Shaken after being hit by a car';G.vx*=.8;G.vz*=.8;offence('ped',0,'report');if(v4CH.on)heatUp(v4CH.heat+1,'Hitting someone made the police chase worse')}}
      if(imp>3.2)hurtCar(imp);
      if(Math.max(imp,LIFE.carImp||0)>3.2&&LIFE.carNpc){const cn=LIFE.carNpc;if(cn.kind==='police'){if(v4CH.on){if(now>(LIFE.ramH||0)){LIFE.ramH=now+12;heatUp(v4CH.heat+1,'You rammed a police car. More units are on the way')}}else offence('crash',Math.min(120,Math.round(imp*6)),'police')}else offence('crash',Math.min(120,Math.round(imp*6)),'report')}}
    LIFE.carNpc=null;LIFE.carImp=0;
    if(LIFE.pull){const P=LIFE.pull;if(G.walk||Math.abs(G.vf)<1){LIFE.pull=null;fine(P.n,P.f,P.p,'police');flash='You pulled over and paid the officer'}
      else if(now>P.t){LIFE.pull=null;fine(P.n+', then driving off',P.f+300,P.p+3,'police');chaseStart(1,'You drove off. The police are chasing you. Get out of their sight to lose them')}}
    v14Step(dt);v15Step(dt);
    const slow=G.walk||Math.abs(G.vf)<3,R=G.walk?4.2:6.5;let pl=null;
    if(INSIDE.on)pl=G.watch<0?intSpot():null;else if(slow&&!G.ride&&G.watch<0){const h=LIFE.home;if(h&&Math.hypot(h.x-px,h.z-pz)<R)pl={k:'home',n:h.n};else if(Math.hypot(DEAL.x-px,DEAL.z-pz)<R)pl={k:'deal',n:DEAL.n};else if(Math.hypot(HQ.x-px,HQ.z-pz)<R)pl={k:'hq',n:HQ.n};if(!pl)pl=v5place(px,pz)}
    G.place=pl;const vis=STATS.started&&G.on;hRing.visible=hBeam.visible=dRing.visible=dBeam.visible=qRing.visible=qBeam.visible=!!vis;
    const r=LIFE.route;rBeam.visible=!!r&&vis;if(r){rBeam.position.set(r.x,35,r.z);if(Math.hypot(r.x-px,r.z-pz)<12){LIFE.route=null;flash='You have arrived at '+r.n}}
    const op=.5+.25*Math.sin(now*3);hRing.material.opacity=dRing.material.opacity=qRing.material.opacity=op;
    if((LIFE.sv=(LIFE.sv||0)+dt)>10){LIFE.sv=0;STATS.h=CLK.h;saveStats()}}

  /* ---------- v14: systems learned from open-world web games on GitHub. Techniques only; all code here is our own ---------- */
  /* vehicle bodies built in code, one shape per vehicle, each with its own wheel layout (ideas from Kinema and Sketchbook) */
  const BODY={},bTrimM=M({color:'#141516',roughness:.7}),bGlassM=new THREE.MeshStandardMaterial({color:'#111619',roughness:.05,metalness:.9,envMapIntensity:1.6});
  {const g=new THREE.Group();for(const o of[...hero.body.children])g.add(o);hero.body.add(g);BODY.arc={g,L:4.5,Wd:1.8,wx:[-1.36,1.36],wz:.8,r:.35}}
  const bx=(g,m,x,y,z,w,h,d,ry)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=!low;g.add(o);return o};
  const v4signT=(txt,bg,fg)=>tex(256,64,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+2)});
  function shell(o){const g=new THREE.Group(),r=o.r,s=new THREE.Shape();s.moveTo(o.xr,o.yb);
    for(const ax of o.wx){s.lineTo(ax-r-.07,o.yb);s.absarc(ax,r+.01,r+.07,Math.PI,0,true)}s.lineTo(o.xf,o.yb);for(const[x,y]of o.top)s.lineTo(x,y);s.closePath();
    const D=o.Wd-.14,bg=new THREE.ExtrudeGeometry(s,{depth:D,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:3,curveSegments:10});bg.translate(0,0,-D/2);
    const b=new THREE.Mesh(bg,paintM);b.castShadow=!low;g.add(b);
    if(o.gl){const q=new THREE.Shape();q.moveTo(...o.gl[0]);for(const p of o.gl.slice(1))q.lineTo(...p);q.closePath();const D2=o.Wd-(o.gw||.36),gg=new THREE.ExtrudeGeometry(q,{depth:D2,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2});gg.translate(0,0,-D2/2);const m=new THREE.Mesh(gg,bGlassM);m.castShadow=!low;g.add(m)}
    bx(g,bTrimM,(o.wx[0]+o.wx[1])/2,o.yb+.05,0,o.wx[1]-o.wx[0]-2*r-.2,.12,o.Wd-.02);
    if(o.hl)for(const z of[-o.hl[2],o.hl[2]])bx(g,hero.hl,o.hl[0],o.hl[1],z,.06,.08,.4);
    if(o.tl)bx(g,hero.tl,o.tl[0],o.tl[1],0,.05,.07,o.tl[2]);
    if(o.ex)o.ex(g);return{g,L:o.xf-o.xr,Wd:o.Wd,wx:o.wx,wz:o.Wd/2-.14,r}}
  const BDEF={
    pip:()=>shell({r:.32,wx:[-1.2,1.2],xr:-1.82,xf:1.84,yb:.3,Wd:1.66,top:[[1.92,.6],[1.8,.8],[1.05,.92],[-1.74,1.0],[-1.86,.78],[-1.86,.42]],gl:[[1.0,.9],[.35,1.48],[-1.5,1.52],[-1.74,.98]],hl:[1.9,.7,.56],tl:[-1.89,.86,1.3],
      ex:g=>{bx(g,paintM,-.58,1.52,0,1.9,.05,1.36);bx(g,bTrimM,1.93,.38,0,.12,.14,1.5);bx(g,bTrimM,-1.9,.38,0,.12,.14,1.5)}}),
    tern:()=>shell({r:.42,wx:[-1.45,1.45],xr:-2.25,xf:2.28,yb:.42,Wd:1.9,top:[[2.33,.95],[2.15,1.15],[1.2,1.22],[-2.2,1.24],[-2.3,1.0],[-2.3,.55]],gl:[[1.15,1.2],[.78,1.8],[-2.05,1.82],[-2.16,1.22]],hl:[2.32,.98,.62],tl:[-2.32,1.02,1.4],
      ex:g=>{bx(g,paintM,-.62,1.85,0,2.85,.05,1.56);for(const z of[-.72,.72])bx(g,steel,-.6,1.95,z,2.6,.05,.06);for(const x of[-1.6,-.6,.4])bx(g,steel,x,1.97,0,.06,.05,1.5);
        for(const z of[-.98,.98])bx(g,bTrimM,0,.62,z,4.2,.22,.06);bx(g,bTrimM,2.36,.55,0,.2,.28,1.8);bx(g,bTrimM,-2.36,.55,0,.2,.28,1.8);
        const sp=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,18).rotateZ(Math.PI/2),M({color:'#1a1a1a',roughness:.9}));sp.position.set(-2.45,1.0,0);g.add(sp)}}),
    cargo:()=>shell({r:.38,wx:[-1.7,1.55],xr:-2.5,xf:2.5,yb:.4,Wd:2.0,top:[[2.58,.85],[2.4,1.15],[1.75,1.3],[1.2,2.32],[-2.42,2.4],[-2.52,2.2],[-2.52,.5]],gl:[[1.82,1.3],[1.27,2.36],[1.19,2.31],[1.72,1.33]],gw:.3,hl:[2.57,.92,.66],
      ex:g=>{for(const z of[-1.01,1.01])bx(g,bGlassM,1.3,1.78,z,.75,.55,.03);for(const z of[-1.0,1.0])bx(g,M({color:'#2f5d8a',roughness:.5}),-.6,1.15,z,3.4,.18,.02);
        bx(g,bTrimM,-2.54,1.4,0,.02,1.9,.03);for(const z of[-.82,.82])bx(g,hero.tl,-2.54,1.25,z,.05,.5,.12);bx(g,bTrimM,2.6,.55,0,.16,.26,1.9)}}),
    lumen:()=>shell({r:.36,wx:[-1.45,1.45],xr:-2.3,xf:2.32,yb:.3,Wd:1.9,top:[[2.38,.5],[2.15,.68],[.9,.8],[-2.0,.88],[-2.33,.66],[-2.33,.4]],gl:[[.95,.79],[.1,1.25],[-.9,1.27],[-2.05,.87]],gw:.26,tl:[-2.34,.62,1.6],
      ex:g=>{bx(g,hero.hl,2.37,.6,0,.05,.05,1.55);bx(g,bTrimM,2.3,.36,0,.2,.1,1.7)}}),
    vela:()=>shell({r:.36,wx:[-1.5,1.42],xr:-2.25,xf:2.32,yb:.28,Wd:2.0,top:[[2.4,.42],[2.22,.55],[.6,.74],[-2.1,.8],[-2.28,.62],[-2.28,.36]],gl:[[.65,.73],[-.15,1.08],[-.95,1.1],[-1.85,.8]],gw:.3,hl:[2.36,.5,.66],tl:[-2.29,.68,1.7],
      ex:g=>{bx(g,paintM,-2.05,1.1,0,.42,.05,1.9);for(const z of[-.6,.6])bx(g,bTrimM,-2.0,.95,z,.08,.28,.06);for(const z of[-1.0,1.0])bx(g,bTrimM,-.65,.5,z,.8,.2,.04);bx(g,bTrimM,2.35,.3,0,.3,.05,1.9)}}),
    cab:()=>{const g=new THREE.Group();for(const o of BODY.arc.g.children)g.add(o.clone());
      const sm=new THREE.MeshStandardMaterial({map:v4signT('CAB','#e8b62e','#1e1611'),emissive:'#ffe08a',emissiveMap:v4signT('CAB','#806010','#ffffff'),emissiveIntensity:.8,roughness:.4});
      bx(g,sm,-.85,1.66,0,.9,.3,.38);const ck=new THREE.MeshStandardMaterial({map:tex(256,16,(c,w,h)=>{for(let x=0;x<w;x+=16)for(let y=0;y<h;y+=8){c.fillStyle=((x+y)/8)%2?'#1e1611':'#f1efe8';c.fillRect(x,y,8,8)}}),roughness:.5});
      for(const z of[-.93,.93])bx(g,ck,0,.78,z,3.4,.14,.02);return{g,L:4.5,Wd:1.8,wx:[-1.36,1.36],wz:.8,r:.35}}};
  /* ---------- v21: crash damage. Bodies crumple where they are hit, lamps break, glass and parts fall off; traffic vehicles dent, smoke,
     limp, tip over or are wrecked, roll to the kerb, and are towed away once you are out of sight ---------- */
  var DMG={hit:null,nh:new Map(),last:0,hk:1,pull:0,wk:new Set(),hurt:new Set(),tk:0,ref:{}};
  const hash3=(x,y,z)=>{const s=Math.sin(Math.round(x*300)*.12989+Math.round(y*300)*.78233+Math.round(z*300)*.37719)*43758.5453;return s-Math.floor(s)};
  /* the low-poly bodies have big flat panels, so a copy is cut finer (crack-free: an edge splits the same way in every triangle) before it can dent */
  function refine(src,t,passes){let P=Array.from(src.attributes.position.array),N=Array.from(src.attributes.normal.array),U=Array.from(src.attributes.uv.array),I=Array.from(src.index.array);
    for(let ps=0;ps<passes;ps++){const em=new Map(),t2=t*t;let split=0;
      const mid=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let m=em.get(k);if(m!=null)return m;
        const d2=(P[a*3]-P[b*3])**2+(P[a*3+1]-P[b*3+1])**2+(P[a*3+2]-P[b*3+2])**2;if(d2<=t2){em.set(k,-1);return -1}
        m=P.length/3;for(let c=0;c<3;c++){P.push((P[a*3+c]+P[b*3+c])/2);N.push(N[a*3+c]+N[b*3+c])}const l=Math.hypot(N[m*3],N[m*3+1],N[m*3+2])||1;for(let c=0;c<3;c++)N[m*3+c]/=l;
        U.push((U[a*2]+U[b*2])/2,(U[a*2+1]+U[b*2+1])/2);em.set(k,m);split=1;return m};
      const O=[];for(let i=0;i<I.length;i+=3){let a=I[i],b=I[i+1],c=I[i+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);const n=(x>=0)+(y>=0)+(z>=0);
        if(!n){O.push(a,b,c);continue}if(n===3){O.push(a,x,z,x,b,y,z,y,c,x,y,z);continue}
        for(let r=0;r<3;r++){if(n===1&&x>=0)break;if(n===2&&z<0)break;[a,b,c]=[b,c,a];[x,y,z]=[y,z,x]}
        if(n===1)O.push(a,x,c,x,b,c);else O.push(x,b,y,a,x,y,a,y,c)}
      I=O;if(!split)break}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    g.setIndex(P.length/3>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));return g}
  const refOf=mo=>{const md=VF.MD[mo];return DMG.ref[mo]||(DMG.ref[mo]={a:refine(md.a,.42,3),p:md.p?refine(md.p,.42,3):null})};
  /* a dentable copy: its own positions and normals, the shared uv and triangles, and a scrape tint for paint */
  function dgMake(src,col){const g=new THREE.BufferGeometry(),P=src.attributes.position.clone(),N=src.attributes.normal.clone();g.setAttribute('position',P);g.setAttribute('normal',N);g.setAttribute('uv',src.attributes.uv);g.setIndex(src.index);
    let C=null;if(col){C=new THREE.BufferAttribute(new Float32Array(P.count*3).fill(1),3);g.setAttribute('color',C)}g.computeBoundingSphere();
    return{g,P,N,C,P0:P.array.slice(),N0:N.array.slice(),ix:src.index.array,mv:new Uint8Array(P.count)}}
  function dgReset(D){if(!D)return;D.P.array.set(D.P0);D.N.array.set(D.N0);D.mv.fill(0);D.P.needsUpdate=D.N.needsUpdate=true;if(D.C){D.C.array.fill(1);D.C.needsUpdate=true}}
  /* push the body in around a point on its surface, deepest at the point; rebuild normals only where something moved */
  function dentGeo(D,lx,ly,lz,nx,nz,r,d){if(!D)return;const P=D.P.array,P0=D.P0,C=D.C?D.C.array:null,n=P.length/3,mv=D.mv,r2=r*r;let any=0;
    for(let i=0;i<n;i++){const x=P0[i*3],y=P0[i*3+1],z=P0[i*3+2],dx=x-lx,dy=(y-ly)*1.25,dz=z-lz,q=dx*dx+dy*dy+dz*dz;if(q>r2)continue;
      const f=1-Math.sqrt(q)/r,k=d*f*f*(.65+.7*hash3(x*3,y*3,z*3));let px=P[i*3]-nx*k,py=P[i*3+1]-k*.25,pz=P[i*3+2]-nz*k;
      const ox=px-x,oy=py-y,oz=pz-z,ol=Math.hypot(ox,oy,oz);if(ol>.48){px=x+ox*.48/ol;py=y+oy*.48/ol;pz=z+oz*.48/ol}
      P[i*3]=px;P[i*3+1]=py;P[i*3+2]=pz;mv[i]=1;any=1;if(C&&f>.25){const s=Math.max(.4,C[i*3]-f*d*2.2);C[i*3]=C[i*3+1]=C[i*3+2]=s}}
    if(!any)return;const N=D.N.array,ix=D.ix,acc=new Float32Array(n*3);
    for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(!(mv[a]|mv[b]|mv[c]))continue;
      const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2],cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;
      for(const v of[a,b,c]){acc[v*3]+=cx;acc[v*3+1]+=cy;acc[v*3+2]+=cz}}
    for(let i=0;i<n;i++)if(mv[i]){const l=Math.hypot(acc[i*3],acc[i*3+1],acc[i*3+2]);if(l>1e-9){N[i*3]=acc[i*3]/l;N[i*3+1]=acc[i*3+1]/l;N[i*3+2]=acc[i*3+2]/l}}
    D.P.needsUpdate=D.N.needsUpdate=true;if(D.C)D.C.needsUpdate=true}
  /* where on the body a hit lands: the contact point pushed out to the side of the box it struck */
  function hitLocal(md,px,pz,fx,fz,cx,cz,nx,nz){const dx=cx-px,dz=cz-pz;let lx=dx*fx+dz*fz,lz=-dx*fz+dz*fx;const nlx=nx*fx+nz*fz,nlz=-nx*fz+nz*fx,hw=md.W/2;
    lx=Math.max(md.x0,Math.min(md.x1,lx));lz=Math.max(-hw,Math.min(hw,lz));if(Math.abs(nlx)>Math.abs(nlz)*.9)lx=nlx>0?md.x1:md.x0;else lz=nlz>0?hw:-hw;return{lx,lz,nlx,nlz}}

  /* ---- debris: paint chips, black trim, glass and whole bumpers, tumbling and settling on the road ---- */
  const DEB=[];{const n=low?70:170,m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.45,metalness:.35}),n);m.userData.dyn=1;m.frustumCulled=false;m.castShadow=!low;
    for(let i=0;i<n;i++){m.setMatrixAt(i,ZERO0);m.setColorAt(i,new THREE.Color('#888'));DEB.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,a:0,b:0,c:0,va:0,vb:0,vc:0,sx:1,sy:1,sz:1,gy:0,t:0,rest:0})}scene.add(m);DEB.I=m;DEB.k=0}
  const _de=new THREE.Euler(),_dq=new THREE.Quaternion(),_ds=V(),_dc=new THREE.Color();
  function debOne(x,y,z,vx,vy,vz,sx,sy,sz,col,gy,yaw){const d=DEB[DEB.k=(DEB.k+1)%DEB.length];Object.assign(d,{x,y,z,vx,vy,vz,sx,sy,sz,gy,a:Math.random()*3,b:yaw??Math.random()*6.28,c:Math.random()*3,
      va:(Math.random()-.5)*14,vb:(Math.random()-.5)*8,vc:(Math.random()-.5)*14,t:low?16:32,rest:0});DEB.I.setColorAt(DEB.k,_dc.set(col));DEB.I.instanceColor.needsUpdate=true}
  function debris(x,y,z,nx,nz,v,col,glass,gy){if(Math.hypot(x-ppos.x,z-ppos.z)>150)return;const k=Math.min(low?7:14,Math.round(2+v*.7)),s=Math.min(1,v/14);
    for(let i=0;i<k;i++){const pc=i%3!==2,sp=1+Math.random()*v*.22,a=Math.random()*6.28,w=pc?.06+Math.random()*.16*s+.04:.1+Math.random()*.18;
      debOne(x,y,z,nx*sp+Math.cos(a)*sp*.6,1.2+Math.random()*2.6*s+.8,nz*sp+Math.sin(a)*sp*.6,w,.012+Math.random()*.02,w*(.5+Math.random()*.6),pc?col:'#1d1f21',gy)}
    if(glass){const g=Math.min(low?6:14,Math.round(v*.9));for(let i=0;i<g;i++){const sp=1+Math.random()*v*.2,a=Math.random()*6.28,w=.03+Math.random()*.07;debOne(x,y+.25,z,nx*sp+Math.cos(a)*sp*.7,1.5+Math.random()*2.4,nz*sp+Math.sin(a)*sp*.7,w,.006,w*.8,'#c9dde0',gy)}}}
  function debStep(dt){let any=0;for(let i=0;i<DEB.length;i++){const d=DEB[i];if(d.t<=0)continue;d.t-=dt;any=1;
      if(d.t<=0){DEB.I.setMatrixAt(i,ZERO0);continue}
      if(!d.rest){d.vy-=9.8*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.a+=d.va*dt;d.b+=d.vb*dt;d.c+=d.vc*dt;const fl=d.gy+d.sy*.5;
        if(d.y<fl){d.y=fl;if(Math.abs(d.vy)>1.2){d.vy*=-.28;d.vx*=.55;d.vz*=.55;d.va*=.5;d.vb*=.5;d.vc*=.5}else{d.vy=0;d.vx*=Math.exp(-dt*7);d.vz*=Math.exp(-dt*7);d.va=d.vc=0;d.vb*=Math.exp(-dt*6);d.a+=(Math.round(d.a/Math.PI)*Math.PI-d.a)*Math.min(1,dt*8);d.c+=(Math.round(d.c/Math.PI)*Math.PI-d.c)*Math.min(1,dt*8);if(Math.hypot(d.vx,d.vz)<.05&&Math.abs(d.vb)<.05)d.rest=1}}}
      else if(d.t>1)continue;
      const s=d.t<1?d.t:1;_dq.setFromEuler(_de.set(d.a,d.b,d.c));m4.compose(_v.set(d.x,d.y,d.z),_dq,_ds.set(d.sx*s,d.sy*s,d.sz*s));DEB.I.setMatrixAt(i,m4)}
    if(any||DEB.was)DEB.I.instanceMatrix.needsUpdate=true;DEB.was=any}

  /* ---- smoke and fire from damaged vehicles ---- */
  const PUF=[];{const g=new THREE.SphereGeometry(.42,8,6);for(let i=0;i<(low?16:36);i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#555',transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.userData.dyn=1;m.userData.l=0;scene.add(m);PUF.push(m)}PUF.k=0}
  function puff(x,y,z,fire,dark){const m=PUF[PUF.k=(PUF.k+1)%PUF.length];m.position.set(x+(Math.random()-.5)*.4,y,z+(Math.random()-.5)*.4);m.scale.setScalar(fire?.45:.6);m.userData.l=1;m.userData.f=fire?1:0;m.visible=true;
    m.material.blending=fire?THREE.AdditiveBlending:THREE.NormalBlending;m.material.color.set(fire?(Math.random()<.5?'#ff7a1f':'#ffb341'):dark?'#262626':'#77756f')}
  function pufStep(dt){for(const m of PUF){if(!m.visible)continue;const f=m.userData.f;m.userData.l-=dt*(f?2.2:.55);if(m.userData.l<=0){m.visible=false;continue}m.position.y+=dt*(f?2.4:1.5);m.scale.multiplyScalar(1+dt*(f?.4:.85));m.material.opacity=m.userData.l*(f?.85:.42)}}

  /* ---- crash sounds, made in code: a low thump, crunching metal, and glass when it breaks ---- */
  function crashSnd(v,glass,x,z){const C=SND.ctx;if(!C||STATS.snd===0)return;const d=Math.hypot(x-cam.position.x,z-cam.position.z),vol=Math.min(.55,.06+v*.028)*Math.max(0,1-d/90);if(vol<.01)return;
    try{if(!SND.nb){const b=C.createBuffer(1,C.sampleRate,C.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;SND.nb=b}
      const t=C.currentTime,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.nb;f.type='lowpass';f.frequency.value=300+v*70;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.18+v*.025);
      s.connect(f);f.connect(g);g.connect(AUD.on?AUD.fx:C.destination);s.start(t,Math.random()*.5);s.stop(t+.6+v*.03);
      const o=C.createOscillator(),og=C.createGain();o.type='square';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(34,t+.22);og.gain.setValueAtTime(vol*.5,t);og.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(og);og.connect(AUD.on?AUD.fx:C.destination);o.start(t);o.stop(t+.3);
      if(v>7){const m=C.createBufferSource(),mf=C.createBiquadFilter(),mg=C.createGain();m.buffer=SND.nb;mf.type='bandpass';mf.frequency.value=1100+Math.random()*600;mf.Q.value=6;mg.gain.setValueAtTime(vol*.6,t+.02);mg.gain.exponentialRampToValueAtTime(.001,t+.45);m.connect(mf);mf.connect(mg);mg.connect(AUD.on?AUD.fx:C.destination);m.start(t+.02,Math.random()*.5);m.stop(t+.5)}
      if(glass)for(let k=0;k<5;k++){const q=C.createBufferSource(),qf=C.createBiquadFilter(),qg=C.createGain(),tt=t+.03+k*.045+Math.random()*.04;q.buffer=SND.nb;qf.type='highpass';qf.frequency.value=4200+Math.random()*2500;qg.gain.setValueAtTime(vol*.35,tt);qg.gain.exponentialRampToValueAtTime(.001,tt+.07);q.connect(qf);qf.connect(qg);qg.connect(AUD.on?AUD.fx:C.destination);q.start(tt,Math.random()*.8);q.stop(tt+.1)}}catch(e){}}

  /* ---- your car ---- */
  const BRK=new THREE.MeshStandardMaterial({color:'#1a1c1e',roughness:.3,metalness:.3});
  const heroKB=()=>{const mo=curBody&&curBody.startsWith('m:')?curBody.slice(2):HB[curBody];return VF&&mo&&KB[mo]&&KB[mo].g.visible?KB[mo]:null};
  const dRec=()=>{STATS.dent=STATS.dent&&typeof STATS.dent==='object'?STATS.dent:{};let r=STATS.dent[curBody];if(!r||!Array.isArray(r.d))r=STATS.dent[curBody]={d:[],h:0,t:0};return r};
  /* rebuild your car's body from its saved dents (and give an old damaged save a few, so its look matches its condition) */
  /* cracked glass: a pale, frosted look once a big hit breaks the windows */
  let _brkg=null;const BRKG=()=>_brkg||(_brkg=new THREE.MeshStandardMaterial({color:'#b9c6c9',roughness:.85,metalness:.1,transparent:true,opacity:.62,depthWrite:false}));
  function dmgBody(){if(!DMG)return;const kb=heroKB();DMG.hk=1;DMG.pull=0;if(!kb){hero.wheels.forEach(w=>w.rotation.x=0);return}dgReset(kb.DA);dgReset(kb.DP);const rec=dRec(),md=kb.md;
    if(STATS.started&&!rec.d.length&&!rec.syn&&!curBody.startsWith('m:')){rec.syn=1;const c=condOf(),k=Math.min(8,Math.round((100-c)/12));for(let i=0;i<k;i++){const side=i%3,s=Math.random()<.5?-1:1;
        rec.d.push(side?[md.x0+(md.x1-md.x0)*(.2+Math.random()*.6),.55,s*md.W/2,0,s,.6,.12]:[s>0?md.x1:md.x0,.55,(Math.random()-.5)*md.W*.6,s,0,.6,.12])}}
    let pull=0;for(const d of rec.d){dentGeo(kb.DA,...d);dentGeo(kb.DP,...d);if(d[0]>md.wx[1]-1&&Math.abs(d[2])>md.W*.3)pull+=Math.sign(d[2])*d[6]}
    DMG.pull=Math.max(-.12,Math.min(.12,pull*.35));kb.hlm&&(kb.hlm.material=rec.h?BRK:LM.h);kb.tlm&&(kb.tlm.material=rec.t?BRK:LM.t);kb.gm&&(kb.gm.material=rec.gl?BRKG():VM.g);DMG.hk=rec.h>=2?0:rec.h?.5:1;
    hero.wheels.forEach((w,i)=>{w.rotation.x=i>=2&&DMG.pull&&Math.sign(DMG.pull)===(i%2?1:-1)?-Math.sign(DMG.pull)*.13:0})}
  function dmgClear(){if(STATS.dent)delete STATS.dent[curBody];dmgBody()}
  function heroDent(h){const kb=heroKB(),fx=Math.cos(G.h),fz=-Math.sin(G.h),v=h.v,veh=vehOf(STATS.car),tough=veh&&veh.tough?.6:1;
    const col='#'+paintM.color.getHexString();let L=null;
    if(kb){const md=kb.md;L=hitLocal(md,G.x,G.z,fx,fz,h.cx,h.cz,h.nx,h.nz);const ly=(h.tall?.95:.5)+Math.random()*.18,r=Math.min(1.15,.42+v*.045),d=Math.min(.3,.03*(v-2))*tough,rec=dRec();
      const D=[+L.lx.toFixed(3),+ly.toFixed(3),+L.lz.toFixed(3),+L.nlx.toFixed(3),+L.nlz.toFixed(3),+r.toFixed(3),+d.toFixed(3)];dentGeo(kb.DA,...D);dentGeo(kb.DP,...D);rec.d.push(D);if(rec.d.length>20)rec.d.shift();
      if(v>6&&L.nlx>.5&&rec.h<2){rec.h++;kb.hlm&&(kb.hlm.material=BRK);DMG.hk=rec.h>=2?0:.5;flash=rec.h>=2?'Both headlights are smashed. Northline Motors can fix them':'A headlight is smashed'}
      if(v>6&&L.nlx<-.5&&!rec.t){rec.t=1;kb.tlm&&(kb.tlm.material=BRK)}
      if(v>11&&!rec.gl&&kb.gm){rec.gl=1;kb.gm.material=BRKG();flash=flash||'The glass is cracked. Northline Motors can fix it'}
      if(Math.abs(L.lx)>md.wx[1]-1&&Math.abs(L.nlz)>.6){let p=DMG.pull+Math.sign(L.lz)*d*.35;DMG.pull=Math.max(-.12,Math.min(.12,p));hero.wheels.forEach((w,i)=>{w.rotation.x=i>=2&&DMG.pull&&Math.sign(DMG.pull)===(i%2?1:-1)?-Math.sign(DMG.pull)*.13:0})}
      if(v>10&&Math.abs(L.nlx)>.6){const k=L.nlx>0?'bf':'br';if(!rec[k]){rec[k]=1;const wx=G.x+fx*L.lx,wz=G.z+fz*L.lx;debOne(wx,G.y+.5,wz,h.nx*3+G.vx*.4,2.5,h.nz*3+G.vz*.4,md.W*.82,.16,.24,col,G.y,G.h+Math.PI/2)}}}
    const glass=v>8||(L&&v>6&&Math.abs(L.nlx)>.5);debris(h.cx,G.y+.55,h.cz,h.nx,h.nz,v,col,glass,G.y);crashSnd(v,glass,h.cx,h.cz)}
  function dmgTilt(dvx,dvz){const fx=Math.cos(G.h),fz=-Math.sin(G.h),lo=dvx*fx+dvz*fz,la=-dvx*fz+dvz*fx;G.tpv=(G.tpv||0)+lo*.055;G.trv=(G.trv||0)+la*.07}
  function dmgNote(v,cx,cz,nx,nz,n){if(!DMG.hit||v>DMG.hit.v)DMG.hit={v,cx,cz,nx,nz,tall:!!(n&&n.T&&n.T.H>2.3)};if(n){const o=DMG.nh.get(n);if(!o||v>o.v)DMG.nh.set(n,{v,cx,cz,nx:-nx,nz:-nz})}}
  const pullInp=(()=>{const o={};return ci=>{Object.assign(o,ci);if(Math.abs(G.vf)>2)o.steer=Math.max(-1,Math.min(1,(ci.steer||0)+DMG.pull));return o}})();

  /* ---- traffic: a damaged vehicle gets its own crumpled copy of its model; a wreck is moved to the kerb and towed later ---- */
  const WKN=low?4:10;let wkAM=null;
  function wkMake(n){if(n.wk||n.bus||!VF||!n.T.md||n.T.md.kind==='box')return;
    if(DMG.wk.size>=WKN){let far=null,fd=-1;for(const m of DMG.wk){const d=Math.hypot(m.p.x-ppos.x,m.p.z-ppos.z)+(m.wr?0:40);if(d>fd){fd=d;far=m}}if(!far)return;if(far.wr){dmgReset(far);vRelocate(far,true)}else wkFree(far)}
    const md=n.T.md,R=refOf(n.T.mo),g=new THREE.Group();g.matrixAutoUpdate=false;g.userData.dyn=1;
    if(!wkAM){wkAM=VM.a.clone();wkAM.emissiveIntensity=0}
    const DA=dgMake(R.a),ma=new THREE.Mesh(DA.g,VM.a);ma.castShadow=!low;g.add(ma);if(md.w){const mw=new THREE.Mesh(md.w,VM.a);mw.castShadow=!low;g.add(mw)}if(md.g){const mg=new THREE.Mesh(md.g,VM.g);mg.renderOrder=2;g.add(mg)}
    let DP=null,pm=null;if(R.p){DP=dgMake(R.p,true);const pc=new THREE.Color();vGetPaint(n,pc);pm=VM[n.T.mat||'p'].clone();pm.vertexColors=true;pm.color.copy(pc);const mp=new THREE.Mesh(DP.g,pm);mp.castShadow=!low;g.add(mp)}
    scene.add(g);n.wk={g,DA,DP,pm,ma};DMG.wk.add(n)}
  function wkFree(n){const w=n.wk;if(!w)return;scene.remove(w.g);w.DA.g.dispose();if(w.DP)w.DP.g.dispose();if(w.pm)w.pm.dispose();n.wk=null;DMG.wk.delete(n)}
  function dmgReset(n){wkFree(n);n.dmg=0;n.wr=null;n.tip=0;n.rl=n.rlv=0;n.fire=0;if(n.top0)n.top=n.top0;DMG.hurt.delete(n)}
  /* v: closing speed in m/s; (nx,nz): the side of this vehicle that was struck, pointing out */
  function npcHurt(n,v,cx,cz,nx,nz,ly){if(!n||n.off||!n.T)return;const add=Math.max(0,v-2.4)*5.2/Math.sqrt(n.m||1);if(add<=0)return;
    const pc=new THREE.Color();vGetPaint(n,pc);const near=Math.hypot(n.p.x-ppos.x,n.p.z-ppos.z)<150;
    if(near){debris(cx,(n.y||0)+.55,cz,nx,nz,v,'#'+pc.getHexString(),v>7,n.y||0);if(Math.hypot(cx-ppos.x,cz-ppos.z)>4)crashSnd(v*.85,v>7,cx,cz)}
    if(n.bus)return;n.dmg=(n.dmg||0)+add;DMG.hurt.add(n);if(n.top0==null)n.top0=n.top;
    if(near&&!n.wk)wkMake(n);
    if(n.wk){const md=n.T.md,L=hitLocal(md,n.p.x,n.p.z,n.fx,n.fz,cx,cz,nx,nz),r=Math.min(1.2,.4+v*.05),d=Math.min(.34,.032*(v-2)),y=ly??(md.H<1.5?.5:.55+Math.random()*.2);
      dentGeo(n.wk.DA,L.lx,y,L.lz,L.nlx,L.nlz,r,d);dentGeo(n.wk.DP,L.lx,y,L.lz,L.nlx,L.nlz,r,d)}
    if(n.dmg>=25)n.top=Math.min(n.top,n.top0*.55);
    if(!n.ch&&!n.wr&&(n.dmg>=70||n.tip))wreck(n)}
  function wreck(n){n.wr={t:70+Math.random()*40,tx:null,tz:null};n.resp=0;if(n.wk&&wkAM)n.wk.ma.material=wkAM;if(n.dmg>=95&&!n.tip)n.fire=22}
  /* knocks lean the body; tall light vehicles and bikes hit hard from the side go over */
  function rollKick(n,dvx,dvz){if(n.bus)return;const la=-dvx*n.fz+dvz*n.fx,m=n.m||1;n.rlv=(n.rlv||0)-la*.09/Math.sqrt(m);n.rl=n.rl||0;
    const bike=n.T&&(n.T.id==='bike'||n.T.id==='bike2'||n.T.id==='ebike');if(!n.tip&&!n.ch&&((bike&&Math.hypot(dvx,dvz)>3)||(m<.5&&Math.abs(la)>4.2))){n.tip=la>0?-1:1;n.dmg=Math.max(n.dmg||0,30);DMG.hurt.add(n);if(n.top0==null)n.top0=n.top;if(!n.wr)wreck(n)}}
  function rollStep(n,dt){const tg=n.tip?n.tip*1.47:0,k=n.tip?30:70,c=n.tip?10:6;n.rlv+=((tg-n.rl)*k-n.rlv*c)*Math.min(dt,.05);n.rl+=n.rlv*Math.min(dt,.05);
    if(n.tip){if(Math.abs(n.rl)>1.47){n.rl=n.tip*1.47;n.rlv=0}}else if(Math.abs(n.rl)<.002&&Math.abs(n.rlv)<.01)n.rl=n.rlv=0;if(n.rl>.6&&!n.tip)n.rl=.6;if(n.rl<-.6&&!n.tip)n.rl=-.6}
  /* a wreck eases over to the kerb so traffic can pass, and stays there */
  function wrSettle(n,dt){const w=n.wr;if(w.tx==null){let lx=0,lz=0;if(!n.xt&&TL[n.ln]){const A=TL[n.ln],s=Math.sign(n.lo)||1;lx=A.lx*s;lz=A.lz*s}w.tx=n.kx+lx*1.9;w.tz=n.kz+lz*1.9}
    const f=Math.min(1,dt*.9);n.kx+=(w.tx-n.kx)*f;n.kz+=(w.tz-n.kz)*f}
  /* each frame: your dents from this frame's hits, the traffic hit, lean, smoke and fire, debris, and towing */
  function dmgFrame(dt){const h=DMG.hit;DMG.hit=null;const now=performance.now()/1000;
    if(h&&h.v>3&&!G.walk&&now-DMG.last>.3){DMG.last=now;heroDent(h)}
    for(const[n,c]of DMG.nh)npcHurt(n,c.v,c.cx,c.cz,c.nx,c.nz);DMG.nh.clear();
    G.tp=G.tp||0;G.tr=G.tr||0;G.tpv=G.tpv||0;G.trv=G.trv||0;const s=Math.min(dt,.05);G.tpv+=(-G.tp*85-G.tpv*7)*s;G.tp+=G.tpv*s;G.trv+=(-G.tr*85-G.trv*7)*s;G.tr+=G.trv*s;
    G.tp=Math.max(-.14,Math.min(.14,G.tp));G.tr=Math.max(-.16,Math.min(.16,G.tr));if(G.walk)G.tp=G.tr=G.tpv=G.trv=0;
    DMG.tk-=dt;const emit=DMG.tk<=0;if(emit)DMG.tk=.14;
    if(emit&&STATS.started&&!G.walk&&G.on&&condOf()<=8&&!PV.on&&Math.random()<.8){const fx=Math.cos(G.h),fz=-Math.sin(G.h),md=heroKB()?heroKB().md:null,o=md?md.x1-.9:1.6;puff(G.x+fx*o,G.y+.95,G.z+fz*o,true)}
    for(const n of DMG.hurt){if(n.off){dmgReset(n);continue}const d=Math.hypot(n.p.x-ppos.x,n.p.z-ppos.z);
      if(emit&&d<150&&(n.dmg>=25||n.fire>0)&&Math.random()<(n.wr?.9:.5)){const o=n.T.md?n.T.md.x1-.8:1.5,y=(n.y||0)+(n.tip?.5:n.T.H*.55);puff(n.p.x+n.fx*o,y,n.p.z+n.fz*o,false,!!n.wr);if(n.fire>0)puff(n.p.x+n.fx*o,y,n.p.z+n.fz*o,true)}
      if(n.fire>0)n.fire-=dt;
      if(n.wr){n.wr.t-=dt;if((n.wr.t<=0&&d>80&&!seenBy(n.p.x,n.p.z))||d>320){dmgReset(n);vRelocate(n,true)}}
      else if(d>230&&!n.ch)dmgReset(n)}
    debStep(dt);pufStep(dt)}
  let curBody='arc';
  function setBody0(id){if(!BODY[id]&&BDEF[id]){BODY[id]=BDEF[id]();hero.body.add(BODY[id].g)}if(!BODY[id])id='arc';curBody=id;for(const k in BODY)BODY[k].g.visible=k===id;const b=BODY[id];
    hero.wheels.forEach((w,i)=>{w.position.set(i<2?b.wx[0]:b.wx[1],b.r,(i%2?1:-1)*b.wz);w.scale.setScalar(b.r/.35)});hero.car.scale.set(1,1,1);heroCol.hw=b.L/2+.05;heroCol.hd=b.Wd/2+.08;heroCol.r=Math.hypot(heroCol.hw,heroCol.hd)}
  /* your own car uses the same models: the body split into paint, lamps and the rest, so its lamps follow your headlights and brakes */
  const HB={pip:'hatchback-sports',arc:'sedan',tern:'suv',cargo:'van',lumen:'sedan-sports',cab:'taxi',vela:'race-future'};
  const KB={},LM={h:null,t:null};let heroAM=null,heroPM=null,heroM=1;
  function mkHeroBody(mo){const md=VF.MD[mo],g=new THREE.Group();
    if(!heroAM){heroAM=new THREE.MeshStandardMaterial({map:VF.tA,roughnessMap:VF.tO,metalnessMap:VF.tO,roughness:1,metalness:1,alphaTest:.5});
      heroPM=low?new THREE.MeshStandardMaterial({map:VF.tP,roughness:.3,metalness:.4}):new THREE.MeshPhysicalMaterial({map:VF.tP,roughness:.34,metalness:.52,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.2});heroPM.color=paintM.color;heroPM.vertexColors=true}
    /* a finer copy of the body that can dent, split into paint, lamps and the rest */
    const R=refOf(mo),DA=dgMake(R.a),ix=DA.ix,uv=R.a.attributes.uv.array,parts=[[],[],[]];
    for(let t=0;t<ix.length;t+=3){let u=0,v=0;for(let k=0;k<3;k++){u+=uv[ix[t+k]*2];v+=uv[ix[t+k]*2+1]}u/=3;v/=3;const c=v>=.75&&u>=.125&&u<.25?1:v>=.75&&u>=.25&&u<.375?2:0;parts[c].push(ix[t],ix[t+1],ix[t+2])}
    if(!LM.h){LM.h=new THREE.MeshStandardMaterial({map:VF.tA,emissiveMap:VF.tL,emissive:'#fff6e6',roughness:.2,metalness:0,alphaTest:.5});LM.t=new THREE.MeshStandardMaterial({map:VF.tA,emissiveMap:VF.tL,emissive:'#ff2a1a',roughness:.25,metalness:0,alphaTest:.5})}
    let hlm=null,tlm=null;parts.forEach((p,c)=>{if(!p.length)return;const ge=new THREE.BufferGeometry();ge.setAttribute('position',DA.P);ge.setAttribute('normal',DA.N);ge.setAttribute('uv',R.a.attributes.uv);ge.setIndex(p);ge.computeBoundingSphere();
      const m=new THREE.Mesh(ge,[heroAM,LM.h,LM.t][c]);m.castShadow=!low;g.add(m);if(c===1)hlm=m;if(c===2)tlm=m});
    let DP=null;if(R.p){DP=dgMake(R.p,true);const m=new THREE.Mesh(DP.g,heroPM);m.castShadow=!low;g.add(m)}
    let gm=null;if(md.g){gm=new THREE.Mesh(md.g,VM.g);gm.renderOrder=2;g.add(gm)}
    /* buses carry their wheels in the model (v47) */
    if(md.w&&!md.hl){const m=new THREE.Mesh(md.w,heroAM);m.castShadow=!low;g.add(m)}
    return{g,md,DA,DP,hlm,tlm,gm}}
  function wheelsK(md){hero.wheels.forEach((w,i)=>{if(!w.userData.old)w.userData.old=[...w.children];for(const o of w.userData.old)o.visible=!md;
    if(!md||!md.hl){if(w.userData.k)w.userData.k.visible=false;return}
    if(!w.userData.k){w.userData.k=new THREE.Mesh(md.hl,heroAM);w.userData.k.castShadow=!low;w.add(w.userData.k)}const k=w.userData.k;k.visible=true;k.geometry=i%2?md.hr:md.hl;
    w.position.set(i<2?md.wx[0]:md.wx[1],md.r,(i%2?1:-1)*md.wz);w.scale.setScalar(md.r/.35)})}
  function setBody(id){const mo=id&&id.startsWith('m:')?id.slice(2):HB[id],md=VF&&mo&&VF.MD[mo];
    if(!md||md.kind!=='car'){for(const k in KB)KB[k].g.visible=false;wheelsK(null);heroM=1;CO[0]=-1.45;CO[2]=1.45;if(DMG){DMG.hk=1;DMG.pull=0;hero.wheels.forEach(w=>w.rotation.x=0)}return setBody0(id&&id.startsWith('m:')?'arc':id)}
    for(const k in BODY)BODY[k].g.visible=false;if(!KB[mo]){KB[mo]=mkHeroBody(mo);hero.body.add(KB[mo].g)}for(const k in KB)KB[k].g.visible=k===mo;curBody=id;
    wheelsK(md);hero.car.scale.set(1,1,1);heroCol.hw=md.L/2+.05;heroCol.hd=md.W/2+.08;heroCol.r=Math.hypot(heroCol.hw,heroCol.hd);CO[0]=-(md.L/2-.95);CO[2]=md.L/2-.95;
    const t=Object.values(VT).find(t=>t.mo===mo);heroM=t?t.m:1;dmgBody()}

  /* the street network as a graph, for police routing (leonida's road-graph GPS) */
  const RG=(()=>{const N=[],key=new Map(),add=(x,z)=>{const k=Math.round(x)+','+Math.round(z);let i=key.get(k);if(i==null){i=N.length;key.set(k,i);N.push({x,z,e:[]})}return i};
    for(const s of TR){const[a,b,c,d]=s,h=Math.abs(b-d)<.01,ids=[add(a,b),add(c,d)];for(const j of JN)if(segD(j.x,j.z,s)<.6)ids.push(add(j.x,j.z));
      const u=[...new Set(ids)].sort((p,q)=>h?N[p].x-N[q].x:N[p].z-N[q].z);for(let k=1;k<u.length;k++){const p=u[k-1],q=u[k],L=Math.hypot(N[p].x-N[q].x,N[p].z-N[q].z);if(L<1)continue;N[p].e.push([q,L]);N[q].e.push([p,L])}}
    return N})();
  function rgNear(x,z){let b=0,bd=1e18;for(let i=0;i<RG.length;i++){const d=(RG[i].x-x)**2+(RG[i].z-z)**2;if(d<bd){bd=d;b=i}}return b}
  function rgPath(s,t){if(s===t)return[s];const n=RG.length,g=new Float64Array(n).fill(1e18),pr=new Int32Array(n).fill(-1),inO=new Uint8Array(n),open=[s],T=RG[t],h=i=>Math.hypot(RG[i].x-T.x,RG[i].z-T.z);g[s]=0;inO[s]=1;
    while(open.length){let bi=0;for(let k=1;k<open.length;k++)if(g[open[k]]+h(open[k])<g[open[bi]]+h(open[bi]))bi=k;const c=open.splice(bi,1)[0];inO[c]=0;if(c===t)break;
      for(const[m,L]of RG[c].e){const ng=g[c]+L;if(ng<g[m]){g[m]=ng;pr[m]=c;if(!inO[m]){inO[m]=1;open.push(m)}}}}
    if(pr[t]<0)return null;const p=[t];while(p[0]!==s)p.unshift(pr[p[0]]);return p}
  /* line of sight marched through the collision grid (overdrive-city's ray march) */
  function losClear(ax,az,bx2,bz){const d=Math.hypot(bx2-ax,bz-az),n=Math.ceil(d/3);for(let k=1;k<n;k++){const x=ax+(bx2-ax)*k/n,z=az+(bz-az)*k/n,a=GRID.get(gk(Math.floor(x/CELL),Math.floor(z/CELL)));if(a)for(const o of a)if(o.r>3.2&&hit(o,x,z,.1))return false}return true}

  /* police chases: units leave their rounds, drive the street graph to you, and lose you when they cannot see you (overdrive-city, neon-mayhem, yuka) */
  const v4CH={on:false,heat:0,seen:false,lx:0,lz:0,unseen:0,seenT:0,u:[],disp:0,st:0,bust:0,block:null,spike:null,nb:0,ramT:0};
  const ESC=[0,14,20,28],NEED=[0,2,3,4],VMAX=[0,23,27,31],POLC=new THREE.Color('#1f3557');
  const SPK=(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.07,9),new THREE.MeshStandardMaterial({map:tex(16,128,(g,w,h)=>{g.fillStyle='#202224';g.fillRect(0,0,w,h);g.fillStyle='#e8b62e';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,8)}),roughness:.6}));m.visible=false;m.userData.dyn=1;scene.add(m);return m})();
  function heatUp(h,why){h=Math.min(3,h);if(h>v4CH.heat){v4CH.heat=h;STATS.heat=h;if(why)flash=why}}
  function chaseStart(h,why){if(!v4CH.on){cev('chase',{h:h|0,w:String(why||'').slice(0,20),...pxz()});v4CH.on=true;v4CH.heat=0;v4CH.unseen=-8;v4CH.seenT=0;v4CH.lx=ppos.x;v4CH.lz=ppos.z;v4CH.seen=true;v4CH.disp=0;v4CH.bust=0}heatUp(h,why);STATS.wanted=gmin()+600;saveStats()}
  function chaseEnd(){v4CH.on=false;v4CH.heat=0;v4CH.seen=false;v4CH.bust=0;STATS.heat=0;STATS.wanted=0;STATS.warnAt=gmin()+WARRANT_GRACE;for(const n of v4CH.u)n.back=1;clearBlock();saveStats()}
  function grab(n,tele){n.ch=1;n.back=0;n.bt=0;n.v=tele?14:n.spd;n.rev=0;n.path=null;n.pT=0;n.pi=0;n.mode='chase';n.resp=1;n.cx=n.p.x;n.cz=n.p.z;n.ck=0;n.sk=0;n.los=false;n.sx=null;
    n.kx=n.kz=n.ka=n.kvx=n.kvz=n.kav=n.kt=0;n.y=0;n.col.y=0;if(n.kind!=='police'){n.tmp=1;n.c0=new THREE.Color();vGetPaint(n,n.c0);vPaint(n,POLC);n.kind='police'}if(!v4CH.u.includes(n))v4CH.u.push(n)}
  function snap(n){vSnap(n);n.ch=0;n.back=0;n.resp=0;n.rt=20+Math.random()*60;n.spd=0;n.hold=1;n.flank=0;
    if(n.tmp){n.tmp=0;n.kind=undefined;if(n.c0)vPaint(n,n.c0);TRAF.lbA.setMatrixAt(n.i,ZERO);TRAF.lbB.setMatrixAt(n.i,ZERO)}const k=v4CH.u.indexOf(n);if(k>=0)v4CH.u.splice(k,1)}
  const seenBy=(x,z)=>{_fs.center.set(x,1,z);return FRU.intersectsSphere(_fs)};
  function spawnAt(lo,hi){for(let k=0;k<60;k++){const s=TS[(Math.random()*TS.length)|0],d=Math.hypot(s.p.x-ppos.x,s.p.z-ppos.z);if(d<lo||d>hi)continue;if(d<170&&seenBy(s.p.x,s.p.z))continue;if(k<45){const P=rgPath(rgNear(s.p.x,s.p.z),rgNear(ppos.x,ppos.z));if(!P)continue;let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(RG[P[i]].x-RG[P[i-1]].x,RG[P[i]].z-RG[P[i-1]].z);if(L>d*1.8+120)continue}return s}return null}
  function dispatch(){const act=v4CH.u.filter(n=>!n.back&&!n.off).length;let need=NEED[v4CH.heat]-act;const px=ppos.x,pz=ppos.z;
    while(need-->0){let n=NPC.find(m=>m.kind==='police'&&!m.ch&&!m.off&&!m.bus&&!m.tmp),tele=true;if(n&&Math.hypot(n.p.x-px,n.p.z-pz)<170)tele=false;
      if(!n){const c=NPC.filter(m=>!m.kind&&!m.ch&&!m.off&&!m.bus&&!m.nt&&m.T.top>=9&&!(m.y)&&!seenBy(m.p.x,m.p.z));if(!c.length)return;n=c[(Math.random()*c.length)|0]}
      if(tele){const s=spawnAt(90,210);if(!s)return;let tx=s.t.x,tz=s.t.z;if(tx*(px-s.p.x)+tz*(pz-s.p.z)<0){tx=-tx;tz=-tz}n.p.x=s.p.x+tz*2.2;n.p.z=s.p.z-tx*2.2;n.ry=Math.atan2(-tz,tx)}
      grab(n,tele);n.flank=v4CH.u.filter(m=>!m.back).length===3?1:0}}
  function steerTo(n,x,z,now){const p=n.p;if(!n.path||now>n.pT){n.pT=now+1.2;n.path=rgPath(rgNear(p.x,p.z),rgNear(x,z));n.pi=0}
    const P=n.path;if(P){if(n.pi===0&&P.length>1){const a=RG[P[0]],b=RG[P[1]];const ux=b.x-a.x,uz=b.z-a.z,L=Math.hypot(ux,uz)||1;if((a.x-p.x)*ux+(a.z-p.z)*uz<0&&Math.abs((p.x-a.x)*uz-(p.z-a.z)*ux)/L<9)n.pi=1}
      while(n.pi<P.length){const q=RG[P[n.pi]];if(Math.hypot(q.x-p.x,q.z-p.z)<9)n.pi++;else break}if(n.pi<P.length&&n.pi<P.length-1+(Math.hypot(x-p.x,z-p.z)>40?1:0)){const q=RG[P[n.pi]];return[q.x,q.z]}}return[x,z]}
  function unitStep(n,dt){const p=n.p,now=performance.now()/1000;let tx=p.x,tz=p.z,vt=0;
    if(n.back){n.bt+=dt;if(Math.abs(n.v)<.6){const d=Math.hypot(p.x-ppos.x,p.z-ppos.z);if(d>90||!seenBy(p.x,p.z)||n.bt>14){snap(n);return}}}
    else{const px=ppos.x,pz=ppos.z,d=Math.hypot(px-p.x,pz-p.z);vt=VMAX[v4CH.heat]||23;
      if(n.mode==='block'){vt=0;tx=p.x+Math.cos(n.ry);tz=p.z-Math.sin(n.ry);if(d<30||!v4CH.block||now>v4CH.block.t)n.mode='chase'}
      else if(v4CH.seen&&!INSIDE.on){const la=Math.min(1.6,d/30)*(n.flank?2.4:1),ax=px+(G.walk?0:G.vx*la),az=pz+(G.walk?0:G.vz*la);
        if(d<75&&n.los){tx=ax;tz=az}else[tx,tz]=steerTo(n,ax,az,now);
        if(d<14){const pv=G.walk?0:Math.abs(G.vf);vt=Math.min(vt,v4CH.heat>=2&&!G.walk?pv+7:Math.max(0,pv+(d-7)*1.4))}}
      else{if(n.sx==null||Math.hypot(n.sx-p.x,n.sz-p.z)<12){const s=TS[(Math.random()*TS.length)|0];if(Math.hypot(s.p.x-v4CH.lx,s.p.z-v4CH.lz)<70||n.sx==null){n.sx=n.sx==null?v4CH.lx:s.p.x;n.sz=n.sx===v4CH.lx?v4CH.lz:s.p.z}}
        [tx,tz]=steerTo(n,n.sx,n.sz,now);if(Math.hypot(p.x-v4CH.lx,p.z-v4CH.lz)<45)vt*=.6}}
    let ae=Math.atan2(-(tz-p.z),tx-p.x)-n.ry;ae=Math.atan2(Math.sin(ae),Math.cos(ae));
    if(n.rev>0){n.rev-=dt;n.v+=(-6-n.v)*Math.min(1,dt*4);n.ry+=Math.sign(ae)*1.3*dt}
    else{const tm=Math.min(2.4,10/Math.max(4,Math.abs(n.v)));n.ry+=Math.max(-tm,Math.min(tm,ae*3))*dt*(n.v<0?-1:1);
      const want=vt*(1-Math.min(.7,Math.abs(ae)/1.8)),dv=want-n.v;n.v+=Math.sign(dv)*Math.min(Math.abs(dv),(want<n.v?16:9)*dt)}
    let fx=Math.cos(n.ry),fz=-Math.sin(n.ry);p.x+=fx*n.v*dt;p.z+=fz*n.v*dt;
    gather(p.x,p.z,3.4);let bump=0;for(let it=0;it<2;it++)for(const o of[-1.4,0,1.4]){fx=Math.cos(n.ry);fz=-Math.sin(n.ry);for(const c of near){if(c===n.col||(c.npc&&!c.npc.bus))continue;if(hit(c,p.x+fx*o,p.z+fz*o,.98)){p.x+=hN.x*hN.d;p.z+=hN.z*hN.d;bump=Math.max(bump,hN.d)}}}
    if(bump>.04)n.v*=Math.exp(-dt*3);
    {const dx=p.x-G.x,dz=p.z-G.z,d=Math.hypot(dx,dz);if(d<4.1&&d>.01&&!INSIDE.on){p.x+=dx/d*(4.1-d)*.7;p.z+=dz/d*(4.1-d)*.7;
      if(!G.walk&&!n.back&&n.mode==='chase'&&v4CH.heat>=2&&n.v>6&&now>v4CH.ramT){v4CH.ramT=now+1.5;G.vx+=fx*n.v*.35;G.vz+=fz*n.v*.35;G.shake=Math.min(1,G.shake+.45);n.v*=.4}}}
    if((n.ck+=dt)>1.5){if(!n.back&&n.mode==="chase"&&vt>2&&n.rev<=0&&Math.hypot(p.x-n.cx,p.z-n.cz)<3&&Math.hypot(ppos.x-p.x,ppos.z-p.z)>10){n.rev=1.1;n.sk=(n.sk||0)+1}else if(Math.hypot(p.x-n.cx,p.z-n.cz)>6)n.sk=0;n.ck=0;n.cx=p.x;n.cz=p.z}
    clampB(p);q4.setFromAxisAngle(Y,n.ry);m4.compose(_v.set(p.x,0,p.z),q4,n.sc||one);n.y=0;vPut(n,m4,true);
    n.col.x=p.x;n.col.z=p.z;n.col.co=Math.cos(n.ry);n.col.si=Math.sin(n.ry);n.spd=Math.max(0,n.v)}
  CHU.f=(n,dt)=>n.rv?rivalStep(n,dt):unitStep(n,dt);
  function clearBlock(){const B=v4CH.block;if(B&&B.n&&B.n.mode==='block')B.n.mode='chase';v4CH.block=null;v4CH.spike=null;SPK.visible=false}
  function blockStep(now){const B=v4CH.block;if(B&&(now>B.t||Math.hypot(B.x-ppos.x,B.z-ppos.z)>320))clearBlock();
    if(v4CH.block||now<v4CH.nb||G.walk||Math.abs(G.vf)<6)return;v4CH.nb=now+20;const sp=Math.hypot(G.vx,G.vz)||1,fx=G.vx/sp,fz=G.vz/sp;let j=null,bd=1e9;
    for(const q of JN){const dx=q.x-G.x,dz=q.z-G.z,d=Math.hypot(dx,dz);if(d<120||d>230)continue;if(dx*fx+dz*fz<.93*d)continue;if(d<bd){bd=d;j=q}}if(!j)return;
    const c=v4CH.u.filter(n=>!n.back&&!n.off).sort((a,b)=>Math.hypot(b.p.x-G.x,b.p.z-G.z)-Math.hypot(a.p.x-G.x,a.p.z-G.z))[0];if(!c)return;
    const ax=Math.abs(fx)>Math.abs(fz);c.p.x=j.x;c.p.z=j.z;c.ry=ax?Math.PI/2:0;c.v=0;c.mode='block';
    const sg=ax?Math.sign(fx):Math.sign(fz),sx=ax?j.x-sg*17:j.x,sz=ax?j.z:j.z-sg*17;SPK.position.set(sx,.04,sz);SPK.rotation.y=ax?0:Math.PI/2;SPK.visible=true;
    v4CH.spike={x:sx,z:sz,ax};v4CH.block={x:j.x,z:j.z,t:now+35,n:c};flash='Roadblock ahead. Watch for the spike strip'}
  function busted(){const f=500+250*Math.max(0,v4CH.heat-1),car=STATS.car;chaseEnd();for(const n of v4CH.u)n.back=1;const T=fine('Caught while wanted',f,0,'police');if(owes(STATS))STATS.debtAt=gmin();holdCar(STATS,car);cev('busted',{f,...pxz()});if(INSIDE.on)intLeave();toHQ();saveStats();flash=`The police caught you. That cost ${f} credits`+(T&&T.owed?`, and you could not pay ${T.owed} of it, so you owe that now`:'')+`. Your ${vehOf(car).n} is held at City Police HQ until you pay the ${IMPOUND_FEE} credit impound fee there`}
  function chaseStep(dt){const now=performance.now()/1000;
    if(!v4CH.on){if(wanted()&&STATS.started)chaseStart(STATS.heat||1);else return}
    if(!wanted()){chaseEnd();return}STATS.wanted=gmin()+600;
    if((v4CH.disp-=dt)<=0){v4CH.disp=1;dispatch()}
    if((v4CH.st-=dt)<=0){v4CH.st=.25;let s=false;if(!INSIDE.on){for(const n of v4CH.u){if(n.back||n.off)continue;const d=Math.hypot(n.p.x-ppos.x,n.p.z-ppos.z);n.los=d<160&&losClear(n.p.x,n.p.z,ppos.x,ppos.z);if(d<28||(n.los&&d<150))s=true}
        if(!s)for(let i=0;i<pplOn;i++){const a=AG[i];if(!a.hid&&!a.off&&OFFR.has(a.ro)&&Math.hypot(a.x-ppos.x,a.z-ppos.z)<18&&losClear(a.x,a.z,ppos.x,ppos.z)){v4CH.lx=ppos.x;v4CH.lz=ppos.z;for(const n of v4CH.u)n.sx=null;break}}}v4CH.seen=s}
    if(v4CH.seen){v4CH.lx=ppos.x;v4CH.lz=ppos.z;v4CH.unseen=0;v4CH.seenT+=dt;if(v4CH.heat===1&&v4CH.seenT>50)heatUp(2,'The chase is getting serious. More units are joining, and they will ram you');else if(v4CH.heat===2&&v4CH.seenT>110)heatUp(3,'Every unit is out. Expect roadblocks ahead')}
    else{v4CH.unseen+=dt*(INSIDE.on?2:1);if(v4CH.unseen>=ESC[v4CH.heat]){chaseEnd();gMark('lose');flash='You lost the police. Nobody is looking for you now';return}}
    if(v4CH.heat>=3)blockStep(now);
    if(v4CH.spike&&!G.walk&&!INSIDE.on){const S=v4CH.spike,a=S.ax?Math.abs(G.x-S.x):Math.abs(G.z-S.z),b=S.ax?Math.abs(G.z-S.z):Math.abs(G.x-S.x);if(a<1.3&&b<4.6){v4CH.spike=null;SPK.visible=false;LIFE.flat=now+40;flash='Spike strip. Your tyres are flat, so top speed is cut for 40 seconds'}}
    let close=false;if(!INSIDE.on){for(const n of v4CH.u){if(n.back||n.off)continue;const dd=Math.hypot(n.p.x-ppos.x,n.p.z-ppos.z);if(dd<(G.walk?7:9)||(n.sk>=2&&dd<24)){close=true;break}}
      if(!close&&G.walk)for(let i=0;i<pplOn;i++){const a=AG[i];if(!a.hid&&!a.off&&OFFR.has(a.ro)&&Math.hypot(a.x-ppos.x,a.z-ppos.z)<4){close=true;break}}}
    const still=G.walk?W.sp<3.5:Math.abs(G.vf)<(condOf()<=0?4.5:2.2);if(close&&still&&v4CH.seen&&!G.ride){v4CH.bust+=dt;if(v4CH.bust>2.2)busted()}else v4CH.bust=Math.max(0,v4CH.bust-dt*2)}
  function flatStep(){if(LIFE.flat&&performance.now()/1000>=LIFE.flat){LIFE.flat=0;flash='Your tyres are back up to pressure'}}

  /* sound: a siren that follows the nearest unit, made in code (neon-mayhem's Web Audio sirens) */
  const SND={ctx:null};
  function sndInit(){if(STATS.snd===0){audApply();return}if(SND.ctx){if(SND.ctx.state==='suspended')SND.ctx.resume();audApply();return}
    try{const C=new(window.AudioContext||window.webkitAudioContext)(),o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain(),p=C.createStereoPanner?C.createStereoPanner():null;
      audBuild(C);const out=AUD.on?AUD.fx:C.destination;o.type='sawtooth';f.type='lowpass';f.frequency.value=1700;g.gain.value=0;o.connect(f);f.connect(g);if(p){g.connect(p);p.connect(out)}else g.connect(out);o.start();Object.assign(SND,{ctx:C,o,g,p})}catch(e){}}
  function beep(f1,f2,dur){const C=SND.ctx;if(!C||STATS.snd===0)return;try{const o=C.createOscillator(),g=C.createGain(),t=C.currentTime;o.type='triangle';o.frequency.setValueAtTime(f1,t);o.frequency.linearRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(AUD.on?AUD.ui:C.destination);o.start(t);o.stop(t+dur+.05)}catch(e){}}
  function sirenStep(){const C=SND.ctx;if(!C)return;let d=1e9,b=null;if(v4CH.on&&!INSIDE.on&&STATS.snd!==0&&G.on)for(const n of v4CH.u){if(n.back||n.off)continue;const k=Math.hypot(n.p.x-cam.position.x,n.p.z-cam.position.z);if(k<d){d=k;b=n}}
    const t=C.currentTime,vol=b?.055*Math.max(0,1-d/230):0;SND.g.gain.setTargetAtTime(vol,t,.08);if(!b)return;
    const ph=(t*(d<45?1.6:.42))%1,w=ph<.5?ph*2:2-ph*2;SND.o.frequency.setTargetAtTime(640+740*w,t,.03);
    if(SND.p){cam.getWorldDirection(_v);const rx=-_v.z,rz=_v.x,l=Math.hypot(rx,rz)||1,dx=b.p.x-cam.position.x,dz=b.p.z-cam.position.z;SND.p.pan.setTargetAtTime(Math.max(-1,Math.min(1,(dx*rx+dz*rz)/(l*(d||1)))),t,.05)}}

  /* walk-in homes: each home is a furnished room you can enter at its door (neon-mayhem's enterable rooms, leonida's interiors) */
  const IX=2600,IZ=0,INT={g:null,id:null,cols:[],spots:[],w:0,d:0,h:3,lights:[],wins:[],door:{x:0,z:0},out:null};
  const RD={hostel:{w:7,d:5.4,h:2.8,wall:'#cfc8b8',fl:'lino',win:1.6},studio:{w:8,d:6.2,h:2.9,wall:'#e6e1d6',fl:'oak',win:2.4},terrace:{w:10,d:7,h:3,wall:'#dfe4dc',fl:'oak',win:3.4},
    loft:{w:12,d:8,h:4.2,wall:'brick',fl:'dark',win:4.4},river:{w:13,d:9,h:3.2,wall:'#e9e6df',fl:'oak',win:8},sky:{w:16,d:10,h:3.6,wall:'#2b2e33',fl:'stone',win:15.4,side:1}};
  const FLT={};const floorT=k=>FLT[k]||(FLT[k]=k==='stone'?tex(256,256,(g,w,h)=>{g.fillStyle='#cfccc4';g.fillRect(0,0,w,h);noise(g,w,h,4000,.15,['#bdbab2','#e0ddd5']);g.fillStyle='#b1aea6';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h)}):
    k==='lino'?tex(256,256,(g,w,h)=>{g.fillStyle='#8e9590';g.fillRect(0,0,w,h);noise(g,w,h,6000,.25,['#7a817c','#a3aaa5'])}):
    tex(256,256,(g,w,h)=>{const a=k==='dark'?'#4a3627':'#b98f62',b=k==='dark'?'#33251b':'#9a7550';g.fillStyle=a;g.fillRect(0,0,w,h);noise(g,w,h,3000,.12,[b,'#d8b48a']);g.fillStyle=b;for(let y=0;y<h;y+=32){g.fillRect(0,y,w,2);for(let x=((y/32)%2)*96;x<w;x+=192)g.fillRect(x,y,2,32)}}));
  const brickT=()=>FLT.brick||(FLT.brick=tex(256,256,(g,w,h)=>{g.fillStyle='#d9d2c6';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=21)for(let x=((y/21)%2)*24;x<w+48;x+=48){g.fillStyle=`hsl(${12+Math.random()*10},${38+Math.random()*12}%,${34+Math.random()*10}%)`;g.fillRect(x,y+2,44,17)}}));
  const skyT=()=>FLT.sky||(FLT.sky=tex(1024,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#8fb3d9');gr.addColorStop(.7,'#dfe7ee');g.fillStyle=gr;g.fillRect(0,0,w,h);
      for(let k=0;k<3;k++){g.fillStyle=['#9aa6b4','#6f7b8a','#495362'][k];for(let x=0;x<w;){const bw=20+Math.random()*60,bh=(40+Math.random()*140)*(.5+k*.3);g.fillRect(x,h-bh,bw,bh);x+=bw+Math.random()*10}}}));
  const litT=()=>FLT.lit||(FLT.lit=tex(1024,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#ffd58a';for(let k=0;k<900;k++){const x=Math.random()*w,y=h*.25+Math.random()*h*.75;g.fillRect(x,y,3,4)}}));
  function buildRoom(id){const R=RD[id]||RD.hostel,{w,d,h}=R,g=new THREE.Group();g.position.set(IX,0,IZ);g.userData.dyn=1;scene.add(g);const cols=[],spots=[];
    const C=(x,z,cw,cd,ry=0)=>cols.push({c:0,x:IX+x,z:IZ+z,hw:cw/2,hd:cd/2,co:Math.cos(ry),si:Math.sin(ry),r:Math.hypot(cw,cd)/2});
    const S=(k,n,x,z)=>spots.push({k,n,x:IX+x,z:IZ+z});
    const B=(m,x,y,z,bw,bh,bd,ry)=>{const o=bx(g,m,x,y,z,bw,bh,bd,ry);o.receiveShadow=true;return o};
    const ft=floorT(R.fl).clone();ft.needsUpdate=true;ft.repeat.set(w/2.5,d/2.5);const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),M({map:ft,roughness:R.fl==='stone'?.35:.6}));fl.receiveShadow=true;g.add(fl);
    let wm;if(R.wall==='brick'){const t=brickT().clone();t.needsUpdate=true;t.repeat.set(w/3,h/3);wm=M({map:t,roughness:.9})}else wm=M({color:R.wall,roughness:.85});
    const ceil=B(M({color:id==='loft'?'#3a3330':'#f3f1ec',roughness:.9}),0,h+.1,0,w+.4,.2,d+.4);ceil.castShadow=true;
    B(wm,0,h/2,d/2+.1,w+.4,h,.2).castShadow=true;B(wm,-w/2-.1,h/2,0,.2,h,d).castShadow=true;
    const ww=Math.min(R.win,w-1),sill=R.win>=8?.05:.9,top=h-.35,wh=top-sill;
    B(wm,-(w/2+ww/2)/2-.0,h/2,-d/2-.1,(w-ww)/2+.2,h,.2).castShadow=true;B(wm,(w/2+ww/2)/2,h/2,-d/2-.1,(w-ww)/2+.2,h,.2).castShadow=true;B(wm,0,sill/2,-d/2-.1,ww,sill,.2);B(wm,0,(top+h)/2,-d/2-.1,ww,h-top,.2).castShadow=true;
    const wins=[],addWin=(x,z,ry,len)=>{const sm=new THREE.MeshBasicMaterial({map:skyT(),fog:false}),lm=new THREE.MeshBasicMaterial({map:litT(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,fog:false});
      for(const[m,o]of[[sm,0],[lm,.01]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(len,wh),m);p.position.set(x+Math.sin(ry)*o,sill+wh/2,z+Math.cos(ry)*o);p.rotation.y=ry;g.add(p)}wins.push({sm,lm});
      const fr=M({color:'#26282a',roughness:.4,metalness:.5});for(let k=0;k<=Math.round(len/1.6);k++){const t=-len/2+k*len/Math.round(len/1.6);B(fr,x+Math.cos(ry)*t,sill+wh/2,z-Math.sin(ry)*t,.06,wh,.06)}};
    addWin(0,-d/2-.12,0,ww);
    if(R.side){const sw=d-1.2;B(wm,w/2+.1,h/2,d/2-.3,.2,h,.6);B(wm,w/2+.1,h/2,-d/2+.3,.2,h,.6);B(wm,w/2+.1,sill/2,0,.2,sill,sw);B(wm,w/2+.1,(top+h)/2,0,.2,h-top,sw);addWin(w/2+.12,0,-Math.PI/2,sw)}
    else B(wm,w/2+.1,h/2,0,.2,h,d).castShadow=true;
    const wood=M({color:id==='sky'?'#2a2420':'#8a6a4a',roughness:.6}),fab=M({color:id==='sky'?'#c9c3b8':id==='loft'?'#6b4c3a':'#4f6a7a',roughness:.95}),wht=M({color:'#efede8',roughness:.8}),stl=steel,blk=M({color:'#1e1611',roughness:.5});
    /* door and the key bowl beside it */
    const dx=-w/2+1.1;B(M({color:'#3a2e25',roughness:.6}),dx,1.05,d/2-.02,1,2.1,.06);B(stl,dx+.38,1.0,d/2-.08,.04,.04,.12);INT.door={x:dx,z:d/2-.9};S('door','Go outside',dx,d/2-.7);
    B(wood,dx+1.3,.42,d/2-.28,.9,.84,.4);B(blk,dx+1.3,.9,d/2-.28,.3,.1,.3);C(dx+1.3,d/2-.28,.9,.4);S('keys','Your vehicles',dx+1.3,d/2-.85);
    /* bed */
    if(id==='hostel'){for(const z of[-d/2+.55,-d/2+1.6]){const x=w/2-1.15;for(const y of[.35,1.55]){B(wood,x,y,z,2.0,.18,.9);B(wht,x,y+.17,z,1.9,.16,.82);B(M({color:'#7a2f2a',roughness:.95}),x-.3,y+.27,z,1.2,.06,.84)}for(const[a,b]of[[-1,-1],[-1,1],[1,-1],[1,1]])B(wood,x+a*.98,.95,z+b*.43,.06,1.9,.06);C(x,z,2.1,.95)}S('bed','Your bunk',w/2-2.4,-d/2+1.1)}
    else{const big=w>=10,bw=big?1.8:1.4,x=w/2-1.15,z=-d/2+1.3;B(wood,x,.2,z,2.15,.4,bw);B(wht,x,.5,z,2.05,.22,bw-.08);B(M({color:id==='sky'?'#3b4252':'#c2452d',roughness:.95}),x-.35,.63,z,1.3,.06,bw-.06);
      B(wht,x+.82,.66,z,.4,.12,bw-.4);B(wood,x+1.12,.6,z,.1,1.1,bw+.1);C(x,z,2.25,bw+.1);S('bed','Your bed',x-1.6,z+.2);
      B(wood,x+.75,.25,z+bw/2+.35,.45,.5,.45);B(M({color:'#ffe2a8',emissive:'#ffcf80',emissiveIntensity:.6}),x+.75,.65,z+bw/2+.35,.22,.26,.22)}
    /* desk with a laptop */
    {const x=-w/2+.45,z=id==='hostel'?-d/2+1.0:-d/2+1.9;B(wood,x,.74,z,.8,.05,1.3);for(const[a,b]of[[-1,-1],[-1,1],[1,-1],[1,1]])B(stl,x+a*.34,.37,z+b*.58,.04,.72,.04);
      B(blk,x+.05,.78,z,.32,.02,.42);const sc=B(new THREE.MeshStandardMaterial({color:'#0b1a26',emissive:'#5fb4ff',emissiveIntensity:.9}),x-.1,.92,z,.02,.26,.4);sc.rotation.z=-.25;
      B(blk,x+.75,.45,z,.45,.08,.45);B(blk,x+.95,.75,z,.06,.55,.42);C(x,z,.8,1.3);S('desk','Your desk',x+1.1,z)}
    /* wardrobe */
    {const x=w/2-.35,z=d/2-1.5;B(wood,x,1.05,z,.6,2.1,1.4);B(stl,x-.31,1.05,z-.05,.02,.5,.03);B(stl,x-.31,1.05,z+.05,.02,.5,.03);C(x,z,.6,1.4);S('ward','Your wardrobe',x-.95,z)}
    /* kitchen along the window wall */
    if(id!=='hostel'){const len=Math.min(3.6,w*.32),x0=-w/2+.9+len/2;B(wht,x0,.45,-d/2+.35,len,.9,.6);B(M({color:'#3a3d40',roughness:.3}),x0,.92,-d/2+.35,len+.04,.04,.64);
      B(stl,x0-len/2+.5,.95,-d/2+.35,.45,.02,.35);B(stl,-w/2+.5,.95,-d/2+.38,.6,1.9,.62);C(x0,-d/2+.35,len,.6);C(-w/2+.5,-d/2+.38,.6,.62)}
    else{B(wht,-w/2+.45,.45,d/2-2,.6,.9,.9);B(stl,-w/2+.45,.92,d/2-2,.4,.04,.5);C(-w/2+.45,d/2-2,.6,.9)}
    /* living area: rug, sofa and a screen */
    if(w>=8){const cx=w>=12?-.6:0,cz=d/2-2.1;const rug=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.8).rotateX(-Math.PI/2),M({color:id==='sky'?'#8a8f96':'#b8892f',roughness:1}));rug.position.set(cx,.01,cz-.2);rug.receiveShadow=true;g.add(rug);
      B(fab,cx,.25,cz+.55,2.2,.5,.85);B(fab,cx,.65,cz+.92,2.2,.6,.2);B(fab,cx-1.15,.4,cz+.55,.2,.5,.85);B(fab,cx+1.15,.4,cz+.55,.2,.5,.85);C(cx,cz+.65,2.5,1.0);
      B(wood,cx,.25,cz-1.25,1.6,.45,.4);const tv=B(new THREE.MeshStandardMaterial({color:'#0a0c0e',emissive:'#203040',emissiveIntensity:.6,roughness:.2}),cx,1.05,cz-1.32,1.5,.85,.05);C(cx,cz-1.25,1.6,.45);S('tv','The city news',cx,cz-.6);
      B(wood,cx,.2,cz-.35,.9,.4,.5)}
    else S('tv','The city news',0,0);
    /* a table, shelves and plants for bigger homes */
    if(w>=10){const x=w/2-3.2,z=.4;B(wood,x,.74,z,1.4,.06,.9);for(const[a,b]of[[-1,-1],[-1,1],[1,-1],[1,1]])B(wood,x+a*.6,.37,z+b*.36,.06,.72,.06);for(const s of[-1,1])B(fab,x,.45,z+s*.75,.45,.08,.45);C(x,z,1.5,1.0)}
    if(w>=12){const x=-w/2+.25,z=-.2;B(wood,x,1.1,z,.35,2.2,2.2);const bc=['#c2452d','#2f5d8a','#e8b62e','#2f5d50','#6b4c9a','#ece8e0'];for(let r=0;r<4;r++)for(let k=0;k<9;k++)B(M({color:bc[(r*3+k)%6],roughness:.8}),x+.02,.3+r*.52,z-.9+k*.2,.25,.34,.14);C(x,z,.4,2.2)}
    for(const[px,pz]of w>=8?[[w/2-.45,d/2-.45],[-w/2+.45,-d/2+.45+(id!=='hostel'?2.2:0)]]:[[w/2-.4,d/2-.4]]){B(M({color:'#6a5a4a',roughness:.8}),px,.22,pz,.36,.44,.36);const lf=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),M({color:'#3f6b3a',roughness:.9}));lf.position.set(px,.85,pz);lf.castShadow=!low;g.add(lf);C(px,pz,.4,.4)}
    if(id==='loft')for(let k=-2;k<=2;k++)B(M({color:'#2b2420',roughness:.7}),k*w/5,h-.2,0,.25,.3,d);
    /* light: one or two warm ceiling lights, and daylight from the window */
    const lights=[];const nL=w>=12?2:1;for(let k=0;k<nL;k++){const L=new THREE.PointLight('#ffd9a8',0,0,2);L.position.set(nL>1?(k?w/4:-w/4):0,h-.35,0);g.add(L);lights.push({L,k:'lamp'});B(M({color:'#fff3dc',emissive:'#ffd9a8',emissiveIntensity:1}),L.position.x,h-.05,0,.5,.06,.5)}
    const DL=new THREE.PointLight('#dfeaff',0,0,2);DL.position.set(0,h*.7,-d/2+1);g.add(DL);lights.push({L:DL,k:'day'});
    Object.assign(INT,{g,id,cols,spots,w,d,h,lights,wins})}
  function intStep(){if(!INSIDE.on||!INT.g)return;const k=dayK,day=1-k;for(const l of INT.lights)l.L.intensity=l.k==='lamp'?30*ilampK(k)*(INT.w>=12?1.3:1):day*45*(1-.6*WX.cloud);
    for(const w of INT.wins){w.sm.color.setRGB(.25+.75*day,.28+.72*day,.4+.6*day);w.lm.opacity=k}}
  function intWalk(){for(let it=0;it<2;it++)for(const c of INT.cols)if(hit(c,W.x,W.z,.32)){W.x+=hN.x*hN.d;W.z+=hN.z*hN.d}
    W.x=Math.max(IX-INT.w/2+.35,Math.min(IX+INT.w/2-.35,W.x));W.z=Math.max(IZ-INT.d/2+.35,Math.min(IZ+INT.d/2-.35,W.z))}
  function intBack(hx,hz,fx,fz){let back=2.4;for(let s=.5;s<=2.4;s+=.2){const x=hx-fx*s,z=hz-fz*s;if(Math.abs(x-IX)>INT.w/2-.15||Math.abs(z-IZ)>INT.d/2-.15||INT.cols.some(c=>hit(c,x,z,.15))){back=Math.max(.45,s-.25);break}}return back}
  function intEnter(){const hm=LIFE.home;if(!hm||INSIDE.on||!G.on)return'no';if(v4CH.on&&(v4CH.seen||v4CH.unseen<3))return'seen';
    if(!G.walk){const r=toggleWalk();if(r!=='out')return r||'no'}if(Math.hypot(W.x-hm.x,W.z-hm.z)>8)return'far';
    if(INT.id!==STATS.home){if(INT.g){scene.remove(INT.g);INT.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}buildRoom(STATS.home)}
    INT.out={x:W.x,z:W.z,h:W.h};INSIDE.on=true;INSIDE.x=hm.x;INSIDE.z=hm.z;INT.g.visible=true;W.x=IX+INT.door.x;W.z=IZ+INT.door.z;W.h=Math.PI/2;W.mx=0;W.mz=-1;W.face=Math.PI;W.sp=0;W.p=-.1;blend=1;intStep();return'in'}
  function intLeave(){if(!INSIDE.on)return false;INSIDE.on=false;if(INT.g)INT.g.visible=false;const o=INT.out||{x:LIFE.home.x,z:LIFE.home.z,h:0};W.x=o.x;W.z=o.z;W.h=o.h+Math.PI;W.sp=0;blend=1;return true}
  function intSpot(){let b=null,bd=1.7;for(const s of INT.spots){const d=Math.hypot(s.x-W.x,s.z-W.z);if(d<bd){bd=d;b=s}}return b?{k:'i-'+b.k,n:b.n}:null}
  function napHour(){if(v4CH.on||wanted())return'wanted';STATS.en=Math.min(100,(STATS.en??100)+21);passTime(60);V5.lastM=gmin();CLK.h=(CLK.h+1)%24;lightAt(CLK.h,true);STATS.h=CLK.h;saveStats();return hhmm(CLK.h)}
  function studyHome(){STATS.hrs++;passTime(60);STATS.cr+=ecoI('study',STATS.perk==='student'?15:5);CLK.h=(CLK.h+1)%24;lightAt(CLK.h,true);saveStats();return STATS.hrs}

  /* the car you pick on the title screen is shown on a turntable */
  const PV={on:false,a:0};
  function preview(id){if(!id){PV.on=false;if(STATS.started)applyCar();else setBody('arc');return}PV.on=true;const v=vehOf(id);setBody(v.id);paintM.color.set(v.col)}

  /* frame-time governor: the crowd thins when frames get slow and fills back in (neon-mayhem's spawn bubble) */
  const GOV={user:null,ft:16,t:0,last:0};
  function govStep(){const now=performance.now(),ft=GOV.last?now-GOV.last:16;GOV.last=now;if(ft>250)return;GOV.ft+=(ft-GOV.ft)*.05;if(STATS.autoq===0){if(GOV.user!=null&&pplOn<GOV.user)pplOn=GOV.user;return}
    if(GOV.user==null)GOV.user=pplOn;if((GOV.t+=ft)<1500)return;GOV.t=0;const lo=Math.round(GOV.user*.45);if(GOV.ft>27&&pplOn>lo)pplOn=Math.max(lo,pplOn-24);else if(GOV.ft<17&&pplOn<GOV.user)pplOn=Math.min(GOV.user,pplOn+12)}

  /* save slots, plus a save file and a save code you can keep anywhere (OpenCity's start-screen slots, leonida's saves) */
  const isCol=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c),num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d;
  function readSlot(i){try{return JSON.parse(localStorage.getItem(SLOTK(i))||'null')}catch(e){return null}}
  function slotInfo(i){const s=i===SLOT?STATS:readSlot(i);if(!s||!s.started)return{i,empty:true,cur:i===SLOT};return{i,cur:i===SLOT,name:String(s.name||'You'),cr:s.cr|0,day:(s.day|0)+1,car:vehOf(s.car).n,home:homeOf(s.home).n,t:chOf(s.perk).t,at:s.at||0}}
  function useSlot(i){if(v4CH.on){v4CH.on=false;for(const n of v4CH.u)n.back=1;clearBlock()}if(INSIDE.on)intLeave();SLOT=i;for(const k of Object.keys(STATS))delete STATS[k];Object.assign(STATS,{cr:0,hrs:0,jobs:0},readSlot(i)||{});
    try{localStorage.setItem('stacks-city-last',String(i))}catch(e){}if(STATS.started){applyAll();if(STATS.h!=null){CLK.h=STATS.h;LIFE.lastH=-1;lightAt(CLK.h,true)}}return!!STATS.started}
  function pickSlot(i){SLOT=i}
  function saveTo(i){SLOT=i;saveStats();return slotInfo(i)}
  function delSlot(i){try{localStorage.removeItem(SLOTK(i))}catch(e){}if(CLOUDH.del)try{CLOUDH.del(i)}catch(e){}if(i===SLOT){for(const k of Object.keys(STATS))delete STATS[k];Object.assign(STATS,{cr:0,hrs:0,jobs:0})}}
  function exportSave(i){const s=i===SLOT?STATS:readSlot(i);if(!s||!s.started)return null;return saveEnvelope(cleanSave(s)||s,VIS)}
  function saveCode(i){const j=exportSave(i);return j?toSaveCode(j):null}
  /* v39: the save rules live in the typed module save/schema.ts */
  const saveCat=()=>({vehicles:VEH.map(v=>v.id),homes:HOMES.map(h=>h.id),characters:CHARS.map(c=>c.id),avatars:Object.keys(RBG),goals:GOALS.map(g=>g.id)});
  function cleanSave(s){return sanitizeSave(s,saveCat())}
  function importSave(txt,i){const r=parseSave(txt,saveCat());if(!r.ok)return'bad';const s=r.stats,o={passport:r.passport};try{localStorage.setItem(SLOTK(i),JSON.stringify(s))}catch(e){return'full'}
    if(Array.isArray(o.passport)){for(const v of o.passport)if(Number.isInteger(v)&&v>=0&&v<8)VIS.add(v);try{localStorage.setItem('stacks-passport',JSON.stringify([...VIS]))}catch(e){}}return useSlot(i)?'ok':'bad'}
  /* what the cloud module may touch: clean copies of slots in and out, and race bests */
  function cloudOut(i){const s=i===SLOT?STATS:readSlot(i);if(!s||!s.started)return null;const c=cleanSave(s);return c?{data:c,passport:[...VIS],at:c.at}:null}
  function cloudIn(i,data,pass){const c=cleanSave(data);if(!c||!(i>=0&&i<3))return false;try{localStorage.setItem(SLOTK(i),JSON.stringify(c))}catch(e){return false}
    if(Array.isArray(pass)){for(const v of pass)if(Number.isInteger(v)&&v>=0&&v<8)VIS.add(v);try{localStorage.setItem('stacks-passport',JSON.stringify([...VIS]))}catch(e){}}return true}
  function raceBests(){const o={};for(let i=0;i<3;i++){const s=i===SLOT?STATS:readSlot(i);if(!s||!s.started||!s.race)continue;for(const k of['0','1','2']){const r=s.race[k];if(r&&r.best>0&&(!o[k]||r.best<o[k].best))o[k]={best:r.best,m:Math.max(r.m|0,o[k]?o[k].m:0)}}}return o}
  function v14Step(dt){chaseStep(dt);flatStep();sirenStep();intStep()}
  /* ---------- car condition, energy, food, street races, horn, headlights, radio and goals ---------- */
  const V5={smT:0,hornT:0,lastM:null,race:null,gT:0,warnE:0,lastCd:0,gpad:0};
  const condOf=id=>{const c=STATS.cond&&STATS.cond[id||STATS.car];return typeof c==='number'?c:100};
  function setCond(v){STATS.cond=STATS.cond||{};STATS.cond[STATS.car]=Math.max(0,Math.min(100,Math.round(v*10)/10))}
  function hurtCar(imp){if(!G.walk&&imp>=3.2)WKH.n++;if(G.job&&G.job.drv)return;if(G.walk||!STATS.started||imp<3.2)return;const v=vehOf(STATS.car),was=condOf();if(was<=0)return;setCond(was-(imp-2.4)*2.4*(v.tough?.5:1));const c=condOf();
    if(was>0&&c<=0)flash='Your car is wrecked and can only crawl. Call a tow in the Car app';else if(was>=40&&c<40)flash='Your car is badly damaged and slower. Northline Motors can repair it';saveStats()}
  const repairCost=()=>{const c=condOf();return c>=100&&!LIFE.flat?0:Math.max(20,Math.round((100-c)*3))};
  function repairCar(){const cost=repairCost();if(!cost)return'fine';if(Math.hypot((G.walk?W.x:G.x)-DEAL.x,(G.walk?W.z:G.z)-DEAL.z)>40)return'far';if(STATS.cr<cost)return'cash';STATS.cr-=ecoO('repair',cost);setCond(100);dmgClear();LIFE.flat=0;gMark('repair');saveStats();return'ok'}
  /* v45: a respray at Northline Motors ends a chase while no officer can see you */
  const PAINTS=['#c2452d','#e8b62e','#c8d33a','#2f5d8a','#2f5d50','#6b4c9a','#f1f1ec','#1e1611','#8a8f96'];
  const resprayCheck=()=>canRespray({chased:v4CH.on,seen:v4CH.seen,inCar:!G.walk&&!G.ride&&G.watch<0&&!INSIDE.on,dist:Math.hypot(G.x-DEAL.x,G.z-DEAL.z),cr:STATS.cr,heat:v4CH.heat});
  function respray(){const r=resprayCheck();if(r!=='ok')return r;const c=resprayCost(v4CH.heat),h=v4CH.heat;STATS.cr-=ecoO('respray',c);STATS.paints=STATS.paints||{};STATS.paints[STATS.car]=newPaint(STATS.paints[STATS.car]||vehOf(STATS.car).col,PAINTS,Math.random());applyCar();cev('respray',{h,f:c,...pxz()});chaseEnd();gMark('lose');saveStats();return'ok'}
  function towCar(){if(v4CH.on||LIFE.pull)return'police';if(impounded(STATS,STATS.car))return'impound';if(STATS.cr<250)return'cash';STATS.cr-=ecoO('tow',250);if(INSIDE.on)intLeave();travel(DEAL.x,DEAL.z);saveStats();return'ok'}
  function topStep(){if(G.job&&G.job.drv){VP.top=15;VP.acc=3.8;return}const v=vehOf(STATS.car),c=condOf();let k=c<=0?.12:c<40?.75:1;if(LIFE.flat)k*=.45;if(STATS.started&&(STATS.en??100)<=0)k*=.7;VP.top=v.top*k;VP.acc=v.a*(c<=0?.5:1)}
  /* smoke from a damaged engine */
  const SMK=[];{const g=new THREE.SphereGeometry(.45,8,6);for(let i=0;i<14;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#4d4d4d',transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.userData.dyn=1;m.userData.l=0;scene.add(m);SMK.push(m)}}
  function smokeStep(dt){const c=condOf(),on=STATS.started&&!G.walk&&c<40&&!PV.on;V5.smT-=dt;
    if(on&&V5.smT<=0){V5.smT=c<=0?.07:.16;const m=SMK.find(s=>!s.visible);if(m){const fx=Math.cos(G.h),fz=-Math.sin(G.h);m.position.set(G.x+fx*1.6+(Math.random()-.5)*.4,.9,G.z+fz*1.6+(Math.random()-.5)*.4);m.scale.setScalar(.6);m.userData.l=1;m.visible=true;m.material.color.set(c<=0?'#2a2a2a':'#6a6a66')}}
    for(const m of SMK){if(!m.visible)continue;m.userData.l-=dt*.6;if(m.userData.l<=0){m.visible=false;continue}m.position.y+=dt*1.4;m.scale.multiplyScalar(1+dt*.9);m.material.opacity=m.userData.l*.45}}
  /* energy: about 6 points an hour, sleep fills it, food tops it up */
  const FOOD={snack:{n:'Snack',c:12,e:30},drink:{n:'Drink',c:6,e:15}};
  function enStep(){if(!STATS.started)return;if(STATS.en==null)STATS.en=100;const m=gmin();if(V5.lastM==null)V5.lastM=m;const dm=m-V5.lastM;V5.lastM=m;if(dm>0&&dm<180)STATS.en=Math.max(0,STATS.en-dm*.1);
    const e=STATS.en;if(e<25&&V5.warnE<1){V5.warnE=1;flash='You are getting tired. Eat at a food cart or sleep at home'}else if(e<=0&&V5.warnE<2){V5.warnE=2;flash='You are exhausted. You cannot run and your car feels slow until you eat or sleep'}else if(e>=30)V5.warnE=0}
  const v5inp=inp=>STATS.started&&(STATS.en??100)<15&&(inp.run||inp.sprint)?Object.assign({},inp,{run:false,sprint:false}):inp;
  function foodAt(x,z){for(const c of CARTS)if(Math.hypot(c.x-x,c.z-z)<3.6)return{k:'food',n:c.item+' cart',item:c.item};for(const s of STALL){const sx=s.x+s.nx*1.05,sz=s.z+s.nz*1.05;if(Math.hypot(sx-x,sz-z)<3)return{k:'food',n:'Market stall',item:'Snacks'}}return null}
  function eat(k){const f=FOOD[k];if(!f)return'bad';if(STATS.cr<f.c)return'cash';STATS.cr-=ecoO('food',f.c);STATS.en=Math.min(100,(STATS.en??100)+f.e);gMark('eat');saveStats();return Math.round(STATS.en)}
  /* street races: original circuits laid along the road graph */
  const RDEF=[{n:'Park Ring',w:[[300,48],[400,-45],[160,-160]]},{n:'Old Town Sprint',w:[[-250,-45],[-245,-340],[-60,-200]]},{n:'Coast Run',w:[[590,100],[800,-45],[700,180]]}];
  function buildRace(R,i){const ids=[...new Set(R.w.map(([x,z])=>rgNear(x,z)))];if(ids.length<2)return null;let path=[];
    for(let k=0;k<ids.length;k++){const p=rgPath(ids[k],ids[(k+1)%ids.length]);if(!p||p.length<2)return null;path=path.concat(k?p.slice(1):p)}
    const P=path.map(j=>RG[j]),cps=[];let L=0,since=0;
    for(let j=1;j<P.length;j++){const d=Math.hypot(P[j].x-P[j-1].x,P[j].z-P[j-1].z);L+=d;since+=d;const last=j===P.length-1;let turn=0;
      if(!last){const a=Math.atan2(P[j].z-P[j-1].z,P[j].x-P[j-1].x),b=Math.atan2(P[j+1].z-P[j].z,P[j+1].x-P[j].x);turn=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))}
      if(last||(turn>.5&&since>=45)||since>=170){cps.push({x:P[j].x,z:P[j].z,s:L});since=0}}
    const s=P[0],f=cps[0];return{i,n:R.n,x:s.x,z:s.z,h:Math.atan2(-(f.z-s.z),f.x-s.x),cps,P:P.map(q=>({x:q.x,z:q.z})),Lx:L,L:Math.round(L),par:[Math.round(L/13),Math.round(L/17),Math.round(L/21)],pay:[100,180,300]}}
  const RACES=RDEF.map(buildRace).filter(Boolean);
  const raceRings=RACES.map(()=>({r:mkRing('#e64d8a',4.4,5.4),b:mkBeam('#e64d8a',1.2,40)})),cRing=mkRing('#ff4f8a',5.6,7),cBeam=mkBeam('#ff4f8a',2,70);
  const raceAt=(x,z)=>RACES.find(r=>Math.hypot(r.x-x,r.z-z)<9);
  function raceStart(i){const R=RACES[i];if(!R)return'bad';if(G.walk)return'car';if(v4CH.on||LIFE.pull)return'police';if(V5.race)return'busy';if(Math.hypot(G.x-R.x,G.z-R.z)>40)return'far';if(G.job&&G.job.shift)shiftEnd('Your shift ended when the race started');
    G.x=R.x;G.z=R.z;G.h=R.h;G.cy=R.h;G.vx=G.vz=G.vf=G.steer=0;LIFE.route=null;V5.race={i,cp:0,cd:3.2,t:0,go:false,rv:rivalsIn(R)};V5.lastCd=4;return'ok'}
  function raceStop(why){if(!V5.race)return;rivalsOut(V5.race);V5.race=null;cRing.visible=cBeam.visible=false;if(why)flash=why}
  const fmtT=s=>Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
  function raceStep(dt){const r=V5.race,show=STATS.started&&G.on&&!INSIDE.on;raceRings.forEach((o,k)=>{const v=show&&!r;o.r.visible=o.b.visible=v;if(v){o.r.position.set(RACES[k].x,.1,RACES[k].z);o.b.position.set(RACES[k].x,20,RACES[k].z);o.r.material.opacity=.5+.25*Math.sin(performance.now()/300)}});
    if(!r){cRing.visible=cBeam.visible=false;return}const R=RACES[r.i];
    if(G.walk)return raceStop('Race abandoned: you left your car');if(v4CH.on)return raceStop('Race abandoned: the police are after you');if(INSIDE.on)return raceStop();
    if(!r.go){r.cd-=dt;G.x=R.x;G.z=R.z;G.h=R.h;G.vx=G.vz=G.vf=0;const c=Math.ceil(r.cd);if(c!==V5.lastCd){V5.lastCd=c;if(c>0)beep(440,440,.14);else beep(880,880,.3)}if(r.cd<=0){r.go=true;r.t=0}}
    else r.t+=dt;
    const c=R.cps[r.cp];cRing.visible=cBeam.visible=true;cRing.position.set(c.x,.12,c.z);cBeam.position.set(c.x,35,c.z);cRing.material.opacity=.6+.3*Math.sin(performance.now()/160);
    if(!r.go)return;const d=Math.hypot(ppos.x-c.x,ppos.z-c.z);if(d>700)return raceStop('Race abandoned: you went too far off the course');if(r.t>R.par[0]*3)return raceStop('Race abandoned: out of time');
    if(d<12){r.cp++;beep(720,1040,.12);if(r.cp>=R.cps.length)raceEnd(R,r.t)}}
  function raceEnd(R,T){const r=V5.race,m=T<=R.par[2]?3:T<=R.par[1]?2:T<=R.par[0]?1:0;STATS.race=STATS.race||{};const old=STATS.race[R.i]||{best:0,m:0};const best=!old.best||T<old.best;
    const field=r&&r.rv?r.rv.length+1:1,place=field>1?1+r.rv.filter(n=>n.rv&&n.rv.fin).length:1,day=Math.floor(gmin()/1440),runs=runsToday(old,day);
    const pay=field>1?racePay({place,medal:m,oldMedal:old.m||0,medalPay:R.pay,runs,live:LIVE.race}):racePay({place:1,medal:m,oldMedal:old.m||0,medalPay:R.pay,runs,live:LIVE.race});
    cev('race',{r:R.i,m,t:Math.round(T*10)/10,p:place,n:field});STATS.race[R.i]={best:best?Math.round(T*10)/10:old.best,m:Math.max(m,old.m||0),d:day,n:runs+1};STATS.cr+=ecoI('race',pay.total);if(m||place===1&&field>1)gMark('race');saveStats();if((best||m>old.m)&&CLOUDH.race)try{CLOUDH.race(R.i,STATS.race[R.i].best,STATS.race[R.i].m)}catch(e){}
    if(r)rivalsOut(r);V5.race=null;cRing.visible=cBeam.visible=false;V5.lastRace={place,field,pay,m,runs,T};
    const bits=[`Finished ${R.n} in ${fmtT(T)}`+(field>1?`, ${ordinal(place)} of ${field}`:'')+(pay.place?`: +${pay.place} credits`:'')];
    if(pay.medal)bits.push(`${['Bronze','Silver','Gold'][m-1]} medal: +${pay.medal} credits`);else if(m)bits.push(`${['Bronze','Silver','Gold'][m-1]} time`);
    if(best)bits.push('New best time');if(runs>=1&&pay.place)bits.push('Races repeated today pay less');if(place<=2){const mt=msEv(['race_top2']);if(mt)bits.push(mt)}flash=bits.join('. ')}
  /* rival racers: three traffic cars drive the course against you, then go back to traffic */
  const RIVC=['#e64d8a','#2fb6c9','#f0a020'],RVOK=new Set(['sport','hatch','sedan','lux','suv','taxi']);
  function rivalsIn(R){const out=[],times=rivalTimes(R.par,Math.random),grid=[[0,3.1],[0,-3.1],[10,0]];
    const pool=NPC.filter(n=>!n.off&&!n.ch&&!n.bus&&!n.kind&&!n.nt&&!n.y&&!n.wr&&!n.wk&&!n.tip&&n.T&&RVOK.has(n.T.id)&&n.p);
    pool.sort((a,b)=>(a.T.id==='sport'?0:1)-(b.T.id==='sport'?0:1)||(seenBy(a.p.x,a.p.z)?1:0)-(seenBy(b.p.x,b.p.z)?1:0));
    const fx=Math.cos(R.h),fz=-Math.sin(R.h);
    for(let k=0;k<Math.min(RIVALS,pool.length);k++){const n=pool[k],[gap,lat]=grid[k],P=gap?[{x:R.x-fx*gap,z:R.z-fz*gap},...R.P]:R.P,T=times[k]*(R.Lx+gap)/R.Lx;
      n.ch=1;n.back=0;n.rev=0;n.path=null;n.mode='race';n.v=0;n.kx=n.kz=n.ka=n.kvx=n.kvz=n.kav=n.kt=0;n.y=0;n.col.y=0;n.hold=0;
      n.c0=new THREE.Color();vGetPaint(n,n.c0);vPaint(n,new THREE.Color(RIVC[k]));
      n.rv={k,c:makeCourse(P,T),gap,clock:0,rate:1,lat,want:lat,blk:0,hit:0,fin:0,s:0};rivalPut(n,0);out.push(n)}
    return out}
  function rivalsOut(r){for(const n of r.rv||[]){if(!n.rv)continue;n.fx=Math.cos(n.ry);n.fz=-Math.sin(n.ry);vSnap(n);n.ch=0;n.rv=null;n.mode=undefined;n.v=0;n.spd=0;n.hold=2;n.rt=20+Math.random()*60;if(n.c0)vPaint(n,n.c0);n.c0=null}r.rv=[]}
  function rivalPos(n,t){const c=n.rv.c,a=posAt(c,Math.max(0,t-.6)),b=posAt(c,Math.min(c.T,t+.6)),p=posAt(c,t);let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz);
    if(l>.01){dx/=l;dz/=l}else{dx=Math.cos(n.ry||0);dz=-Math.sin(n.ry||0)}return{x:p.x-dz*n.rv.lat,z:p.z+dx*n.rv.lat,dx,dz,s:p.s,done:p.done}}
  function rivalPut(n,dt){const q=rivalPos(n,n.rv.clock),ox=n.p.x,oz=n.p.z;n.p.x=q.x;n.p.z=q.z;n.ry=Math.atan2(-q.dz,q.dx);n.fx=q.dx;n.fz=q.dz;n.rv.s=q.s;
    n.v=dt>0?Math.min(60,Math.hypot(q.x-ox,q.z-oz)/dt):0;n.spd=n.v;clampB(n.p);
    q4.setFromAxisAngle(Y,n.ry);m4.compose(_v.set(n.p.x,0,n.p.z),q4,n.sc||one);vPut(n,m4,false);n.col.x=n.p.x;n.col.z=n.p.z;n.col.co=Math.cos(n.ry);n.col.si=Math.sin(n.ry);return q}
  function rivalStep(n,dt){const r=V5.race,v=n.rv;if(!r||!r.rv||!r.rv.includes(n)){rivalsOut({rv:[n]});return}
    if(!r.go){rivalPut(n,0);n.v=n.spd=0;return}
    /* anything just ahead in its path: you, another rival or traffic. It slows, then pulls out to pass */
    const fx=n.fx,fz=n.fz;let ahead=99,who=0;const look=(x,z,w)=>{const dx=x-n.p.x,dz=z-n.p.z,al=dx*fx+dz*fz,la=Math.abs(dx*fz-dz*fx);if(al>.5&&al<11&&la<2.3&&al<ahead){ahead=al;who=w}};
    if(!G.walk)look(G.x,G.z,1);vNear(n.p.x,n.p.z,m=>{if(m!==n&&!m.off&&Math.abs(m.y||0)<1.5)look(m.p.x,m.p.z,2)});
    if(v.hit>0)v.hit-=dt;const want=v.fin?.55:v.hit>0?.3:ahead<5?0:ahead<11?.35+.06*(ahead-5):1;v.rate+=(want-v.rate)*Math.min(1,dt*(want<v.rate?5:1.6));
    if(ahead<11){v.blk+=dt;if(v.blk>.9){v.want=v.lat>=0?-3.1:3.1;v.blk=-2.5}}else v.blk=Math.min(0,v.blk+dt);
    const lv=v.want-v.lat;v.lat+=Math.sign(lv)*Math.min(Math.abs(lv),2.2*dt);
    v.clock+=dt*v.rate;if(v.clock>=v.c.T){if(!v.fin){v.fin=r.t||1;beep(330,330,.08)}v.clock-=v.c.T-(v.gap?v.c.t[1]:0)}
    rivalPut(n,dt)}
  /* how far round the course you and each rival are, for your live place */
  function racePlace(r,R){if(!r||!r.rv||!r.rv.length)return null;const c=R.cps[Math.min(r.cp,R.cps.length-1)],me=r.cp>=R.cps.length?1e9:c.s-Math.hypot(ppos.x-c.x,ppos.z-c.z);
    let pl=1;for(const n of r.rv){if(!n.rv)continue;const s=n.rv.fin?1e9+1:n.rv.s-n.rv.gap;if(s>me)pl++}return{pl,nf:r.rv.length+1}}
  /* horn */
  function hornSnd(){const C=SND.ctx;if(!C||STATS.snd===0)return;try{const t=C.currentTime,g=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.02);g.gain.setValueAtTime(.13,t+.34);g.gain.linearRampToValueAtTime(0,t+.42);lp.connect(g);g.connect(AUD.on?AUD.fx:C.destination);
    for(const f of[392,494]){const o=C.createOscillator();o.type='square';o.frequency.value=f;o.connect(lp);o.start(t);o.stop(t+.45)}}catch(e){}}
  function horn(){if(G.walk||!G.on||INSIDE.on)return-1;const now=performance.now()/1000;if(now<V5.hornT)return 0;V5.hornT=now+.5;hornSnd();const fx=Math.cos(G.h),fz=-Math.sin(G.h);let n=0;
    for(let i=0;i<pplOn;i++){const a=AG[i];if(a.hid||a.ctl||a.off)continue;const dx=a.x-G.x,dz=a.z-G.z,al=dx*fx+dz*fz,la=dx*fz-dz*fx;if(al<-2||al>18||Math.abs(la)>4.5)continue;const s=la>0?1:-1,k=4.6-Math.abs(la);a.x+=fz*s*k;a.z-=fx*s*k;n++}return n}
  /* headlights: auto, on or off */
  function setLights(m){STATS.hl=m==null?((STATS.hl|0)+1)%3:Math.max(0,Math.min(2,m|0));HLM.m=STATS.hl;lightAt(CLK.h);saveStats();return['Auto','On','Off'][STATS.hl]}
  /* car radio: original music generated live in the browser */
  const STNS=[{n:'Off'},{n:'Quiet Circuit',bpm:70,root:57,sc:[0,3,5,7,10],pr:[0,8,3,10],w:'sine',den:.32,pad:1},{n:'Night Market',bpm:86,root:50,sc:[0,2,3,7,9],pr:[0,5,3,7],w:'triangle',den:.5,kick:[0,7,10],hat:1},{n:'Skyline Pulse',bpm:118,root:52,sc:[0,2,4,7,9],pr:[0,7,9,5],w:'square',den:.55,kick:[0,4,8,12],hat:1}];
  const RAD={next:0,step:0,bus:null,noise:null};
  function setRadio(i){STATS.radio=i==null?((STATS.radio|0)+1)%STNS.length:Math.max(0,Math.min(STNS.length-1,i|0));RAD.step=0;RAD.next=0;saveStats();return STNS[STATS.radio].n}
  const mtof=m=>440*Math.pow(2,(m-69)/12);
  function rNote(C,f,t,d,w,v){const o=C.createOscillator(),g=C.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(RAD.bus);o.start(t);o.stop(t+d+.05)}
  function radioStep(){const C=SND.ctx,st=STATS.radio|0;if(!C||!st||STATS.snd===0||!G.on||G.walk||INSIDE.on||PV.on||C.state!=='running'){RAD.next=0;return}
    if(!RAD.bus){RAD.bus=C.createGain();RAD.bus.gain.value=.05;RAD.bus.connect(AUD.on?AUD.rad:C.destination);const b=C.createBuffer(1,Math.floor(C.sampleRate*.1),C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;RAD.noise=b}
    const S=STNS[st],sp=60/S.bpm/4;if(RAD.next<C.currentTime)RAD.next=C.currentTime+.06;
    while(RAD.next<C.currentTime+.3){const t=RAD.next,i=RAD.step%16,ch=S.pr[(RAD.step>>4)%4],rt=S.root+ch;
      if(S.pad&&i===0)for(const k of S.sc.includes(3)?[0,3,7]:[0,4,7])rNote(C,mtof(rt+k-12),t,sp*16,'sine',.05);
      if(i%8===0)rNote(C,mtof(rt-24),t,sp*(S.pad?8:3),'triangle',.22);
      if(Math.random()<S.den){const n=S.sc[(Math.random()*S.sc.length)|0]+(Math.random()<.3?12:0);rNote(C,mtof(rt+n),t,sp*(S.pad?3:1.6),S.w,S.w==='square'?.035:.08)}
      if(S.kick&&S.kick.includes(i)){const o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(RAD.bus);o.start(t);o.stop(t+.2)}
      if(S.hat&&i%2===1){const s=C.createBufferSource(),hp=C.createBiquadFilter(),g=C.createGain();s.buffer=RAD.noise;hp.type='highpass';hp.frequency.value=7000;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(hp);hp.connect(g);g.connect(RAD.bus);s.start(t);s.stop(t+.06)}
      RAD.step++;RAD.next+=sp}}
  /* goals: a starter list with rewards */
  const GX=k=>!!(STATS.gx&&STATS.gx[k]);
  function gMark(k){if(!STATS.started)return;STATS.gx=STATS.gx||{};STATS.gx[k]=1}
  const nearOf=(L,f)=>{let b=null,bd=1e18;for(const o of L){if(f&&!f(o))continue;const d=Math.hypot(o.x-ppos.x,o.z-ppos.z);if(d<bd){bd=d;b=o}}return b};
  const GOALS=[{id:'deal',t:'Visit Northline Motors',r:50,ok:()=>GX('deal'),at:()=>DEAL},
    {id:'eat',t:'Eat something at a food cart',r:30,ok:()=>GX('eat'),at:()=>nearOf(CARTS)},
    {id:'job',t:'Finish a job from the Jobs app (J)',r:80,ok:()=>STATS.jobs>=1},
    {id:'hubs',t:'Find 3 learning hubs',r:120,ok:()=>VIS.size>=3,at:()=>nearOf(HUBS,h=>!VIS.has(h.i))},
    {id:'lib',t:'Reach the library entrance',r:60,ok:()=>GX('lib'),at:()=>ZC},
    {id:'sleep',t:'Sleep at home',r:40,ok:()=>GX('sleep'),at:()=>LIFE.home},
    {id:'race',t:'Win a medal in a street race',r:150,ok:()=>GX('race'),at:()=>nearOf(RACES)},
    {id:'study',t:'Study for 5 hours at hubs or at home',r:150,ok:()=>STATS.hrs>=5},
    {id:'car',t:'Buy a vehicle at Northline Motors',r:200,ok:()=>owned().some(id=>vehOf(id).p>0),at:()=>DEAL},
    {id:'home',t:'Rent or buy a home (H)',r:200,ok:()=>!!(STATS.rentH||(STATS.homes&&STATS.homes.length))},
    {id:'lose',t:'Get away from a police chase',r:100,ok:()=>GX('lose')}];
  function goalStep(dt){if(!STATS.started)return;if(G.place&&G.place.k==='deal')gMark('deal');if(G.zone)gMark('lib');if((V5.gT-=dt)>0)return;V5.gT=.5;STATS.goals=STATS.goals||[];
    for(const g of GOALS)if(!STATS.goals.includes(g.id)&&g.ok()){STATS.goals.push(g.id);STATS.cr+=ecoI('goal',g.r);cev('goal',{id:g.id});flash=`Goal done: ${g.t}. +${g.r} credits`;saveStats();break}}
  const missionList=()=>{const s=cleanMissions(STATS.ms);return MISSIONS.map((m,i)=>({id:m.id,n:m.n,t:m.t,r:m.r,need:m.need,c:i===s.i?s.c:0,done:i<s.i,now:i===s.i}))};
  const goalList=()=>GOALS.map(g=>({id:g.id,t:g.t,r:g.r,done:!!(STATS.goals&&STATS.goals.includes(g.id))}));
  function goalNext(){const g=GOALS.find(g=>!(STATS.goals&&STATS.goals.includes(g.id)));if(!g){const ms=cleanMissions(STATS.ms),m=currentMission(ms);return m?{t:`Mission: ${m.t}`+(m.need>1?` (${ms.c} of ${m.need})`:'')}:null}const p=g.at&&g.at();return p?{t:'Goal: '+g.t,d:Math.round(Math.hypot(p.x-ppos.x,p.z-ppos.z)),b:Math.atan2(p.z-ppos.z,p.x-ppos.x)}:{t:'Goal: '+g.t}}
  /* v36 sound: every sound is made live by Web Audio from oscillators and noise, nothing is recorded or downloaded. One master volume
     feeds three mixes (effects, city, radio) through a gentle compressor. Effects: the player's engine (a four-cylinder hum with gear
     changes, a deeper V8 for the Vela, a motor whine for the electric Lumen), road roar, tyre squeal, wind, doors, footsteps on
     pavement or indoor floors and splashes in rain. City: a traffic bed plus the four nearest vehicles as voices that pan and shift
     pitch as they pass, bus doors and chimes at stops, metro rumble and rail joints, crowd murmur, birds by day, insects at night,
     rain and thunder, waves at the coast and jets near the airport; indoors the city is muffled. Interface: clicks, apps opening and
     closing, credits in and out, and an alarm when the police heat rises. */
  const AUD={on:false,lt:0,acc:0,rpm:850,gear:1,shift:0,stp:0,bird:2,cric:0,thun:20,jet:30,clk:0,was:false,cr:null,heat:0,vo:[],uiT:0};
  const _av=V();
  function audBuild(C){if(AUD.on)return;try{
    const comp=C.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3.5;comp.attack.value=.01;comp.release.value=.25;comp.connect(C.destination);
    const M=C.createGain();M.connect(comp);const mix=to=>{const g=C.createGain();g.connect(to);return g};
    const cLP=C.createBiquadFilter();cLP.type='lowpass';cLP.frequency.value=16000;cLP.connect(M);
    Object.assign(AUD,{C,M,fx:mix(M),city:mix(cLP),cLP,ui:mix(M),rad:mix(M)});
    const sr=C.sampleRate,buf=(fn)=>{const b=C.createBuffer(1,sr*2,sr),a=b.getChannelData(0);fn(a);return b};
    AUD.wn=buf(a=>{for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1});
    AUD.bn=buf(a=>{let l=0;for(let i=0;i<a.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;a[i]=l*3.5}});
    AUD.pn=buf(a=>{let b0=0,b1=0,b2=0;for(let i=0;i<a.length;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;a[i]=(b0+b1+b2+w*.02)*1.6}});
    const gain=(v,to)=>{const g=C.createGain();g.gain.value=v;if(to)g.connect(to);return g};
    const loop=(b,type,f,q,to)=>{const s=C.createBufferSource();s.buffer=b;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=gain(0,to);s.connect(fl);fl.connect(g);s.start(0,Math.random()*1.8);return{f:fl,g}};
    const osc=(type,f,to,v)=>{const o=C.createOscillator();o.type=type;o.frequency.value=f;o.gn=gain(v??1,to);o.connect(o.gn);o.start();return o};
    const pan=to=>C.createStereoPanner?(()=>{const p=C.createStereoPanner();p.connect(to);return p})():to;
    // the player's car
    const eLP=C.createBiquadFilter();eLP.type='lowpass';eLP.frequency.value=400;eLP.Q.value=2.5;const eAmp=gain(0,AUD.fx);eLP.connect(eAmp);
    AUD.E={lp:eLP,amp:eAmp,o1:osc('sawtooth',30,eLP,.55),o2:osc('square',15,eLP,.3),o3:osc('sine',60,eLP,.35)};
    const vAmp=gain(0,AUD.fx);AUD.EV={amp:vAmp,o1:osc('sine',240,vAmp,.7),o2:osc('triangle',360,vAmp,.25)};
    AUD.road=loop(AUD.bn,'lowpass',240,.7,AUD.fx);AUD.wet=loop(AUD.wn,'highpass',2400,.5,AUD.fx);AUD.skid=loop(AUD.wn,'bandpass',1350,6,AUD.fx);AUD.wind=loop(AUD.pn,'bandpass',500,.6,AUD.fx);
    // the city
    AUD.hum=loop(AUD.bn,'lowpass',260,.5,AUD.city);AUD.tbed=loop(AUD.pn,'bandpass',600,.4,AUD.city);AUD.rain=loop(AUD.wn,'bandpass',3800,.35,AUD.city);
    AUD.crowd=loop(AUD.pn,'bandpass',800,1.1,AUD.city);AUD.sea=loop(AUD.bn,'lowpass',520,.6,AUD.city);AUD.rum=loop(AUD.bn,'lowpass',160,1.2,AUD.city);
    for(let k=0;k<4;k++){const p=pan(AUD.city),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;const g=gain(0,p);lp.connect(g);
      const wg=gain(0,g),w=C.createOscillator();w.type='sine';w.frequency.value=300;w.connect(wg);w.start();AUD.vo.push({n:null,d:0,p,lp,g,wg,w,s:osc('sawtooth',50,lp,.6)})}
    AUD.on=true;audApply()}catch(e){AUD.on=false}}
  const vol=(k,d)=>{const v=+STATS[k];return Number.isFinite(v)&&v>=0&&v<=1?v:d};
  function audApply(){if(!AUD.on)return;const t=AUD.C.currentTime;AUD.M.gain.setTargetAtTime(STATS.snd===0?0:vol('vol',.8),t,.05);AUD.fx.gain.setTargetAtTime(vol('vfx',1),t,.05);
    AUD.ui.gain.setTargetAtTime(vol('vfx',1)*.9,t,.05);AUD.city.gain.setTargetAtTime(vol('vcity',.8),t,.05);AUD.rad.gain.setTargetAtTime(vol('vrad',.8),t,.05)}
  // one-shot helpers: a noise burst through a filter, and a short tone
  function aNz(to,{b,type='bandpass',f=1000,q=1,v=.1,a=.003,d=.1,at=0,pan=0,f2}={}){const C=AUD.C;if(!C)return;try{const t=C.currentTime+at,s=C.createBufferSource(),fl=C.createBiquadFilter(),g=C.createGain();
    s.buffer=b||AUD.wn;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+a+d);
    s.connect(fl);fl.connect(g);if(pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(to)}else g.connect(to);s.start(t,Math.random()*1.5);s.stop(t+a+d+.05)}catch(e){}}
  function aTone(to,f,{w='sine',v=.05,a=.004,d=.12,at=0,f2,pan=0}={}){const C=AUD.C;if(!C)return;try{const t=C.currentTime+at,o=C.createOscillator(),g=C.createGain();o.type=w;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+a+d);o.connect(g);if(pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(to)}else g.connect(to);o.start(t);o.stop(t+a+d+.05)}catch(e){}}
  function audUi(k){if(!AUD.on||STATS.snd===0)return;const U=AUD.ui,now=performance.now();
    if(k==='click'){if(now-AUD.uiT<45)return;AUD.uiT=now;aTone(U,2100,{w:'sine',v:.035,d:.035,f2:1500});aNz(U,{type:'highpass',f:5000,v:.02,d:.02})}
    else if(k==='open'){aTone(U,520,{w:'triangle',v:.04,d:.09});aTone(U,780,{w:'triangle',v:.035,d:.12,at:.06})}
    else if(k==='close'){aTone(U,700,{w:'triangle',v:.035,d:.08});aTone(U,470,{w:'triangle',v:.03,d:.12,at:.05})}
    else if(k==='coin'){aTone(U,1320,{w:'triangle',v:.045,d:.08});aTone(U,1760,{w:'triangle',v:.045,d:.2,at:.07})}
    else if(k==='big'){[660,880,1100,1320].forEach((f,i)=>aTone(U,f,{w:'triangle',v:.05,d:i===3?.35:.1,at:i*.08}))}
    else if(k==='spend'){aTone(U,520,{w:'sine',v:.035,d:.12,f2:360})}
    else if(k==='alarm'){[880,660,880,660].forEach((f,i)=>aTone(U,f,{w:'square',v:.03,d:.12,at:i*.15}))}
    else if(k==='tick'){aTone(U,1500,{w:'sine',v:.025,d:.03})}}
  function door(x,v){aNz(AUD.fx,{b:AUD.bn,type:'lowpass',f:380,v:.22*v,d:.16,at:x});aTone(AUD.fx,75,{v:.12*v,d:.12,at:x,f2:50});aNz(AUD.fx,{type:'bandpass',f:2400,q:3,v:.03*v,d:.05,at:x+.01})}
  function step(run,wet){const f=INSIDE.on?1500+Math.random()*500:700+Math.random()*500,v=(run?.09:.06)*(.8+Math.random()*.4);aNz(AUD.fx,{type:'bandpass',f,q:1.4,v,d:INSIDE.on?.05:.07});aTone(AUD.fx,95+Math.random()*25,{v:v*.9,d:.05,f2:60});
    if(wet)aNz(AUD.fx,{type:'highpass',f:3000,v:v*.7,d:.09,a:.01})}
  function audHush(){if(!AUD.on)return;const t=AUD.C.currentTime;for(const p of[AUD.E.amp,AUD.EV.amp,AUD.road.g,AUD.wet.g,AUD.skid.g,AUD.wind.g,AUD.rum.g,...AUD.vo.map(o=>o.g)])p.gain.setTargetAtTime(0,t,.08)}
  setInterval(()=>{if(AUD.on&&performance.now()-AUD.lt>400)audHush()},300);
  document.addEventListener('visibilitychange',()=>{const C=SND.ctx;if(!C)return;if(document.hidden)C.suspend().catch(()=>{});else if(STATS.snd!==0)C.resume().catch(()=>{})});
  const isEV=mo=>/ev|robo|glide|^bus$|scoot|ebike|lumen/.test(mo||'');
  function audStep(dt){const C=SND.ctx;if(!C||!AUD.on||STATS.snd===0)return;AUD.lt=performance.now();AUD.acc+=dt;if(AUD.acc<1/30)return;const h=Math.min(.2,AUD.acc);AUD.acc=0;
    const t=C.currentTime,T=(p,v,k)=>p.setTargetAtTime(v,t,k||.07),lx=cam.position.x,lz=cam.position.z;cam.getWorldDirection(_av);const rx=-_av.z,rz=_av.x,rl=Math.hypot(rx,rz)||1;
    const panOf=(x,z,d)=>Math.max(-1,Math.min(1,((x-lx)*rx+(z-lz)*rz)/(rl*(d||1)))),inn=INSIDE.on,rainA=WX.rain||0,hr=CLK.h,night=hr<5.5||hr>=20.5,day=hr>=6&&hr<19.5;
    // the player's car
    const inCar=G.on&&!G.walk&&!G.ride&&G.watch<0&&!inn&&!PV.on,spd=Math.abs(G.vf),car=STATS.car||'arc',ev=car==='lumen',big=car==='vela',heavy=car==='cargo'||car==='tern';
    if(inCar!==AUD.was&&G.on&&!G.ride&&G.watch<0){door(0,1);if(inCar){if(ev){aTone(AUD.fx,660,{v:.04,d:.12,at:.3});aTone(AUD.fx,990,{v:.04,d:.2,at:.42})}else AUD.rpm=2600}}AUD.was=inCar;
    if(inCar){const top=VP.top||30,thr=Math.max(0,Math.min(1,AUD.thr||0)),brk=AUD.brk||0,r=Math.min(1.15,spd/top),TH=[.16,.32,.5,.7];let g=1;for(const th of TH)if(r>th+(g<=AUD.gear?0:.02))g++;
      if(g<AUD.gear&&r>TH[g-1]-.03)g=AUD.gear;if(g>AUD.gear&&AUD.gear)AUD.shift=.14;AUD.gear=g;
      const lo=g===1?0:TH[g-2],hi=g===5?1.15:TH[g-1],fr=Math.max(0,Math.min(1,(r-lo)/(hi-lo)));let rpm=spd<.6?850+thr*2300:1150+fr*3700+thr*350;if(AUD.shift>0){AUD.shift-=h;rpm*=.8}
      AUD.rpm+=(rpm-AUD.rpm)*Math.min(1,h*(rpm>AUD.rpm?7:4));const E=AUD.E;
      if(ev){T(E.amp.gain,0);const f=170+spd*24;T(AUD.EV.o1.frequency,f,.04);T(AUD.EV.o2.frequency,f*1.52,.04);T(AUD.EV.amp.gain,.012+Math.min(.05,spd*.0022)+thr*.025)}
      else{T(AUD.EV.amp.gain,0);const f0=AUD.rpm/(big?15:30)*(heavy?.85:1);T(E.o1.frequency,f0,.03);T(E.o2.frequency,f0*.5,.03);T(E.o3.frequency,f0*2,.03);
        T(E.lp.frequency,160+AUD.rpm*(big?.3:.2)+thr*900,.05);T(E.amp.gain,(.05+thr*.06+fr*.015)*(big?1.35:heavy?1.15:1)*(AUD.shift>0?.55:1),.05)}
      const tun=G.y<-2?1.7:1;T(AUD.road.f.frequency,170+spd*22);T(AUD.road.g.gain,Math.min(.13,spd*.0036)*tun);T(AUD.wet.g.gain,rainA*Math.min(.06,spd*.002));
      const fx=Math.cos(G.h),fz=-Math.sin(G.h),lat=Math.abs(G.vx*fz-G.vz*fx);T(AUD.skid.g.gain,spd>5?Math.min(.12,Math.max(0,(lat-1.6)*.03)+(brk>.5&&spd>10?.045:0)):0,.04);T(AUD.skid.f.frequency,1250+Math.random()*250,.02);
      T(AUD.wind.f.frequency,380+spd*14);T(AUD.wind.g.gain,Math.min(.08,Math.max(0,spd-13)*.0035))}
    else{T(AUD.E.amp.gain,0,.12);T(AUD.EV.amp.gain,0,.12);T(AUD.road.g.gain,0);T(AUD.wet.g.gain,0);T(AUD.skid.g.gain,0,.04);T(AUD.wind.g.gain,0)}
    // footsteps
    if(G.on&&G.walk&&!G.ride&&G.watch<0&&W.sp>.4){AUD.stp-=h;if(AUD.stp<=0){step(W.sp>3.5,rainA>.3&&!inn);AUD.stp=W.sp>5?.27:W.sp>3.5?.32:.5}}else AUD.stp=.05;
    // the city around the listener
    T(AUD.cLP.frequency,inn?650:16000,.15);const cv=inn?.4:1;let tw=0;const near=[];
    for(const n of NPC){if(n.off||!n.p)continue;const d=Math.hypot(n.p.x-lx,n.p.z-lz);if(d>140)continue;const v=n.bus?(n.dw>0?0:n.spd||0):n.ch?Math.abs(n.v||0):Math.abs(n.spd||0);tw+=(1+v*.15)/(1+d*.05);
      if(d<70&&(v>.5||n.bus))near.push([d,n,v]);
      if(n.bus&&d<45){if(n.dw>0&&!n._ad){n._ad=1;const p=panOf(n.p.x,n.p.z,d),q=Math.max(.2,1-d/45);aNz(AUD.city,{type:'highpass',f:1800,v:.08*q,a:.02,d:.6,pan:p});aTone(AUD.city,n.op===3?988:784,{v:.03*q,d:.18,at:.25,pan:p});aTone(AUD.city,n.op===3?1318:622,{v:.03*q,d:.25,at:.45,pan:p})}
        else if(n.dw<=0&&n._ad){n._ad=0;aNz(AUD.city,{type:'highpass',f:2200,v:.06*Math.max(.2,1-d/45),a:.01,d:.4,pan:panOf(n.p.x,n.p.z,d)})}}}
    T(AUD.hum.g.gain,cv*((night?.012:.022)+Math.min(.05,tw*.004)));T(AUD.tbed.g.gain,cv*Math.min(.035,tw*.003));
    near.sort((a,b)=>a[0]-b[0]);
    AUD.vo.forEach((o,k)=>{const e=near[k];if(!e){T(o.g.gain,0,.15);o.n=null;return}const[d,n,v]=e;let dop=1;if(o.n===n){const vr=(d-o.d)/h;dop=Math.max(.8,Math.min(1.25,343/(343+vr*6)))}o.n=n;o.d=d;
      const evn=isEV(n.T&&n.T.mo),bigN=n.bus||(n.T&&n.T.H>2.6),f=(bigN?32:45)+v*(bigN?2.6:4.2);T(o.s.frequency,f*dop,.05);T(o.lp.frequency,(bigN?280:420)+v*30,.05);
      T(o.w.frequency,(170+v*22)*dop,.05);
      const lv=Math.min(.06,(.5+v*.06)/(1+d*.22))*(bigN?1.5:1)*cv;T(o.g.gain,lv,.06);T(o.wg.gain,evn?.9:0,.06);T(o.s.gn.gain,evn?.1:.6,.06);if(o.p.pan)T(o.p.pan,panOf(n.p.x,n.p.z,d),.05)});
    // metro trains
    let md=1e9,mt=null;for(const tr of MTR){if(tr.hid&&!tr.v)continue;const q=mtP(tr.Ln,tr.s-tr.d*MTL/2,tr.d),d=Math.hypot(q[0]-lx,q[1]-lz,MDK-(cam.position.y||0)*.3);if(d<md){md=d;mt=[tr,q]}}
    if(mt&&md<130){const v=mt[0].v||0,q=1-md/130;T(AUD.rum.g.gain,cv*q*q*(.03+Math.min(.12,v*.01)));T(AUD.rum.f.frequency,110+v*9);
      if(v>2){AUD.clk-=h*v/16;if(AUD.clk<=0){AUD.clk=1;const p=panOf(mt[1][0],mt[1][1],md);aNz(AUD.city,{type:'bandpass',f:1600,q:2,v:.06*q*cv,d:.05,pan:p});aNz(AUD.city,{type:'bandpass',f:1400,q:2,v:.05*q*cv,d:.05,at:.11,pan:p})}}}
    else T(AUD.rum.g.gain,0,.2);
    // people, birds, insects, rain, sea and jets
    let pc=0;if(!inn)for(let i=0;i<pplOn;i++){const a=AG[i];if(!a||a.hid||a.off)continue;if(Math.abs(a.x-lx)<26&&Math.abs(a.z-lz)<26)pc++}
    T(AUD.crowd.g.gain,Math.min(.045,pc*.0035)*(.7+.3*Math.sin(t*.7)),.3);T(AUD.crowd.f.frequency,700+120*Math.sin(t*1.3),.3);
    if(day&&rainA<.3&&!inn){AUD.bird-=h;if(AUD.bird<=0){AUD.bird=1.2+Math.random()*4.5;const f=2200+Math.random()*1800,p=Math.random()*1.6-.8,n=2+(Math.random()*4|0),v=.012+Math.random()*.02;
      for(let k=0;k<n;k++)aTone(AUD.city,f*(1+.15*Math.sin(k*2.1)),{v,d:.05+Math.random()*.05,at:k*(.09+Math.random()*.05),f2:f*(1.25+Math.random()*.3),pan:p})}}
    if(night&&rainA<.3&&!inn){AUD.cric-=h;if(AUD.cric<=0){AUD.cric=.7+Math.random()*.9;const p=Math.random()*1.4-.7;for(let k=0;k<3;k++)aTone(AUD.city,4300+Math.random()*200,{v:.008,d:.025,at:k*.06,pan:p})}}
    T(AUD.rain.g.gain,rainA*(inn?.04:.11),.4);
    if(rainA>.7){AUD.thun-=h;if(AUD.thun<=0){AUD.thun=25+Math.random()*40;const p=Math.random()*1.2-.6;aNz(AUD.city,{type:'highpass',f:900,v:.06,a:.005,d:.25,pan:p});aNz(AUD.city,{b:AUD.bn,type:'lowpass',f:140,f2:60,v:.3,a:.15,d:3.2,pan:p})}}
    const coast=Math.max(0,Math.min(1,(lx-960)/120));T(AUD.sea.g.gain,cv*coast*(.03+.025*Math.sin(t*.85)),.25);
    if(!inn&&lx>-200&&lx<640&&lz>470){AUD.jet-=h;if(AUD.jet<=0){AUD.jet=35+Math.random()*45;const p=Math.random()<.5?-.8:.8;aNz(AUD.city,{b:AUD.pn,type:'bandpass',f:320,f2:1300,q:.8,v:.07,a:3,d:5,pan:p});aNz(AUD.city,{b:AUD.bn,type:'lowpass',f:200,v:.08,a:3.5,d:5,pan:p})}}
    // credits and police heat
    if(G.on&&STATS.started){const cr=STATS.cr|0;if(AUD.cr!=null&&cr!==AUD.cr){const df=cr-AUD.cr;if(df>=100)audUi('big');else if(df>0)audUi('coin');else if(df>-60)audUi('spend')}AUD.cr=cr;
      const hh=v4CH.on?v4CH.heat|0:0;if(hh>AUD.heat)audUi('alarm');AUD.heat=hh}}
  function v15Step(dt){HLM.m=STATS.hl|0;topStep();smokeStep(dt);enStep();raceStep(dt);radioStep();goalStep(dt)}
  function v5place(px,pz){if(!G.walk&&!V5.race){const r=raceAt(px,pz);if(r)return{k:'race',n:r.n,i:r.i}}if(G.walk){const f=foodAt(px,pz);if(f)return f}return null}
  function v5out(){const r=V5.race,R=r&&RACES[r.i],c=R&&R.cps[Math.min(r.cp,R.cps.length-1)];
    return{cond:Math.round(condOf()),en:Math.round(STATS.en??100),hl:STATS.hl|0,radio:STNS[STATS.radio|0].n,goal:STATS.started?goalNext():null,
      race:r?{...(racePlace(r,R)||{}),n:R.n,cp:r.cp,of:R.cps.length,t:r.t,cd:r.go?0:Math.max(0,Math.ceil(r.cd)),d:Math.round(Math.hypot(c.x-ppos.x,c.z-ppos.z)),b:Math.atan2(c.z-ppos.z,c.x-ppos.x),x:c.x,z:c.z,par:R.par}:null}}
  const raceInfo=()=>RACES.map(R=>{const rec=STATS.race&&STATS.race[R.i]||{};return{i:R.i,n:R.n,x:R.x,z:R.z,L:R.L,par:R.par,pay:R.pay,cps:R.cps.length,best:rec.best||0,m:rec.m||0,today:runsToday(rec,Math.floor(gmin()/1440)),place:[...PLACE_PAY],repeat:[...REPEAT],rivals:RIVALS}});
  /* v17: camera and light controls. Views by car: close, far, front (roof), street cameras. Drag to look around, Z to look back. */
  const CAMX={lowDef:low,oy:0,op:0,idle:9,back:0,bk:6.4,sc:null,scT:0,bon:null,bonFor:null,occT:0};
  const CDM=[.78,1,1.3],CHM=[.7,1,1.4],CFV=[-6,0,10],BRI=[.75,.88,1,1.15,1.3];
  const cv=(k,n,d)=>{const v=STATS[k];return Number.isInteger(v)&&v>=0&&v<n?v:d};
  const camBlock=(x,z)=>{for(const c of near)if(c.r>2.4&&hit(c,x,z,.35))return true;return false};
  function bonnet(){const id=STATS.car||'';if(CAMX.bon&&CAMX.bonFor===id)return CAMX.bon;const q=hero.car.quaternion.clone(),p=hero.car.position.clone();
    hero.car.quaternion.identity();hero.car.position.set(0,0,0);hero.car.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(hero.car),s=new THREE.Vector3();b.getSize(s);
    hero.car.quaternion.copy(q);hero.car.position.copy(p);hero.car.updateMatrixWorld(true);
    const len=Math.max(s.x,s.z),hg=s.y;CAMX.bon={f:isFinite(len)&&len>0?len*.12:.4,y:isFinite(hg)&&hg>0?Math.min(3.4,b.max.y+.06):1.5};CAMX.bonFor=id;return CAMX.bon}
  function streetCam(dt,fx,fz){const rx=-fz,rz=fx;CAMX.occT-=dt;let need=!CAMX.sc;
    if(CAMX.sc){const d=Math.hypot(CAMX.sc.x-G.x,CAMX.sc.z-G.z);if(d>52)need=true;else if(CAMX.occT<=0){CAMX.occT=.3;gather((CAMX.sc.x+G.x)/2,(CAMX.sc.z+G.z)/2,d/2+2);
      for(let s=2;s<d-2;s+=1.5){const x=CAMX.sc.x+(G.x-CAMX.sc.x)*s/d,z=CAMX.sc.z+(G.z-CAMX.sc.z)*s/d;if(camBlock(x,z)){need=true;break}}}}
    if(need){const ahead=Math.abs(G.vf)>3?30:14;let pick=null;
      for(const k of[ahead,ahead*.7,ahead*.4,6])for(const sd of[1,-1]){const x=G.x+fx*k+rx*sd*9,z=G.z+fz*k+rz*sd*9;gather(x,z,3);if(camBlock(x,z)||Math.hypot(x,z)<14||(x>RIV[0]-2&&x<RIV[1]+2))continue;pick={x,z,y:2.4+((x*7+z*3)%3+3)%3};break}
      CAMX.sc=pick||{x:G.x-fx*8,z:G.z-fz*8,y:3.2}}
    P.set(CAMX.sc.x,CAMX.sc.y,CAMX.sc.z);L.set(G.x,1.1,G.z)}
  function carCam(dt){let dy=G.h-G.cy;dy=Math.atan2(Math.sin(dy),Math.cos(dy));G.cy+=dy*(1-Math.exp(-dt*(2.6+Math.abs(G.vf)*.12)));
    CAMX.idle+=dt;if(CAMX.idle>1.6&&STATS.cauto!==0){const f=Math.exp(-dt*3);CAMX.oy*=f;CAMX.op*=f}
    const fx=Math.cos(G.h),fz=-Math.sin(G.h),m=G.cm|0;
    if(m===2){const B=bonnet(),yy=G.h+CAMX.oy+(CAMX.back?Math.PI:0);P.set(G.x+fx*B.f,B.y,G.z+fz*B.f);L.set(P.x+Math.cos(yy)*10,B.y-.25+Math.sin(CAMX.op)*8,P.z-Math.sin(yy)*10);return}
    if(m===3){streetCam(dt,fx,fz);return}
    CAMX.sc=null;const far=m===1,big=heroCol.hw>4?(heroCol.hw+5)/6.4:1;let back=(far?12.5:6.4)*CDM[cv('camd',3,1)]*big;const up=Math.max(.9,(far?5.4:2.35)*CHM[cv('camh',3,1)]*big+CAMX.op*3);
    const yaw=G.cy+CAMX.oy+(CAMX.back?Math.PI:0),cx=-Math.cos(yaw),cz=Math.sin(yaw);
    gather(G.x,G.z,back+1.5);let want=back;for(let s=1.2;s<=back;s+=.3)if(camBlock(G.x+cx*s,G.z+cz*s)){want=Math.max(1,s-.5);break}
    CAMX.bk=want<CAMX.bk?want:Math.min(want,CAMX.bk+dt*5);P.set(G.x+cx*CAMX.bk,up+Math.max(0,2.6-CAMX.bk)*.9,G.z+cz*CAMX.bk);if(camBlock(P.x,P.z)){P.x=G.x+cx*.6;P.z=G.z+cz*.6;P.y=Math.max(P.y,3.2*big)}
    const la=CAMX.back?-4.5:4.5,lk=Math.min(1,Math.abs(CAMX.oy)*1.5);L.set(G.x+fx*la*(1-lk),1.2,G.z+fz*la*(1-lk));
    const pr=Math.hypot(P.x,P.z);if(pr<12.5){P.x*=12.5/pr;P.z*=12.5/pr}}
  function camLook(dx,dy){CAMX.oy=Math.max(-Math.PI,Math.min(Math.PI,CAMX.oy-dx*.005));CAMX.op=Math.max(-.35,Math.min(.6,CAMX.op-dy*.003));CAMX.idle=0}
  function v17Light(){const e=BRI[cv('bri',5,2)];if(renderer.toneMappingExposure!==e)renderer.toneMappingExposure=e;
    const sq=cv('shq',3,low?0:1);if(sq!==CAMX.shq){CAMX.shq=sq;sun.castShadow=sq>0;renderer.shadowMap.enabled=true;const ms=sq===2?4096:low?1024:2048;
      if(sq>0&&sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
      if(sq>0){const sc=sun.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=220;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sc.updateProjectionMatrix()}}}
  const fovAdd=()=>CFV[cv('fov',3,1)],walkDist=()=>CDM[cv('camd',3,1)],shakeOn=()=>STATS.shk!==0;
  function ilampK(k){const m=cv('il',4,0);return m===1?1.3:m===2?.45:m===3?0:(8+22*k)/30}
  const c0P=V(),c0L=V(),tmpV=V(),cTP=V(),cTL=V();let blend=1;
  const VIS=new Set();try{for(const v of JSON.parse(localStorage.getItem('stacks-passport')||'[]'))VIS.add(v)}catch(e){}
  function begin(from){if(!gridOK)gridBuild();
    if(from==='plaza'){G.x=-8;G.z=31.25;G.h=0}else{G.x=hero.car.position.x;G.z=hero.car.position.z;G.h=hero.car.rotation.y}
    G.vx=G.vz=G.vf=G.steer=G.acc=G.lat=0;G.cy=G.h;G.shake=0;G.on=true;G.walk=false;G.hub=-1;G.watch=-1;G.ride=null;AV.visible=false;dressAV();
    const d=new Date();CLK.run=true;CLK.h=STATS.started&&STATS.h!=null?STATS.h:d.getHours()+d.getMinutes()/60;LIFE.lastH=-1;if(STATS.started)applyAll();seedPeople();crowdHere(G.x,G.z);lightAt(CLK.h,true);
    c0P.copy(cam.position);c0L.copy(cam.position).add(cam.getWorldDirection(tmpV).multiplyScalar(12));blend=0;beam.visible=ring.visible=true;hero.hl.emissiveIntensity=2}
  function end(){if(INSIDE.on)intLeave();PV.on=false;GOV.user=null;if(SND.g)SND.g.gain.value=0;G.on=false;G.walk=false;G.watch=-1;G.ride=null;jobStop();ppos.on=false;beam.visible=ring.visible=AV.visible=eRing.visible=false;EVT.on=false;hero.body.rotation.set(0,0,0);hero.body.position.y=0;hero.wheels[2].rotation.y=hero.wheels[3].rotation.y=0;lastU=-1;
    CLK.run=false;setWeather('clear');WX.rain=WX.cloud=WX.fog=0;wxStep(0,0);rainL.visible=false;lampMode='auto';sigOn=true;mgOn=true;busOn=true;mtOn=true;MFREE=-1;pplOn=pplN;setTraffic(1);seedPeople();lightAt(10,true);
    hsp.intensity=0;scene.fog.density=.0042;sky.position.set(0,0,0);if(cam.fov!==46){cam.fov=46;cam.updateProjectionMatrix()}}
  function toggleWalk(){if(!G.on||G.ride||G.watch>=0)return false;
    if(!G.walk){if(G.dk&&Math.abs(G.y)>.5)return'deck';if(Math.abs(G.vf)>2.5)return'slow';const rx=Math.sin(G.h),rz=Math.cos(G.h);W.x=G.x+rx*2.3;W.z=G.z+rz*2.3;W.h=G.h;W.face=Math.atan2(Math.cos(G.h),-Math.sin(G.h));W.p=0;W.sp=0;gather(W.x,W.z,1.2);
      for(let it=0;it<3;it++)for(const c of near)if(hit(c,W.x,W.z,.35)){W.x+=hN.x*hN.d;W.z+=hN.z*hN.d}G.walk=true;G.vx=G.vz=G.vf=0;hsp.intensity=0;AV.visible=true;return'out'}
    if(Math.hypot(W.x-G.x,W.z-G.z)<4.2){if(impounded(STATS,STATS.car))return'impound';if(susp())return'susp';G.walk=false;G.cy=G.h;hsp.intensity=dayK*60;AV.visible=false;return'in'}
    let bn=null,bd=5.5;for(const n of NPC){if(n.off||n.bus||n.kind||n.nt||n.ch||n.wr||Math.abs(n.y||0)>1)continue;const d=Math.hypot(n.p.x-W.x,n.p.z-W.z);if(d<bd){bd=d;bn=n}}if(bn){if(impounded(STATS,STATS.car))return'impound';if(susp())return'susp';takeCar(bn);return'took'}return'far'}
  function look(dx,dy){if(!G.walk&&G.watch<0){if(!G.ride)camLook(dx,dy);return}W.h-=dx*.0042;W.p=Math.max(-.9,Math.min(1.1,W.p-dy*.0036))}
  function hubAt(x,z,r){for(const h of HUBS)if(Math.hypot(x-h.x,z-h.z)<r)return h.i;return-1}
  function visit(i){VIS.add(i);try{localStorage.setItem('stacks-passport',JSON.stringify([...VIS]))}catch(e){}return VIS.size}

  function tick(dt,inp,t){let imp=0;AUD.thr=inp.thr||0;AUD.brk=inp.brk||0;const idle={thr:0,brk:0,steer:0,turn:0,strafe:0,hb:false,run:false};v17Light();
    if(CLK.sp>0){CLK.h+=dt*CLK.sp/3600;if(CLK.h>=24)CLK.h-=24}
    const busy=G.watch>=0||G.ride;
    if(!G.walk){const n=Math.max(1,Math.ceil(dt/.011)),h=dt/n,ci=busy?idle:inp;for(let i=0;i<n;i++){physics(h,DMG.pull?pullInp(ci):ci);pathC();imp=Math.max(imp,collide())}}
    else{G.vx*=.8;G.vz*=.8;G.vf*=.8;if(G.ride){if(G.ride.tr)AV.visible=false}else walkStep(dt,busy?idle:v5inp(inp))}
    if(G.ride)rideStep();
    ppos.on=true;ppos.w=G.walk;{const sg=G.vf<0?-1:1;ppos.fx=Math.cos(G.h)*sg;ppos.fz=-Math.sin(G.h)*sg}ppos.y=G.walk?0:G.y;ppos.rd=!!(G.ride&&G.ride.tr);ppos.v=G.walk?0:Math.abs(G.vf);ppos.x=G.walk?W.x:G.x;ppos.z=G.walk?W.z:G.z;
    govStep();npcStep(dt);dmgFrame(dt);cityStep(dt,t);GLW.step(t);bsStep(t);mbStep(t);jobStep(dt);if(G.on)lifeStep(dt,imp);audStep(dt);
    if(EVT.on&&CLK.tm>EVT.until){EVT.on=false;eRing.visible=false}
    if(imp>2.5)G.shake=Math.min(1,G.shake+imp*.05);if(imp>3&&body.classList.contains('coarse')&&STATS.buzz!==0&&navigator.vibrate&&t-(G.buzzT||0)>.6){G.buzzT=t;try{navigator.vibrate(Math.min(60,Math.round(imp*6)))}catch(e){}}if(imp>6&&t-crashT>4){crashT=t;cev('crash',{...pxz(),v:Math.round(imp)})}G.shake*=Math.exp(-dt*5);
    hero.car.position.set(G.x,G.y,G.z);hero.car.rotation.y=G.h;hero.car.rotation.z=G.dk?Math.atan((yAt(G.dk,G.z+.6)-yAt(G.dk,G.z-.6))/1.2*-Math.sin(G.h)):0;
    if(!G.walk){for(const w of hero.wheels)w.rotation.z-=G.vf*dt/.35;hero.wheels[2].rotation.y=hero.wheels[3].rotation.y=G.steer;
      hero.body.rotation.z=Math.max(-.045,Math.min(.045,G.acc*.004))+(G.tp||0);hero.body.rotation.x=Math.max(-.06,Math.min(.06,G.lat*.007))+(G.tr||0);hero.tl.emissiveIntensity=inp.brk>0&&G.vf>.3?2.6:.6}
    else{hero.tl.emissiveIntensity=.25;hero.body.rotation.set(0,0,0)}
    if(LM.h){LM.h.emissiveIntensity=.2+hero.hl.emissiveIntensity*.7;LM.t.emissiveIntensity=.2+hero.tl.emissiveIntensity*.8}
    const px=ppos.x,pz=ppos.z;
    G.zone=!busy&&(G.walk?Math.hypot(px-ZC.x,pz-ZC.z)<3.8:(Math.hypot(G.x-ZC.x,G.z-ZC.z)<4.4&&Math.abs(G.vf)<5));
    G.hub=G.zone||busy?-1:(G.walk||Math.abs(G.vf)<6)?hubAt(px,pz,G.walk?5.2:5.6):-1;
    const op=1-C01((Math.hypot(px,pz-10)-7)/8);doors[0].position.x=-.83-op*1.6;doors[1].position.x=.83+op*1.6;
    ring.material.opacity=G.zone?.95:.5+.25*Math.sin(t*3);beam.material.opacity=G.zone?.75:.45;jRing.material.opacity=.55+.3*Math.sin(t*4);eRing.material.opacity=.4+.25*Math.sin(t*2);
    /* camera */
    if(PV.on){PV.a+=dt*.35;cTP.set(G.x+Math.cos(PV.a)*7.2,2.3,G.z+Math.sin(PV.a)*7.2);cTL.set(G.x,.8,G.z);P.lerp(cTP,Math.min(1,dt*2.5));L.lerp(cTL,Math.min(1,dt*3))}
    else if(G.watch>=0){const a=AG[G.watch];if(!a||a.hid||a.off){G.watch=watch('next')}const b=AG[G.watch]||a,fx=Math.sin(b.ry),fz=Math.cos(b.ry);
      cTP.set(b.x-fx*4.6,2.7,b.z-fz*4.6);cTL.set(b.x+fx*1.5,1.25,b.z+fz*1.5);P.lerp(cTP,Math.min(1,dt*3));L.lerp(cTL,Math.min(1,dt*4))}
    else if(G.ride&&G.ride.k&&(G.ride.tr||G.ride.k==='metro'))txCam(dt);
    else if(G.ride&&G.ride.tr){const[x,z,tx,tz]=mgAt(G.ride.tr.s+5),nx=-tz,nz=tx;P.set(x+nx*.8,15.5,z+nz*.8);L.set(x+tx*20+nx*8,13.2,z+tz*20+nz*8)}
    else if(G.walk&&G.fp){const fx=Math.cos(W.h),fz=-Math.sin(W.h),cp=Math.cos(W.p);P.set(W.x,1.64+Math.sin(W.bob*3.1)*.04*Math.min(1,W.sp),W.z);L.set(W.x+fx*cp*6,1.64+Math.sin(W.p)*6,W.z+fz*cp*6);AV.visible=false}
    else if(G.walk){if(!G.ride)AV.visible=true;const fx=Math.cos(W.h),fz=-Math.sin(W.h),hx=W.x,hz=W.z;let back=INSIDE.on?intBack(hx,hz,fx,fz):3.7*walkDist();if(!INSIDE.on){gather(hx,hz,back+1);
      for(let s=.7;s<=back;s+=.35){const x=hx-fx*s,z=hz-fz*s;if(near.some(c=>hit(c,x,z,.25))){back=Math.max(.9,s-.4);break}}}
      const up=1.95-Math.sin(W.p)*1.9;P.set(hx-fx*back,INSIDE.on?Math.min(INT.h-.3,Math.max(.6,up)):Math.max(.5,up),hz-fz*back);if(INSIDE.on){P.x=Math.min(IX+INT.w/2-.14,Math.max(IX-INT.w/2+.14,P.x));P.z=Math.min(IZ+INT.d/2-.14,Math.max(IZ-INT.d/2+.14,P.z))}L.set(hx+fx*2.5,1.45+Math.sin(W.p)*3,hz+fz*2.5)}
    else{carCam(dt);if(G.y){if((G.cm|0)!==3){P.y+=G.y;if(G.dk===TUN&&P.z>588&&P.z<864)P.y=Math.min(P.y,-2.8)}L.y+=G.y}}
    if(blend<1&&c0P.distanceTo(P)>60)blend=1;if(blend<1){blend=Math.min(1,blend+dt/1.3);const k=E(blend);P.lerpVectors(c0P,P,k);L.lerpVectors(c0L,L,k)}
    if(G.shake>.01&&shakeOn()){P.x+=(Math.random()-.5)*G.shake*.3;P.y+=(Math.random()-.5)*G.shake*.2}
    cam.position.copy(P);cam.lookAt(L);sky.position.copy(P);
    const fv=G.walk&&G.fp?(cam.aspect<1?74:64):G.walk||G.watch>=0?(cam.aspect<1?66:52):(cam.aspect<1?62:46)+Math.min(9,Math.abs(G.vf)*.3);const fv2=fv+fovAdd();if(Math.abs(cam.fov-fv2)>.05){cam.fov+=(fv2-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix()}
    const fx2=G.watch>=0?AG[G.watch].x:px,fz2=G.watch>=0?AG[G.watch].z:pz;sun.target.position.set(fx2,0,fz2);sun.position.copy(sun.target.position).addScaledVector(SUN,90);
    wxStep(dt,t);lightT-=dt;if(lightT<=0){lightT=.25;lightAt(CLK.h)}
    /* what is around you */
    let np=-1,nc=false,st=-1;if(G.walk&&!G.ride&&G.watch<0){np=nearestPerson(px,pz,3.2);for(const n of NPC)if(!n.off&&!n.bus&&!n.kind&&!n.nt&&!n.ch&&Math.abs(n.y||0)<1&&Math.hypot(n.p.x-px,n.p.z-pz)<5.5){nc=true;break}st=stationAt(px,pz)}
    const J=G.job,R=G.ride,wa=G.watch>=0?AG[G.watch]:null,pa=np>=0?AG[np]:null;
    const out={kmh:G.walk?W.sp*3.6:Math.abs(G.vf)*3.6,rev:G.vf<-.5,zone:G.zone,hub:G.hub,walk:G.walk,x:G.watch>=0?fx2:INSIDE.on?INSIDE.x:px,z:G.watch>=0?fz2:INSIDE.on?INSIDE.z:pz,h:G.walk?W.h:G.h,imp,carNear:G.walk&&Math.hypot(W.x-G.x,W.z-G.z)<4.2,
      clock:hhmm(CLK.h),me:ME.name+' · '+(ME.title||ROLE[ME.ro].n),cr:STATS.cr,hrs:STATS.hrs,pts:STATS.pts||0,want:v4CH.on?{h:v4CH.heat,seen:v4CH.seen,left:Math.max(0,Math.ceil(ESC[v4CH.heat]-v4CH.unseen)),bust:v4CH.bust>.2,lx:v4CH.lx,lz:v4CH.lz,block:v4CH.block?[v4CH.block.x,v4CH.block.z]:null}:null,inside:INSIDE.on,flat:LIFE.flat?Math.max(0,Math.ceil(LIFE.flat-performance.now()/1000)):0,saved:SAVEI.n,slot:SLOT,susp:susp()?later(STATS.susp):null,debt:STATS.debt|0,imp:impounded(STATS,STATS.car)?STATS.car:null,place:G.place,ticket:LIFE.ticket,pull:LIFE.pull?Math.max(0,Math.ceil(LIFE.pull.t-performance.now()/1000)):null,route:LIFE.route?{d:Math.round(Math.hypot(LIFE.route.x-px,LIFE.route.z-pz)),n:LIFE.route.n,b:Math.atan2(LIFE.route.z-pz,LIFE.route.x-px)}:null,
      person:pa?{i:np,n:pa.name,r:ROLE[pa.ro].n,a:pa.act}:null,watch:wa?{i:G.watch,n:wa.name,r:ROLE[wa.ro].n,a:wa.act}:null,taxi:nc&&!(G.walk&&Math.hypot(W.x-G.x,W.z-G.z)<4.2),station:st>=100?TXS[st-100].n:st>=0?BOARD[st].n:null,stI:st,stK:st>=100?TXS[st-100].k:null,stF:st>=100?FARE[TXS[st-100].k]:0,stL:st>=100?txLabel(TXS[st-100]):null,rideK:R&&R.k?KN[R.k]:null,rideA:R&&R.k?txAct(R):null,
      ride:R?(R.k?txText(R):R.tr?'Riding the maglev · next stop '+MST[R.tr.dw>0?(R.tr.nx+1)%MST.length:R.tr.nx].n+(R.off?' · getting off':''):'Waiting for the maglev at '+BOARD[R.si].n):null,
      v5:v5out(),job:J?{t:J.t,d:Math.round(Math.hypot(J.x-px,J.z-pz)),b:Math.atan2(J.z-pz,J.x-px)}:null,far:G.walk&&Math.hypot(W.x-G.x,W.z-G.z)>60,flash};flash='';LIFE.ticket=null;return out}
  function roadNear(x,z){let best=null,bd=1e18;for(const s of RS.concat(TS)){const d=(s.p.x-x)**2+(s.p.z-z)**2;if(d<bd){bd=d;best=s}}return best}
  function reset(){if(INSIDE.on){intLeave();return}const best=roadNear(G.x,G.z);let tx=best.t.x,tz=best.t.z;if(tx*Math.cos(G.h)-tz*Math.sin(G.h)<0){tx=-tx;tz=-tz}
    G.x=best.p.x+tz*2.2;G.z=best.p.z-tx*2.2;G.h=Math.atan2(-tz,tx);G.vx=G.vz=G.vf=G.steer=0;G.cy=G.h;G.watch=-1;G.ride=null;if(G.walk){G.walk=false;AV.visible=false;hsp.intensity=dayK*60}}
  function travel(x,z){if(INSIDE.on)intLeave();const best=roadNear(x,z),tx=best.t.x,tz=best.t.z;G.x=best.p.x+tz*2.2;G.z=best.p.z-tx*2.2;G.h=Math.atan2(-tz,tx);G.vx=G.vz=G.vf=G.steer=0;G.cy=G.h;G.watch=-1;G.ride=null;
    if(G.walk){G.walk=false;AV.visible=false;hsp.intensity=dayK*60}c0P.copy(cam.position);c0L.copy(cam.position).add(cam.getWorldDirection(tmpV).multiplyScalar(12));blend=.35;crowdHere(G.x,G.z)}
  const map={roads:[RS.map(s=>[s.p.x,s.p.z]),...TR.map(([a,b,c,d])=>[[a,b],[c,d]])],blds:BLD,lib:[0,0,11],home:[HOME.x,HOME.z],zone:[ZC.x,ZC.z],bounds:BND,npc:NPC,ppl:AG,pplN:()=>pplOn,
    river:RIV,sea:1250,apt:AP,metro:MNET.map(l=>({n:l.n,c:l.c,p:l.pts,st:l.ST.map(o=>[o.x,o.z])})),bus:BUSL.map(l=>({n:l.n,c:l.c,loop:l.loop})),bstops:BSTOP.map(B=>[B.n,B.x,B.z,B.lines.map(i=>BUSL[i].c)]),paths:PATHS,lake:[370,152,50,34],dists:DIST,maglev:MG.map(p=>[p.x,p.z]),stations:MST.map(s=>[s.n,s.p.x,s.p.z]),hubs:HUBS.map(h=>({i:h.i,x:h.x,z:h.z,d:h.d})),
    places:[['The library',0,40],...HUBS.map(h=>[(SUBJ[h.i]||{n:'Hub'}).n+' hub',h.x,h.z]),['Sky Needle',400,-45],['Central Park',300,48],['Arena',-250,-45],['Hospital',160,-160],...(FIRE?[['Fire Station 3',FIRE.x,FIRE.z]]:[]),...SITES.map(s=>[s.n+' site',s.cx+s.ox*14,s.cz+s.oz*14]),['Energy Coast',800,-45],['Riverside',590,100],['Northline Motors',DEAL.x,DEAL.z],['City Police HQ',HQ.x,HQ.z],['City Airport',290,500],['Sea Port',1100,-150],['Harbour ferry pier',1225,300],['City Bus Depot',-310,500],['Cargo Centre',150,968],['Water Works',1054,-250],['Garden Flyover',340,280]]};

  /* merge everything that never moves, by material and by tile, so it still culls */
  hero.car.userData.dyn=1;for(const d of doors)d.userData.dyn=1;sky.userData.dyn=1;
  {scene.updateMatrixWorld(true);const groups=new Map(),cc=V();
   scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;for(let p=o;p;p=p.parent)if(p.userData.dyn)return;const g=o.geometry;if(!g.attributes.normal||!g.attributes.uv)return;
     if(!g.boundingSphere)g.computeBoundingSphere();cc.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
     const k=o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow+'|'+Math.floor(cc.x/CH)+'|'+Math.floor(cc.z/CH);let a=groups.get(k);if(!a)groups.set(k,a=[]);a.push(o)});
   for(const a of groups.values()){if(a.length<2)continue;let n=0;const gs=a.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);n+=g.attributes.position.count;return g});
     const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;for(const g of gs){P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);U.set(g.attributes.uv.array,i*2);i+=g.attributes.position.count;g.dispose()}
     const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(P,3));mg.setAttribute('normal',new THREE.BufferAttribute(N,3));mg.setAttribute('uv',new THREE.BufferAttribute(U,2));mg.computeBoundingSphere();
     const m=new THREE.Mesh(mg,a[0].material);m.castShadow=a[0].castShadow;m.receiveShadow=a[0].receiveShadow;scene.add(m);for(const o of a)o.parent.remove(o)}}

  /* test builds only: what the street crowd is doing wrong right now, counted so the people test can hold it to zero */
  if(import.meta.env.MODE==='test')window.__pplAudit=(R=44)=>{const cx=cam.position.x,cz=cam.position.z,o={n:0,inBld:0,road:0,inCar:0,overlap:0,legBld:0,legRoad:0,spotBld:0,robots:AG.filter(a=>a.pr&ROB||ROLE[a.ro].n==='Delivery robot').length},vis=[];
    const big=c=>!c.c&&Math.min(c.hw,c.hd)>1.2&&!SITES.some(S=>S.cx===c.x&&S.cz===c.z),bldAt=(x,z,r)=>{for(const c of COL)if(big(c)&&Math.abs(c.x-x)<c.r+r+1&&Math.abs(c.z-z)<c.r+r+1&&hit(c,x,z,r))return true;return false};
    const inRoad=(x,z)=>RDS.some(r=>segD(x,z,r)<r[4]-.4);
    for(let i=0;i<pplOn;i++){const a=AG[i];if(a.off||a.hid||a.ctl||(a.pr&BIKE))continue;if(Math.abs(a.x-cx)>R||Math.abs(a.z-cz)>R)continue;o.n++;vis.push(i);
      if(bldAt(a.x,a.z,.15))o.inBld++;
      if(inRoad(a.x,a.z)&&!(a.xg||a.wt||(a.kid&&(a.kid.xg||a.kid.wt))))o.road++;
      for(const n of NPC)if(!n.off&&(n.y||0)<1&&Math.abs(n.p.x-a.x)<5&&Math.abs(n.p.z-a.z)<5&&hit(n.col,a.x,a.z,.2)){o.inCar++;break}
      if(a.st==='walk'&&a.wi<a.wp.length&&!(a.P&&a.P.k==='in'&&a.wi>=a.wp.length-2)){const tx=a.wp[a.wi],tz=a.wp[a.wi+1],L=Math.hypot(tx-a.x,tz-a.z),m=Math.ceil(L/.5);
        for(let k=1;k<m;k++){const t=k/m;if(bldAt(a.x+(tx-a.x)*t,a.z+(tz-a.z)*t,.15)){o.legBld++;break}}
        if(crossRoad(a.x,a.z,tx,tz,.4)&&!(a.wx&&a.wx[a.wi>>1])&&!a.xg)o.legRoad++}}
    for(let p=0;p<vis.length;p++)for(let q=p+1;q<vis.length;q++){const A=AG[vis[p]],B=AG[vis[q]];if(A.seat||B.seat||A.kid===B||B.kid===A)continue;if(Math.abs(A.x-B.x)<.45&&Math.abs(A.z-B.z)<.45&&Math.hypot(A.x-B.x,A.z-B.z)<.45)o.overlap++}
    for(const s of SPOT.any)if(bldAt(s.x,s.z,.15))o.spotBld++;
    return{o,walkers:vis.filter(i=>AG[i].st==='walk'&&!AG[i].wt&&!AG[i].kid).map(i=>[i,AG[i].x,AG[i].z])}};
  return{scene,cam,update,refl:()=>{try{RFL.draw()}catch(e){RFL.off=true;console.warn('Wet road reflections turned off:',e&&e.message)}},game:{begin,end,tick,reset,cam:()=>{if(G.walk)G.fp=!G.fp;else{G.cm=((G.cm|0)+1)%4;CAMX.sc=null;CAMX.oy=CAMX.op=0}return G.walk?(G.fp?'first person':'over the shoulder'):['close chase','far chase','front view','street cameras'][G.cm]},lookBack:v=>{CAMX.back=v?1:0},camx:CAMX,lampMode:()=>lampMode,map,G,walk:toggleWalk,look,travel:(x,z)=>{if(impounded(STATS,STATS.car))return'impound';travel(x,z);return'ok'},visit,visited:VIS,hubs:HUBS,
    clock:CLK,setClock,setSpeed:s=>{CLK.sp=s},setWeather,setTraffic:f=>{trafF=f;return setTraffic(f)},setCrowd,signals:o=>{sigOn=o},transit:(m,b,mt=true)=>{mgOn=m;busOn=b;mtOn=mt;setTraffic(trafF)},lamps:m=>{lampMode=m;lightAt(CLK.h)},
    life:{live:LIVE,ecoFlush,credits:()=>STATS.cr|0,where:()=>{const x=ppos.x,z=ppos.z;let pl='',bd=3600;for(const q of map.places){const d=(q[1]-x)**2+(q[2]-z)**2;if(d<bd){bd=d;pl=q[0]}}return{x,z,m:INSIDE.on?'inside':G.ride?String(G.ride.k||'maglev'):G.walk?'walk':'drive',car:STATS.car,place:pl}},gift:n=>{n=Math.round(+n||0);if(!(n>0)||!STATS.started)return false;STATS.cr+=ecoI('gift',n);saveStats();return true},cloud:{H:CLOUDH,out:cloudOut,in:cloudIn,raceBests},CHARS,LOOKS,PICKS:RBPICK,VEH,HOMES,DEAL,HQ,LIMIT,CAMS,newGame,applyAll,buyCar,sellCar,setCar,buyHome,rentHome,moveIn,endRent,sleep,hqPay,respray,resprayCheck,resprayCost:()=>resprayCost(v4CH.heat),IMPOUND_FEE,overdue:()=>{if(!owes(STATS))return null;const m=warrantIn(STATS,gmin());return m?later(gmin()+m):'now'},owned,homeOf,vehOf,chOf,route:(x,z,n)=>{LIFE.route=x==null?null:{x,z,n}},susp:()=>susp()?later(STATS.susp):null,wanted:()=>v4CH.on?v4CH.heat:0,enter:intEnter,leave:intLeave,nap:napHour,studyHome,preview,sndInit,beep,aui:audUi,audApply,units:()=>v4CH.u.filter(n=>!n.back&&!n.off).map(n=>n.p),slotInfo,useSlot,pickSlot,saveTo,delSlot,exportSave,saveCode,importSave,slot:()=>SLOT,chase:v4CH,int:INT,home:()=>LIFE.home,save:saveStats,applyCar,cond:condOf,repairCost,repair:repairCar,tow:towCar,eat,FOOD,races:raceInfo,raceStart,raceStop,horn,lights:setLights,radio:setRadio,stations:STNS.map(s=>s.n),goals:goalList,missions:missionList,gMark},
    event:cityEvent,watch,takeover,callCar,ride:rideStart,rideToggle,metroFirst:i=>{const S=MNET[i]&&MNET[i].ST[0],T=S&&S.T[0];return T?{n:S.n,x:T.x,z:T.z}:null},mtEta,busFirst:i=>{const s=BUSL[i]&&BUSL[i].S[0];return s?{n:s.n,x:s.B.T.x,z:s.B.T.z}:null},busEta,jobStart,jobStop,jobWhy:()=>WKH.why,study,stats:STATS,hhmm,roles:ROLE,census,find:ro=>{const i=findRole(ro);if(i>=0)watch(i);return i},dbg:{v47:{BUSL,BOPS,WKH,busNearest,setBody,curBody:()=>curBody,heroM:()=>heroM,VP,G},v46:{RACES,V5,raceStart,raceEnd,raceStop},v28:{PN,PE,PS,PX,PG,PSIG,RDS,AG,crossRoad,pRoute,pSeg,go:(i,x,z)=>go(AG[i],x,z),sigPh,redLeft,SJ,sgT:()=>sgT,NPC,ROLE},v26:{MNET,MSTA,MTR,MXS,MZ,MCR,MBD,MI,mtEta,mtP,metroD,mtOn:()=>mtOn},v25:{BUSL,BSTOP,BSV,busEta},v24:{RFL,GLW,WX,ENVB},v22:{det:DET,str:STR,trees:()=>TREES&&{n:TREES.n,cnt:TREES.cnt,st:TREES.st,kinds:TREES.kinds}},v21:{DMG:()=>DMG,npcHurt,heroKB:()=>heroKB(),DEB,PUF,wreck},v20:{TG,TL,TY,VT,VF:()=>!!VF,vRelocate,SPRK,LIFE,hero:()=>({body:curBody,heroM,hw:heroCol.hw,CO:[...CO],spin:G.spin,slip:G.slip,vis:hero.body.children.filter(c=>c.visible).length})},v19:{TXS,PLN,SHIPS,FER,XC,FLY,TUN,BUSL,FARE,yAt,BOARD,stationAt},v17:{renderer,chaseStart,chaseEnd,IX,IZ,CAMX,carCam,colAt,COL,RIV,INT,INSIDE,sun,hemi,lightAt,intStep,BRI,camBlock,bonnet,STATS},RG,gather,nearL:()=>near,hit,hN,W,ppos,AG,SIG,PN,PE,SPOT,SEAT,STALL,NPC,TRAINS,BOARD,WX,EVT,SITES,CARTS,BUSK,POSTS,FIRE,PARKW,FOC}}}}


let GM_REF=null;
async function start(){
  let THREE,RoomEnvironment;
  BOOT(8,'Fetching the 3D engine');
  try{THREE=await import('three');({RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js'))}catch(e){noGL();return}
  BOOT(24,'Starting the graphics');
  const canvas=$('c');let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){noGL();return}
  /* v31: the graphics card's name for the play statistics, and lost WebGL contexts */
  const GLI={raw:'',lost:0};try{const g=renderer.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');GLI.raw=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'').slice(0,160)}catch(e){}
  canvas.addEventListener('webglcontextlost',()=>{GLI.lost++;try{if(CL&&CL.ev)CL.ev('gl_lost',{n:GLI.lost})}catch(e){}});
  BOOT(30,'Loading the lettering');
  try{await Promise.race([Promise.all([document.fonts.load(`700 30px ${FONT}`),document.fonts.load(`800 30px ${FONT}`),document.fonts.load(`500 30px ${FONT}`)]),new Promise(r=>setTimeout(r,2500))])}catch(e){}

  const stage=$('stage');
  const low=Math.min(innerWidth,innerHeight)<760||(navigator.hardwareConcurrency||8)<=4;
  /* v38: how sharp the picture is. Auto starts at the device's best and steps down a quarter at a time while frames run slow,
     then climbs back when they are quick again; Sharp and Faster hold one level */
  const PRS=new Sharpness({dpr:()=>devicePixelRatio||1,low});
  function prNow(){return PRS.ratio()}
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.0;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  /* v16: painted look. One extra pass draws ink lines where depth breaks, adds paper grain and a warm grade.
     If the shader fails to build, or anything throws, the game falls back to the plain render. */
  const INK=(()=>{const S={ok:false,on:!low,rt:null,w:0,h:0,building:false};
    try{
      const FS=`uniform sampler2D tCol;uniform sampler2D tDep;uniform vec2 res;uniform float cn;uniform float cf;uniform float ink;uniform float grain;uniform float seed;varying vec2 vUv;
float lz(vec2 uv){float z=texture2D(tDep,uv).x*2.0-1.0;return 2.0*cn*cf/(cf+cn-z*(cf-cn));}
void main(){vec2 px=1.4/res;vec4 c=texture2D(tCol,vUv);float d0=lz(vUv);
float g=abs(lz(vUv-vec2(px.x,0.0))+lz(vUv+vec2(px.x,0.0))-2.0*d0)+abs(lz(vUv+vec2(0.0,px.y))+lz(vUv-vec2(0.0,px.y))-2.0*d0);
float e=smoothstep(0.012,0.05,g/max(d0,1.0));e*=1.0-smoothstep(cf*0.4,cf*0.85,d0);
vec3 col=mix(c.rgb,vec3(0.045,0.028,0.02)*(0.4+0.6*min(c.rgb,vec3(1.0))),e*ink);
float n=fract(sin(dot(floor(vUv*res*0.5),vec2(12.9898,78.233))+seed)*43758.5453);col*=1.0+(n-0.5)*grain;
gl_FragColor=vec4(col,1.0);
#include <tonemapping_fragment>
gl_FragColor.rgb=gl_FragColor.rgb*vec3(1.035,1.0,0.94)+vec3(0.012,0.007,0.0);
#include <colorspace_fragment>
}`;
      const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
      const mat=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false,
        uniforms:{tCol:{value:null},tDep:{value:null},res:{value:new THREE.Vector2(1,1)},cn:{value:.1},cf:{value:100},ink:{value:.85},grain:{value:.045},seed:{value:0}}});
      const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);q.frustumCulled=false;qs.add(q);
      const mk=(w,h)=>{const t=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:low?0:4});t.depthTexture=new THREE.DepthTexture(w,h);return t};
      const dv=new THREE.Vector2();
      if(!renderer.debug||typeof renderer.setRenderTarget!=='function'||typeof renderer.getDrawingBufferSize!=='function')throw 0;
      const prev=renderer.debug.onShaderError;let bad=false;
      renderer.debug.onShaderError=function(gl,prog,vs,fs){if(S.building){bad=true;return}if(prev)return prev.apply(this,arguments);const log=sh=>{const t=sh&&gl.getShaderInfoLog(sh);return t?t.trim().slice(0,400):''};console.error('THREE.WebGLProgram: shader error',gl.getProgramInfoLog(prog),'| vertex:',log(vs),'| fragment:',log(fs))};
      /* v44: the test draw samples one target and draws into another; drawing into the target it samples was a GL feedback loop */
      S.build=()=>{S.building=true;bad=false;try{const t=mk(4,4),o=new THREE.WebGLRenderTarget(4,4);mat.uniforms.tCol.value=t.texture;mat.uniforms.tDep.value=t.depthTexture;renderer.setRenderTarget(o);renderer.render(qs,qc);renderer.setRenderTarget(null);mat.uniforms.tCol.value=mat.uniforms.tDep.value=null;t.dispose();o.dispose()}catch(e){bad=true}S.building=false;return!bad};
      S.render=(sc,cm)=>{renderer.getDrawingBufferSize(dv);const w=dv.x|0,h=dv.y|0;if(!S.rt||w!==S.w||h!==S.h){if(S.rt)S.rt.dispose();S.rt=mk(w,h);S.w=w;S.h=h}
        const u=mat.uniforms;u.tCol.value=S.rt.texture;u.tDep.value=S.rt.depthTexture;u.res.value.set(w,h);u.cn.value=cm.near;u.cf.value=cm.far;u.seed.value=(u.seed.value+.37)%10;
        renderer.setRenderTarget(S.rt);renderer.render(sc,cm);renderer.setRenderTarget(null);renderer.render(qs,qc)};
      S.ok=S.build();
    }catch(e){S.ok=false}
    return{get ok(){return S.ok},set on(v){S.on=!!v},get on(){return S.on},
      render(sc,cm){if(S.ok&&S.on){try{S.render(sc,cm);return}catch(e){S.ok=false;console.warn('Painted outlines turned off:',e&&e.message);try{renderer.setRenderTarget(null)}catch(_){}}}renderer.render(sc,cm)}}})();

  const scene=new THREE.Scene();
  const HAZE=new THREE.Color('#d9cdb6');
  scene.background=HAZE;scene.fog=new THREE.Fog(HAZE,16,52);
  const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.5;pmrem.dispose();
  const cam=new THREE.PerspectiveCamera(46,1,.05,90);

  /* the opening scenes go up first and play while the library inside is built */
  const EXT=5;document.documentElement.style.setProperty('--S',EXT+D.length+3);
  BOOT(36,'Laying out streets and buildings');
  const xs=await buildExterior(THREE,{renderer,low});
  BOOT(86,'Furnishing the library');
  const extSize=()=>{const w=stage.clientWidth,h=stage.clientHeight;renderer.setPixelRatio(prNow());renderer.setSize(w,h,false);xs.cam.aspect=w/h;xs.cam.fov=xs.cam.aspect<1?62:46;xs.cam.updateProjectionMatrix()};extSize();
  renderer.setAnimationLoop(()=>{const max=document.documentElement.scrollHeight-innerHeight,x=max>0?Math.min(1,scrollY/max)*(EXT+D.length+3):0;
    $('hero').style.opacity=1-Math.min(1,x/.4);xs.update(Math.min(x,EXT-.001),performance.now()/1000);renderer.render(xs.scene,xs.cam)});
  await new Promise(r=>setTimeout(r,90));

  /* architecture, in metres */
  const N=8,STEP=Math.PI*2/N,RW=8,DEP=.32,FRONT=RW-DEP,LV=[0,4.2,8.4],TOP=12.6,SLAB=.32,OCU=3.2,XW=2.95;
  const vr=a=>a/Math.cos(Math.PI/N);
  const dirv=(t,v=new THREE.Vector3())=>v.set(Math.sin(t),0,-Math.cos(t));
  const rightv=(t,v=new THREE.Vector3())=>v.set(Math.cos(t),0,Math.sin(t));
  let seed=11;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const M=o=>new THREE.MeshStandardMaterial(o);
  const tx=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
  const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};

  /* surface textures */
  const concreteTex=(()=>{const[c,x]=cnv(512,512);x.fillStyle='#bdbab3';x.fillRect(0,0,512,512);
    for(let i=0;i<2600;i++){const v=150+rnd()*70|0;x.fillStyle=`rgba(${v},${v-2},${v-6},${.05+rnd()*.08})`;const r=2+rnd()*18;x.beginPath();x.arc(rnd()*512,rnd()*512,r,0,7);x.fill()}
    x.fillStyle='rgba(60,58,54,.16)';for(let y=0;y<512;y+=64)x.fillRect(0,y,512,2);
    x.fillStyle='rgba(255,255,255,.12)';for(let y=2;y<512;y+=64)x.fillRect(0,y,512,1);
    x.fillStyle='rgba(70,68,64,.35)';for(let y=32;y<512;y+=128)for(let xx=64;xx<512;xx+=128){x.beginPath();x.arc(xx,y,3.2,0,7);x.fill()}
    const t=tx(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
  const terrazzoTex=(()=>{const[c,x]=cnv(1024,1024);x.fillStyle='#d6d2ca';x.fillRect(0,0,1024,1024);
    const cols=['#b7b0a4','#8e8981','#efece6','#6c6862','#c9bfae','#a59a88'];
    for(let i=0;i<9000;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=.55+rnd()*.45;const r=.8+rnd()*rnd()*7,cx=rnd()*1024,cy=rnd()*1024;x.beginPath();x.moveTo(cx+r,cy);for(let k=1;k<5;k++){const a=k*Math.PI*2/5+rnd()*.6;x.lineTo(cx+Math.cos(a)*r*(.6+rnd()*.6),cy+Math.sin(a)*r*(.6+rnd()*.6))}x.closePath();x.fill()}
    x.globalAlpha=1;x.fillStyle='rgba(120,114,104,.35)';x.fillRect(0,0,1024,2);x.fillRect(0,0,2,1024);
    const t=tx(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,7);return t})();

  const mat={
    concrete:M({map:concreteTex,color:'#d2cfc8',roughness:.92,side:THREE.BackSide}),
    floor:M({map:terrazzoTex,roughness:.3,metalness:0}),
    slab:M({color:'#e8e6e1',roughness:.8}),
    white:M({color:'#f0efeb',roughness:.45}),
    oak:M({color:'#b98f63',roughness:.62}),
    oakDark:M({color:'#8b6644',roughness:.7}),
    graphite:M({color:'#2a2c2f',roughness:.55,metalness:.35}),
    steel:M({color:'#8d9094',roughness:.35,metalness:.8}),
    glass:M({color:'#d6e6e8',roughness:.05,metalness:0,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}),
    light:new THREE.MeshBasicMaterial({color:'#fff6e6',toneMapped:false}),
    panel:new THREE.MeshBasicMaterial({color:'#fdf1dc',toneMapped:false})
  };
  concreteTex.repeat.set(9,4);

  /* shell */
  const shell=new THREE.Mesh(new THREE.CylinderGeometry(vr(RW+.06),vr(RW+.06),TOP+.4,N,1,true),mat.concrete);shell.rotation.y=Math.PI/N;shell.position.y=(TOP+.4)/2;shell.receiveShadow=true;scene.add(shell);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(9.6,48),mat.floor);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const octPts=(a,cb)=>{const r=vr(a);for(let k=0;k<N;k++){const t=k*STEP+STEP/2;cb(Math.sin(t)*r,Math.cos(t)*r,k)}};
  const octShape=(a,S=new THREE.Shape())=>{octPts(a,(x,y,k)=>k?S.lineTo(x,y):S.moveTo(x,y));S.closePath();return S};
  const ext=(shape,d)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:48});g.rotateX(-Math.PI/2);return g};
  /* gallery slabs with glass balustrades */
  for(const L of [LV[1],LV[2]]){
    const sh=octShape(RW+.2);sh.holes.push(octShape(5.8,new THREE.Path()));
    const s=new THREE.Mesh(ext(sh,SLAB),mat.slab);s.position.y=L-SLAB;s.castShadow=s.receiveShadow=true;scene.add(s);
    const gl=new THREE.Mesh(new THREE.CylinderGeometry(vr(5.86),vr(5.86),1.02,N,1,true),mat.glass);gl.rotation.y=Math.PI/N;gl.position.y=L+.53;gl.renderOrder=2;scene.add(gl);
    const ring=(r,tube,y,m)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(vr(r),tube,4,N),m);t.rotation.set(-Math.PI/2,0,Math.PI/N);t.position.y=y;scene.add(t);return t};
    ring(5.86,.024,L+1.06,mat.steel);ring(5.86,.03,L+.03,mat.graphite);ring(5.95,.018,L-SLAB-.02,mat.light);
  }
  /* roof with the oculus, and steel ribs that draw lines in the sunlight */
  {const sh=octShape(RW+.6);const h=new THREE.Path();h.absarc(0,0,OCU,0,Math.PI*2,true);sh.holes.push(h);
   const roof=new THREE.Mesh(ext(sh,.5),mat.slab);roof.position.y=TOP;roof.castShadow=roof.receiveShadow=true;scene.add(roof);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(OCU,.07,8,64),mat.white);rim.rotation.x=Math.PI/2;rim.position.y=TOP+.02;scene.add(rim);
   const rib=new THREE.BoxGeometry(.06,.32,OCU*2+.4);
   for(let k=0;k<4;k++){const r=new THREE.Mesh(rib,mat.graphite);r.rotation.y=k*Math.PI/4+Math.PI/8;r.position.y=TOP+.3;r.castShadow=true;scene.add(r)}
   const hub=new THREE.Mesh(new THREE.TorusGeometry(.7,.05,6,32),mat.graphite);hub.rotation.x=Math.PI/2;hub.position.y=TOP+.3;hub.castShadow=true;scene.add(hub);}
  /* columns */
  {const g=new THREE.CylinderGeometry(.15,.15,TOP,20);octPts(6.5,(x,y)=>{const c=new THREE.Mesh(g,mat.white);c.position.set(x,TOP/2,-y);c.castShadow=c.receiveShadow=true;scene.add(c)})}
  /* information desk */
  {const sh=new THREE.Shape();const a0=Math.PI*.67,a1=Math.PI*2.33;sh.absarc(0,0,1.5,a0,a1,false);sh.absarc(0,0,1.08,a1,a0,true);sh.closePath();
   const base=new THREE.Mesh(ext(sh,.92),mat.oak);base.castShadow=base.receiveShadow=true;scene.add(base);
   const ts=new THREE.Shape();ts.absarc(0,0,1.56,a0-.03,a1+.03,false);ts.absarc(0,0,1.0,a1+.03,a0-.03,true);ts.closePath();
   const top=new THREE.Mesh(ext(ts,.04),mat.white);top.position.y=.92;top.castShadow=top.receiveShadow=true;scene.add(top);
   const kick=new THREE.Mesh(new THREE.TorusGeometry(1.52,.012,4,64,a1-a0),mat.light);kick.rotation.set(-Math.PI/2,0,a0);kick.position.y=.06;scene.add(kick);
}

  /* lights: skylight sun, soft sky fill and two warm interior washes */
  scene.add(new THREE.HemisphereLight('#e9eef2','#9b8d7a',.65));
  const sunDir=new THREE.Vector3(.1,-1,-.45).normalize();
  const sun=new THREE.DirectionalLight('#ffeacb',3.6);sun.position.copy(sunDir).multiplyScalar(-30);sun.castShadow=true;
  sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:5,far:60});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun);
  const warm=new THREE.PointLight('#ffd9ad',70,0,2);warm.position.set(0,3.1,0);scene.add(warm);
  const warm2=new THREE.PointLight('#fff0db',45,0,2);warm2.position.set(0,7.6,0);scene.add(warm2);

  /* shaft of daylight from the oculus, with dust */
  const shaftA=new THREE.Vector3(0,TOP,0),shaftLen=TOP/-sunDir.y,shaftB=shaftA.clone().addScaledVector(sunDir,shaftLen);
  {const[c,x]=cnv(4,128);const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#8a8070');g.addColorStop(1,'#000000');x.fillStyle=g;x.fillRect(0,0,4,128);
   const sm=new THREE.Mesh(new THREE.CylinderGeometry(OCU-.15,OCU-.1,shaftLen,40,1,true),new THREE.MeshBasicMaterial({map:tx(c),color:'#fff2dc',transparent:true,opacity:.075,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));
   sm.position.copy(shaftA).add(shaftB).multiplyScalar(.5);sm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),sunDir.clone().negate());sm.renderOrder=3;scene.add(sm);}
  const DUST=low?140:260,dustS=new Float32Array(DUST),dustR=new Float32Array(DUST),dustA=new Float32Array(DUST),dustP=new Float32Array(DUST*3);
  const p1=new THREE.Vector3().crossVectors(sunDir,new THREE.Vector3(1,0,0)).normalize(),p2=new THREE.Vector3().crossVectors(sunDir,p1).normalize();
  for(let i=0;i<DUST;i++){dustS[i]=.35+rnd()*.6;dustR[i]=Math.sqrt(rnd())*(OCU-.5);dustA[i]=rnd()*Math.PI*2}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustP,3));
  const dot=(()=>{const[c,x]=cnv(32,32);const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return tx(c)})();
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({map:dot,size:.022,color:'#fff4df',transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));dust.frustumCulled=false;scene.add(dust);
  const placeDust=(time)=>{for(let i=0;i<DUST;i++){const s=dustS[i]+Math.sin(time*.07+i)*.01,a=dustA[i]+time*.02*(i%2?1:-1),r=dustR[i];
    dustP[i*3]=shaftA.x+(shaftB.x-shaftA.x)*s+(p1.x*Math.cos(a)+p2.x*Math.sin(a))*r;
    dustP[i*3+1]=shaftA.y+(shaftB.y-shaftA.y)*s+(p1.y*Math.cos(a)+p2.y*Math.sin(a))*r+Math.sin(time*.3+i*1.7)*.04;
    dustP[i*3+2]=shaftA.z+(shaftB.z-shaftA.z)*s+(p1.z*Math.cos(a)+p2.z*Math.sin(a))*r}
    dustGeo.attributes.position.needsUpdate=true};

  /* spine texture: R is cloth shade, G marks where the colour applies (the call-number label stays white) */
  const SP=(()=>{const[c,x]=cnv(256,512);
    const shade=(X,w,band)=>{for(let y=0;y<512;y++){const v=200+Math.round(Math.sin(y*.21)*3+(y<14||y>498?-40:0));x.fillStyle=`rgb(${v},255,0)`;x.fillRect(X,y,w,1)}
      for(let i=0;i<w;i++){const e=Math.pow(Math.abs(i/(w-1)*2-1),3);x.fillStyle=`rgba(0,0,0,${e*.35})`;x.fillRect(X+i,0,1,512)}
      if(band){x.fillStyle='rgb(245,255,0)';for(const f of[.06,.075,.29,.305])x.fillRect(X,512*f,w,4);x.fillStyle='rgb(70,255,0)';x.fillRect(X+8,512*.1,w-16,512*.16);x.fillStyle='rgb(230,255,0)';for(const f of[.15,.19])x.fillRect(X+22,512*f,w-44,3)}
      x.fillStyle='rgb(242,0,0)';x.fillRect(X+6,512*.8,w-12,512*.11);x.fillStyle='rgb(40,0,0)';for(const f of[.825,.852,.879])x.fillRect(X+22,512*f,w-50,5)};
    shade(0,120,true);shade(124,120,false);x.fillStyle='rgb(228,0,0)';x.fillRect(248,0,8,512);
    const t=tx(c,false);t.colorSpace=THREE.NoColorSpace;return t})();
  const spineMat=M({map:SP,color:'#efe8d8',roughness:.78});
  spineMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader
    .replace('#include <map_fragment>','#ifdef USE_MAP\n\tvec4 sampledDiffuseColor = texture2D( map, vMapUv );\n\tdiffuseColor.rgb *= sampledDiffuseColor.r;\n#endif')
    .replace('#include <color_fragment>','#if defined( USE_COLOR ) && defined( USE_MAP )\n\tdiffuseColor.rgb *= mix( vec3( 1.0 ), vColor.rgb, sampledDiffuseColor.g );\n#endif')};
  const mapFace=(geo,f,q)=>{const uv=geo.attributes.uv;for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,q[0]+(q[2]-q[0])*uv.getX(i),q[1]+(q[3]-q[1])*uv.getY(i))}uv.needsUpdate=true};
  const spineGeo=band=>{const g=new THREE.BoxGeometry(1,1,1),u0=band?0:124/256,u1=band?120/256:244/256,mid=[(u0+u1)/2,.5,(u0+u1)/2,.5],pg=[252/256,.5,252/256,.5];
    for(let f=0;f<6;f++)mapFace(g,f,f===4?[u0,0,u1,1]:(f<2?mid:pg));return g};

  /* collect book instances, then build two instanced meshes */
  const BK=[[],[]],BC=[[],[]];
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),col=new THREE.Color();
  const cloth=['#1f2a44','#2b3a55','#6b1e24','#7a2e2a','#24402f','#3b5a3a','#1c1c1e','#2d2a26','#8c7a5b','#a8977a','#cfc6b1','#ebe5d7','#5a4632','#7d5a3c','#3d4f63','#9a3b26','#c26a2c','#d9a441','#4a5d6b','#6e6f71','#b8b3a9','#13315c'];
  function book(g,x,y,z,sx,sy,sz,rz,tint){
    e3.set(0,0,rz);q4.setFromEuler(e3);v3.set(x,y,z);s3.set(sx,sy,sz);m4.compose(v3,q4,s3).premultiply(g.matrixWorld);
    const b=rnd()<.62?0:1;BK[b].push(...m4.elements);
    if(tint&&rnd()<.32){const h={};col.set(tint).getHSL(h,THREE.SRGBColorSpace);col.setHSL((h.h+(rnd()-.5)*.04+1)%1,Math.min(.75,Math.max(.1,h.s+(rnd()-.5)*.25)),Math.min(.6,Math.max(.1,h.l+(rnd()-.5)*.22)),THREE.SRGBColorSpace)}
    else col.set(cloth[Math.floor(rnd()*cloth.length)]);
    col.multiplyScalar(1.22);BC[b].push(col.r,col.g,col.b);
  }
  function fillShelf(g,x0,x1,y,clear,tint,thick){
    let x=x0+.012;const stop=x1-.012-(rnd()<.25?rnd()*(x1-x0)*.45:0);
    while(x<stop){
      const r=rnd();
      if(r<.035){const n=3+Math.floor(rnd()*3),len=.2+rnd()*.06;if(x+len>stop)break;let yy=y;for(let k=0;k<n;k++){const t=.026+rnd()*.03,d=.16+rnd()*.06;book(g,x+len/2+(rnd()-.5)*.012,yy+t/2,DEP-.02-d/2,t,len,d,Math.PI/2,tint);yy+=t}x+=len+.015;continue}
      if(r<.09){x+=.04+rnd()*.1;continue}
      const t=thick[0]+rnd()*(thick[1]-thick[0]),h=Math.min(clear-.015,.17+rnd()*.13),d=Math.min(.27,.13+rnd()*.1);
      if(x+t>stop)break;
      if(rnd()<.03&&x+t+.08<stop){const a=-.22-rnd()*.12;book(g,x+t/2+Math.sin(-a)*h/2,y+Math.cos(a)*h/2+Math.sin(-a)*t/2,DEP-.02-d/2,t,h,d,a,tint);x+=t+Math.sin(-a)*h+.02;continue}
      book(g,x+t/2,y+h/2,DEP-.02-d/2-rnd()*.012,t,h,d,0,tint);x+=t+.0015;
    }
  }

  /* shelving parts, instanced */
  const OK=[],GR=[],LT=[];
  const part=(arr,g,x,y,z,sx,sy,sz)=>{m4.compose(v3.set(x,y,z),q4.identity(),s3.set(sx,sy,sz)).premultiply(g.matrixWorld);arr.push(...m4.elements)};
  const BOARDS=[.1,.43,.76,1.09,1.42,1.75,2.08],SH=2.42;
  function bayStructure(g,level,tint){
    const splits=level?[-XW,-XW+5.9/6,-XW+5.9*2/6,0,XW-5.9*2/6,XW-5.9/6,XW]:[-XW,-1.9,-.85,.85,1.9,XW];
    for(const xs of splits)part(OK,g,xs,SH/2,DEP/2,.03,SH,DEP);
    part(OK,g,0,SH+.012,DEP/2,XW*2+.03,.024,DEP+.01);
    part(GR,g,0,SH/2,.006,XW*2,SH,.012);
    part(GR,g,0,.05,DEP/2-.02,XW*2,.1,DEP-.04);
    const thick=level?[.025,.06]:[.016,.05],keep=low&&level?[0,2,4]:null;
    const boards=BOARDS.slice(1);
    for(let k=0;k<splits.length-1;k++){
      const x0=splits[k]+.015,x1=splits[k+1]-.015;
      if(!level&&k===2){
        part(OK,g,0,.5,DEP-.01,x1-x0,.8,.02);part(GR,g,0,.5,DEP,x1-x0-.02,.006,.003);
        part(OK,g,0,.9,DEP/2,x1-x0,.025,DEP);part(OK,g,0,1.93,DEP/2,x1-x0,.03,DEP);
        part(LT,g,0,1.905,DEP-.04,x1-x0-.04,.012,.02);
        fillShelf(g,x0,x1,1.945,.45,tint,thick);
        continue;
      }
      part(OK,g,(x0+x1)/2,.1,DEP/2,x1-x0,.02,DEP-.01);
      boards.forEach((yb,bi)=>{part(OK,g,(x0+x1)/2,yb-.011,DEP/2,x1-x0,.022,DEP-.01)});
      [.1,...boards].forEach((yb,bi)=>{if(yb>SH-.2)return;if(keep&&!keep.includes(bi))return;fillShelf(g,x0,x1,yb,.31,tint,thick)});
    }
  }

  /* wayfinding sign */
  function sign(si){const[c,x]=cnv(1024,160);x.fillStyle='#1e1611';x.fillRect(0,0,1024,160);
    x.fillStyle='#ffffff';x.font=`800 84px ${FONT}`;x.textBaseline='middle';x.fillText(pad(si+1),36,84);
    x.fillStyle=D[si].c;x.fillRect(178,64,36,36);
    x.fillStyle='#ffffff';x.font=`600 58px ${FONT}`;x.fillText(D[si].n,240,84);
    x.fillStyle='#9a9ea3';x.font=`500 30px ${FONT}`;x.textAlign='right';x.fillText('Level 0',990,84);
    return new THREE.MeshBasicMaterial({map:tx(c),toneMapped:false})}

  /* course covers atlas: 8 x 6 cells */
  const[AC,ax]=cnv(2048,2048);const CW=256,CH=2048/6;
  C.forEach(co=>drawCover(ax,(co.i%8)*CW,Math.floor(co.i/8)*CH,CW,CH,co));
  const atlas=tx(AC);
  const coverMat=M({map:atlas,roughness:.55});
  const pageMat=M({color:'#efe7d4',roughness:.9});
  const sideMat=D.map(s=>M({color:s.c,roughness:.6}));
  const BW=.22,BH=.3,BT=.024;
  const books=[],byCourse=[],bayG=[];
  const rods=new THREE.CylinderGeometry(.006,.006,1,6);

  D.forEach((s,b)=>{
    for(let l=0;l<3;l++){
      const g=new THREE.Group();dirv(b*STEP,g.position).multiplyScalar(RW);g.position.y=LV[l];g.rotation.y=-b*STEP;scene.add(g);g.updateMatrixWorld();(bayG[b]??=[])[l]=g;
      bayStructure(g,l,s.c);
      if(l)continue;
      /* backlit display niche with two steel ledges and six face-out course volumes */
      const pn=new THREE.Mesh(new THREE.PlaneGeometry(1.64,.94),mat.panel);pn.position.set(0,1.39,.016);g.add(pn);
      for(const ly of[1.0,1.46]){part(GR,g,0,ly-.008,.2,1.64,.016,.1);part(GR,g,0,ly+.012,.247,1.64,.04,.006)}
      C.filter(c=>c.s===b).forEach((co,j)=>{
        const geo=new THREE.BoxGeometry(BW,BH,BT);geo.translate(0,BH/2,0);
        const col0=co.i%8,row=Math.floor(co.i/8),p=1.5/2048;mapFace(geo,4,[col0/8+p,1-(row+1)/6+p,(col0+1)/8-p,1-row/6-p]);
        const mesh=new THREE.Mesh(geo,[sideMat[b],sideMat[b],pageMat,pageMat,coverMat,sideMat[b]]);
        const ly=j<3?1.46:1.0,bx=(j%3-1)*.52;
        mesh.position.set(bx,ly,.215);mesh.rotation.x=-.14;mesh.receiveShadow=true;
        mesh.userData={co,x:bx,y:ly,z:.215,p:0,h:0,rx:-.14};g.add(mesh);books.push(mesh);byCourse[co.i]=mesh;
      });
      /* hanging sign */
      const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.297),sign(b));sg.position.set(0,2.78,DEP+.06);g.add(sg);
      const back=new THREE.Mesh(new THREE.BoxGeometry(1.92,.31,.03),mat.graphite);back.position.set(0,2.78,DEP+.04);g.add(back);
      for(const rx of[-.8,.8]){const r=new THREE.Mesh(rods,mat.steel);r.scale.y=LV[1]-SLAB-2.93;r.position.set(rx,(2.93+LV[1]-SLAB)/2,DEP+.04);g.add(r)}
      /* linear lights in the gallery soffits */
      for(const L of[LV[1],LV[2]]){const lg=new THREE.Group();lg.position.copy(g.position);lg.position.y=L-SLAB-.012;lg.rotation.y=g.rotation.y;lg.updateMatrixWorld();part(LT,lg,0,0,.95,5.4,.02,.05)}
    }
  });
  /* ---------- live interior: study tables, chairs, students and their devices ---------- */
  const FURN=[],STEEL=[],ALU=[],BOOKS2=[],BOOKC=[],CUPS=[],CUPC=[],PAPER=[],SCR=[[],[],[],[],[]];
  const tm=new THREE.Matrix4(),tm2=new THREE.Matrix4();
  const rot=(arr,B,x,y,z,rx,ry,rz,sx,sy,sz)=>{e3.set(rx,ry,rz);q4.setFromEuler(e3);m4.compose(v3.set(x,y,z),q4,s3.set(sx,sy,sz)).premultiply(B);arr.push(...m4.elements)};
  const P=B=>({matrixWorld:B});
  const SKIN=['#8d5a3b','#a86f4c','#c48a62','#6e4630','#b97a52','#9a6544','#d3a27c'];
  const SHIRT=['#2f3b4c','#7a8a99','#e6e1d6','#3d5a45','#8a3b32','#d9c7a5','#1f2226','#5b6f8a','#b05a2c','#6b5b7a','#f2efe8','#45505c'];
  const PANTS=['#2a2f3a','#3b3f45','#1f2a3a','#6a6152','#22252a'];
  const HAIR=['#141110','#1d1814','#2a1f18','#3a2a1e'];
  const SCARF=['#3b4a5e','#6b3b46','#c9b89a','#2f3a33','#8a6f5a','#1f2226','#9aa3ad'];
  const SHOE=['#1d1f22','#e8e6e0','#5a4a3a','#2b2f36'];
  const pickc=a=>a[Math.floor(rnd()*a.length)];
  const PEOPLE=[];

  /* what is on their screens */
  const screenTex=k=>{const[c,x]=cnv(384,240);
    if(k===0){x.fillStyle='#1b1e23';x.fillRect(0,0,384,240);const cs=['#c678dd','#61afef','#98c379','#e5c07b','#abb2bf','#56b6c2'];
      for(let r=0;r<19;r++){x.fillStyle='#4b5260';x.fillRect(8,10+r*12,10,5);let px=30+[0,1,2,2,1,0,1,2,3,2,1,1,0,1,2,2,1,0,0][r]*14;const n=1+Math.floor(rnd()*4);for(let s=0;s<n;s++){const w=10+rnd()*48;x.fillStyle=cs[Math.floor(rnd()*cs.length)];x.fillRect(px,10+r*12,w,5);px+=w+6}}}
    else if(k===1){x.fillStyle='#f6f6f3';x.fillRect(0,0,384,240);x.fillStyle='#24466b';x.fillRect(0,0,384,30);x.fillStyle='#ffffff';x.fillRect(14,11,150,8);
      const nd=[[70,90],[150,70],[230,110],[120,160],[210,180],[300,150]];x.strokeStyle='#5b6f8a';x.lineWidth=2;for(const[a,b]of[[0,1],[1,2],[0,3],[3,4],[2,4],[2,5],[4,5]]){x.beginPath();x.moveTo(...nd[a]);x.lineTo(...nd[b]);x.stroke()}
      nd.forEach(([a,b],i)=>{x.fillStyle=i===2?'#b7832f':'#2f5d50';x.beginPath();x.arc(a,b,11,0,7);x.fill()});x.fillStyle='#9aa0a6';for(let r=0;r<3;r++)x.fillRect(14,206+r*10,200-r*50,4)}
    else if(k===2){x.fillStyle='#202326';x.fillRect(0,0,384,240);x.fillStyle='#e8e8e3';x.fillRect(12,12,250,170);x.strokeStyle='#1f3b78';x.lineWidth=2.5;
      for(let r=0;r<6;r++){x.beginPath();let px=24;x.moveTo(px,34+r*24);while(px<230){px+=6;x.lineTo(px,34+r*24+Math.sin(px*.4+r)*4)}x.stroke()}
      x.fillStyle='#4b5563';x.beginPath();x.arc(320,92,20,0,7);x.fill();x.fillRect(290,116,60,70);x.fillStyle='#3a3f46';x.fillRect(12,196,360,4);x.fillStyle='#e5484d';x.fillRect(12,196,140,4)}
    else if(k===3){x.fillStyle='#d9dbde';x.fillRect(0,0,384,240);x.fillStyle='#ffffff';x.fillRect(70,8,244,232);x.fillStyle='#22252a';x.fillRect(90,26,150,10);x.fillStyle='#8a9097';for(let r=0;r<14;r++)x.fillRect(90,50+r*12,(r%5===4?120:204)-rnd()*14,4)}
    else{x.fillStyle='#ffffff';x.fillRect(0,0,384,240);x.strokeStyle='#e3e5e8';x.lineWidth=1;for(let g=0;g<384;g+=24){x.beginPath();x.moveTo(g,0);x.lineTo(g,240);x.stroke()}for(let g=0;g<240;g+=24){x.beginPath();x.moveTo(0,g);x.lineTo(384,g);x.stroke()}
      x.strokeStyle='#22252a';x.lineWidth=2;x.beginPath();x.moveTo(30,20);x.lineTo(30,210);x.lineTo(370,210);x.stroke();x.strokeStyle='#2c5cff';x.lineWidth=3;x.beginPath();for(let px=30;px<370;px+=4){const y=200-Math.pow((px-30)/340,1.6)*150-Math.sin(px*.05)*10;px===30?x.moveTo(px,y):x.lineTo(px,y)}x.stroke()}
    return tx(c)};
  const scrMat=[0,1,2,3,4].map(k=>new THREE.MeshBasicMaterial({map:screenTex(k),color:'#e4e8ec',toneMapped:false}));
  const paperMat=M({roughness:.9,map:(()=>{const[c,x]=cnv(512,352);x.fillStyle='#f4f0e6';x.fillRect(0,0,512,352);
    x.fillStyle='rgba(0,0,0,.12)';x.fillRect(250,0,12,352);x.fillStyle='#bcc9dc';for(let y=40;y<352;y+=18){x.fillRect(14,y,230,1.5);x.fillRect(268,y,230,1.5)}
    x.strokeStyle='#26324a';x.lineWidth=1.6;for(let r=0;r<9;r++){x.beginPath();let px=22;x.moveTo(px,36+r*18);const end=60+rnd()*170;while(px<end){px+=5;x.lineTo(px,36+r*18-Math.abs(Math.sin(px*.7+r))*7)}x.stroke()}
    return tx(c)})()});
  const alu=M({color:'#c3c6ca',roughness:.35,metalness:.7});
  const plane=new THREE.PlaneGeometry(1,1),cupGeo=new THREE.CylinderGeometry(.038,.033,.1,16);

  function chair(B,empty){
    let C2=B;if(empty)C2=B.clone().multiply(tm.makeRotationY((rnd()-.5)*.6)).multiply(tm2.makeTranslation(0,0,-.08-rnd()*.14));
    part(FURN,P(C2),0,.45,-.03,.44,.035,.42);
    rot(GR,C2,0,.73,-.25,-.12,0,0,.42,.32,.025);
    for(const[lx,lz]of[[-.19,.15],[.19,.15],[-.19,-.21],[.19,-.21]])part(STEEL,P(C2),lx,.225,lz,.02,.45,.02);
  }
  function laptop(B,k,x=0,z=.52,yaw=0,closed=false){
    const L=B.clone().multiply(tm.makeTranslation(x,0,z)).multiply(tm2.makeRotationY(yaw));
    part(ALU,P(L),0,.7645,0,.31,.014,.215);
    if(closed){part(ALU,P(L),0,.775,0,.31,.006,.215);return}
    const a=.26,cy=.771+Math.cos(a)*.1025,cz=.105+Math.sin(a)*.1025;
    rot(ALU,L,0,cy,cz,a,0,0,.31,.205,.007);
    rot(SCR[k],L,0,cy+Math.sin(a)*.0045,cz-Math.cos(a)*.0045,a,Math.PI,0,.29,.183,1);
  }
  function extras(B){
    if(rnd()<.4){const cc=rnd()<.5?'#f1efea':'#b08a5f';rot(CUPS,B,(rnd()<.5?-1:1)*.27,.8075,.62,0,0,0,1,1,1);col.set(cc);CUPC.push(col.r,col.g,col.b)}
    if(rnd()<.3)rot(GR,B,-.3,.762,.38,0,.3+rnd()*.4,0,.072,.008,.15);
    if(rnd()<.25){const n=2+Math.floor(rnd()*2);for(let k=0;k<n;k++){rot(BOOKS2,B,.36,.7575+.016+k*.032,.72,0,(rnd()-.5)*.3,0,.17,.03,.24);col.set(pickc(cloth));BOOKC.push(col.r,col.g,col.b)}}
  }
  function student(B,act){
    const r=rnd();act=act||(r<.55?'type':r<.75?'write':r<.88?'lean':'scroll');
    const k=Math.floor(rnd()*5);
    if(act==='type'||act==='lean')laptop(B,k);
    else if(act==='write'){rot(PAPER,B,0,.7585,.47,-Math.PI/2,0,Math.PI,.42,.29,1);rot(GR,B,.12,.762,.43,0,.5,0,.14,.008,.008);if(rnd()<.5)laptop(B,0,.36,.66,-.5,true)}
    else{rot(GR,B,0,.86,.38,-2.2,0,0,.25,.18,.008);rot(SCR[3+Math.floor(rnd()*2)],B,0,.86+.81*.005,.38-.59*.005,-2.2,0,Math.PI,.235,.165,1)}
    extras(B);
    const shirt=pickc(SHIRT),skin=pickc(SKIN);
    PEOPLE.push({B,act,ph:rnd()*100,side:rnd()<.5?-1:1,s:.93+rnd()*.1,hj:rnd()<.28,skin,shirt,sleeve:rnd()<.5,pants:pickc(PANTS),hair:pickc(HAIR),scarf:pickc(SCARF),shoe:pickc(SHOE)});
  }
  /* long reading tables on the eight lines between the shelf bays */
  const occ=low?.5:.62;
  for(let k=0;k<N;k++){
    const tv=k*STEP+STEP/2,c3=dirv(tv,new THREE.Vector3()).multiplyScalar(3.3);
    const T=new THREE.Matrix4().makeTranslation(c3.x,0,c3.z).multiply(tm.makeRotationY(Math.PI/2-tv));
    part(FURN,P(T),0,.74,0,2.0,.035,.9);
    for(const lx of[-.85,.85]){part(GR,P(T),lx,.36,0,.05,.72,.74);part(STEEL,P(T),lx*.97,.96,0,.022,.4,.022)}
    part(GR,P(T),0,1.17,0,1.8,.03,.07);part(LT,P(T),0,1.153,0,1.7,.006,.035);
    for(const xs of[-.66,0,.66])for(const sd of[-1,1]){
      const B=T.clone().multiply(tm.makeTranslation(xs,0,sd*.79)).multiply(tm2.makeRotationY(sd>0?Math.PI:0));
      const on=rnd()<occ;chair(B,!on);if(on)student(B);
    }
  }
  /* study counters along the gallery glass */
  for(const[l,bays]of[[1,[0,2,5,7]],...(low?[]:[[2,[0,3,6]]])])for(const b of bays){
    const gm=bayG[b][l].matrixWorld;
    part(FURN,P(gm),0,.74,1.62,2.7,.035,.48);for(const lx of[-1.3,1.3])part(GR,P(gm),lx,.37,1.62,.03,.74,.42);
    for(const xs of[-.8,0,.8]){const B=gm.clone().multiply(tm.makeTranslation(xs,0,1.0));const on=rnd()<.72;chair(B,!on);if(on)student(B,rnd()<.7?'type':'write')}
  }
  /* the librarian at the desk */
  {const B=new THREE.Matrix4().makeTranslation(0,.2,.5);chair(B,false);student(B,'type');PEOPLE[PEOPLE.length-1].staff=true}

  /* people, as instanced body parts */
  const figMat=M({color:'#ffffff',roughness:.78});
  const nP=PEOPLE.length,nJ=PEOPLE.filter(p=>p.hj).length,nH=nP-nJ;
  const FG={torso:[new THREE.CapsuleGeometry(.15,.2,4,12),nP],head:[new THREE.SphereGeometry(.1,16,12),nP],
    hair:[new THREE.SphereGeometry(.106,16,10,0,Math.PI*2,0,Math.PI*.56),nH],hijab:[new THREE.SphereGeometry(.118,18,12,Math.PI/2+.75,Math.PI*2-1.5),nJ],
    drape:[new THREE.CylinderGeometry(.1,.2,.22,16,1,true),nJ],upper:[new THREE.CapsuleGeometry(.046,.17,3,8),nP*2],fore:[new THREE.CapsuleGeometry(.04,.18,3,8),nP*2],
    hand:[new THREE.BoxGeometry(.075,.1,.028),nP*2],thigh:[new THREE.CapsuleGeometry(.068,.3,3,8),nP*2],shin:[new THREE.CapsuleGeometry(.05,.34,3,8),nP*2],foot:[new THREE.BoxGeometry(.09,.07,.24),nP*2]};
  const IM={};for(const key in FG){const im=new THREE.InstancedMesh(FG[key][0],figMat,Math.max(1,FG[key][1]));im.count=FG[key][1];im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);IM[key]=im}
  const sc=(im,i,hex)=>im.setColorAt(i,col.set(hex));
  {let h=0,j=0;PEOPLE.forEach((p,i)=>{p.i=i;p.hi=p.hj?j++:h++;
    sc(IM.torso,i,p.shirt);sc(IM.head,i,p.skin);if(p.hj){sc(IM.hijab,p.hi,p.scarf);sc(IM.drape,p.hi,p.scarf)}else sc(IM.hair,p.hi,p.hair);
    for(let s=0;s<2;s++){sc(IM.upper,i*2+s,p.shirt);sc(IM.fore,i*2+s,p.sleeve?p.shirt:p.skin);sc(IM.hand,i*2+s,p.skin);sc(IM.thigh,i*2+s,p.pants);sc(IM.shin,i*2+s,p.pants);sc(IM.foot,i*2+s,p.shoe)}});
   for(const key in IM)if(IM[key].instanceColor)IM[key].instanceColor.needsUpdate=true}
  const UP=new THREE.Vector3(0,1,0),jP=new THREE.Vector3(),jC=new THREE.Vector3(),jH=new THREE.Vector3(),jS=new THREE.Vector3(),jE=new THREE.Vector3(),jW=new THREE.Vector3(),jT=new THREE.Vector3(),jD=new THREE.Vector3(),qh=new THREE.Quaternion(),eh=new THREE.Euler(0,0,0,'YXZ'),qI=new THREE.Quaternion();
  const setM=(im,i,B,p,q,sx,sy,sz)=>{m4.compose(p,q,s3.set(sx,sy,sz)).premultiply(B);im.setMatrixAt(i,m4)};
  const limb=(im,i,B,a,b,s)=>{jD.subVectors(b,a);const len=jD.length()||1;q4.setFromUnitVectors(UP,jD.multiplyScalar(1/len));v3.addVectors(a,b).multiplyScalar(.5);setM(im,i,B,v3,q4,s,s,s)};
  const ARMS={type:[[-.21,.77,.22,-.12,.8,.46],[.21,.77,.22,.12,.8,.46]],write:[[-.22,.77,.2,-.15,.795,.43],[.21,.77,.22,.05,.795,.42]],
    lean:[[-.21,.77,.22,-.12,.8,.46],[.14,.78,.36,.05,1.0,.24]],scroll:[[-.2,.76,.18,-.08,.83,.36],[.2,.76,.18,.08,.83,.36]]};
  const LOOK={type:.32,write:.55,lean:.18,scroll:.6};
  function pose(t,first){
    for(const p of PEOPLE){
      const s=p.s,B=p.B,ph=p.ph,i=p.i,lean=p.act==='lean'?.1:0;
      jP.set(0,.56,-.02).multiplyScalar(s);jC.set(0,.98+.006*Math.sin(t*1.7+ph),.07+lean).multiplyScalar(s);
      jD.subVectors(jC,jP).normalize();q4.setFromUnitVectors(UP,jD);v3.addVectors(jP,jC).multiplyScalar(.5);setM(IM.torso,i,B,v3,q4,1.12*s,s,.72*s);
      const gl=Math.max(0,Math.sin(t*.11+ph)-.92)*12.5;
      eh.set(LOOK[p.act]*(1-.65*gl)+.04*Math.sin(t*.37+ph*2),gl*.6*p.side+.05*Math.sin(t*.23+ph),0);qh.setFromEuler(eh);
      jH.set(0,.165,.03).multiplyScalar(s).add(jC);setM(IM.head,i,B,jH,qh,.92*s,1.1*s,s);
      if(p.hj){jT.set(0,.004,-.008).applyQuaternion(qh).multiplyScalar(s).add(jH);setM(IM.hijab,p.hi,B,jT,qh,s,1.08*s,1.02*s);jT.set(0,.04*s,-.005).add(jC);setM(IM.drape,p.hi,B,jT,qI,s,s,.8*s)}
      else{jT.set(0,.016,-.016).applyQuaternion(qh).multiplyScalar(s).add(jH);setM(IM.hair,p.hi,B,jT,qh,.95*s,1.05*s,1.02*s)}
      const burst=Math.sin(t*.9+ph)>-.3;
      for(let k=0;k<2;k++){
        const a=ARMS[p.act][k],sg=k?1:-1;
        jS.set(sg*.18,-.03,-.01).multiplyScalar(s).add(jC);jE.set(a[0],a[1],a[2]).multiplyScalar(s);jW.set(a[3],a[4],a[5]);
        if(p.act==='type'&&burst)jW.y+=.006*Math.max(0,Math.sin(t*17+ph*5+k*1.6));
        if(p.act==='write'&&k){jW.x+=.012*Math.sin(t*5+ph);jW.z+=.008*Math.cos(t*5+ph)}
        if(p.act==='scroll')jW.y+=.004*Math.sin(t*.8+ph);
        jW.multiplyScalar(s);
        limb(IM.upper,i*2+k,B,jS,jE,s);limb(IM.fore,i*2+k,B,jE,jW,s);
        jT.copy(jD).multiplyScalar(.05*s).add(jW);setM(IM.hand,i*2+k,B,jT,q4,s,s,s);
        if(first){jS.set(sg*.1,.5,0).multiplyScalar(s);jE.set(sg*.11,.5,.42).multiplyScalar(s);limb(IM.thigh,i*2+k,B,jS,jE,s);
          jS.set(sg*.11,.49,.43).multiplyScalar(s);jE.set(sg*.11,.09,.45).multiplyScalar(s);limb(IM.shin,i*2+k,B,jS,jE,s);
          jT.set(sg*.11,.035,.52).multiplyScalar(s);setM(IM.foot,i*2+k,B,jT,qI,s,s,s)}
      }
    }
    for(const key of first?Object.keys(IM):['torso','head','hair','hijab','drape','upper','fore','hand'])IM[key].instanceMatrix.needsUpdate=true;
  }
  pose(0,true);
  const inst=(arr,geo,m,cast,cols)=>{const n=arr.length/16;if(!n)return null;const im=new THREE.InstancedMesh(geo,m,n);im.instanceMatrix.array.set(arr);im.instanceMatrix.needsUpdate=true;im.receiveShadow=true;im.castShadow=!!cast;
    if(cols){for(let i=0;i<n;i++)im.setColorAt(i,col.setRGB(cols[i*3],cols[i*3+1],cols[i*3+2]));im.instanceColor.needsUpdate=true}im.computeBoundingSphere();scene.add(im);return im};
  const unitBox=new THREE.BoxGeometry(1,1,1);
  inst(OK,unitBox,mat.oak,false);inst(GR,unitBox,mat.graphite,false);inst(LT,unitBox,mat.light,false);
  const IMS={},booksMat=M({color:'#ffffff',roughness:.7});
  IMS.furn=inst(FURN,unitBox,mat.oak,true);IMS.steel=inst(STEEL,unitBox,mat.steel,false);inst(ALU,unitBox,alu,true);inst(PAPER,plane,paperMat,false);
  SCR.forEach((a,k)=>inst(a,plane,scrMat[k],false));IMS.books=inst(BOOKS2,unitBox,booksMat,true,BOOKC);inst(CUPS,cupGeo,M({color:'#ffffff',roughness:.5}),true,CUPC);
  [0,1].forEach(b=>{const im=inst(BK[b],spineGeo(!b),spineMat,false);for(let i=0;i<BC[b].length/3;i++)im.setColorAt(i,col.setRGB(BC[b][i*3],BC[b][i*3+1],BC[b][i*3+2]));im.instanceColor.needsUpdate=true});
  atlas.needsUpdate=true;
  /* ---------- detailed people: Microsoft Rocketbox avatars (MIT licence), posed and animated in code ---------- */
  let crowd=null;
  async function loadCrowd(){
    const[{GLTFLoader},SU]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/utils/SkeletonUtils.js')]);
    const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
    const AX=V(1,0,0),AY=V(0,1,0),AZ=V(0,0,1);
    const _q=Q(),_q2=Q(),_q3=Q(),_v=V(),_v2=V(),_v3=V(),_v4=V(),_s=V(),_cq=Q();
    const NAMES={pel:'Bip01_Pelvis',sp:'Bip01_Spine',sp1:'Bip01_Spine1',sp2:'Bip01_Spine2',nk:'Bip01_Neck',hd:'Bip01_Head'};
    for(const s of'LR'){for(const[k,n]of[['cl','Clavicle'],['ua','UpperArm'],['fa','Forearm'],['h','Hand'],['th','Thigh'],['ca','Calf'],['ft','Foot'],['to','Toe0']])NAMES[s+k]=`Bip01_${s}_${n}`;
      for(let f=0;f<5;f++)for(let j=0;j<3;j++)NAMES[s+'f'+f+j]=`Bip01_${s}_Finger${f}${j||''}`}
    const BYNAME={};for(const k in NAMES)BYNAME[NAMES[k]]=k;

    /* the ten people: 0-3, 5-7 study; 4, 8, 9 work here */
    const STUD=[0,1,2,3,5,6,7],ids=low?[0,1,2,4,5,6,8,9]:[0,1,2,3,4,5,6,7,8,9];
    const gl=new GLTFLoader(),tl=new THREE.TextureLoader(),TPL={};
    /* each model ships as a small JS module holding the GLB as base64, so the page needs no extra file types */
    const glb=i=>gl.loadAsync(`people/p${i}.glb`);
    await Promise.all(ids.map(async i=>{
      const[g,tex]=await Promise.all([glb(i),tl.loadAsync(`people/p${i}.webp`)]);
      tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
      const m=new THREE.MeshStandardMaterial({map:tex,roughness:.82,metalness:0,alphaTest:.5,side:THREE.DoubleSide});
      g.scene.traverse(o=>{if(o.isMesh)o.material=m});TPL[i]=g.scene}));

    function make(i,scale){
      const av=SU.clone(TPL[i]),w=new THREE.Group();w.add(av);w.scale.setScalar(.01*scale);
      const b={};av.traverse(o=>{if(o.isBone&&BYNAME[o.name])b[BYNAME[o.name]]=o;if(o.isSkinnedMesh){o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false}});
      w.updateMatrixWorld(true);const p={w,av,b,ch:[],ph:rnd()*100,side:rnd()<.5?-1:1,upL:{}};
      for(const s of'LR'){relQ(b[s+'h'],_q2);p.upL[s]=AY.clone().applyQuaternion(_q2.invert())}
      return p}
    /* while posing, the wrapper has no parent, so world space is the person's own frame in metres */
    const wp=(bone,out)=>out.setFromMatrixPosition(bone.matrixWorld);
    const relQ=(o,out)=>{o.matrixWorld.decompose(_v4,out,_s);return out};
    function rotW(bone,q){relQ(bone.parent,_q2);_q3.copy(_q2).invert().multiply(q).multiply(_q2);bone.quaternion.premultiply(_q3);bone.updateMatrixWorld(true)}
    const rotAx=(bone,axis,a)=>rotW(bone,_q.setFromAxisAngle(axis,a));
    function aimDir(bone,child,dir){wp(bone,_v);wp(child,_v2).sub(_v).normalize();_q.setFromUnitVectors(_v2,_v3.copy(dir).normalize());rotW(bone,_q)}
    function aimAt(bone,child,t){wp(bone,_v);aimDir(bone,child,_v3.copy(t).sub(_v))}
    function roll(p,s,up){const bone=p.b[s+'h'],child=p.b[s+'f20'];
      wp(bone,_v);const ax=wp(child,V()).sub(_v).normalize();relQ(bone,_q2);const cur=V().copy(p.upL[s]).applyQuaternion(_q2);
      const a=cur.addScaledVector(ax,-cur.dot(ax)).normalize(),t=V().copy(up).addScaledVector(ax,-up.dot(ax)).normalize();
      let ang=Math.acos(Math.max(-1,Math.min(1,a.dot(t))));if(V().crossVectors(a,t).dot(ax)<0)ang=-ang;rotAx(bone,ax,ang)}
    function ik(p,s,arm,target,pole){
      const a=p.b[s+(arm?'ua':'th')],e=p.b[s+(arm?'fa':'ca')],h=p.b[s+(arm?'h':'ft')];
      const S=wp(a,V()),la=S.distanceTo(wp(e,V())),lb=wp(e,V()).distanceTo(wp(h,V()));
      const d=Math.min(S.distanceTo(target),(la+lb)*.995),n=V().copy(target).sub(S).normalize(),x=(la*la-lb*lb+d*d)/(2*d),hh=Math.sqrt(Math.max(0,la*la-x*x));
      const pp=V().copy(pole).addScaledVector(n,-pole.dot(n)).normalize();
      aimAt(a,e,V().copy(S).addScaledVector(n,x).addScaledVector(pp,hh));aimAt(e,h,V().copy(S).addScaledVector(n,d))}
    function hand(p,s,fwd,up,c,th=.15){aimDir(p.b[s+'h'],p.b[s+'f20'],fwd);roll(p,s,up);
      for(let f=1;f<5;f++)for(let j=0;j<3;j++){const bn=p.b[s+'f'+f+j];if(bn)rotAx(bn,V(0,0,1).applyQuaternion(relQ(bn,Q())),c*(1+f*.06)*(j?1.1:.8))}
      const t=p.b[s+'f00'];if(t)rotAx(t,V(0,1,0).applyQuaternion(relQ(t,Q())),(s==='L'?-1:1)*th)}
    const armTo=(p,s,t,c=.2,fwd,up)=>{const sg=s==='L'?1:-1;ik(p,s,1,t,V(sg*.6,-.35,-.7));hand(p,s,fwd||V(-sg*.15,-.05,1),up||AY,c)};
    /* animation channels: small turns about a bone's own axes, set every frame on top of the pose */
    function chan(p,key,axisW){const bn=p.b[key];relQ(bn,_q2);const c={bn,base:bn.quaternion.clone(),ax:V().copy(axisW).applyQuaternion(_q2.invert()).normalize(),v:0};p.ch.push(c);return c}
    function applyCh(p){for(const c of p.ch){c.bn.quaternion.copy(c.base);if(c.v)c.bn.quaternion.multiply(_cq.setFromAxisAngle(c.ax,c.v))}}
    const KEYS=['sp','sp1','sp2','nk','hd','Lcl','Lua','Lfa','Lh','Rcl','Rua','Rfa','Rh'];
    const snap=p=>KEYS.map(k=>p.b[k].quaternion.clone());
    const put=(p,S)=>{KEYS.forEach((k,i)=>p.b[k].quaternion.copy(S[i]));p.w.updateMatrixWorld(true)};
    const blend=(p,A,B,t)=>KEYS.forEach((k,i)=>p.b[k].quaternion.slerpQuaternions(A[i],B[i],t));
    function place(p,B){B.decompose(p.w.position,p.w.quaternion,_s);scene.add(p.w);p.w.updateMatrixWorld(true)}
    /* a book that sits in a hand */
    const bookGeo=new THREE.BoxGeometry(2.6,23,16);bookGeo.translate(0,0,0);
    function holdBook(p,s,color){const h=p.b[s+'h'],f=p.b[s+'f20'].position.clone().normalize(),u=p.upL[s].clone();
      const side=V().crossVectors(u,f).normalize();u.crossVectors(f,side).normalize();const m=new THREE.Mesh(bookGeo,M({color,roughness:.7}));m.castShadow=!low;
      m.matrix.makeBasis(u,f,side).setPosition(V().copy(f).multiplyScalar(7).addScaledVector(u,-4));m.matrixAutoUpdate=false;h.add(m);return m}

    /* poses */
    function stand(p){for(const s of'LR'){const sg=s==='L'?1:-1,S=wp(p.b[s+'ua'],V());ik(p,s,1,V(S.x+sg*.02,S.y-.55,S.z+.06),V(sg*.3,0,-1));hand(p,s,V(sg*.08,-1,.12),V(sg,0,0),.22,.2)}}
    function sit(p,act){
      const pel=p.b.pel,k=1/p.w.scale.x;p.av.position.y+=(.505-wp(pel,_v).y)*k;p.av.position.z+=(.03-_v.z)*k;p.w.updateMatrixWorld(true);
      rotAx(p.b.sp,AX,act==='lean'?.3:act==='write'?.24:.18);rotAx(p.b.sp1,AX,.04);
      const look={type:.38,write:.55,lean:.2,scroll:.55,read:.5}[act]??.4;rotAx(p.b.nk,AX,look*.4);rotAx(p.b.hd,AX,look*.6);
      for(const s of'LR'){const sg=s==='L'?1:-1;aimDir(p.b[s+'th'],p.b[s+'ca'],V(sg*.12,-.05,1));
        const kn=wp(p.b[s+'ca'],V());aimAt(p.b[s+'ca'],p.b[s+'ft'],V(kn.x+sg*.01,.085,kn.z+.07));aimDir(p.b[s+'ft'],p.b[s+'to'],V(sg*.15,-.72,1))}
      if(act==='scroll'){for(const s of'LR'){const sg=s==='L'?1:-1;ik(p,s,1,V(sg*.07,.87,.33),V(sg*.6,-.35,-.7));hand(p,s,V(-sg*.5,.35,.6),V(sg*.6,-.6,-.4),.35,.4)}}
      else if(act==='lean'){armTo(p,'L',V(.15,.8,.4),.14);ik(p,'R',1,V(-.06,1.0,.24),V(-.6,-.35,-.7));hand(p,'R',V(.1,.9,.2),V(.2,0,1),.5,.3)}
      else if(act==='write'){armTo(p,'L',V(.18,.795,.36),.14);armTo(p,'R',V(-.07,.795,.38),.5)}
      else{armTo(p,'L',V(.13,.805,.4),.14);armTo(p,'R',V(-.13,.805,.4),.14)}
    }
    const people=[],ticks=[];

    /* everyone already seated at the tables and counters */
    const order=STUD.filter(i=>TPL[i]);let oi=0;
    for(const s of PEOPLE){
      const i=s.staff?4:order[oi++%order.length];
      const p=make(i,s.staff?1:.95+rnd()*.06);sit(p,s.act);
      const c={sp:chan(p,'sp1',AX),ny:chan(p,'hd',AY),hp:chan(p,'hd',AX),hr:chan(p,'hd',AZ),lh:chan(p,'Lh',AX),rh:chan(p,'Rh',AX),rf:chan(p,'Rfa',AY)};
      place(p,s.B);people.push(p);
      ticks.push({p,f:t=>{const ph=p.ph;c.sp.v=.012*Math.sin(t*1.6+ph);const g=Math.max(0,Math.sin(t*.11+ph)-.92)*12.5;
        c.ny.v=g*.5*p.side+.05*Math.sin(t*.23+ph);c.hp.v=-g*.22+.035*Math.sin(t*.37+ph*2);c.hr.v=.03*Math.sin(t*.19+ph);
        const burst=Math.sin(t*.9+ph)>-.3;
        if(s.act==='type'){c.lh.v=burst?.08*Math.max(0,Math.sin(t*16+ph*5)):0;c.rh.v=burst?.08*Math.max(0,Math.sin(t*15+ph*3+1.6)):0}
        else if(s.act==='write'){c.rh.v=.07*Math.sin(t*5+ph);c.rf.v=.05*Math.cos(t*5+ph)}
        else if(s.act==='scroll'){c.rh.v=.06*Math.max(0,Math.sin(t*1.3+ph))}
        else c.rf.v=.03*Math.sin(t*.5+ph);
        applyCh(p)}})}

    /* staff at the information desk, helping a student */
    if(TPL[9]){const p=make(9,1.01);stand(p);rotAx(p.b.sp,AY,-.25);
      armTo(p,'L',V(.24,.975,.42),.2,V(0,-.1,1),AY);ik(p,'R',1,V(-.24,1.08,.3),V(-.6,-.5,-.4));hand(p,'R',V(.2,.4,1),V(0,.4,-.6).normalize(),.3);
      const c={ua:chan(p,'Rua',AX),fa:chan(p,'Rfa',AY),h:chan(p,'Rh',AZ),hp:chan(p,'hd',AX),ny:chan(p,'hd',AY),sp:chan(p,'sp1',AY)};
      place(p,new THREE.Matrix4().makeTranslation(-.62,0,.6).multiply(tm.makeRotationY(.12)));people.push(p);
      ticks.push({p,f:t=>{const ph=p.ph,talk=Math.max(0,Math.sin(t*.7));c.ua.v=-.12*talk*Math.sin(t*2.1);c.fa.v=.25*talk*Math.sin(t*3.3+1);c.h.v=.2*talk*Math.sin(t*2.7);
        c.hp.v=.06*Math.sin(t*1.9)*(1-talk)+.02;c.ny.v=.08*Math.sin(t*.4+ph);c.sp.v=.04*Math.sin(t*.6);applyCh(p)}})}
    {const i=TPL[3]?3:1,p=make(i,.97);stand(p);rotAx(p.b.hd,AX,.1);
      for(const s of'LR'){const sg=s==='L'?1:-1;ik(p,s,1,V(sg*.1,1.06,.3),V(sg*.7,-.6,-.2));hand(p,s,V(-sg*.4,.5,.75),V(-sg,.2,0),.25,.4)}
      holdBook(p,'L','#24466b');
      const c={hp:chan(p,'hd',AX),ny:chan(p,'hd',AY),sp:chan(p,'sp',AY)};
      place(p,new THREE.Matrix4().makeTranslation(-.48,0,1.98).multiply(tm.makeRotationY(Math.PI-.1)));people.push(p);
      ticks.push({p,f:t=>{const ph=p.ph;c.hp.v=.08*Math.max(0,Math.sin(t*1.3+2))*(Math.sin(t*.7)<0?1:.2);c.ny.v=.05*Math.sin(t*.3+ph);c.sp.v=.03*Math.sin(t*.5);applyCh(p)}})}

    /* re-shelving returns from a trolley, ground floor, bay 2 */
    if(TPL[8]){const g=bayG[1][0].matrixWorld,p=make(8,1.0);stand(p);const A0=snap(p);
      /* the trolley */
      const T=g.clone().multiply(tm.makeTranslation(2.5,0,DEP+.72));
      part(FURN,P(T),0,.5,0,.8,.03,.42);part(FURN,P(T),0,.82,0,.8,.03,.42);for(const lx of[-.38,.38])part(STEEL,P(T),lx,.45,0,.025,.9,.4);
      for(let k=0;k<9;k++){rot(BOOKS2,T,-.33+k*.08,.835+.12,(rnd()-.5)*.1,0,0,(rnd()-.5)*.25,.045,.24,.17);col.set(pickc(cloth));BOOKC.push(col.r,col.g,col.b)}
      /* pose A: turned to the trolley, taking a book. pose B: reaching up to the shelf */
      rotAx(p.b.sp,AY,-.55);rotAx(p.b.sp1,AY,-.25);rotAx(p.b.sp,AX,.18);armTo(p,'R',V(-.55,1.0,-.18),.35,V(-.6,-.5,.2),V(0,.2,1));armTo(p,'L',V(-.22,.98,.12),.3,V(-.6,-.3,.6),AY);rotAx(p.b.hd,AX,.35);const A=snap(p);
      put(p,A0);rotAx(p.b.sp,AX,-.04);armTo(p,'R',V(-.08,1.56,.36),.25,V(0,.4,1),V(0,1,-.3));armTo(p,'L',V(.18,1.1,.25),.3,V(-.4,.2,1),V(.5,.6,0));rotAx(p.b.hd,AX,-.22);const B=snap(p);
      put(p,A);holdBook(p,'R','#7b2f45');
      place(p,g.clone().multiply(tm.makeTranslation(1.55,0,DEP+.46)).multiply(tm2.makeRotationY(Math.PI)));people.push(p);
      ticks.push({p,f:t=>{const u=(t*.16+p.ph)%1,e=u<.4?0:u<.55?(u-.4)/.15:u<.85?1:1-(u-.85)/.15;blend(p,A,B,e*e*(3-2*e))}})}

    /* a student pulling a book, then reading it where she stands, bay 8 */
    {const i=0,g=bayG[7][0].matrixWorld,p=make(i,.96);stand(p);const A0=snap(p);
      rotAx(p.b.sp,AX,-.03);armTo(p,'L',V(.1,1.32,.33),.4,V(0,.15,1),V(1,.2,0));armTo(p,'R',V(-.2,.9,.12),.25);rotAx(p.b.hd,AX,-.08);const A=snap(p);
      put(p,A0);rotAx(p.b.sp,AX,.06);for(const s of'LR'){const sg=s==='L'?1:-1;ik(p,s,1,V(sg*.11,1.08,.3),V(sg*.7,-.6,-.2));hand(p,s,V(-sg*.4,.5,.75),V(-sg,.2,0),.25,.4)}
      rotAx(p.b.nk,AX,.25);rotAx(p.b.hd,AX,.3);const B=snap(p);put(p,A);holdBook(p,'L','#2f5d50');
      place(p,g.clone().multiply(tm.makeTranslation(-2.42,0,DEP+.44)).multiply(tm2.makeRotationY(Math.PI)));people.push(p);
      ticks.push({p,f:t=>{const u=(t*.09+p.ph)%1,e=u<.2?0:u<.3?(u-.2)/.1:u<.92?1:1-(u-.92)/.08;blend(p,A,B,e*e*(3-2*e))}})}

    /* someone leaning on the gallery rail, looking down into the atrium */
    if(!low&&TPL[7]){const g=bayG[7][1].matrixWorld,p=make(7,1.0);stand(p);rotAx(p.b.sp,AX,.34);rotAx(p.b.sp1,AX,.1);
      for(const s of'LR'){const sg=s==='L'?1:-1;ik(p,s,1,V(sg*.2,1.09,.36),V(sg*.8,-.4,-.2));hand(p,s,V(-sg*.7,-.2,.7),AY,.35)}
      rotAx(p.b.nk,AX,.2);rotAx(p.b.hd,AX,.25);const c={ny:chan(p,'hd',AY),hp:chan(p,'hd',AX)};
      place(p,g.clone().multiply(tm.makeTranslation(2.15,0,8-6.24)));people.push(p);
      ticks.push({p,f:t=>{c.ny.v=.35*Math.sin(t*.13+1)+.1*Math.sin(t*.41);c.hp.v=.08*Math.sin(t*.21);applyCh(p)}})}

    /* people walking round the atrium */
    const walkers=[];
    for(const[k,i]of(low?[[0,5],[1,1]]:[[0,5],[1,1],[2,6]]).filter(([,i])=>TPL[i])){
      const p=make(i,.97+rnd()*.05);stand(p);for(const s of'LR')rotAx(p.b[s+'fa'],AX,-.22);
      if(k===1){ik(p,'R',1,V(-.1,1.05,.16),V(-.8,-.5,-.3));hand(p,'R',V(.7,.3,.5),V(-.3,.2,.9).normalize(),.3);holdBook(p,'R','#b7832f')}
      const y0=p.av.position.y;
      const c={lt:chan(p,'Lth',AX),rt:chan(p,'Rth',AX),lc:chan(p,'Lca',AX),rc:chan(p,'Rca',AX),lf:chan(p,'Lft',AX),rf:chan(p,'Rft',AX),
        la:chan(p,'Lua',AX),ra:k===1?null:chan(p,'Rua',AX),pv:chan(p,'pel',AY),sp:chan(p,'sp1',AY),hd:chan(p,'hd',AY)};
      scene.add(p.w);people.push(p);
      const dir=k===1?-1:1,r=k===2?5.05:5.4,sp=(k===2?1.05:.95)/r,a0=k*2.3+1;
      walkers.push({p,tick(t){
        const a=a0+dir*sp*t,x=Math.sin(a)*r,z=-Math.cos(a)*r;
        p.w.position.set(x,0,z);p.w.rotation.set(0,Math.PI/2-a+(dir<0?Math.PI:0),0);
        p.w.visible=cam.position.distanceToSquared(p.w.position)>1.1;
        const ph=sp*t*r/1.36*Math.PI*2+k;
        for(const[th,ca,ft,o]of[[c.lt,c.lc,c.lf,0],[c.rt,c.rc,c.rf,Math.PI]]){const q=ph+o,sw=Math.cos(q);
          th.v=-.36*Math.sin(q);ca.v=.1+.85*Math.max(0,sw)**1.6;ft.v=-.22*Math.max(0,sw)+.12*Math.max(0,-Math.sin(q))}
        c.la.v=.28*Math.sin(ph);if(c.ra)c.ra.v=-.28*Math.sin(ph);c.pv.v=.07*Math.sin(ph);c.sp.v=-.06*Math.sin(ph);c.hd.v=.04*Math.sin(t*.3+k);
        p.av.position.y=y0+1.6*Math.abs(Math.cos(ph));applyCh(p)}});
    }

    /* trolley and books joined the instanced furniture late, so rebuild those two batches */
    for(const[arr,geo,m,cast,cols,key]of[[FURN,unitBox,mat.oak,true,null,'furn'],[STEEL,unitBox,mat.steel,false,null,'steel'],[BOOKS2,unitBox,booksMat,true,BOOKC,'books']]){
      if(IMS[key])scene.remove(IMS[key]);IMS[key]=inst(arr,geo,m,cast,cols)}
    for(const k in IM)IM[k].visible=false;
    for(const p of people)p.w.updateMatrixWorld(true);
    let fr=0;const _wp=new THREE.Vector3();
    return{tick(t){fr++;ticks.forEach((k,i)=>{if((fr+i)%3===0||k.p.w.getWorldPosition(_wp).distanceToSquared(cam.position)<81)k.f(t)});for(const w of walkers)w.tick(t)},walkers,count:people.length};
  }

  /* state */
  let W=1,Hh=1,state='hero',bayPos=0,sel=null,hov=null,px=0,py=0,visible=true,dragging=false,body2=0;
  const cp=new THREE.Vector3(),cl=new THREE.Vector3(),tp=new THREE.Vector3(),tl=new THREE.Vector3(),dv=new THREE.Vector3(),rv=new THREE.Vector3(),bp=new THREE.Vector3(),fw=new THREE.Vector3();
  const curBay=()=>((Math.round(bayPos)%N)+N)%N;
  function size(){extSize();W=stage.clientWidth;Hh=stage.clientHeight;renderer.setPixelRatio(prNow());renderer.setSize(W,Hh,false);cam.aspect=W/Hh;cam.fov=cam.aspect<1?60:46;cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(size);ro.observe(stage);size();
  /* ---- scroll-driven walk ----
     0..1 entrance, 1..1+N one segment per subject bay (settle, a course slides out, turn to the next bay),
     N+1..N+2 How it works from the gallery, N+2..N+3 sign-up from high in the atrium */
  const S=EXT+N+3;
  const FEAT=D.map((_,si)=>byCourse[C.filter(c=>c.s===si)[1].i]);
  let sp=0,spT=0,pickAt=0,lastBay=-1,lastRev=-1;
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),cl01=x=>x<0?0:x>1?1:x;
  const ph=new THREE.Vector3(),lh=new THREE.Vector3(),pa=new THREE.Vector3(),la=new THREE.Vector3();
  function readScroll(){const max=document.documentElement.scrollHeight-innerHeight;spT=max>0?cl01(scrollY/max)*S:0;if(reduce)sp=spT;
    if(state==='book'&&Math.abs(spT-pickAt)>.18)unpick(true)}
  addEventListener('scroll',readScroll,{passive:true});addEventListener('resize',readScroll);
  function scrollToSeg(x,smooth=true){const max=document.documentElement.scrollHeight-innerHeight;scrollTo({top:Math.round(cl01(x/S)*max),behavior:smooth&&!reduce?'smooth':'auto'})}
  function poseBrowse(t,P,L){const a=cam.aspect,tv=Math.tan(cam.fov*Math.PI/360),th=tv*a;dirv(t,dv);
    const dist=Math.min(4.6,Math.max(1.9,(a<1?.95:1.55)/th,1.0/tv));P.copy(dv).multiplyScalar(FRONT-dist);P.y=1.52;L.copy(dv).multiplyScalar(FRONT);L.y=1.36}
  function poseHero(t,P,L){const a=cam.aspect;dirv(t,dv);rightv(t,rv);const back=a<1?5.3:4.6;P.copy(dv).multiplyScalar(-back);P.y=1.62;
    L.copy(dv).multiplyScalar(FRONT);if(a<1){L.y=.6+py*.2}else{L.y=3.4+py*.35;L.addScaledVector(rv,-2.1)}L.addScaledVector(rv,px*.6)}
  function poseBook(m,P,L,t){const a=cam.aspect,tv=Math.tan(cam.fov*Math.PI/360);dirv(t,dv);rightv(t,rv);
    m.getWorldPosition(bp);bp.y+=BH*.5;const dist=a<1?1.25:.9;L.copy(bp);P.copy(bp).addScaledVector(dv,-dist);P.y+=.06;
    if(W>760){P.addScaledVector(rv,.3);L.addScaledVector(rv,.3)}else{L.y-=dist*tv*.45;P.y-=dist*tv*.2}}
  function poseHow(t,P,L){dirv(t,dv);rightv(t,rv);P.copy(dv).multiplyScalar(-(cam.aspect<1?5.6:5.2));P.y=LV[1]+1.62;P.addScaledVector(rv,cam.aspect<1?0:-1.2);
    L.copy(dv).multiplyScalar(1.4);L.y=.55;L.addScaledVector(rv,cam.aspect<1?0:-1.6)}
  function poseTop(t,P,L){dirv(t,dv);P.copy(dv).multiplyScalar(-(cam.aspect<1?3.2:4.4));P.y=LV[2]+.9;L.set(0,.4,0).addScaledVector(dv,.5)}
  const segBay=x=>{const i=Math.min(N-1,Math.floor(x-1)),u=x-1-i;return{i,u,b:i+(i<N-1?ease((u-.74)/.26):0),r:ease((u-.14)/.18)*(1-ease((u-.58)/.16))}};
  let rev=0,revBay=0,stage2='hero';
  function targets(){
    const x=Math.max(0,sp-EXT);rev=0;
    if(state==='book'&&sel){const t=bayPos*STEP;poseBook(sel,tp,tl,t);stage2='book';return}
    if(x<1){const e=ease(x);poseHero(0,ph,lh);poseBrowse(0,pa,la);tp.lerpVectors(ph,pa,e);tl.lerpVectors(lh,la,e);bayPos=0;stage2=x<.45?'hero':'bays';return}
    if(x<N+1){const g=segBay(x);bayPos=g.b;revBay=g.i;rev=g.r;const t=g.b*STEP;poseBrowse(t,tp,tl);
      if(g.r>0){poseBook(FEAT[g.i],pa,la,g.i*STEP);tp.lerp(pa,g.r*.85);tl.lerp(la,g.r*.85)}stage2='bays';return}
    const tB=(N-1)*STEP;
    if(x<N+2){const e=ease((x-(N+1))/.6);poseBrowse(tB,pa,la);poseHow(tB,ph,lh);tp.lerpVectors(pa,ph,e);tl.lerpVectors(la,lh,e);bayPos=N-1;stage2='how';return}
    const e=ease((x-(N+2))/.6);poseHow(tB,pa,la);poseTop(tB,ph,lh);tp.lerpVectors(pa,ph,e);tl.lerpVectors(la,lh,e);bayPos=N-1;stage2='join'}
  /* overlays follow the scroll position */
  const fade=(el,o)=>{o=Math.round(o*100)/100;if(el._o===o)return;el._o=o;el.style.opacity=o;el.style.visibility=o<.02?'hidden':'visible';el.style.pointerEvents=o<.5?'none':'auto'};
  const hero=$('hero'),how=$('how'),join=$('join'),rvl=$('reveal');
  const chapEl=$('chap'),flash=$('flash');let lastChap='';
  function overlays(){const x=sp-EXT;
    fade(wheelEl,sp>.42&&sp<EXT-.25?1:0);
    fade(hero,1-cl01(sp/.4));hero.style.transform=`translateY(${-cl01(sp/.4)*24}px)`;
    fade(flash,sp<EXT?ease((sp-(EXT-.26))/.26):1-cl01((sp-EXT)/.16));
    const ch=sp<.35?'':sp<1.05?'07:40 · Leaving home':sp<3.3?'On the road to North Campus':sp<4.05?'Stacks Library, North Campus':sp<EXT?'Walking in':x<.7?'Level 0 · Main atrium':'';
    if(ch!==lastChap){lastChap=ch;if(ch)chapEl.querySelector('span').textContent=ch}fade(chapEl,ch?1:0);
    const inBays=x>.7&&x<N+1.1&&state!=='book';body.classList.toggle('browsing',inBays);
    fade(rvl,state==='book'?0:cl01(rev*1.6-.3));
    if(rev>.2&&revBay!==lastRev){lastRev=revBay;const co=FEAT[revBay].userData.co,sd=D[co.s];$('rdot').style.background=sd.c;$('rsub').textContent=`Shelf ${pad(co.s+1)} · ${sd.n}`;
      $('rt').textContent=co.t;$('rd').textContent=co.d;$('rl').textContent=co.les;$('rh').textContent=co.hrs;$('rv').textContent=co.lvl}
    fade(how,cl01((x-(N+1.3))/.25)*(1-cl01((x-(N+1.85))/.2)));
    fade(join,cl01((x-(N+2.4))/.3));
    const cb=curBay(),cur=sp<3.3?-3:sp<EXT?-2:x<.7?-1:x<N+1?cb:x<N+2?N:N+1;
    if(cur!==lastBay){lastBay=cur;syncChips();for(const el of $('rail').children)el.setAttribute('aria-current',+el.dataset.k===cur?'true':'false')}}
  function syncChips(){const b=curBay(),box=$('chips');for(const el of box.children){const on=+el.dataset.b===b&&sp-EXT>.7&&sp-EXT<N+1;el.setAttribute('aria-current',on?'true':'false');if(on)box.scrollTo({left:el.offsetLeft-box.clientWidth/2+el.clientWidth/2,behavior:reduce?'auto':'smooth'})}}
  function setState(s2){state=s2;overlays()}
  const bayMid=i=>EXT+1+i+.42;
  function goBay(i){i=Math.max(0,Math.min(N-1,i));if(state==='book')unpick(true);scrollToSeg(bayMid(i))}
  function pick(i){const b=byCourse[i];if(!b)return;const s2=b.userData.co.s;if(Math.abs(spT-bayMid(s2))>.6)scrollToSeg(bayMid(s2),false);readScroll();bayPos=s2;sel=b;pickAt=spT;setState('book');fillCard(b.userData.co)}
  function unpick(keep){sel=null;hideCard();setState('browse')}
  api={pick,unpick:()=>unpick(false)};
  goImpl=w=>{if(state==='book')unpick(true);if(w==='top')scrollToSeg(0);else if(w==='how')scrollToSeg(EXT+N+1.6);else if(w==='join'){scrollToSeg(S);setTimeout(()=>$('email').focus({preventScroll:true}),reduce?0:900)}};
  $('rail').innerHTML=[['Leave home',-3],['The library from outside',-2],['Main atrium',-1],...D.map((d,i)=>[d.n,i]),['How it works',N],['Start free',N+1]].map(([n,k])=>`<button type="button" data-k="${k}" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join('');
  $('rail').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=+b.dataset.k;if(state==='book')unpick(true);scrollToSeg(k===-3?0:k===-2?3.75:k===-1?EXT+.15:k<N?bayMid(k):k===N?EXT+N+1.6:S)});
  $('ropen').onclick=()=>pick(FEAT[revBay].userData.co.i);

  /* intro: drift down from the gallery */
  readScroll();sp=spT;targets();cp.copy(tp);cl.copy(tl);let wasExt=true;

  /* input: no dragging any more, scrolling walks; tap a cover to take it down */
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
  function hit(e){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(books,false);return h.length?h[0].object:null}
  let down=null;
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0||driving)return;down={x:e.clientX,y:e.clientY,sy:scrollY}});
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){px=e.clientX/W*2-1;py=-(e.clientY/Hh*2-1);const h=hit(e);hov=h;canvas.classList.toggle('hot',!!h)}
  });
  canvas.addEventListener('pointerup',e=>{if(!down)return;const d=down;down=null;
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||Math.abs(scrollY-d.sy)>8)return;
    const h=hit(e);if(h){if(h===sel)unpick();else pick(h.userData.co.i)}else if(state==='book')unpick()});
  canvas.addEventListener('pointercancel',()=>{down=null});
  canvas.addEventListener('pointerleave',()=>{hov=null;canvas.classList.remove('hot')});
  $('browse').onclick=()=>goBay(0);
  $('chips').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)goBay(+b.dataset.b)});
  $('prev').onclick=()=>goBay(curBay()-1);$('next').onclick=()=>goBay(curBay()+1);
  $('home').onclick=()=>{unpick(true);goImpl('top');$('browse').focus({preventScroll:true})};
  document.addEventListener('keydown',e=>{
    if(driving||!$('sheet').hidden||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
    if(e.key==='Escape'){if(state==='book')unpick()}
    else if(sp-EXT>.7&&sp-EXT<N+1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();goBay(curBay()+(e.key==='ArrowLeft'?-1:1))}
  });

  /* ---------- open world: drive or walk the city, visit a hub for each shelf ---------- */
  const GM=GM_REF=xs.game,drv=$('drive'),veil=$('veil'),wheelEl=$('wheel'),kmhEl=$('kmh'),gearEl=$('gear'),enterBtn=$('denter'),hubBtn=$('dhub'),tipEl=$('dtip'),helpEl=$('dhelp'),keys=Object.create(null),tch={steer:0,gas:0,brk:0,tilt:0};
  /* v34: the status strip shows a small label over each value */
  function hset(id,v){const e=$(id),b=e&&e.querySelector('b');if(b)b.textContent=v;else if(e)e.textContent=v}
  let driving=false,backY=0,lastK=-1,lastZ=null,lastH=-2,lastGear='',mapI=0,helpTO=0,tipTO=0,paused=false,openHub=-1,lastWalk=null,lastAct='',lastCard='',lastObj='',lastClk='',lastMe='',lastCr=-1,lastT2=null;
  const coarse=matchMedia('(pointer: coarse)').matches;if(coarse)body.classList.add('coarse');
  const mapC=$('map'),mctx=mapC.getContext('2d'),MK=1.2;let mapBase=null;
  const hubCol=i=>(D[i]&&D[i].c)||'#888';
  function buildMap(){const m=GM.map,[x0,x1,z0,z1]=m.bounds,c=document.createElement('canvas');c.width=Math.ceil((x1-x0)*MK);c.height=Math.ceil((z1-z0)*MK);const g=c.getContext('2d'),X=x=>(x-x0)*MK,Z=z=>(z-z0)*MK;
    g.fillStyle='#d3d7c1';g.fillRect(0,0,c.width,c.height);
    for(const[,a,b,cc,dd,col]of m.dists){g.fillStyle=col;g.fillRect(X(a),Z(cc),(b-a)*MK,(dd-cc)*MK)}
    g.fillStyle='#8fb3bb';g.fillRect(X(m.river[0]),0,(m.river[1]-m.river[0])*MK,c.height);g.beginPath();g.ellipse(X(m.lake[0]),Z(m.lake[1]),m.lake[2]*MK,m.lake[3]*MK,0,0,7);g.fill();
    if(m.sea){g.fillStyle='#8fb3bb';g.fillRect(X(m.sea),0,c.width-X(m.sea),c.height)}if(m.apt){const A=m.apt;g.fillStyle='#bdb8ac';g.fillRect(X(-60),Z(580),600*MK,110*MK);g.fillRect(X(-430),Z(690),980*MK,110*MK);g.fillStyle='#55534f';g.fillRect(X(A.rwX[0]),Z(A.rwZ-23),(A.rwX[1]-A.rwX[0])*MK,46*MK)}
    g.lineCap='round';g.lineJoin='round';
    for(const[w,col]of[[16,'#ebe7de'],[9,'#ffffff']]){g.strokeStyle=col;g.lineWidth=w*MK;for(const r of m.roads){g.beginPath();r.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()}}
    for(const b of m.blds){g.save();g.translate(X(b.x),Z(b.z));g.rotate(-b.ry);g.fillStyle=b.k==='home'?'#2f6b58':'#a59e90';g.fillRect(-b.w/2*MK,-b.d/2*MK,b.w*MK,b.d*MK);g.restore()}
    g.strokeStyle='rgba(36,70,107,.55)';g.lineWidth=3*MK;g.setLineDash([6*MK,4*MK]);g.beginPath();m.maglev.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.closePath();g.stroke();g.setLineDash([]);
    if(m.metro){g.lineCap=g.lineJoin='round';for(const l of m.metro){g.strokeStyle='rgba(20,22,24,.55)';g.lineWidth=5.4*MK;g.beginPath();l.p.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke();g.strokeStyle=l.c;g.lineWidth=3.4*MK;g.stroke()}for(const l of m.metro)for(const[x,z]of l.st){g.fillStyle='#fff';g.strokeStyle='#14161a';g.lineWidth=1.6*MK;g.beginPath();g.arc(X(x),Z(z),3.6*MK,0,7);g.fill();g.stroke()}g.lineCap='butt';g.lineJoin='miter'}
    if(m.bus){g.lineWidth=2.2*MK;m.bus.forEach((l,i)=>{const o=(i-3.5)*1.9;g.strokeStyle=l.c;g.globalAlpha=.85;g.beginPath();l.loop.forEach(([x,z],k)=>k?g.lineTo(X(x+o),Z(z+o)):g.moveTo(X(x+o),Z(z+o)));g.closePath();g.stroke()});g.globalAlpha=1;
      for(const[,x,z,cs]of m.bstops){g.fillStyle='#fff';g.strokeStyle='#1e1611';g.lineWidth=1.4*MK;g.beginPath();g.arc(X(x),Z(z),3.4*MK,0,7);g.fill();g.stroke();g.fillStyle=cs[0];g.beginPath();g.arc(X(x),Z(z),1.6*MK,0,7);g.fill()}}
    if(m.paths)m.paths.forEach((p,i)=>{g.strokeStyle=i?'rgba(30,22,17,.6)':'#2a6bd1';g.lineWidth=7*MK;if(i)g.setLineDash([5*MK,4*MK]);g.beginPath();g.moveTo(X(p.x),Z(p.z0));g.lineTo(X(p.x),Z(p.z1));g.stroke();g.setLineDash([])});
    for(const h of m.hubs){g.fillStyle='#1e1611';g.beginPath();g.arc(X(h.x),Z(h.z),8*MK,0,7);g.fill();g.fillStyle=hubCol(h.i);g.beginPath();g.arc(X(h.x),Z(h.z),5.6*MK,0,7);g.fill()}
    g.fillStyle='#1e1611';g.beginPath();g.arc(X(0),Z(0),11.5*MK,0,7);g.fill();g.fillStyle='#f3a614';g.beginPath();g.arc(X(0),Z(0),8.5*MK,0,7);g.fill();mapBase=c}
  function drawMap(t){const W2=mapC.width,R=W2/2,c=mctx,m=GM.map,x0=m.bounds[0],z0=m.bounds[2],s=W2/(t.walk?120:GM.G.cm===1?320:220)/MK,u=W2/150;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W2,W2);c.save();c.beginPath();c.arc(R,R,R,0,7);c.clip();c.fillStyle='#d3d7c1';c.fillRect(0,0,W2,W2);
    c.translate(R,R);c.rotate(t.h-Math.PI/2);c.scale(s,s);c.drawImage(mapBase,-(t.x-x0)*MK,-(t.z-z0)*MK);
    c.fillStyle='#c2452d';const PP=m.ppl,pn=m.pplN();for(let i=0;i<pn;i++){const a=PP[i];if(a.hid||a.off||Math.abs(a.x-t.x)>140||Math.abs(a.z-t.z)>140)continue;c.fillRect((a.x-t.x)*MK-1.3*MK,(a.z-t.z)*MK-1.3*MK,2.6*MK,2.6*MK)}
    c.fillStyle='#3c4f6b';for(const n of m.npc){const p=n.p;if(Math.abs(p.x-t.x)>260||Math.abs(p.z-t.z)>260)continue;c.beginPath();c.arc((p.x-t.x)*MK,(p.z-t.z)*MK,3*MK,0,7);c.fill()}
    if(t.walk){const G=GM.G;c.fillStyle='#2f6b58';c.beginPath();c.arc((G.x-t.x)*MK,(G.z-t.z)*MK,4*MK,0,7);c.fill()}if(ST.started){c.fillStyle='#e8b62e';for(const q of LF.CAMS){if(Math.abs(q.x-t.x)>200||Math.abs(q.z-t.z)>200)continue;c.fillRect((q.x-t.x)*MK-2*MK,(q.z-t.z)*MK-2*MK,4*MK,4*MK)}const h=LF.home();for(const[p,col]of[[h,'#21c37a'],[LF.DEAL,'#9b87f5'],[LF.HQ,'#4a8cff']]){if(!p)continue;c.fillStyle='#1e1611';c.beginPath();c.arc((p.x-t.x)*MK,(p.z-t.z)*MK,7*MK,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc((p.x-t.x)*MK,(p.z-t.z)*MK,5*MK,0,7);c.fill()}}if(ST.started){const V5=t.v5||{};if(V5.race){const r=V5.race;c.fillStyle='#1e1611';c.beginPath();c.arc((r.x-t.x)*MK,(r.z-t.z)*MK,8*MK,0,7);c.fill();c.fillStyle='#ff4f8a';c.beginPath();c.arc((r.x-t.x)*MK,(r.z-t.z)*MK,6*MK,0,7);c.fill()}else for(const r of RACEL){if(Math.abs(r.x-t.x)>220||Math.abs(r.z-t.z)>220)continue;c.fillStyle='#1e1611';c.fillRect((r.x-t.x)*MK-5*MK,(r.z-t.z)*MK-5*MK,10*MK,10*MK);c.fillStyle='#e64d8a';c.fillRect((r.x-t.x)*MK-3.5*MK,(r.z-t.z)*MK-3.5*MK,7*MK,7*MK)}}const Wt=t.want;if(Wt){const on=(performance.now()/250|0)&1;for(const p of LF.units()){if(Math.abs(p.x-t.x)>220||Math.abs(p.z-t.z)>220)continue;c.fillStyle='#1e1611';c.beginPath();c.arc((p.x-t.x)*MK,(p.z-t.z)*MK,5.5*MK,0,7);c.fill();c.fillStyle=on?'#e8463a':'#4a8cff';c.beginPath();c.arc((p.x-t.x)*MK,(p.z-t.z)*MK,4*MK,0,7);c.fill()}
      if(!Wt.seen){c.strokeStyle='rgba(232,70,58,.8)';c.lineWidth=2*MK;c.setLineDash([4*MK,3*MK]);c.beginPath();c.arc((Wt.lx-t.x)*MK,(Wt.lz-t.z)*MK,26*MK,0,7);c.stroke();c.setLineDash([])}
      if(Wt.block){const[bx,bz]=Wt.block;c.fillStyle='#e8463a';c.fillRect((bx-t.x)*MK-6*MK,(bz-t.z)*MK-2*MK,12*MK,4*MK)}}c.restore();if(curRoute){const rx=curRoute.x-t.x,rz=curRoute.z-t.z,ra=Math.atan2(rz,rx)+t.h-Math.PI/2,rd=Math.hypot(rx,rz)*MK*s,rr=Math.min(rd,R-10*u);c.fillStyle='#ffffff';c.strokeStyle='#1e1611';c.lineWidth=2.5*u;c.beginPath();c.arc(R+Math.cos(ra)*rr,R+Math.sin(ra)*rr,6*u,0,7);c.fill();c.stroke()}
    const dx=-t.x,dz=-t.z,an=Math.atan2(dz,dx)+t.h-Math.PI/2,d=Math.hypot(dx,dz)*MK*s;if(d>R-10*u){const r=R-10*u;c.fillStyle='#f3a614';c.strokeStyle='#1e1611';c.lineWidth=2.5*u;c.beginPath();c.arc(R+Math.cos(an)*r,R+Math.sin(an)*r,7*u,0,7);c.fill();c.stroke()}
    c.save();c.translate(R,R);c.scale(u,u);c.fillStyle=t.walk?'#f6eedc':'#f3a614';c.strokeStyle='#1e1611';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-10);c.lineTo(7,8);c.lineTo(0,4);c.lineTo(-7,8);c.closePath();c.fill();c.stroke();c.restore()}
  /* the full map with fast travel */
  const fmap=$('fmap'),fmc=$('fmapc'),fctx=fmc.getContext('2d');{const[x0,x1,z0,z1]=GM.map.bounds;fmc.height=Math.round(fmc.width*(z1-z0)/(x1-x0))}
  function fmScale(){const m=GM.map,[x0,x1,z0,z1]=m.bounds;return{k:fmc.width/(x1-x0),x0,z0}}
  function drawFull(){if(!mapBase)buildMap();const m=GM.map,{k,x0,z0}=fmScale(),c=fctx;c.setTransform(1,0,0,1,0,0);c.drawImage(mapBase,0,0,fmc.width,fmc.height);
    c.font=`700 15px ${FONT}`;c.textAlign='center';c.textBaseline='middle';const seen=new Set();
    for(const[n,a,b,cc,dd]of m.dists){if(seen.has(n))continue;seen.add(n);const x=((a+b)/2-x0)*k,y=((cc+dd)/2-z0)*k;c.lineWidth=4;c.strokeStyle='rgba(246,245,242,.9)';c.strokeText(n,x,y);c.fillStyle='#1e1611';c.fillText(n,x,y)}
    const t=GM.G.walk?null:GM.G;const px=GM.G.walk?null:GM.G.x;const pp=lastT||{x:GM.G.x,z:GM.G.z};if(ST.started){const h=LF.home();for(const[p,col]of[[h,'#21c37a'],[LF.DEAL,'#9b87f5'],[LF.HQ,'#4a8cff']]){if(!p)continue;c.fillStyle=col;c.strokeStyle='#1e1611';c.lineWidth=3;c.beginPath();c.arc((p.x-x0)*k,(p.z-z0)*k,8,0,7);c.fill();c.stroke()}}c.fillStyle='#f3a614';c.strokeStyle='#1e1611';c.lineWidth=3;c.beginPath();c.arc((pp.x-x0)*k,(pp.z-z0)*k,9,0,7);c.fill();c.stroke()}
  let lastT=null;
  {const fl=$('fml');for(const[n,x,z]of GM.map.places){const b=document.createElement('button');b.type='button';const hi=GM.map.hubs.find(h=>Math.abs(h.x-x)<.1&&Math.abs(h.z-z)<.1);b.style.setProperty('--c',hi?hubCol(hi.i):n==='The library'?'#f3a614':'#a59e90');
     b.innerHTML='<i></i>';b.append(n);b.onclick=()=>{if(go(x,z))closeMap()};fl.append(b)}
   if(GM.map.metro){const hd=document.createElement('p');hd.className='fmlh';hd.textContent='Metro lines';fl.append(hd);GM.map.metro.forEach((l,i)=>{const st=GM.metroFirst(i);if(!st)return;const b=document.createElement('button');b.type='button';b.style.setProperty('--c',l.c);b.innerHTML='<i></i>';b.append(l.n);b.title='Go to '+st.n;b.onclick=()=>{if(go(st.x,st.z))closeMap()};fl.append(b)})}
   if(GM.map.bus){const hd=document.createElement('p');hd.className='fmlh';hd.textContent='Bus lines';fl.append(hd);GM.map.bus.forEach((l,i)=>{const st=GM.busFirst(i);if(!st)return;const b=document.createElement('button');b.type='button';b.style.setProperty('--c',l.c);b.innerHTML='<i></i>';b.append(l.n);b.title='Go to '+st.n;b.onclick=()=>{if(go(st.x,st.z))closeMap()};fl.append(b)})}}
  fmc.addEventListener('pointerdown',e=>{const r=fmc.getBoundingClientRect(),{k,x0,z0}=fmScale(),x=(e.clientX-r.left)/r.width*fmc.width/k+x0,z=(e.clientY-r.top)/r.height*fmc.height/k+z0;if(go(x,z))closeMap()});
  function openMap(){if(!driving||inTitle)return;closeAll();paused=true;drawFull();{const fl=$('fml');for(const o of fl.querySelectorAll('.mine'))o.remove();const h=LF.home();if(ST.started&&h)for(const[n,p,col]of[['Your home',h,'#21c37a'],[LF.HQ.n,LF.HQ,'#4a8cff'],[LF.DEAL.n,LF.DEAL,'#9b87f5']]){const b=document.createElement('button');b.type='button';b.className='mine';b.style.setProperty('--c',col);b.innerHTML='<i></i>';b.append(n);b.onclick=()=>{if(go(p.x,p.z))closeMap()};fl.prepend(b)}}fmap.hidden=false;$('fmapx').focus({preventScroll:true})}
  function closeMap(){if(fmap.hidden)return;fmap.hidden=true;paused=false;canvas.focus({preventScroll:true})}
  $('fmapx').onclick=closeMap;$('dmap').onclick=()=>fmap.hidden?openMap():closeMap();
  /* hubs */
  const hubP=$('hubp');
  function showHub(i){const s=D[i];if(!s)return;closeAll();openHub=i;paused=true;hubP.style.setProperty('--hc',s.c);$('hubt').textContent=s.n;
    const n=GM.visit(i);hset('dpass',`${n}/8`);const h=GM.hubs.find(h=>h.i===i);$('hubk').textContent=`Learning hub · ${h?h.d:''}`;
    $('hubd').textContent=`${s.l.length} courses on this shelf. ${n===8?'You have found every hub in the city.':`You have found ${n} of 8 hubs.`}`;
    const ol=$('hubl');ol.textContent='';for(const c of s.l.slice(0,4)){const li=document.createElement('li'),b=document.createElement('b'),sp2=document.createElement('span');b.textContent=c[0];sp2.textContent=`${c[2]} lessons · ${c[3]} hours · ${c[4]}`;li.append(b,sp2);ol.append(li)}
    hubP.hidden=false;$('hubgo').focus({preventScroll:true})}
  function closeHub(){if(hubP.hidden)return;hubP.hidden=true;paused=false;openHub=-1}
  $('hubx').onclick=()=>{closeHub();canvas.focus({preventScroll:true})};$('hubst').onclick=()=>{const i=openHub,h=GM.study(i);closeHub();flashTip(`You studied ${D[i]?D[i].n:'here'} for an hour. ${h} ${h===1?'hour':'hours'} of study so far.`);canvas.focus({preventScroll:true})};$('hubgo').onclick=()=>{const i=openHub;closeHub();stopDrive('shelf',i)};
  hubBtn.onclick=()=>{if(lastH>=0)showHub(lastH)};
  hset('dpass',`${GM.visited.size}/8`);
  /* walking and time of day */
  function setWalkUI(w){drv.classList.toggle('walking',w);{const b=$('dwalk'),l=w?'Get in your car':'Get out and walk';b.setAttribute('aria-label',l);b.querySelector('.dtn').textContent=l;b.classList.toggle('on',w)}$('gas').textContent=w?'Walk':'Go';$('brake').textContent=w?'Back':'Brake'}
  function doWalk(){if(lastT2&&lastT2.inside){flashTip('Use the front door to go outside.');return}const r=GM.walk();if(r==='slow')flashTip('Slow down to get out of the car.');else if(r==='deck')flashTip('You cannot get out here. Drive off the flyover or out of the underpass first.');else if(r==='far')flashTip('Walk back to your car, stop a car in the street, or press V to call yours.');else if(r==='impound')flashTip(`Your car is held at City Police HQ. Pay the ${LF.IMPOUND_FEE} credit impound fee there to drive it again, or drive another car you own from your garage.`);else if(r==='susp')flashTip('Your licence is suspended, so you cannot drive. Walk, ride the maglev or take a ride share.');else if(r==='took')flashTip('The driver hands you the keys, and your own car joins the traffic.');else if(r==='out')flashTip(coarse?'Use the pad to turn and Walk to move. Drag to look. Walk up to anyone to see what they are doing.':'Walk with W A S D and drag to look. Walk up to anyone to see what they are doing, and press Q to become them.')}
  let RUNM=localStorage.getItem('stacks-run')==='1';
  function setRunM(on,tip){RUNM=on;try{localStorage.setItem('stacks-run',on?'1':'0')}catch(e){}const b=$('runb');if(b){b.classList.toggle('on',on);b.textContent=on?'Running':'Run';b.setAttribute('aria-pressed',on)}if(tip)flashTip(on?'Running mode on. Hold Shift to sprint, R to walk again.':'Walking again. R starts running mode.')}
  function flashTip(s){tipEl.querySelector('span').textContent=s;tipEl.classList.remove('off');clearTimeout(tipTO);tipTO=setTimeout(()=>tipEl.classList.add('off'),5000)}
  $('dwalk').onclick=doWalk;
  /* run the city */
  const cityP=$('cityp'),jobP=$('jobp');
  function anyOpen(){return!fmap.hidden||!hubP.hidden||!cityP.hidden||!jobP.hidden||!phone.hidden||!appP.hidden}
  function openPanel(p){if(!driving||inTitle)return;closeAll();paused=true;p.hidden=false;const b=p.querySelector('button');if(b)b.focus({preventScroll:true})}
  function closePanel(p){if(p.hidden)return;p.hidden=true;paused=false;canvas.focus({preventScroll:true})}
  function closeAll(){closeHub();closeMap();cityP.hidden=jobP.hidden=phone.hidden=appP.hidden=true;appFn=null;paused=false}
  const segOn=(id,v)=>{for(const b of $(id).querySelectorAll('button'))b.classList.toggle('on',b.dataset.v===String(v))};
  const seg=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v==null)return;segOn(id,b.dataset.v);f(b.dataset.v)});
  function whoList(){const box=$('cwho'),c=GM.census(),R=GM.roles;box.textContent='';const l=R.map((r,i)=>[i,r.n,c[i]||{n:0,near:0,out:0}]).filter(x=>x[2].n>0).sort((p,q)=>q[2].near-p[2].near||q[2].out-p[2].out);
    for(const[i,n,k]of l){const b=document.createElement('button');b.type='button';const s=document.createElement('span');s.textContent=k.near?k.near+' near you':k.out?k.out+' out in the city':'All indoors right now';const bb=document.createElement('b');bb.textContent=n==='Child'?'Children':n;b.append(bb,s);
      if(!k.out)b.disabled=true;b.onclick=()=>{closePanel(cityP);GM.find(i)};box.append(b)}}
  function openCity(){const C=GM.clock;$('cclock').value=String(Math.floor(C.h*4)/4);$('cclockv').textContent=GM.hhmm(C.h);whoList();openPanel(cityP)}
  $('dcity').onclick=()=>cityP.hidden?openCity():closePanel(cityP);$('cpx').onclick=()=>closePanel(cityP);
  $('cclock').addEventListener('input',e=>{$('cclockv').textContent=GM.hhmm(+e.target.value)});$('cclock').addEventListener('change',e=>{GM.setClock(+e.target.value)});
  seg('cspeed',v=>GM.setSpeed(+v));seg('cwx',v=>GM.setWeather(v));seg('csig',v=>GM.signals(v==='1'));seg('clamp',v=>GM.lamps(v));
  const tr=()=>GM.transit($('cmg').querySelector('.on').dataset.v==='1',$('cbus').querySelector('.on').dataset.v==='1',$('cmt').querySelector('.on').dataset.v==='1');seg('cmg',tr);seg('cbus',tr);seg('cmt',tr);
  $('ctraf').addEventListener('input',e=>{const f=+e.target.value,n=GM.setTraffic(f);$('ctrafv').textContent=f>=1?'All cars':f<=0?'No cars':n+' cars'});
  $('cppl').addEventListener('input',e=>{const f=+e.target.value,n=GM.setCrowd(f);$('cpplv').textContent=f>=1?'Everyone':f<=0?'Nobody':n+' people'});
  seg('cev',v=>{const m=GM.event(v);for(const b of $('cev').querySelectorAll('button'))b.classList.remove('on');closePanel(cityP);flashTip(m);if(v==='rush'){$('ctraf').value='1';$('ctrafv').textContent='All cars'}});
  $('cwatch').onclick=()=>{closePanel(cityP);GM.watch('next')};$('ccam').onclick=()=>{GM.cam()};$('creset').onclick=()=>{GM.reset();closePanel(cityP)};$('ccall').onclick=()=>{closePanel(cityP);callCar()};
  /* jobs */
  function openJobs(){const mm=LF.missions().find(m=>m.now);$('jsum').textContent=`You have ${ST.cr} credits, ${ST.hrs} ${ST.hrs===1?'hour':'hours'} of study and ${ST.jobs} ${ST.jobs===1?'job':'jobs'} done.`+(mm?` Mission: ${mm.t}.`:'');
    const J=GM.G.job;$('jnow').hidden=$('jstop').hidden=!J;if(J){$('jnow').textContent='Now: '+J.t+(J.shift&&J.earned?`. Earned this shift: ${J.earned} credits`:'');$('jstop').textContent=J.shift?'End this shift':'Stop this job'}openPanel(jobP)}
  $('djobs').onclick=()=>jobP.hidden?openJobs():closePanel(jobP);$('jpx').onclick=()=>closePanel(jobP);
  $('jobp').querySelector('.jlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=GM.jobStart(b.dataset.j);closePanel(jobP);flashTip(t?t+'. Follow the blue beacon.':GM.jobWhy()||'No one needs that right now. Try again in a moment.')});
  $('jstop').onclick=()=>{const sh=GM.G.job&&GM.G.job.shift;GM.jobStop();closePanel(jobP);flashTip(sh?'You ended the shift.':'You stopped the job.')};
  /* people and cars around you */
  function become(){const t=lastT2;const i=t&&t.watch?t.watch.i:t&&t.person?t.person.i:-1;if(i<0){flashTip('Walk up to someone, then press Q to become them.');return}const r=GM.takeover(i);if(r)flashTip(`You are now ${r.name}, ${r.role.toLowerCase()}. Your old self carries on with their day.`)}
  function callCar(){if(lastT2&&lastT2.inside){flashTip('Go outside first. Your car waits on the street.');return}const d=GM.callCar();if(d==='impound')flashTip(`Your car is held at City Police HQ. Pay the ${LF.IMPOUND_FEE} credit impound fee there to drive it again, or drive another car you own from your garage.`);else if(d===false)flashTip('You are already in your car.');else flashTip(`Your car is parked on the nearest street, ${d} m away.`)}
  $('pcq').onclick=become;$('pcf').onclick=()=>{const t=lastT2;if(t&&t.person)GM.watch(t.person.i)};$('pcnx').onclick=()=>GM.watch('next');$('pcx').onclick=()=>GM.watch(-1);
  function doAct(){const t=lastT2;if(!t)return;if(t.ride){const r=GM.rideToggle();flashTip(r==='cancel'?'You stopped waiting.':r==='skip'?'You skip ahead and land back at City Airport.':r==='stay'?'The ferry brings you back to its pier.':'You will get off at the next stop.')}else if(t.station){const r=GM.ride(t.stI);flashTip(r==='wanted'?'The police are after you, so you cannot ride. Lose them first, or settle at City Police HQ.':r==='off'?(t.stK==='bus'?'The buses are stopped. Start them again in Run the city.':t.stK==='metro'?'The metro is stopped. Start it again in Run the city.':'The maglev is stopped. Start it again in Run the city.'):r==='cash'?'You need '+t.stF+' credits for this ride.':t.stK==='fly'?'Wait at the gate. You board the next plane parked at the terminal.':t.stK==='ferry'?'Wait on the pier. You board when the ferry is in.':t.stK==='metro'?'Go up to the platform. You board the next train that stops on this side.':t.stK?'Wait here. You board the next one that stops.':'Wait here and the next train will pick you up.')}else if(t.taxi)doWalk();else if(t.far)callCar()}
  $('dact').onclick=doAct;
  const KEYS={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'tl',KeyD:'r',ArrowRight:'tr',Space:'hb',ShiftLeft:'run',ShiftRight:'run'};
  addEventListener('keydown',e=>{if(!driving)return;if(e.target&&e.target.tagName==='INPUT'&&e.code!=='Escape')return;
    if(inTitle)return;if(e.code==='Escape'){e.preventDefault();if(drv.classList.contains('dmore')){drv.classList.remove('dmore');$('qmore').setAttribute('aria-expanded','false')}else if(!fmap.hidden)closeMap();else if(!hubP.hidden)closeHub();else if(!cityP.hidden)closePanel(cityP);else if(!jobP.hidden)closePanel(jobP);else if(!appP.hidden)closeApp();else if(!phone.hidden)closePhone();else if(GM.G.watch>=0)GM.watch(-1);else openPhone();return}if(e.code==='KeyG'){e.preventDefault();appP.hidden?renderGarage(!!(lastT2&&lastT2.place&&lastT2.place.k==='deal')):closeApp();return}if(e.code==='KeyH'){e.preventDefault();appP.hidden?renderHomes():closeApp();return}if(e.code==='KeyK'){e.preventDefault();appP.hidden?renderChar():closeApp();return}if(e.code==='KeyL'){e.preventDefault();appP.hidden?renderLic(!!(lastT2&&lastT2.place&&lastT2.place.k==='hq')):closeApp();return}
    if(e.code==='KeyI'){e.preventDefault();appP.hidden?renderView():closeApp();return}if(e.code==='KeyM'){e.preventDefault();fmap.hidden?openMap():closeMap();return}if(e.code==='KeyX'){e.preventDefault();appP.hidden?renderCar():closeApp();return}if(e.code==='KeyB'){e.preventDefault();appP.hidden?renderGoals():closeApp();return}if(e.code==='KeyP'){e.preventDefault();cityP.hidden?openCity():closePanel(cityP);return}if(e.code==='KeyJ'){e.preventDefault();jobP.hidden?openJobs():closePanel(jobP);return}if(e.code==='Slash'){e.preventDefault();appP.hidden?renderKeys():closeApp();return}
    if(e.altKey&&(e.code==='Enter'||e.code==='NumpadEnter')){e.preventDefault();doFs();return}
    if(paused)return;const k=KEYS[e.code];
    if(k){keys[k]=1;e.preventDefault();if(!helpTO)helpTO=setTimeout(()=>helpEl.classList.add('off'),6000)}
    else if(e.code==='KeyC')flashTip('View: '+GM.cam()+'.');else if(e.code==='KeyZ')GM.lookBack(1);else if(e.code==='KeyR'||e.code==='CapsLock'){if(GM.G.walk)setRunM(!RUNM,true);else if(e.code==='KeyR')GM.reset()}else if(e.code==='KeyF')doWalk();else if(e.code==='KeyQ')become();else if(e.code==='KeyV')callCar();
    else if(e.code==='KeyN')doHorn();else if(e.code==='KeyO')flashTip('Headlights: '+LF.lights()+'.');else if(e.code==='KeyU')doRadio();
    else if(e.code==='KeyT')doClock();else if(e.code==='KeyY')doWx();else if(e.code==='Period')doSnd();else if(e.code==='Minus'||e.code==='NumpadSubtract')setVol(volNow()-.1,true);else if(e.code==='Equal'||e.code==='NumpadAdd')setVol(volNow()+.1,true);
    else if(e.code==='KeyE'||e.code==='Enter'){if(useE())e.preventDefault()}},true);
  function useE(){if(GM.G.zone){stopDrive('inside');return true}if(lastT2&&lastT2.place){openPlace(lastT2.place);return true}if(lastH>=0){showHub(lastH);return true}if(lastT2&&(lastT2.ride||lastT2.station)){doAct();return true}return false}
  addEventListener('keyup',e=>{const k=KEYS[e.code];if(k)keys[k]=0;if(e.code==='KeyZ')GM.lookBack(0)});
  addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
  {let lid=null,lx=0,ly=0;canvas.addEventListener('pointerdown',e=>{if(!driving||!(GM.G.walk||GM.G.watch>=0)||paused)return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(lid)});
   canvas.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;GM.look(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY});
   const up=e=>{if(e.pointerId===lid)lid=null};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up)}
  {const st=$('steer'),knob=$('knob');let sid=null;
   const at=e=>{const r=st.getBoundingClientRect(),m=r.width/2-34;tch.steer=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/m));knob.style.transform=`translateX(${tch.steer*m}px)`};
   st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);at(e)});st.addEventListener('pointermove',e=>{if(e.pointerId===sid)at(e)});
   const end=e=>{if(e.pointerId!==sid)return;sid=null;tch.steer=0;knob.style.transform=''};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
   for(const[id,k]of[['gas','gas'],['brake','brk']]){const b=$(id),up=()=>{tch[k]=0;b.classList.remove('on')};b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);tch[k]=1;b.classList.add('on')});
     b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
   $('runb').addEventListener('click',()=>setRunM(!RUNM,true));setRunM(RUNM,false);
   drv.addEventListener('contextmenu',e=>e.preventDefault())}
  function startDrive(from){if(driving)return;if(state==='book')unpick(true);closeSheet(true);
    backY=scrollY;driving=true;GM.begin(from||'plaza');body.classList.add('driving');body.classList.remove('inlib');document.documentElement.style.overflow='hidden';drv.hidden=false;enterBtn.hidden=hubBtn.hidden=true;lastZ=null;lastH=-2;lastWalk=null;
    setWalkUI(false);wxI=0;wxUI();sndUI();fsUI();for(const[id,v]of[['cspeed','30'],['cwx','clear'],['csig','1'],['clamp','auto'],['cmg','1'],['cbus','1'],['cmt','1']])segOn(id,v);GM.setSpeed(30);$('ctraf').value=$('cppl').value='1';$('ctrafv').textContent='All cars';$('cpplv').textContent='Everyone';lastAct=lastCard=lastObj=lastClk=lastMe='';lastCr=-1;lastPts=lastWant=lastPl=lastSlim=lastPull='';curRoute=null;LF.route(null);
    const dpr=Math.min(2,devicePixelRatio||1),cs=mapC.clientWidth||(coarse?104:150);mapC.width=mapC.height=Math.round(cs*dpr);if(!mapBase)buildMap();
    tipEl.querySelector('span').textContent=coarse?'Earn credits from jobs, buy cars, rent or buy a home and keep to 60 km/h. The yellow ring is the library.':'Earn credits from jobs, buy cars at Northline Motors, rent or buy a home and keep to the 60 km/h limit: cameras and officers hand out fines. The yellow ring takes you into the library. Esc opens the menu.';
    helpEl.classList.remove('off');tipEl.classList.remove('off');clearTimeout(helpTO);helpTO=0;clearTimeout(tipTO);tipTO=setTimeout(()=>tipEl.classList.add('off'),10000);
    if(document.activeElement)document.activeElement.blur();canvas.style.touchAction='none';canvas.focus({preventScroll:true})}
  function stopDrive(to,i){if(!driving||veil.classList.contains('on'))return;veil.classList.add('on');
    setTimeout(()=>{closeAll();ST.h=GM.clock.h;LF.save();GM.end();driving=false;paused=false;for(const k in keys)keys[k]=0;tch.steer=tch.gas=tch.brk=0;$('knob').style.transform='';
      body.classList.remove('driving');drv.hidden=true;document.documentElement.style.overflow='';canvas.style.touchAction='';
      body.classList.add('inlib');if(wheelEl&&wheelEl.lastChild)wheelEl.lastChild.textContent='Back to the city';if(to==='shelf')scrollToSeg(bayMid(i),false);else scrollToSeg(EXT+.2,false);readScroll();sp=spT;wasExt=true;
      requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.remove('on')))},360)}
  function driveFrame(dt,time){const z0={thr:0,brk:0,steer:0,turn:0,strafe:0,hb:false,run:false},gp=padRead();
    const inp=paused?z0:{thr:Math.max(keys.u?1:0,tch.gas,gp.thr),brk:Math.max(keys.d?1:0,tch.brk,gp.brk),steer:Math.max(-1,Math.min(1,(keys.l||keys.tl?1:0)-(keys.r||keys.tr?1:0)-tch.steer-tch.tilt-gp.steer)),
      turn:Math.max(-1,Math.min(1,(keys.tl?1:0)-(keys.tr?1:0)-tch.steer-tch.tilt-gp.turn)),strafe:(keys.r?1:0)-(keys.l?1:0)+gp.strafe,hb:!!keys.hb||gp.hb,run:!!keys.run||RUNM||gp.run,sprint:RUNM&&(!!keys.run||gp.run)};
    const t=GM.tick(dt,inp,time);lastT=t;{const S6=GM.stats;INK.on=S6.ink===1||(S6.ink!==0&&!low)}xs.refl&&xs.refl();INK.render(xs.scene,xs.cam);
    const k=Math.round(t.kmh);if(k!==lastK){lastK=k;kmhEl.textContent=k}const gr=t.walk?'On foot':t.rev?'R':'D';if(gr!==lastGear){lastGear=gr;gearEl.textContent=gr}
    if(t.walk!==lastWalk){lastWalk=t.walk;setWalkUI(t.walk)}
    if(t.zone!==lastZ){lastZ=t.zone;enterBtn.hidden=!t.zone}
    if(t.hub!==lastH){lastH=t.hub;hubBtn.hidden=t.hub<0;if(t.hub>=0){const s=D[t.hub];hubBtn.style.setProperty('--hc',s.c);hubBtn.textContent=`Open the ${s.n} hub${coarse?'':' (E)'}`}}
    lastT2=t;if(t.flash)flashTip(t.flash);
    if(t.clock!==lastClk){lastClk=t.clock;hset('dclock',t.clock)}{const cd=t.cr+'|'+(t.debt||0);if(cd!==lastCr){lastCr=cd;hset('dcr',Number(t.cr).toLocaleString('en-US'));const e=$('dcr'),ow=t.debt>0,sm=e.querySelector('small');if(sm)sm.textContent=ow?'Owes '+Number(t.debt).toLocaleString('en-US'):'Credits';e.classList.toggle('warn',ow);e.title=ow?`Your credits. You owe ${Number(t.debt).toLocaleString('en-US')} in unpaid fines. Pay them at City Police HQ.`:'Your credits'}}if(t.me!==lastMe){lastMe=t.me;$('dme').textContent=t.me}
    const act=t.ride?(t.rideA!=null?t.rideA:t.ride.startsWith('Riding')?(t.ride.includes('getting off')?'':'Get off at the next stop'):'Stop waiting'):t.watch?'':t.station?(t.stL||`Ride the maglev at ${t.station}`):t.taxi?'Take this car':t.far?'Call my car':'';
    const key=act&&!coarse?(t.ride||t.station?' (E)':t.taxi?' (F)':' (V)'):'';if(act+key!==lastAct){lastAct=act+key;$('dact').hidden=!act;$('dact').textContent=act+key}
    const P2=t.watch||t.person,ck=P2?(t.watch?'w':'p')+P2.i+P2.a:t.ride||'';
    if(ck!==lastCard){lastCard=ck;const pc=$('pcard');if(P2){pc.hidden=false;$('pcr').textContent=P2.r;$('pcn').textContent=P2.n;$('pca').textContent=P2.a;$('pcq').textContent=coarse?'Become them':'Become them (Q)';$('pcf').hidden=!!t.watch;$('pcnx').hidden=$('pcx').hidden=!t.watch}
      else if(t.ride){pc.hidden=false;$('pcr').textContent=t.rideK||'Maglev';$('pcn').textContent=t.ride.startsWith('Riding')?'On board':'Waiting';$('pca').textContent=t.ride;$('pcq').hidden=$('pcf').hidden=$('pcnx').hidden=$('pcx').hidden=true}else pc.hidden=true;if(P2)$('pcq').hidden=false}
    if(!t.route&&curRoute)curRoute=null;const V5=t.v5||{},ob=(V5.race?{t:'Race checkpoint '+(V5.race.cp+1)+' of '+V5.race.of,d:V5.race.d,b:V5.race.b}:null)||t.job||(t.route?{t:'Go to '+t.route.n,d:t.route.d,b:t.route.b}:null)||(t.inside||t.watch?null:V5.goal);const oj=ob?ob.t+'|'+(ob.d==null?'':Math.round(ob.d/10)):'';if(oj!==lastObj){lastObj=oj;$('dobj').hidden=!ob;$('darr').hidden=!ob||ob.d==null;if(ob){$('dobjt').textContent=ob.t;$('dobjd').textContent=ob.d==null?'':ob.d<1000?ob.d+' m away':(ob.d/1000).toFixed(1)+' km away'}}
    if(ob&&ob.d!=null)$('darr').style.transform=`rotate(${ob.b+t.h}rad)`;
    lifeHUD(t);if((mapI++&1)===0)drawMap(t)}
  /* ---------- the game around you: menu, garage, homes, character, licence, title screen ---------- */
  const LF=GM.life,ST=GM.stats,phone=$('phone'),appP=$('appp'),appB=$('appb'),ttl=$('ttl'),ttc=$('ttc');
  let inTitle=false,pvOn=false,lastSv=-1,svT=0,curRoute=null,appFn=null,lastPts='',lastWant='',lastPl='',lastSlim='',lastPull='',tktTO=0,lastTk=null;
  const el=(tag,props,...kids)=>{const e=document.createElement(tag);if(props)for(const k in props){if(k==='style')e.style.cssText=props[k];else if(k.startsWith('--'))e.style.setProperty(k,props[k]);else if(k==='on')e.onclick=props[k];else e[k]=props[k]}for(const c of kids)if(c!=null)e.append(c);return e};
  const btn=(t,f,cls,dis)=>el('button',{type:'button',textContent:t,on:f,className:cls||'',disabled:!!dis});
  const fmtCr=n=>(n<0?'minus ':'')+Math.abs(n).toLocaleString('en-US')+' credits';
  function setRoute(x,z,n){curRoute={x,z,n};LF.route(x,z,n);flashTip(`Follow the white beacon to ${n}.`)}
  function go(x,z){const t=lastT2;if(t&&(t.pull||t.want)){flashTip('You cannot use fast travel while the police want you.');return false}if(GM.travel(x,z)==='impound'){flashTip('Fast travel takes your car, and it is held at City Police HQ. Pay the impound fee there, or take the maglev, a bus or a ride share.');return false}return true}
  /* menu */
  function openPhone(){if(!driving||inTitle)return;closeAll();paused=true;const c=LF.chOf(ST.perk);$('phs').textContent=`${ST.name||'You'} · ${c.t} · ${fmtCr(ST.cr)} · Day ${(ST.day||0)+1}`;phone.hidden=false;$('dmap').focus({preventScroll:true})}
  function closePhone(){if(phone.hidden)return;phone.hidden=true;paused=false;canvas.focus({preventScroll:true})}
  /* one panel for every app */
  function openApp(title,sub,fn){if(!driving||inTitle)return;LF.aui('open');closeAll();paused=true;appFn=()=>{$('appt').textContent=title;$('apps').textContent=typeof sub==='function'?sub():sub;appB.textContent='';fn(appB)};appFn();appP.hidden=false;const b=appB.querySelector('button:not([disabled])')||$('appx');b.focus({preventScroll:true})}
  const reApp=()=>{if(appFn&&!appP.hidden)appFn()};
  function closeApp(){if(appP.hidden)return;LF.aui('close');appP.hidden=true;appFn=null;paused=false;canvas.focus({preventScroll:true})}
  const row=(sw,name,sub,acts,cur)=>el('div',{className:'row'+(cur?' cur':'')},sw?el('i',{className:'sw','--c':sw}):el('i'),el('div',null,el('b',{textContent:name}),el('span',{textContent:sub})),el('div',{className:'bt'},...acts));
  const note=t=>el('p',{className:'note',textContent:t});
  const credSub=()=>`You have ${fmtCr(ST.cr)}.`+(ST.debt>0?` You owe ${fmtCr(ST.debt)} in unpaid fines.`:'');
  /* garage and the showroom */
  function renderGarage(atDealer){openApp(atDealer?LF.DEAL.n:'Your garage',()=>{const h=LF.homeOf(ST.home);return`${credSub()} Your home has room for ${h.g} ${h.g===1?'vehicle':'vehicles'}, and you own ${LF.owned().length}.`},b=>{
    const own=LF.owned(),h=LF.homeOf(ST.home);
    if(atDealer&&LF.wanted())b.append(resprayRow());
    if(atDealer)b.append(repairRow());
    if(!atDealer)b.append(note('Pick the vehicle you drive. It is swapped in where your car is now. New vehicles are sold at Northline Motors in Tech Park.'));
    for(const v of LF.VEH){const have=own.includes(v.id),cur=ST.car===v.id;if(!atDealer&&!have)continue;const acts=[];
      if(have){acts.push(btn(cur?'Driving':'Drive',()=>{LF.setCar(v.id);flashTip(`You are driving the ${v.n}.`);reApp()},cur?'':'pri',cur));if(atDealer&&v.p>0)acts.push(btn(`Sell for ${Math.round(v.p/2)}`,()=>{const r=LF.sellCar(v.id);flashTip(r==='ok'?`You sold the ${v.n} for ${Math.round(v.p/2)} credits.`:r==='held'?'That car is held at City Police HQ. Pay the impound fee before you sell it.':'Keep at least one vehicle.');reApp()},'',own.length<2||ST.imp===v.id))}
      else{const r=ST.debt>0&&v.p>0?'debt':ST.cr<v.p?'cash':own.length>=h.g?'space':'';acts.push(btn(v.p?`Buy for ${v.p.toLocaleString('en-US')}`:'Take it free',()=>{const x=LF.buyCar(v.id);flashTip(x==='ok'?`The ${v.n} is yours, and you are driving it.`:x==='debt'?'Pay your unpaid fines at City Police HQ first.':x==='space'?'Your home has no free parking space. Sell a vehicle or move somewhere bigger.':'You need more credits for that.');reApp()},'pri',!!r))}
      const why=have&&ST.imp===v.id?' · Held at City Police HQ until the impound fee is paid':!have&&atDealer?(ST.debt>0&&v.p>0?' · Pay your unpaid fines at City Police HQ first':ST.cr<v.p?` · You need ${(v.p-ST.cr).toLocaleString('en-US')} more credits`:own.length>=h.g?' · No free parking space at home':''):'';
      b.append(row((ST.paints&&ST.paints[v.id])||v.col,v.n,`${v.kmh} km/h top speed · ${v.k}${why}`,acts,cur))}
    const cv=LF.vehOf(ST.car),pr=el('div',{className:'swr'},el('em',{textContent:'Paint'}));
    for(const c of['#c2452d','#e8b62e','#c8d33a','#2f5d8a','#2f5d50','#6b4c9a','#f1f1ec','#1e1611','#8a8f96',cv.col]){const on=((ST.paints&&ST.paints[ST.car])||cv.col)===c;pr.append(el('button',{type:'button','--c':c,className:on?'on':'',title:'Paint '+cv.n,on:()=>{(ST.paints=ST.paints||{})[ST.car]=c;LF.applyCar();LF.save();reApp()}}))}
    if(LF.wanted())b.append(note(atDealer?'While the police are after you, the only paint job on offer is a respray.':'You can change the paint once the police stop chasing you.'));else b.append(note(`Paint for the ${cv.n}, free of charge:`),pr);
    if(!atDealer)b.append(el('div',{className:'bt',style:'justify-content:flex-start'},btn('Show the way to Northline Motors',()=>{closeApp();setRoute(LF.DEAL.x,LF.DEAL.z,LF.DEAL.n)},'act pri')))})}
  /* homes */
  function renderHomes(){openApp('Homes',()=>`${credSub()} Rent is paid as each new day starts. Owning a home costs nothing more.`,b=>{
    const own=ST.homes||[],cars=LF.owned().length;
    for(const h of LF.HOMES){const cur=ST.home===h.id,ow=own.includes(h.id),re=ST.rentH===h.id,acts=[];let st;
      if(h.id==='hostel'){st='Free'}else if(ow)st='You own it';else if(re)st=`You rent it for ${h.r} a day`;else st=`Rent ${h.r} a day or buy for ${h.p.toLocaleString('en-US')}`;
      if(cur)acts.push(btn('Your home',null,'',true));
      else if(h.id==='hostel'||ow||re)acts.push(btn('Move in',()=>{const r=LF.moveIn(h.id);flashTip(r==='ok'?`You moved into the ${h.n}.`:'It has too few parking spaces for your vehicles. Sell one first.');reApp()},'pri',cars>h.g));
      if(!ow&&!re&&h.id!=='hostel'){acts.push(btn(`Rent`,()=>{const r=LF.rentHome(h.id);flashTip(r==='ok'?`You rent the ${h.n}. Today's ${h.r} credits are paid.`:r==='space'?'It has too few parking spaces for your vehicles.':'You need more credits for that.');reApp()},'',ST.cr<h.r||cars>h.g));
        acts.push(btn('Buy',()=>{const r=LF.buyHome(h.id);flashTip(r==='ok'?`The ${h.n} is yours, and you have moved in.`:r==='bought'?`The ${h.n} is yours. Sell a vehicle to fit them all, then move in.`:r==='debt'?'Pay your unpaid fines at City Police HQ first.':'You need more credits for that.');reApp()},'pri',ST.cr<h.p||ST.debt>0))}
      if(re&&!ow)acts.push(btn('Stop renting',()=>{LF.endRent();flashTip(`You no longer rent the ${h.n}.`);reApp()}));
      acts.push(btn('Show the way',()=>{closeApp();setRoute(h.x,h.z,h.n)}));
      b.append(row(cur?'#21c37a':ow?'#2f6b58':re?'#7ab8a0':'#d9d6cf',h.n,`${h.d} · ${st} · ${h.k}`,acts,cur))}
    b.append(note('Your home is the green beacon. Go there to sleep until morning, change your look and swap vehicles.'))})}
  /* character */
  function swRow(label,list,cur,f){const r=el('div',{className:'swr'},el('em',{textContent:label}));for(const c of list)r.append(el('button',{type:'button','--c':c,className:c===cur?'on':'',title:label+' colour',on:()=>f(c)}));return r}
  function lookOf(){const c=LF.chOf(ST.perk),l=ST.look||{};return{top:l.top||c.top,bot:l.bot||c.bot,skin:l.skin||c.skin,av:l.av}}
  function renderChar(){openApp('Your character',()=>{const c=LF.chOf(ST.perk);return`${c.t}. ${c.perk}.`},b=>{
    const lk=lookOf(),set=(k,v)=>{ST.look=Object.assign(lookOf(),{[k]:v});LF.applyAll();LF.save();reApp()};
    const nm=el('input',{type:'text',value:ST.name||'',maxLength:18,ariaLabel:'Your name'});nm.addEventListener('change',()=>{ST.name=nm.value.trim().slice(0,18)||LF.chOf(ST.perk).n;LF.applyAll();LF.save();reApp()});
    const pk=picksOf(ST.perk),cur=ST.look&&pk.includes(ST.look.av)?ST.look.av:pk[0];
    b.append(el('div',{className:'swr'},el('em',{textContent:'Name'}),nm),lookRow(cur,pk,v=>set('av',v)));
    const kv=el('div',{className:'kv'});for(const[v,k]of[[ST.cr.toLocaleString('en-US'),'credits'],[ST.jobs||0,'jobs done'],[ST.hrs||0,'hours of study'],[GM.visited.size+'/8','hubs found'],[(ST.fines||0).toLocaleString('en-US'),'credits paid in fines'],['Day '+((ST.day||0)+1),'in the city']])kv.append(el('div',null,el('b',{textContent:String(v)}),el('span',{textContent:k})));
    b.append(kv,note('Your look shows when you walk. Becoming someone else in the street (Q) lets you live their day, and your own character is waiting when you start a new game.'))})}
  /* licence, fines and the police */
  const BY={camera:'speed camera',police:'police',report:'witness'};
  function renderLic(atHQ){openApp(atHQ?LF.HQ.n:'Driving licence',()=>`${credSub()} The speed limit in town is ${LF.LIMIT} km/h.`,b=>{
    const pts=ST.pts||0,su=LF.susp(),wa=LF.wanted();
    b.append(el('p',{className:'note',textContent:`${pts} of 12 points. At 12 points your licence is suspended for 6 hours. One point comes off for every 3 hours without an offence.`}),el('div',{className:'bar'},el('i',{style:`width:${Math.min(100,pts/12*100)}%`})));
    if(su)b.append(note(`Your licence is suspended for another ${su} of game time. Walk, ride the maglev or take a ride share. Driving now costs 250 credits.`));
    if(wa)b.append(note(`The police are chasing you, level ${wa} of 3. Stay out of their sight to lose them. If they catch you, it costs ${500+250*(wa-1)} credits, and your car is held at City Police HQ until you pay a ${LF.IMPOUND_FEE} credit impound fee. A respray at Northline Motors while no officer can see you ends the chase for ${fmtCr(LF.resprayCost())}, or you can settle it for ${300*wa} at City Police HQ.`));
    const ow=ST.debt|0,od=LF.overdue();if(ow>0)b.append(note(`You owe ${fmtCr(ow)} in unpaid fines. Until you pay ${atHQ?'them':'them at City Police HQ'}, you cannot buy vehicles or homes. `+(od==='now'?'You have owed them for over a day, so any officer who sees you will give chase.':`Pay within ${od} of game time, or the police will come after you.`)));
    const sc=300*(wa||1);if(atHQ&&ST.imp){const iv=LF.vehOf(ST.imp);b.append(row('#c2452d','Collect your '+iv.n,`It is held here. The impound fee is ${fmtCr(LF.IMPOUND_FEE)}, paid in credits.`,[btn('Pay '+LF.IMPOUND_FEE,()=>{const r=LF.hqPay('impound');flashTip(r==='ok'?`Paid. Your ${iv.n} is free to drive.`:r==='cash'?`You need ${fmtCr(LF.IMPOUND_FEE)}.`:'Nothing is held here.');reApp()},'pri',ST.cr<LF.IMPOUND_FEE)]))}
    if(atHQ){if(ow>0)b.append(row('#c2452d','Pay unpaid fines',`You owe ${fmtCr(ow)}. You pay what you can now, and the rest stays owed.`,[btn(ST.cr>=ow?'Pay '+ow.toLocaleString('en-US'):'Pay '+Math.max(0,ST.cr|0).toLocaleString('en-US'),()=>{const r=LF.hqPay('debt');flashTip(r==='ok'?'Paid. You owe nothing now.':r==='part'?`Paid what you had. You still owe ${fmtCr(ST.debt)}.`:r==='cash'?'You have no credits to pay with.':'You owe nothing.');reApp()},'pri',!(ST.cr>0))]));b.append(row('#4a8cff','Settle the chase',`${sc} credits. The police call off the chase.`,[btn('Pay '+sc,()=>{const r=LF.hqPay('wanted');flashTip(r==='ok'?'Settled. The police called off the chase.':r==='cash'?`You need ${sc} credits.`:'Nobody is chasing you.');reApp()},'pri',!wa||ST.cr<sc)]),
      row('#4a8cff','Road safety class','150 credits. Takes 3 points off your licence.',[btn('Take the class',()=>{const r=LF.hqPay('class');flashTip(r==='ok'?'Class done. 3 points are off your licence.':r==='cash'?'You need 150 credits.':'Your licence has no points.');reApp()},'pri',!pts||ST.cr<150)]))}
    const log=ST.log||[];b.append(note(log.length?'Recent fines':'No fines yet. Keep it that way.'));
    for(const f of log.slice(0,6))b.append(row('#c2452d',f.n,`${f.at} · ${f.f} credits · ${f.p} ${f.p===1?'point':'points'} · ${BY[f.by]||f.by}`,[]));
    b.append(note('Fines: speeding 60 plus 10 for every 5 km/h over, red light 150, driving on the pavement 90, crashing into a car 120 and up, hitting someone 250. Speed cameras stand at many junctions, and officers fine whatever they see. When the police flash you, stop within 9 seconds. Drive off and they chase you: more units, then rams, roadblocks and spike strips. Fines left unpaid for a day of game time also bring a chase.'));
    if(!atHQ)b.append(el('div',{className:'bt',style:'justify-content:flex-start'},btn('Show the way to City Police HQ',()=>{closeApp();setRoute(LF.HQ.x,LF.HQ.z,LF.HQ.n)},'act pri')))})}
  /* your home */
  function renderHome(){const h=LF.home();openApp(h?h.n:'Home',()=>`${credSub()} It is ${GM.hhmm(GM.clock.h)}.`,b=>{
    b.append(row('#21c37a','Go inside','Park, get out and walk around your rooms.',[btn('Go in',goIn,'pri')]),row('#21c37a','Sleep until morning','Wakes you at 07:00. Rent is paid as each new day starts.',[btn('Sleep',()=>{const t=LF.sleep();closeApp();flashTip(t==='wanted'?'The police are after you, so you cannot sleep now. Lose them first, or settle at City Police HQ.':`Good morning. It is ${t}.`)})]),
      row('#21c37a','Change your look','Name, clothes and stats.',[btn('Open',renderChar)]),
      row('#21c37a','Your garage','Swap vehicles and paint.',[btn('Open',()=>renderGarage(false))]),
      row('#21c37a','Find another home','Rent or buy with your credits.',[btn('Open',renderHomes)]))})}
  function goIn(){closeAll();const r=LF.enter();flashTip(r==='in'?`Welcome home. Walk up to the bed, desk, wardrobe, TV or key console and ${coarse?'tap the button':'press E'}.`:r==='seen'?'The police can see you. Lose them before you go inside.':r==='slow'?'Stop the car first.':r==='far'?'Walk up to your front door first.':'You cannot go inside right now.')}
  function openPlace(p){if(!p)return;const k=p.k,t=lastT2;
    if(k==='home'){if(t&&!t.walk)renderHome();else goIn()}else if(k==='deal')renderGarage(true);else if(k==='hq')renderLic(true);
    else if(k==='i-door'){closeAll();LF.leave();flashTip('You step back outside.')}else if(k==='i-bed')renderBed();else if(k==='i-desk')renderDesk();else if(k==='i-ward')renderChar();else if(k==='i-tv')renderNews();else if(k==='i-keys')renderGarage(false);else if(k==='food')renderFood(p);else if(k==='race')renderRace(p.i)}
  function renderBed(){openApp('Your bed',()=>`It is ${GM.hhmm(GM.clock.h)}. ${credSub()}`,b=>{b.append(
    row('#21c37a','Sleep until morning','Wakes you at 07:00. Rent is paid as each new day starts.',[btn('Sleep',()=>{const t=LF.sleep();closeApp();flashTip(t==='wanted'?'The police are after you, so you cannot sleep now. Lose them first, or settle at City Police HQ.':`Good morning. It is ${t}.`)},'pri')]),
    row('#21c37a','Nap for an hour','The clock moves on one hour.',[btn('Nap',()=>{const t=LF.nap();reApp();flashTip(t==='wanted'?'The police are after you, so you cannot sleep now. Lose them first, or settle at City Police HQ.':`You wake up at ${t}.`)})]))})}
  function renderDesk(){openApp('Your desk',()=>`${credSub()} ${ST.hrs||0} hours of study so far.`,b=>{const pay=ST.perk==='student'?15:5;b.append(
    row('#f3a614','Study online for an hour',`Adds to your study hours and pays a ${pay} credit study grant.`,[btn('Study',()=>{const h=LF.studyHome();reApp();flashTip(`An hour of study done. ${h} hours in total.`)},'pri')]),
    row('#f3a614','Saves','Save slots, export and import.',[btn('Open',renderSaves)]),
    row('#2a4bbd','Camera and light','Views, brightness, time of day and lights.',[btn('Open',renderView)]),row('#f3a614','Settings','Sound and quality.',[btn('Open',renderSettings)]))})}
  function renderNews(){openApp('City news',()=>`${GM.hhmm(GM.clock.h)} · Day ${(ST.day||0)+1}`,b=>{const w=LF.wanted(),h=GM.clock.h,day=h>=6&&h<19;
    b.append(row('#4a8cff','Police',w?`Units are searching the streets for a driver. Chase level ${w} of 3.`:`Quiet streets ${day?'today':'tonight'}. Speed cameras are watching the junctions.`,[]),
      row('#f3a614','Course library',`You have found ${GM.visited.size} of the 8 learning hubs. Each hub has its own shelf in the library.`,[]),
      row('#21c37a','Your street',ST.susp?'Your licence is suspended, so the car stays parked for now.':`Your licence has ${ST.pts||0} of 12 points.`,[]),
      row('#9b87f5','Northline Motors','New vehicles are in the showroom. Each one drives differently.',[]))})}
  /* the title screen and a new game */
  const NG={step:0,name:'',perk:'student',look:null,car:'arc',home:'hostel',buy:false};
  /* portraits of the Rocketbox people, cut from the library's own preview renders */
  const face=(id,alt)=>el('img',{className:'face',src:`people/face/${id}.webp`,alt:alt||'',width:48,height:62,loading:'lazy',decoding:'async'});
  const picksOf=id=>LF.PICKS[id]||LF.PICKS.visitor;
  function lookRow(cur,ids,f){const r=el('div',{className:'swr looks'},el('em',{textContent:'Look'}));ids.forEach((id,n)=>r.append(el('button',{type:'button',className:id===cur?'on':'',title:'Look '+(n+1),ariaLabel:'Look '+(n+1)+(id===cur?', chosen':''),on:()=>f(id)},face(id))));return r}
  function title(screen){closeAll();inTitle=true;ttlScr=screen||null;if(pvOn&&!(screen==='new'&&NG.step===2)){pvOn=false;LF.preview(null)}drv.classList.add('intitle');paused=true;ttl.hidden=false;ttc.textContent='';if(GM.G.watch<0)GM.watch('next');
    ttl.classList.toggle('home',!screen);
    if(!screen){const signed=(()=>{const c=CL&&CL.cloudView();return!!(c&&c.signedIn)})(),fresh=()=>{Object.assign(NG,{step:anySlot()?0:1,slot:freeSlot(),name:'',perk:'student',look:null,car:'arc',home:'hostel',buy:false});title('new')};
      const act=el('div',{className:'tact'});
      if(ST.started)act.append(btn(`Continue as ${ST.name||'you'}`,()=>startGame(false),'tp'),btn('New game',fresh,'tq'));else act.append(btn('Play',fresh,'tp'));
      const links=el('div',{className:'tlinks'},btn('Load a save',()=>title('load')),btn(signed?'Account':'Sign in',()=>title('acct')),btn('Credits',()=>title('cred')));
      ttc.append(el('div',{className:'tm'},el('h1',{className:'tlogo',textContent:'Stacks City'}),el('p',{className:'tlede',textContent:'Drive, walk and earn your way around an open city.'}),...noticeEls(),act,links));
      act.querySelector('button').focus({preventScroll:true});return}
    if(screen==='acct'){const cd=el('div',{className:'card sic'}),v=CL?CL.cloudView():null,sg=!!(v&&v.signedIn);cd.append(el('p',{className:'sib'},el('button',{type:'button',textContent:'Back',on:()=>title(null)})),el('h2',{textContent:sg?'Your account':v&&v.mailTo?'Check your email':'Sign in to Stacks City'}));accountUI(cd,()=>title('acct'));ttc.append(cd);const f=cd.querySelector(coarse?'.pvb,.go':'input,.pvb,.go');if(f)f.focus({preventScroll:true});return}
    if(screen==='load'||screen==='cred'){const cd=el('div',{className:'card'});if(screen==='load'){cd.append(el('h2',{textContent:'Load or import'}),el('p',{textContent:'Three save slots live in this browser. Export a slot to keep it safe or move it to another device.'}));savesUI(cd,false,()=>title('load'))}else{cd.append(el('h2',{textContent:'Credits'}));creditsUI(cd)}cd.append(el('div',{className:'nav'},btn('Back',()=>title(null),'pri')));ttc.append(cd);cd.querySelector('button').focus({preventScroll:true});return}
    const cd=el('div',{className:'card'}),nav=el('div',{className:'nav'}),c=LF.chOf(NG.perk),lk=NG.look||{top:c.top,bot:c.bot,skin:c.skin},cash=1200+(NG.perk==='visitor'?600:0);
    const back=btn('Back',()=>{NG.step--;title(NG.step>0||(NG.step===0&&anySlot())?'new':null)});
    if(NG.step===0){cd.append(el('p',{className:'step',textContent:'Before you start'}),el('h2',{textContent:'Pick a save slot'}),el('p',{textContent:'The game saves into this slot as you play. Picking a used slot replaces it.'}));const sl=el('div',{className:'picks'});
      for(let i=0;i<3;i++){const s=LF.slotInfo(i);sl.append(el('button',{type:'button',className:NG.slot===i?'on':'',on:()=>{NG.slot=i;title('new')}},el('i',{className:'sw','--c':s.empty?'#d9d6cf':'#c2452d'}),el('b',{textContent:'Slot '+(i+1)}),el('span',{textContent:s.empty?'Empty':`${s.name} · Day ${s.day}`}),el('span',{textContent:s.empty?'Ready for a new game':'This game will be replaced'})))}
      cd.append(sl);nav.append(btn('Back',()=>title(null)),btn('Next: who you are',()=>{NG.step=1;title('new')},'pri'))}
    else if(NG.step===1){cd.append(el('p',{className:'step',textContent:'Step 1 of 3'}),el('h2',{textContent:'Who are you?'}),el('p',{textContent:'Each character has a perk.'}));
      const ch=el('div',{className:'chars'});for(const x of LF.CHARS)ch.append(el('button',{type:'button',className:x.id===NG.perk?'on':'',on:()=>{NG.perk=x.id;NG.look=null;title('new')}},face(picksOf(x.id)[0]),el('b',{textContent:`${x.n}, ${x.t.toLowerCase()}`}),el('span',{textContent:x.perk})));
      const nm=el('input',{type:'text',value:NG.name,maxLength:18,placeholder:c.n,ariaLabel:'Your name'});nm.addEventListener('input',()=>NG.name=nm.value);
      const set=(k,v)=>{NG.look=Object.assign({},lk,{[k]:v});title('new')};
      const pk=picksOf(NG.perk),cur=lk.av&&pk.includes(lk.av)?lk.av:pk[0];
      cd.append(ch,el('div',{className:'swr'},el('em',{textContent:'Name'}),nm),lookRow(cur,pk,v=>set('av',v)));
      nav.append(back,btn('Next: your vehicle',()=>{NG.step=2;title('new')},'pri'))}
    else if(NG.step===2){cd.append(el('p',{className:'step',textContent:'Step 2 of 3'}),el('h2',{textContent:'Pick your first vehicle'}),el('p',{textContent:'These three are free. Faster ones are for sale at Northline Motors.'}));
      pvOn=true;LF.preview(NG.car);const pk=el('div',{className:'picks'});for(const v of LF.VEH.filter(v=>!v.p))pk.append(el('button',{type:'button',className:v.id===NG.car?'on':'',on:()=>{NG.car=v.id;title('new')}},el('i',{className:'sw','--c':v.col}),el('b',{textContent:v.n}),el('span',{textContent:`${v.kmh} km/h top speed`}),el('span',{textContent:v.k})));
      cd.append(pk);nav.append(back,btn('Next: your home',()=>{NG.step=3;title('new')},'pri'))}
    else{cd.append(el('p',{className:'step',textContent:'Step 3 of 3'}),el('h2',{textContent:'Where will you live?'}),el('p',{textContent:`You start with ${cash.toLocaleString('en-US')} credits. Rent is paid each morning, and buying costs nothing after that.`}));
      const pk=el('div',{className:'picks'});for(const h of LF.HOMES){const opts=h.id==='hostel'?[['Free',false,true]]:[[`Rent ${h.r} a day`,false,cash>=h.r],[`Buy for ${h.p.toLocaleString('en-US')}`,true,cash>=h.p]];
        for(const[t,buy,ok]of opts)pk.append(el('button',{type:'button',disabled:!ok,className:NG.home===h.id&&NG.buy===buy?'on':'',on:()=>{NG.home=h.id;NG.buy=buy;title('new')}},el('i',{className:'sw','--c':h.id==='hostel'?'#d9d6cf':'#21c37a'}),el('b',{textContent:h.n}),el('span',{textContent:`${t} · ${h.d}`}),el('span',{textContent:ok?h.k:'You need more credits for this one'})))}
      cd.append(pk);nav.append(back,btn('Start the game',()=>{LF.pickSlot(NG.slot==null?LF.slot():NG.slot);LF.newGame({name:NG.name,perk:NG.perk,look:NG.look,car:NG.car,home:NG.home,buy:NG.buy});startGame(true)},'pri'))}
    cd.append(nav);ttc.append(cd);const f=cd.querySelector('.on')||cd.querySelector('button');if(f)f.focus({preventScroll:true})}
  function startGame(fresh){setTimeout(()=>{if(CL&&CL.claimGifts)CL.claimGifts()},1500);ttl.hidden=true;inTitle=false;drv.classList.remove('intitle');GM.watch(-1);paused=false;LF.applyAll();const h=LF.home();if(h)GM.travel(h.x,h.z);
    hset('dpass',`${GM.visited.size}/8`);lastPts=lastWant=lastPl=lastSlim=lastPull='';lastCr=-1;lastSv=-1;lastMe='';
    flashTip(fresh?`Welcome, ${ST.name}. Your home is the green beacon. Open the menu (Esc) for jobs, the garage, homes and your licence.`:`Welcome back, ${ST.name}. You are at home.`);canvas.focus({preventScroll:true})}
  function quitToTitle(){ST.h=GM.clock.h;LF.save();if(CL)CL.flush();closeAll();title(null)}
  /* wiring */
  $('dmenu').onclick=()=>phone.hidden?openPhone():closePhone();$('phx').onclick=closePhone;$('appx').onclick=closeApp;
  $('dgar').onclick=()=>renderGarage(false);$('dhom').onclick=renderHomes;$('dchr').onclick=renderChar;$('dlicb').onclick=()=>renderLic(false);
  $('dlib').onclick=()=>{closeAll();if(go(-8,31))flashTip('The yellow ring takes you inside the library. Drive or walk into it.')};$('dquit').onclick=quitToTitle;
  $('dplace').onclick=()=>openPlace(lastT2&&lastT2.place);$('dsav').onclick=renderSaves;$('dacct').onclick=renderAccount;$('dcarb').onclick=renderCar;$('dgoal').onclick=renderGoals;$('qmap').onclick=()=>fmap.hidden?openMap():closeMap();$('qjobs').onclick=()=>{if(!inTitle&&!paused)openJobs()};$('qgoal').onclick=renderGoals;$('qcar').onclick=renderCar;$('qcall').onclick=()=>{if(!paused)callCar()};$('qlight').onclick=()=>{if(!paused)flashTip('Headlights: '+LF.lights()+'.')};$('qradio').onclick=()=>{if(!paused)doRadio()};$('qview').onclick=()=>{if(!paused)flashTip('View: '+GM.cam()+'.')};$('qreset').onclick=()=>{if(!paused&&!GM.G.walk)GM.reset()};$('qmore').onclick=()=>{const o=!drv.classList.contains('dmore');drv.classList.toggle('dmore',o);$('qmore').setAttribute('aria-expanded',String(o))};$('hdock').addEventListener('click',e=>{const b=e.target.closest('.dkb');if(b&&b.id!=='qmore'&&drv.classList.contains('dmore')){drv.classList.remove('dmore');$('qmore').setAttribute('aria-expanded','false')}});$('qfs').onclick=doFs;$('qsnd').onclick=doSnd;$('qset').onclick=renderSettings;$('qwx').onclick=()=>{if(!paused)doWx()};$('qclk').onclick=()=>{if(!paused)doClock()};$('qtilt').onclick=doTilt;$('dkeys').onclick=renderKeys;$('dkeyl').onclick=renderKeys;$('dset').onclick=renderSettings;$('dcred').onclick=renderCredits;$('dfb').onclick=renderFeedback;
  addEventListener('pointerdown',()=>LF.sndInit(),{passive:true});document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a,[role=button],[role=tab],summary,input[type=checkbox]');if(b&&!b.disabled)LF.aui('click')},true);addEventListener('keydown',()=>LF.sndInit());
/* ---------- account: Supabase sign-in, cloud saves and leaderboards (cloud.js) ---------- */
  let CL=null,ttlScr=null,clSig='',confSeen='';const ACC={email:'',code:'',name:null,msg:'',delAsk:0};
  const provN={google:'Google',github:'GitHub',email:'email'};
  function acctLabel(){const v=CL&&CL.cloudView();return v&&v.signedIn?`Account: ${v.name||'signed in'}`:'Sign in'}
  const fms=ms=>{const t=ms/1000,m=Math.floor(t/60);return`${m}:${(t-m*60).toFixed(1).padStart(4,'0')}`};
  function boardUI(i){const box=el('div',{className:'acct'},el('b',{textContent:'Leaderboard'}));const msg=note('Loading the leaderboard…');box.append(msg);
    if(!CL){msg.textContent='The leaderboard is not available right now.';return box}
    CL.board(i).then(r=>{if(!r.ok){msg.textContent=r.err||'The leaderboard could not be loaded.';return}const v=CL.cloudView();
      msg.textContent=r.rows.length?(v.signedIn?(r.me?`You are number ${r.me.rank} with ${fms(r.me.best_ms)}.`:'Finish this race to get on the board.'):'Sign in from Account to post your times here.'):(v.signedIn?'No times yet. Be the first.':'No times yet. Sign in from Account to post yours.');
      if(r.rows.length){const ol=el('ol',{className:'lb'});r.rows.forEach((x,n)=>ol.append(el('li',{className:x.me?'me':''},el('i',{textContent:String(n+1)}),el('span',{textContent:x.name}),el('i',{textContent:MED[x.medal]||''}),el('em',{textContent:fms(x.ms)}))));box.append(ol)}}).catch(()=>{msg.textContent='The leaderboard could not be loaded.'});return box}
  /* v33.2: sign-in and account, one plain form. Shared by the home screen and the in-game Account app */
  const GICON='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>',
    HICON='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';
  const abtn=(t,f,cls,dis)=>el('button',{type:'button',className:cls||'sec',textContent:t,on:f,disabled:!!dis});
  function pvBtn(name,icon,f){const b=el('button',{type:'button',className:'pvb',on:f});const i=el('span',{className:'pvi'});i.innerHTML=icon;b.append(i,el('span',{textContent:'Continue with '+name}));return b}
  function field(label,input){const id='f'+Math.random().toString(36).slice(2,8);input.id=id;return el('div',{className:'fld'},el('label',{htmlFor:id,textContent:label}),input)}
  function accountUI(b,redraw){const v=CL?CL.cloudView():{state:'loading'},box=el('div',{className:'acct'});b.append(box);
    if(v.state==='off'||v.state==='loading'){box.append(el('p',{className:'lead',textContent:'Connecting to the cloud…'}));return}
    if(v.state==='unavailable'){box.append(el('p',{className:'lead',textContent:v.err||'Sign-in is not available right now. Your game still saves in this browser.'}));return}
    if(!v.signedIn&&v.maint)box.append(...cloudNotes(v));
    const err=el('p',{className:'err',role:'alert',textContent:v.err||ACC.msg||''});err.hidden=!err.textContent;ACC.msg='';
    if(!v.signedIn){
      if(v.mailTo){const code=el('input',{type:'text',className:'code',inputMode:'numeric',autocomplete:'one-time-code',maxLength:10,placeholder:'000000',value:ACC.code});code.addEventListener('input',()=>ACC.code=code.value);
        const go=()=>{CL.emailCode(code.value).then(e=>{if(!e)ACC.code=''})};code.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});
        box.append(el('p',{className:'lead'},'We sent a sign-in email to ',el('b',{textContent:v.mailTo}),'. Open the link in it on this device, or type the code from it here.'),
          field('Sign-in code',code),err,abtn(v.busy?'Checking…':'Sign in',go,'go',v.busy),
          el('div',{className:'lnks'},abtn('Send the email again',()=>CL.emailLink(v.mailTo),'lnk',v.busy),abtn('Use another email',()=>CL.cancelEmail(),'lnk')));return}
      const em=el('input',{type:'email',autocomplete:'email',placeholder:'you@example.com',value:ACC.email});em.addEventListener('input',()=>ACC.email=em.value);
      const send=()=>CL.emailLink(em.value);em.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send()}});
      box.append(el('p',{className:'lead',textContent:'Keep your saves in the cloud, play on any device and post your race times. You can always play without an account.'}),
        el('div',{className:'pv'},pvBtn('Google',GICON,()=>CL.signInWith('google')),pvBtn('GitHub',HICON,()=>CL.signInWith('github'))),
        el('p',{className:'or'},el('span',{textContent:'or'})),field('Email',em),err,abtn(v.busy?'Sending…':'Email me a sign-in link',send,'go',v.busy),
        el('p',{className:'fine',textContent:'Saves in this browser stay where they are, whether you sign in or not.'}));return}
    if(ACC.name==null)ACC.name=v.name||'';
    const shown=ACC.name||v.name||v.email||'Player';
    box.append(el('div',{className:'me'},el('span',{className:'av',ariaHidden:'true',textContent:shown.trim().charAt(0).toUpperCase()||'P'}),
      el('div',null,el('b',{textContent:v.name||'No leaderboard name yet'}),el('span',{textContent:`${provN[v.provider]||v.provider}${v.email?', '+v.email:''}`})),
      el('em',{textContent:v.busy?'Syncing…':v.lastSync&&v.canSave?'Saves synced':''})),...cloudNotes(v));
    for(const c of v.conflicts)box.append(el('div',{className:'slot'},el('div',null,el('b',{textContent:`Slot ${c.slot+1} has a newer cloud save`}),el('span',{textContent:`${c.name}, day ${c.day}, ${fmtCr(c.cr)}, ${whenSaved(c.at)}. The game you are playing is older.`})),
      el('div',{className:'row2'},abtn('Load the cloud save',()=>{CL.keepCloud(c.slot).then(()=>{closeAll();startGame(false)})},'go'),abtn('Keep this game',()=>CL.keepLocal(c.slot)))));
    const nm=el('input',{type:'text',maxLength:18,value:ACC.name});nm.addEventListener('input',()=>ACC.name=nm.value);
    box.append(el('div',{className:'inl'},field('Name on the leaderboards',nm),abtn('Save',()=>CL.setName(nm.value).then(e=>{ACC.msg=e||'Name saved.';ACC.name=null;redraw()}))),err,
      el('div',{className:'row2'},abtn('Sync now',()=>CL.syncAll()),abtn('Sign out',()=>CL.signOut().then(()=>{ACC.name=null;redraw()}))));
    box.append(el('details',{className:'data'},el('summary',{textContent:'Delete your data'}),el('p',{className:'fine',textContent:'Deleting your cloud data removes your cloud saves and race times. Deleting your account removes everything, including your sign-in. Saves in this browser stay either way.'}),
      el('div',{className:'row2'},ACC.delAsk===1?abtn('Sure? Delete cloud data',()=>CL.deleteCloudData().then(e=>{ACC.delAsk=0;ACC.msg=e||'Your cloud saves and race times are deleted.';redraw()}),'dng'):abtn('Delete cloud data',()=>{ACC.delAsk=1;redraw()},'dng'),
        ACC.delAsk===2?abtn('Sure? Delete my account',()=>CL.deleteAccount().then(e=>{ACC.delAsk=0;ACC.msg=e||'Your account is deleted.';redraw()}),'dng'):abtn('Delete my account',()=>{ACC.delAsk=2;redraw()},'dng'))));
    if(ACC.delAsk)box.querySelector('details.data').open=true}
  function noticeEls(){const v=CL?CL.cloudView():null;if(!v||!v.news)return[];const out=[];
    if(v.update)out.push(el('div',{className:'tn maint'},el('b',{textContent:'A new version is out'}),el('span',{textContent:'Reload the page to get it. Your saves stay.'}),btn('Reload now',()=>{try{LF.save&&LF.save()}catch(e){}location.reload()},'pri')));
    if(v.cfg&&v.cfg.event)out.push(el('div',{className:'tn event'},el('b',{textContent:v.cfg.event}),el('span',{textContent:evLine(v.cfg)})));
    if(v.maint)out.push(el('div',{className:'tn maint'},el('b',{textContent:'Maintenance'}),el('span',{textContent:v.maint.message||'Cloud saves and leaderboards are paused for a short while. Your game still saves in this browser.'})));
    for(const n of v.news.slice(0,2))out.push(el('div',{className:'tn '+n.kind},el('b',{textContent:n.title}),n.body?el('span',{textContent:n.body}):null));markSeen(v);return out}
  const SEENK='stacks-news-seen';function seenSet(){try{return new Set(JSON.parse(localStorage.getItem(SEENK)||'[]'))}catch(e){return new Set()}}
  function markSeen(v){const s=seenSet();for(const n of v.news)s.add(String(n.id));if(v.maint)s.add('m:'+v.maint.message);try{localStorage.setItem(SEENK,JSON.stringify([...s].slice(-40)))}catch(e){}}
  function newsTips(v){if(inTitle||!v.news)return;const s=seenSet();let t='';if(v.maint&&!s.has('m:'+v.maint.message))t='Maintenance: '+(v.maint.message||'cloud saves and leaderboards are paused for a short while.');
    else{const n=v.news.find(n=>!s.has(String(n.id)));if(n)t=n.title+(n.body?': '+n.body:'')}if(t){flashTip(t.length>170?t.slice(0,167)+'…':t);markSeen(v)}}
  function cloudNotes(v){const o=[];if(v.maint)o.push(note('Maintenance: '+(v.maint.message||'cloud saves and leaderboards are paused for a short while.')+' Your game still saves in this browser.'));
    if(v.ban)o.push(el('p',{className:'note err',textContent:`${v.ban.scope==='full'?'Your account cannot post race times or save to the cloud':'Your account cannot post race times'}${v.ban.until?' until '+new Date(v.ban.until).toLocaleString():''}.${v.ban.reason?' Reason: '+v.ban.reason:''} Your race times are hidden from the leaderboards meanwhile.`}));
    else if(!v.maint&&!v.canSave)o.push(note('Cloud saves are paused right now. Your game still saves in this browser.'));
    else if(!v.maint&&!v.canPost)o.push(note('New race times are paused right now.'));return o}
  /* v30: live settings from the staff portal: fine and pay multipliers, city events, version check */
  let evSeen='',updSeen=false;
  function evLine(c){const p=[];if(c.pay!==1)p.push(`job pay x${c.pay}`);if(c.race!==1)p.push(`race prizes x${c.race}`);if(c.fine!==1)p.push(`fines x${c.fine}`);return(p.length?p.join(', ')+'. ':'')+(c.eventUntil?'Until '+new Date(c.eventUntil).toLocaleString()+'.':'On now.')}
  function liveCfg(v){const c=v.cfg;if(!c)return;const L=LF.live;if(L){L.fine=c.fine;L.pay=c.pay;L.race=c.race}
    if(!inTitle&&c.event&&evSeen!==c.event){evSeen=c.event;setTimeout(()=>flashTip(c.event+': '+evLine(c)),800)}
    if(!inTitle&&v.update&&!updSeen){updSeen=true;flashTip('A new version of the game is out. Save and reload the page to get it.')}}
  function renderFeedback(){const F={k:'bug',m:'',msg:''};openApp('Feedback','Tell the people who run the city what went wrong or what you would like.',function draw(b){
    const v=CL?CL.cloudView():null;if(!v||v.state==='unavailable'){b.append(note('Feedback cannot be sent right now.'));return}
    if(!v.fbOn){b.append(note('Feedback is closed for now. Try again later.'));return}
    const kinds=[['bug','Something broke'],['idea','An idea'],['player','Another player'],['other','Something else']];
    const seg=el('div',{className:'bt'});for(const[k,n]of kinds)seg.append(btn(n,()=>{F.k=k;b.textContent='';draw(b)},F.k===k?'pri':''));
    const ta=el('textarea',{maxLength:1000,rows:5,placeholder:F.k==='bug'?'What happened, and where in the city?':F.k==='player'?'Which name, which leaderboard, and what did they do?':'Write it here',ariaLabel:'Your message',value:F.m});ta.style.cssText='width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);resize:vertical';ta.addEventListener('input',()=>F.m=ta.value);
    const msg=el('p',{className:'note',ariaLive:'polite',textContent:F.msg});
    const G=GM.G||{},ctx={day:(ST.day|0)+1,car:String(ST.car||'').slice(0,20),walk:!!G.walk,x:Math.round(G.walk&&GM.W?GM.W.x:G.x||0),z:Math.round(G.walk&&GM.W?GM.W.z:G.z||0)};
    b.append(seg,ta,msg,el('div',{className:'bt'},btn('Send',()=>{msg.textContent='Sending…';CL.sendFeedback(F.k,F.m,ctx).then(e=>{if(e){F.msg=e;msg.textContent=e;return}F.m='';F.msg='Thank you. Your message is with the staff.';b.textContent='';draw(b)})},'pri')),
      note('Your message goes with the game version, the day in your game and where you are on the map'+(v.signedIn?', and your account so the staff can follow up':'')+'.'))})}
  function renderAccount(){openApp('Account','Sign in, cloud saves and leaderboards.',b=>accountUI(b,reApp))}
  function cloudChanged(v){liveCfg(v);const sig=[v.cfg?v.cfg.event:'',v.update,v.fbOn,v.statsOn,v.state,v.signedIn,v.mailTo,v.err,v.busy,v.name,v.conflicts.length,!!v.lastSync,(v.news||[]).map(n=>n.id+n.title).join(','),v.maint?v.maint.message:'-',v.ban?v.ban.scope+v.ban.until:'-',v.canSave,v.canPost].join('|');newsTips(v);if(sig!==clSig){clSig=sig;
      if(inTitle&&ttc&&!ttl.hidden&&(ttlScr==='acct'||ttlScr==null))title(ttlScr);else if(!appP.hidden&&$('appt').textContent==='Account')reApp()}
    const cs=v.conflicts.map(c=>c.slot).join(',');if(cs&&cs!==confSeen&&!inTitle)flashTip(`Your cloud save for slot ${v.conflicts[0].slot+1} is newer than this game. Open Account on your phone to choose which to keep.`);confSeen=cs}
  import('../cloud/cloud.js').then(m=>{CL=m;if(m.markReady)m.markReady();const H=LF.cloud.H;H.save=i=>m.saved(i);H.del=i=>m.deleted(i);H.ev=(n,p)=>m.ev(n,p);H.race=(r,t,md)=>m.raced(r,t,md).then(ok=>{if(ok)setTimeout(()=>flashTip('Your time is on the leaderboard.'),5200)});
    m.onCloud(cloudChanged);return m.initCloud({exportSlot:LF.cloud.out,importSlot:LF.cloud.in,raceBests:LF.cloud.raceBests,slot:()=>LF.slot(),playing:()=>!inTitle&&!!ST.started,
      reloadSlot:()=>{LF.useSlot(LF.slot());if(inTitle)title(ttlScr)},gift:n=>LF.gift(n),tip:t=>setTimeout(()=>flashTip(t),600),
      inTitle:()=>inTitle,where:()=>LF.where(),ecoFlush:()=>LF.ecoFlush(),credits:()=>LF.credits(),gl:()=>({raw:GLI.raw,lost:GLI.lost,quality:ST.autoq===0?'fixed':'auto'})})}).catch(()=>{CL=null});
  function anySlot(){for(let i=0;i<3;i++)if(!LF.slotInfo(i).empty)return true;return false}
  function freeSlot(){for(let i=0;i<3;i++)if(LF.slotInfo(i).empty)return i;return LF.slot()}
  let delAsk=-1;
  function say(t){const s=$('iomsg');if(s&&(inTitle||!appP.hidden))s.textContent=t;else flashTip(t)}
  function whenSaved(at){if(!at)return'not saved yet';const m=Math.round((Date.now()-at)/60000);return m<1?'saved just now':m<60?`saved ${m} min ago`:m<1440?`saved ${Math.round(m/60)} h ago`:'saved '+new Date(at).toLocaleDateString()}
  function savesUI(b,inGame,redraw){const sl=el('div',{className:'slots'}),io=el('div',{className:'io'});
    for(let i=0;i<3;i++){const s=LF.slotInfo(i),acts=[];
      if(s.empty){if(inGame)acts.push(btn('Save here',()=>{LF.saveTo(i);redraw();say(`Saved to slot ${i+1}. The game now saves there.`)}))}
      else{if(inGame&&s.cur)acts.push(btn('Save now',()=>{LF.saveTo(i);redraw();say('Saved.')},'pri'));
        else acts.push(btn('Load',()=>{if(LF.useSlot(i)){closeAll();startGame(false)}else{redraw();say('That slot could not be loaded.')}},'pri'));
        acts.push(btn('Export',()=>exportUI(io,i,()=>importUI(io,redraw))));
        acts.push(delAsk===i?btn('Sure? Delete',()=>{LF.delSlot(i);delAsk=-1;if(s.cur&&inGame){closeAll();title(null);return}redraw()}):btn('Delete',()=>{delAsk=i;redraw()}))}
      sl.append(el('div',{className:'slot'+(s.cur?' cur':'')},el('div',null,el('b',{textContent:`Slot ${i+1}${s.cur&&!s.empty?' · in use':''}`}),el('span',{textContent:s.empty?'Empty':`${s.name}, ${s.t.toLowerCase()} · Day ${s.day} · ${fmtCr(s.cr)} · ${s.home} · ${whenSaved(s.at)}`})),el('div',{className:'bt'},...acts)))}
    const cv=CL?CL.cloudView():null;b.append(el('p',{className:'note',id:'iomsg',ariaLive:'polite'}),note(cv&&cv.signedIn?`Signed in as ${cv.name||cv.email}: these slots are also kept in the cloud.`:'Sign in from Account to keep these slots in the cloud and play them on other devices.'),sl,io);importUI(io,redraw)}
  function importUI(io,redraw){io.textContent='';let to=freeSlot();
    const ta=el('textarea',{placeholder:'Paste a save code (it starts with SC1.) or the text of an exported file',ariaLabel:'Save code to import'});
    const fi=el('input',{type:'file',accept:'.json,application/json,text/plain',ariaLabel:'Save file to import'});
    fi.addEventListener('change',()=>{const f=fi.files&&fi.files[0];if(!f)return;if(f.size>200000){say('That file is too big to be a save.');return}f.text().then(x=>{ta.value=x;say('File read. Pick a slot and press Import.')})});
    const seg=el('div',{className:'tog'}),warn=note('');const drawSeg=()=>{seg.textContent='';for(let i=0;i<3;i++)seg.append(el('button',{type:'button',className:i===to?'on':'',textContent:'Into slot '+(i+1),on:()=>{to=i;drawSeg()}}));warn.textContent=LF.slotInfo(to).empty?'':`Importing into slot ${to+1} replaces the game saved there.`};drawSeg();
    io.append(el('b',{textContent:'Import a save'}),ta,fi,seg,warn,el('div',{className:'bt'},btn('Import',()=>{const r=LF.importSave(ta.value,to);if(r==='ok'){closeAll();startGame(false)}else say(r==='full'?'This browser has no room to store the save.':'That is not a Stacks City save.')},'pri')))}
  function exportUI(io,i,back){io.textContent='';const j=LF.exportSave(i),code=LF.saveCode(i);if(!j){io.append(note('That slot is empty.'));return}
    let url='';try{url=URL.createObjectURL(new Blob([j],{type:'application/json'}))}catch(e){}
    const ta=el('textarea',{readOnly:true,value:code,ariaLabel:'Save code'});
    io.append(el('b',{textContent:`Export slot ${i+1}`}),note('Download the file, or copy the save code and paste it into Import on another device.'),url?el('a',{href:url,download:`stacks-city-slot-${i+1}.json`,textContent:`Download slot ${i+1} as a file`}):null,ta,
      el('div',{className:'bt'},btn('Copy the code',async()=>{try{await navigator.clipboard.writeText(code);say('Save code copied.')}catch(e){ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}say(ok?'Save code copied.':'The code is selected. Copy it with your keyboard.')}},'pri'),btn('Back to import',back)))}
  function renderSaves(){openApp('Saves',()=>`Slot ${LF.slot()+1} is in use. The game also saves by itself as you play.`,b=>savesUI(b,true,reApp))}
  function renderSettings(){openApp('Settings','Changes are kept with your game.',b=>{
    const tg=(name,sub,val,f)=>row('#a59e90',name,sub,[btn('On',()=>{f(1);reApp()},val?'pri':''),btn('Off',()=>{f(0);reApp()},val?'':'pri')]);
    const sl=(name,sub,k,d)=>{const v=Number.isFinite(+ST[k])&&ST[k]!==''&&ST[k]!=null?Math.round(+ST[k]*100):d,r=el('input',{type:'range',min:0,max:100,step:5,value:v,className:'rng'}),o=el('output',{textContent:v+'%'});
      r.setAttribute('aria-label',name);r.style.setProperty('--v',v+'%');let sv=0;r.addEventListener('input',()=>{ST[k]=r.value/100;o.textContent=r.value+'%';r.style.setProperty('--v',r.value+'%');if(k==='vol'){ST.snd=r.value>0?1:0;sndUI()}LF.sndInit();clearTimeout(sv);sv=setTimeout(()=>LF.save(),400)});
      return row(null,name,sub,[r,o])};
    b.append(tg('Sound','Everything you hear in the city. The . key switches it on and off.',ST.snd!==0,v=>{ST.snd=v;if(v&&volNow()===0)ST.vol=.5;LF.save();LF.sndInit();sndUI()}),
      sl('Volume','All sound together. The minus and plus keys change it while you play.','vol',80),sl('Effects','Your car, footsteps, horn, sirens, crashes and button clicks.','vfx',100),sl('City','Traffic, buses, trains, people, birds, rain, the sea and planes.','vcity',80),sl('Radio','The car radio.','vrad',80),tg('Automatic quality','Fewer people on the street when the game runs slowly.',ST.autoq!==0,v=>{ST.autoq=v;LF.save()}),CL&&CL.setStatsOff?tg('Share play statistics','How long you play, how smoothly the game runs, which parts of the city you use, and errors. No names or emails.',!CL.statsOff(),v=>{CL.setStatsOff(!v)}):null,INK.ok?tg('Painted look','Ink outlines, paper grain and a warm grade. Off runs faster.',INK.on,v=>{ST.ink=v;INK.on=v;LF.save()}):note('The painted look is not available on this device, so the game uses the plain view.'),note('You can also set how many people and cars there are in Run the city (P).'))})}
  const CREDITS=[['bridge-mind/leonida','MIT','route finding on the road network, chase levels, enterable homes, saving each part of the game'],['appleweiping/overdrive-city','MIT','line of sight checks, heat that drops only out of sight, getting caught when stopped next to an officer'],['pranshuparmar/neon-mayhem','Apache 2.0','ramming, boxing in, roadblocks and spike strips, searching the last place you were seen, sirens with Web Audio, rooms you can walk into, thinning the crowd when frames are slow'],['comanjoni/svrljig-auto-theft','MIT','police reacting when someone is hit, saving in the browser'],['swift502/Sketchbook','MIT','a separate setup for each vehicle, getting in and out'],['Mugen87/yuka','MIT','pursuit steering for police cars'],['2600th/Kinema','MIT','vehicles built in code, game feel'],['Faizankhan17623/OpenCity','no licence, ideas only','save slots on the start screen']];
  function creditsUI(b){b.append(note('Stacks City is an original game: its design, names, map and art were made for it. These open source projects taught the techniques behind the chase, vehicles, homes and saves. No code was copied from them.'));
    const ul=el('ul',{className:'cred'});for(const[n,l,w]of CREDITS)ul.append(el('li',null,el('a',{href:'https://github.com/'+n,target:'_blank',rel:'noopener noreferrer',textContent:n}),el('span',{textContent:` (${l}): ${w}.`})));
    b.append(ul,note('Built with Three.js (MIT). Sign-in, cloud saves and leaderboards use supabase-js by Supabase (MIT). Everyone in the city is a Microsoft Rocketbox avatar (MIT licence, Microsoft 2020): 26 bodies, from street clothes to police, medics, builders, firefighters, chefs and children, moved by Rocketbox motion capture (walking, running, sitting, talking, texting, working, dancing). The portraits on the character screen are cut from Rocketbox preview renders.'),note('Trees are built for the game with leaf images from ez-tree by Daniel Greenheck (MIT licence) and bark textures from Poly Haven (CC0). See town/LICENSE.txt.'),note('The car radio plays original music that your browser generates as you drive.'),note('Every vehicle, from city EVs and robotaxis to buses, fire engines and e-bikes, is modelled in code for this game, with its own glass, cabin, lamps and wheels. The generator uses three-mesh-bvh by Garrett Johnson (MIT) as a build tool, and plates and liveries are set in Inter by Rasmus Andersen (SIL Open Font License). See vehicles/LICENSE.txt.'),note('The look, Meridian, is an original art direction for an international city: glass, steel and pale concrete, backlit English signs, LED street light and one cool signal colour for what you can use. Type is Schibsted Grotesk by Schibsted (SIL Open Font License). The painted outline pass follows the depth edge technique Maxime Heckel describes for Moebius style rendering.'))}
  /* v17: the Camera and light app */
  const VIEWN=['Close chase','Far chase','Front view','Street cameras'];
  function renderView(){openApp('Camera and light','Changes are kept with your game. Press I to open this.',b=>{
    const G=GM.G,hd=t=>el('h4',{className:'sub',textContent:t});
    const seg=(sw,name,sub,labels,cur,f)=>row(sw,name,sub,labels.map((l,i)=>btn(l,()=>{f(i);LF.save();reApp()},i===cur?'pri':'')));
    const sv=(k,n,d)=>Number.isInteger(ST[k])&&ST[k]>=0&&ST[k]<n?ST[k]:d;
    b.append(hd('Camera'),
      seg('#2a4bbd','View in the car','C changes it. Street cameras film you from the roadside.',VIEWN,G.cm|0,i=>{G.cm=i;GM.camx.sc=null;GM.camx.oy=GM.camx.op=0}),
      seg('#2a4bbd','View on foot','C changes it.',['Over the shoulder','First person'],G.fp?1:0,i=>{G.fp=!!i}),
      seg('#2a4bbd','Distance','How far the camera sits behind you.',['Near','Normal','Far'],sv('camd',3,1),i=>{ST.camd=i}),
      seg('#2a4bbd','Height','How high the camera sits.',['Low','Normal','High'],sv('camh',3,1),i=>{ST.camh=i}),
      seg('#2a4bbd','Field of view','Wide shows more of the street.',['Narrow','Normal','Wide'],sv('fov',3,1),i=>{ST.fov=i}),
      seg('#2a4bbd','Camera shake','Shake when you crash or brake hard.',['On','Off'],ST.shk===0?1:0,i=>{ST.shk=i?0:1}),
      seg('#2a4bbd','Look around','Drag the screen or use the right stick while driving. Hold Z to look back.',['Recentre by itself','Stay where I leave it'],ST.cauto===0?1:0,i=>{ST.cauto=i?0:1}),
      hd('Light'),
      seg('#f3a614','Brightness','Makes the whole picture darker or brighter.',['Darker','Dim','Normal','Bright','Brighter'],sv('bri',5,2),i=>{ST.bri=i}),
      seg('#f3a614','Shadows','Sharp shadows look best and run slower.',['Off','Normal','Sharp'],sv('shq',3,GM.camx.lowDef?0:1),i=>{ST.shq=i}),
      seg('#f3a614','Time of day','Jump the clock.',['Dawn','Morning','Noon','Dusk','Night'],-1,i=>{GM.setClock([6,9,12,18.4,22][i]);flashTip('It is now '+GM.hhmm(GM.clock.h)+'.')}),
      seg('#f3a614','Clock','Stopped keeps the light as it is. Energy and rent pause too.',['Normal','Slow','Stopped'],GM.clock.sp>=30?0:GM.clock.sp>0?1:2,i=>{GM.setSpeed([30,10,0][i])}),
      seg('#f3a614','Weather','Rain and fog change the light.',['Clear','Cloud','Rain','Fog'],['clear','cloud','rain','fog'].indexOf(GM.dbg.WX.k||'clear'),i=>{GM.setWeather(['clear','cloud','rain','fog'][i])}),
      seg('#f3a614','Street lights','Auto turns them on at dusk.',['Auto','On','Off'],['auto','on','off'].indexOf(GM.lampMode()),i=>{GM.lamps(['auto','on','off'][i])}),
      seg('#f3a614','Headlights','O also changes them.',['Auto','On','Off'],ST.hl|0,i=>{ST.hl=i}),
      seg('#f3a614','Lights at home','The ceiling lights inside your home.',['Auto','Bright','Dim','Off'],sv('il',4,0),i=>{ST.il=i}),
      INK.ok?seg('#f3a614','Painted look','Ink outlines, paper grain and a warm grade. Off runs faster.',['On','Off'],INK.on?0:1,i=>{ST.ink=i?0:1;INK.on=!i}):note('The painted look is not available on this device.'),
      hd('Screen'),
      seg('#2f8f6a','Sharpness','Auto lowers the detail a little when the game runs slowly, so it stays smooth.',['Auto','Sharp','Faster'],sv('res',3,0),i=>{ST.res=i;PRS.mode=i;PRS.dyn=9;renderer.setPixelRatio(prNow())}),
      seg('#2f8f6a','Frame rate','Battery saver holds 30 frames a second, so a phone stays cooler and lasts longer.',['Smooth','Battery saver'],ST.fps===1?1:0,i=>{ST.fps=i}),
      ...(body.classList.contains('coarse')?[seg('#2f8f6a','Buzz on crashes','A short buzz when you hit something, on phones that can.',['On','Off'],ST.buzz===0?1:0,i=>{ST.buzz=i?0:1})]:[]))})}
  function renderCredits(){openApp('Credits','Where the ideas came from.',creditsUI)}

  /* car condition, food, races, horn, radio, goals and the controller */
  const RACEL=LF.races(),MED=['No medal','Bronze','Silver','Gold'],fT=s=>Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
  /* v34.2 quick controls: full screen, sound, weather, time of day and tilt steering */
  const FSD=document,fsEl=()=>FSD.fullscreenElement||FSD.webkitFullscreenElement||null,fsOK=!!(FSD.fullscreenEnabled||FSD.webkitFullscreenEnabled),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  function fsUI(){const on=!!fsEl()||standalone,b=$('qfs'),l=on?'Leave full screen':'Full screen';b.setAttribute('aria-label',l);b.querySelector('.dtn').textContent=l;b.classList.toggle('on',on);
    b.querySelector('path').setAttribute('d',on?'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}
  function doFs(){if(standalone){flashTip('The game is already full screen.');return}
    if(!fsOK){flashTip(/iPhone|iPod/.test(navigator.userAgent)?'iPhone Safari has no full screen for web pages. Tap Share, then Add to Home Screen, and open the game from there to play full screen.':'This browser does not offer full screen for web pages.');return}
    try{if(fsEl()){(FSD.exitFullscreen||FSD.webkitExitFullscreen).call(FSD)}else{const r=FSD.documentElement,f=r.requestFullscreen||r.webkitRequestFullscreen,q=f.call(r,{navigationUI:'hide'});if(q&&q.catch)q.catch(()=>flashTip('The browser did not allow full screen just now. Try the button again.'))}}catch(e){flashTip('The browser did not allow full screen just now. Try the button again.')}}
  FSD.addEventListener('fullscreenchange',fsUI);FSD.addEventListener('webkitfullscreenchange',fsUI);
  function sndUI(){const on=ST.snd!==0,b=$('qsnd'),l=on?'Sound off':'Sound on';b.setAttribute('aria-label',l);b.querySelector('.dtn').textContent=l;b.classList.toggle('mut',!on);
    b.querySelector('path').setAttribute('d',on?'M4 9h4l5-4v14l-5-4H4zM16 9.5a4 4 0 0 1 0 5M18.5 7a7.5 7.5 0 0 1 0 10':'M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6');volUI()}
  const volNow=()=>{const v=+ST.vol;return Number.isFinite(v)&&v>=0&&v<=1?v:.8};
  function volUI(){const r=$('qvol');if(!r)return;const v=ST.snd===0?0:Math.round(volNow()*100);r.value=v;r.style.setProperty('--v',v+'%');r.setAttribute('aria-valuetext',v+'%')}
  let volSv=0;function setVol(v,tip){ST.vol=Math.max(0,Math.min(1,Math.round(v*20)/20));ST.snd=ST.vol>0?1:0;LF.sndInit();sndUI();clearTimeout(volSv);volSv=setTimeout(()=>LF.save(),400);if(tip)flashTip(ST.vol>0?'Volume '+Math.round(ST.vol*100)+'%.':'Sound off.')}
  $('qvol').addEventListener('input',e=>setVol(e.target.value/100));
  function doSnd(){ST.snd=ST.snd===0?1:0;if(ST.snd&&volNow()===0)ST.vol=.5;LF.save();LF.sndInit();sndUI();flashTip(ST.snd?'Sound on.':'Sound off.')}
  const WXS=[['clear','Clear'],['cloud','Cloudy'],['rain','Rain'],['fog','Fog']];let wxI=0;
  function wxUI(){const l='Weather: '+WXS[wxI][1].toLowerCase(),b=$('qwx');b.setAttribute('aria-label',l);b.querySelector('.dtn').textContent=l}
  function doWx(){wxI=(wxI+1)%WXS.length;const[k,n]=WXS[wxI];GM.setWeather(k);segOn('cwx',k);wxUI();flashTip('Weather: '+n.toLowerCase()+'.')}
  $('cwx').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.v){const i=WXS.findIndex(w=>w[0]===b.dataset.v);if(i>=0){wxI=i;wxUI()}}});
  const TOD=[[7,'Morning'],[12,'Midday'],[17.5,'Evening'],[19.5,'Sunset'],[23,'Night']];
  function doClock(){const h=GM.clock.h;let n=TOD.find(t=>t[0]>h+.05);if(!n)n=TOD[0];GM.setClock(n[0]);flashTip(n[1]+'. It is now '+GM.hhmm(GM.clock.h)+'.')}
  const TILT={on:false,b0:null};
  function tiltRead(e){if(!TILT.on)return;const a=(screen.orientation&&screen.orientation.angle!=null?screen.orientation.angle:(window.orientation|0)),g=e.gamma||0,bt=e.beta||0;
    let v=a===90?bt:a===-90||a===270?-bt:a===180?-g:g;const d=Math.abs(v)<3?0:(Math.abs(v)-3)*Math.sign(v);tch.tilt=Math.max(-1,Math.min(1,d/22))}
  function tiltUI(){const b=$('qtilt'),l=TILT.on?'Stop tilt steering':'Tilt to steer';b.setAttribute('aria-label',l);b.querySelector('.dtn').textContent=l;b.classList.toggle('on',TILT.on);drv.classList.toggle('tilting',TILT.on)}
  async function doTilt(){if(TILT.on){TILT.on=false;tch.tilt=0;tiltUI();flashTip('Tilt steering off. Use the steering pad.');return}
    if(typeof DeviceOrientationEvent==='undefined'){flashTip('This device does not report tilt, so use the steering pad.');return}
    try{if(typeof DeviceOrientationEvent.requestPermission==='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted'){flashTip('Tilt needs motion access. Allow it when your browser asks, or keep using the steering pad.');return}}}catch(e){flashTip('Tilt needs motion access. Allow it when your browser asks, or keep using the steering pad.');return}
    if(!TILT.lis){TILT.lis=1;addEventListener('deviceorientation',tiltRead)}TILT.on=true;tiltUI();flashTip('Tilt steering on. Hold the phone level, then tilt it like a wheel.')}
  /* the play screen never selects text, drags pictures or opens the long-press menu, except in fields you type in */
  const selOK=t=>!!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"],.selok'));
  for(const ev of['selectstart','dragstart'])document.addEventListener(ev,e=>{if(driving&&!selOK(e.target))e.preventDefault()},true);
  document.addEventListener('contextmenu',e=>{if(driving&&!selOK(e.target))e.preventDefault()},true);
  document.addEventListener('copy',e=>{if(driving&&!selOK(e.target)&&!selOK(document.activeElement))e.preventDefault()},true);
  /* keeps the play screen clear: if two parts of it would meet on this screen, the least needed one steps back until they don't */
  const FIT=['fit1','fit2','fit3','fit4'];let fitT=0;
  function hudFit(){if(!driving||inTitle)return;const R=x=>{if(!x||x.hidden)return null;const r=x.getBoundingClientRect();return r.width&&r.height?r:null},hit=(a,b)=>a&&b&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
    const bc=document.querySelector('#drive .hz-bc'),others=[...document.querySelectorAll('#drive .hz-tr>*,#drive .hspd,#drive .dbar,#drive .hdock,#drive .steer,#drive .pedals,#drive .pedals>button,#drive .dme')].map(R).filter(Boolean);
    const bad=()=>{const kids=[...bc.children].map(R).filter(Boolean);return kids.some(k=>others.some(o=>hit(k,o)))};
    let n=0;drv.classList.remove(...FIT);while(n<FIT.length&&bad()){drv.classList.add(FIT[n]);n++}}
  addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(hudFit,120)});
  setInterval(hudFit,700);fsUI();sndUI();wxUI();
  /* v38: every device. A touch on a laptop's screen brings the touch controls; the map keeps its sharpness at any size;
     the screen stays awake while you play; a tap outside a panel closes it; typing on a phone keeps the field above the keyboard */
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!body.classList.contains('coarse')){body.classList.add('coarse');mapFit();setTimeout(hudFit,60)}},{capture:true,passive:true});
  function mapFit(){if(!driving)return;const dpr=Math.min(2,devicePixelRatio||1),n=Math.round((mapC.clientWidth||104)*dpr);if(n>0&&Math.abs(mapC.width-n)>2)mapC.width=mapC.height=n}
  let WL=null,wlBusy=false;
  async function wakeSync(){const want=driving&&!document.hidden;if(wlBusy||!('wakeLock' in navigator))return;wlBusy=true;
    try{if(want&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}else if(!want&&WL){const w=WL;WL=null;await w.release()}}catch(e){}wlBusy=false}
  document.addEventListener('visibilitychange',wakeSync);setInterval(wakeSync,3000);
  for(const[sec,x]of[['fmap','fmapx'],['cityp','cpx'],['jobp','jpx'],['phone','phx'],['appp','appx'],['hubp','hubx']]){const S9=$(sec),X9=$(x);if(S9&&X9)S9.addEventListener('click',e=>{if(e.target===S9)X9.click()})}
  document.addEventListener('gesturestart',e=>{if(driving)e.preventDefault()},{passive:false});
  const VV=window.visualViewport,rootS=document.documentElement.style,typing=()=>{const a=document.activeElement;return!!(a&&a.matches&&a.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea,[contenteditable="true"]'))};
  function vvUp(){const h=VV?VV.height:innerHeight,t=VV?VV.offsetTop:0;rootS.setProperty('--vvh',Math.round(h)+'px');rootS.setProperty('--vvt',Math.round(t)+'px');body.classList.toggle('kb',!!VV&&coarse&&typing()&&innerHeight-h>120)}
  if(VV){VV.addEventListener('resize',vvUp);VV.addEventListener('scroll',vvUp)}vvUp();
  document.addEventListener('focusin',e=>{vvUp();if(body.classList.contains('coarse')&&typing())setTimeout(()=>{vvUp();try{e.target.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},320)});
  document.addEventListener('focusout',()=>setTimeout(vvUp,60));
  const reflow=()=>{mapFit();vvUp();clearTimeout(fitT);fitT=setTimeout(hudFit,140)};
  addEventListener('resize',reflow);addEventListener('orientationchange',()=>setTimeout(reflow,250));const SO=window.screen&&window.screen.orientation;if(SO&&SO.addEventListener)SO.addEventListener('change',()=>setTimeout(reflow,250));if(coarse)$('qtilt').hidden=!('DeviceOrientationEvent' in window);
  function doHorn(){const n=LF.horn();if(n>0&&!lastHornT){lastHornT=1;setTimeout(()=>lastHornT=0,4000);flashTip(n===1?'Someone steps out of your way.':n+' people step out of your way.')}}
  function doRadio(){LF.sndInit();const s=LF.radio();flashTip(s==='Off'?'Radio off.':'Radio: '+s+'.')}
  let lastHornT=0,lastVit='',lastRace='';
  function resprayRow(){const r=LF.resprayCheck(),c=LF.resprayCost();return row('#4a8cff','Respray to lose the police',r==='seen'?`An officer can see you, so the garage will not take the job. Get out of sight first. ${fmtCr(c)}.`:r==='walk'?`Drive your car into the garage first. ${fmtCr(c)}.`:r==='far'?`Pull into the garage first. ${fmtCr(c)}.`:`${fmtCr(c)} for a new colour. The police are looking for a different car, so the chase ends.`,[btn('Respray',()=>{const x=LF.respray();if(x==='ok'){closeApp();flashTip('Fresh paint. The police are looking for a different car, so the chase is over.')}else{flashTip(x==='cash'?`You need ${fmtCr(c)} for a respray.`:x==='seen'?'An officer can see you. Get out of sight first.':x==='none'?'Nobody is chasing you.':'Drive your car into Northline Motors first.');reApp()}},'pri',r!=='ok')])}
  function repairRow(){const c=LF.cond(),cost=LF.repairCost();return row(c<40?'#c2452d':'#2f6b58','Repair your '+LF.vehOf(ST.car).n,cost?`Condition ${c}%. A full repair and fresh tyres cost ${fmtCr(cost)}.`:'Your car is in perfect condition.',[btn(cost?'Repair':'No repair needed',()=>{const r=LF.repair();flashTip(r==='ok'?'Your car is repaired.':r==='cash'?'You do not have enough credits for that repair.':r==='far'?'Repairs are done at Northline Motors.':'Your car does not need a repair.');reApp()},'pri',!cost||ST.cr<cost)])}
  function bar(v){return el('div',{className:'bar'+(v<40?' low':'')},el('i',{style:'width:'+Math.max(0,Math.min(100,v))+'%'}))}
  function renderCar(){openApp('Your car',()=>`${LF.vehOf(ST.car).n} · ${credSub()}`,b=>{const c=LF.cond(),cost=LF.repairCost(),atD=lastT2&&lastT2.place&&lastT2.place.k==='deal';
    b.append(el('p',{className:'note',textContent:`Condition ${c}%`+(c<=0?'. Wrecked: it can only crawl.':c<40?'. Badly damaged: top speed is cut and the engine smokes.':c<100?'. Some dents.':'.')}),bar(c));
    if(atD)b.append(repairRow());else if(cost)b.append(row('#9b87f5','Repair at Northline Motors',`About ${fmtCr(cost)} at Tech Park.`,[btn('Show the way',()=>{closeApp();setRoute(LF.DEAL.x,LF.DEAL.z,LF.DEAL.n)})]));
    if(lastT2&&lastT2.imp)b.append(row('#c2452d','Held at City Police HQ',`Pay the ${fmtCr(LF.IMPOUND_FEE)} impound fee at HQ to drive it again.`,[btn('Show the way',()=>{closeApp();setRoute(LF.HQ.x,LF.HQ.z,LF.HQ.n)})]));
    else b.append(row('#c2452d','Call a tow truck','Takes you and your car to Northline Motors for 250 credits.',[btn('Call a tow',()=>{const r=LF.tow();if(r==='ok'){closeApp();flashTip('The tow truck dropped you at Northline Motors. 250 credits.')}else flashTip(r==='cash'?'You need 250 credits for a tow.':r==='impound'?'Your car is held at City Police HQ.':'Not while the police want you.')},'',ST.cr<250)]));
    const hl=ST.hl|0;b.append(row('#e8b62e','Headlights','Auto turns them on at dusk.',['Auto','On','Off'].map((n,i)=>btn(n,()=>{LF.lights(i);reApp()},hl===i?'pri':''))));
    const st=LF.stations,rs=ST.radio|0;b.append(row('#21c37a','Radio','Original music made live by your browser.',st.map((n,i)=>btn(n,()=>{LF.sndInit();LF.radio(i);reApp()},rs===i?'pri':''))));
    if(ST.snd===0)b.append(note('Sound is off in Settings, so the radio and horn are silent.'));
    b.append(row('#a59e90','Horn','People in front of you step aside.',[btn('Sound the horn',()=>{closeApp();doHorn()})]))})}
  function renderFood(p){openApp(p.n,()=>`Energy ${Math.round(ST.en??100)} of 100 · ${credSub()}`,b=>{const en=Math.round(ST.en??100);b.append(note(en<25?'You are tired. Food gives you energy back; sleep fills it up.':'Food tops up your energy. Sleeping at home fills it.'),bar(en));
    for(const k of['snack','drink']){const f=LF.FOOD[k],dr=/^(Coffee|Tea|Fresh juice|Lemonade)$/.test(p.item),n=k==='snack'?(dr||p.item==='Snacks'?'A snack':p.item):(dr?p.item:'Bottled water');
      b.append(row(k==='snack'?'#e8b62e':'#21c37a',n,`${f.c} credits · +${f.e} energy`,[btn('Buy',()=>{const r=LF.eat(k);flashTip(r==='cash'?'You do not have enough credits.':'Tasty. Energy is now '+r+'.');reApp()},'pri',ST.cr<f.c||en>=100)]))}})}
  function renderRace(i){const R=LF.races()[i];if(!R)return;openApp(R.n,`Street race · ${(R.L/1000).toFixed(1)} km · ${R.cps} checkpoints`,b=>{
    b.append(note(`Drive through each pink ring in order and come back to the start, against ${R.rivals} rival drivers in pink, teal and amber cars. Speed limits and red lights are not fined during a race, but crashes still damage your car.`));
    b.append(row('#e64d8a','Pay by place',`1st ${fmtCr(R.place[0])}, 2nd ${fmtCr(R.place[1])}, 3rd ${fmtCr(R.place[2])}, 4th nothing`,[]));
    for(let m=3;m>=1;m--)b.append(row(['','#b08d57','#b8bcc2','#e8b62e'][m],MED[m],`Under ${fT(R.par[m-1])} · ${R.m>=m?'won':'+'+fmtCr(R.pay[m-1])+' the first time'}`,[]));
    b.append(note(R.today?`You have finished this race ${R.today===1?'once':R.today+' times'} today, so places pay ${Math.round(R.repeat[Math.min(R.today,R.repeat.length-1)]*100)}% next time. The count starts again tomorrow.`:'Places pay in full on your first finish of the day, then less each time you repeat this race the same day.'));
    b.append(note(R.best?`Your best: ${fT(R.best)} (${MED[R.m]}).`:'You have not raced here yet.'));b.append(boardUI(i));
    b.append(el('div',{className:'bt'},btn('Start the race',()=>{const r=LF.raceStart(i);if(r==='ok'){closeApp();flashTip('Get ready. Go on green.')}else flashTip(r==='car'?'You need to be in your car.':r==='police'?'Not while the police want you.':'Drive to the start first.')},'pri'),btn('Not now',closeApp)))})}
  /* v34: every control in one place */
  const KEYMAP=[['Driving',[['W A S D or arrows','Drive and steer'],['Space','Handbrake'],['F','Get out and walk'],['E or Enter','Go in, use or open a place'],['N','Horn'],['O','Headlights'],['U','Radio'],['R','Back to the road'],['Z, hold','Look back']]],
    ['On foot',[['W A S D','Walk'],['Shift','Run, or sprint while running'],['R or Caps Lock','Running mode'],['F','Get in your car'],['E','Use or go home'],['V','Call your car'],['Q','Become the person you are looking at'],['Drag','Look around']]],
    ['Menus',[['Esc','Menu, or close what is open'],['M','City map'],['J','Jobs'],['B','Goals'],['G','Garage'],['X','Car'],['H','Homes'],['K','Character'],['L','Licence'],['P','Run the city'],['?','Controls']]],
    ['Camera, time and screen',[['C','Change the view'],['I','Camera and light'],['T','Morning, midday, evening, sunset or night'],['Y','Change the weather'],['.','Sound on or off'],['- and =','Volume down and up'],['Alt Enter','Full screen']]],
    ['Gamepad',[['Left stick','Steer, or walk'],['Right trigger','Drive'],['Left trigger','Brake'],['Right stick','Look around'],['A','Get in or out'],['B','Handbrake, or close a menu'],['X','Use'],['Y','Call your car'],['LB','Change the view'],['RB','Horn'],['View','City map'],['Menu','Menu'],['D-pad up and down','Headlights and radio']]],
    ['Touch',[['Steering pad','Steer, or walk left and right'],['Go and Brake','Speed up and slow down'],['Walk or Car','Get out or back in'],['Drag the city','Look around while walking'],['More, at the left','Full screen, sound, map, weather and time'],['Tilt to steer','Steer by tilting the phone']]]];
  function renderKeys(){openApp('Controls',coarse?'Touch, keyboard and gamepad':'Keyboard, mouse, gamepad and touch',b=>{
    const order=coarse?[5,0,1,2,3,4]:[0,1,2,3,4,5];const g=el('div',{className:'keys'});
    for(const i of order){const [h,rows]=KEYMAP[i],dl=el('dl');for(const [k,d] of rows)dl.append(el('div',null,el('dt',null,...k.split(' or ').flatMap((x,j)=>j?[' or ',el('kbd',{textContent:x})]:[el('kbd',{textContent:x})])),el('dd',{textContent:d})));g.append(el('section',null,el('h5',{textContent:h}),dl))}
    b.append(g)})}
  function renderGoals(){const L=LF.goals(),n=L.filter(g=>g.done).length;openApp('Goals',`${n} of ${L.length} done · ${credSub()}`,b=>{
    b.append(note('Each goal pays credits once. Your next goal shows on the screen when you have no job or route.'));
    for(const g of L)b.append(Object.assign(row(g.done?'#2f6b58':'#a59e90',g.t,g.done?'Done':`Reward: ${fmtCr(g.r)}`,[]),{className:'row goal'+(g.done?' done':'')}));
    const M=LF.missions(),mn=M.filter(m=>m.done).length;b.append(el('h4',{className:'apph',textContent:`Missions: ${mn} of ${M.length} done`}),note('Missions come one at a time. Each pays once when you finish it.'));
    for(const m of M)b.append(Object.assign(row(m.done?'#2f6b58':m.now?'#c98a1b':'#a59e90',m.n,m.done?'Done':m.now?`${m.t}${m.need>1?` (${m.c} of ${m.need})`:''}. Reward: ${fmtCr(m.r)}`:`Later. Reward: ${fmtCr(m.r)}`,[]),{className:'row goal'+(m.done?' done':'')}))})}
  function hud15(t){const V=t.v5;if(!V)return;const low=V.en<25||(!t.walk&&V.cond<40);const vs=`Energy ${V.en}`+(t.walk?'':` · Car ${V.cond}%`);if(vs+low!==lastVit){lastVit=vs+low;const e=$('dvit'),mk=(l,v)=>{const a=document.createElement('small'),b=document.createElement('b');a.textContent=l;b.textContent=v;return[a,b]};e.replaceChildren(...mk('Energy',String(V.en)),...(t.walk?[]:mk('Car',V.cond+'%')));e.classList.toggle('low',low)}
    const r=V.race,rs=r?(r.cd?'c'+r.cd:'r'+Math.floor(r.t*10)+'|'+r.cp+'|'+(r.pl||0)):'';if(rs!==lastRace){lastRace=rs;const e=$('drace');e.hidden=!r;if(r){e.classList.toggle('cd',!!r.cd);$('drc').textContent=r.cd?String(r.cd):fT(r.t);$('drt').textContent=r.cd?r.n:`${r.pl?ordinal(r.pl)+' of '+r.nf:r.n} · checkpoint ${r.cp+1} of ${r.of} · gold under ${fT(r.par[2])}`}}}
  {const hb=$('horn');hb.addEventListener('pointerdown',e=>{e.preventDefault();LF.sndInit();doHorn()})}
  const PAD={on:false,prev:[]};
  function padRead(){const z={thr:0,brk:0,steer:0,turn:0,strafe:0,hb:false,run:false};const gs=navigator.getGamepads?navigator.getGamepads():[];let p=null;for(const g of gs||[])if(g&&g.connected){p=g;break}
    if(!p){if(PAD.on){PAD.on=false;flashTip('Controller disconnected.')}return z}if(!PAD.on){PAD.on=true;flashTip('Controller connected. Left stick steers, right trigger drives, left trigger brakes, A gets in or out.');LF.sndInit()}
    const B=i=>p.buttons[i]?p.buttons[i].value:0,on=i=>B(i)>.5,dz=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82,ax=dz(p.axes[0]||0),ay=dz(p.axes[1]||0),rx=dz(p.axes[2]||0),ry=dz(p.axes[3]||0);
    const edge=i=>{const n=on(i),was=PAD.prev[i];PAD.prev[i]=n;return n&&!was};
    if(edge(9)){if(paused)closeAll();else openPhone()}if(edge(1)&&paused){closeAll()}
    if(!paused&&!inTitle){if(edge(0))doWalk();if(edge(2))useE();if(edge(3))callCar();if(edge(8))fmap.hidden?openMap():closeMap();if(edge(5))doHorn();if(edge(4))GM.cam();if(edge(12))flashTip('Headlights: '+LF.lights()+'.');if(edge(13))doRadio()}else for(const i of[0,2,3,8,5,4,12,13])PAD.prev[i]=on(i);
    if(paused||inTitle)return z;const w=GM.G.walk;if(rx||ry)GM.look(rx*14,ry*10);
    if(w){z.thr=ay<0?-ay:0;z.brk=ay>0?ay:0;z.strafe=ax;z.run=on(10)||B(7)>.5}else{z.steer=ax;z.turn=ax;z.thr=B(7);z.brk=B(6);z.hb=on(1)}return z}
  function boot(){startDrive('plaza');title(null);if(window.__bootDone)window.__bootDone()}
  const PL={food:'Buy food',race:'Start the race',home:'Go into your home',deal:'Open the showroom',hq:'Talk to the front desk','i-door':'Go outside','i-bed':'Use the bed','i-desk':'Sit at the desk','i-ward':'Open the wardrobe','i-tv':'Watch the city news','i-keys':'Pick your vehicle'};
  function lifeHUD(t){
    const lic=t.susp?'Suspended for '+t.susp:'Licence '+t.pts+'/12';if(lic!==lastPts){lastPts=lic;const d=$('dlic');hset('dlic',t.susp?'Suspended':t.pts+'/12');d.title=t.susp?'Licence suspended for another '+t.susp+' of game time':'Points on your driving licence, 12 means a suspension';d.classList.toggle('warn',!!t.susp||t.pts>=8)}
    const W=t.want,ws=W?'\u2605\u2605\u2605\u2606\u2606\u2606'.slice(3-W.h,6-W.h)+' '+(W.seen?'Seen':'Hiding '+W.left+' s'):'';if(ws!==lastWant){const dw=$('dwant');if(W&&!lastWant)LF.beep(660,990,.3);lastWant=ws;dw.hidden=!ws;dw.textContent=ws;dw.title=W?(W.seen?'The police can see you.':'Stay out of sight until the count ends.'):''}
    if(t.saved!==lastSv){if(lastSv>=0&&performance.now()-svT>25000){svT=performance.now();const s=$('dsave');s.hidden=false;setTimeout(()=>s.hidden=true,1800)}lastSv=t.saved}
    const sl=t.walk||t.watch||t.ride?'':t.kmh>LF.LIMIT+3?'o':'n';if(sl!==lastSlim){lastSlim=sl;const e=$('slim');e.hidden=!sl;e.classList.toggle('over',sl==='o')}
    const pu=t.pull!=null?`Police: pull over and stop. ${t.pull} s`:W&&W.bust?'The police are boxing you in. Keep moving or you will be caught.':t.flat?`Flat tyres. Your top speed is cut for ${t.flat} s.`:'';if(pu!==lastPull){lastPull=pu;$('pull').hidden=!pu;$('pull').textContent=pu}
    if(t.ticket&&t.ticket!==lastTk){lastTk=t.ticket;const T=t.ticket,by=BY[T.by]||T.by;
      if(T.pull){$('tk1').textContent='The police flashed you';$('tk2').textContent=T.n;$('tk3').textContent=`Stop within 9 seconds and pay ${T.f} credits, or they will look for you.`}
      else if(T.susp){$('tk1').textContent='Licence suspended';$('tk2').textContent=`${T.n}: ${T.f} credits`;$('tk3').textContent=`You reached 12 points. No driving for ${T.susp} of game time.`+(T.owed?` ${T.owed} credits are owed.`:'')}
      else{$('tk1').textContent='Traffic fine';$('tk2').textContent=`${T.n}: ${T.f} credits`;$('tk3').textContent=T.owed?`You could not pay ${T.owed} of it. Pay what you owe at City Police HQ.`:`${T.p?'+'+T.p+(T.p===1?' point':' points')+' · ':''}by ${by==='witness'?'a witness report':by==='police'?'the police':'a speed camera'}`}
      LF.beep(880,520,.25);$('tkt').hidden=false;clearTimeout(tktTO);tktTO=setTimeout(()=>$('tkt').hidden=true,5500)}
    hud15(t);
    const pl=t.place?t.place.k:'';if(pl!==lastPl){lastPl=pl;const b=$('dplace');b.hidden=!pl;if(pl)b.textContent=(PL[pl]||'Use')+(coarse?'':' (E)')}}
  for(const b of document.querySelectorAll('[data-drive]')){b.disabled=false;b.addEventListener('click',()=>startDrive())}
  enterBtn.onclick=()=>stopDrive('inside');$('dreset').onclick=()=>GM.reset();$('dcam').onclick=()=>flashTip('View: '+GM.cam()+'.');$('dview').onclick=()=>{closePhone();renderView()};
  enterBtn.textContent=coarse?'Go inside the library':'Go inside the library (E)';
  BOOT(96,'Opening the city');
  boot();

  /* loop */
  const timer=new THREE.Timer();timer.connect(document);
  placeDust(0);
  let lastRF=0;
  function prAdapt(){const S8=GM.stats||{};PRS.mode=S8.res|0;const p=PRS.frame(performance.now(),S8.fps===1);if(Math.abs(p-renderer.getPixelRatio())>.01)renderer.setPixelRatio(p)}
  renderer.setAnimationLoop(()=>{
    if(driving&&GM.stats&&GM.stats.fps===1){const n=performance.now();if(n-lastRF<29)return;lastRF=n}
    timer.update();if(!visible)return;if(driving)prAdapt();
    const dt=Math.min(.05,timer.getDelta()),time=timer.getElapsed();
    if(driving){driveFrame(dt,time);return}if(body.classList.contains('inlib')&&spT<EXT-.2&&!veil.classList.contains('on')){startDrive('plaza');return}
    if(!reduce)sp+=(spT-sp)*(1-Math.exp(-dt*(sp<EXT?4.2:5.5)));
    overlays();
    if(sp<EXT){xs.update(sp,time);renderer.render(xs.scene,xs.cam);wasExt=true;return}
    targets();if(wasExt){cp.copy(tp);cl.copy(tl);wasExt=false}
    const k=reduce?1:1-Math.exp(-dt*(state==='book'?3.2:7));
    cp.lerp(tp,k);cl.lerp(tl,k);cam.position.copy(cp);cam.lookAt(cl);
    const kb=reduce?1:1-Math.exp(-dt*8);
    const fb=rev>0?FEAT[revBay]:null;
    for(const b of books){const u=b.userData,on=b===sel,fr2=b===fb&&state!=='book'?rev:0,ho=b===hov&&state!=='book',tp2=on?.17:Math.max(fr2*.15,ho?.045:0),th2=on?.05:Math.max(fr2*.045,ho?.012:0),tr=on?0:ho||fr2>.5?-.07+fr2*.07:-.14;
      if(Math.abs(u.p-tp2)>1e-4||Math.abs(u.h-th2)>1e-4||Math.abs(u.rx-tr)>1e-4){u.p+=(tp2-u.p)*kb;u.h+=(th2-u.h)*kb;u.rx+=(tr-u.rx)*kb;b.position.z=u.z+u.p;b.position.y=u.y+u.h;b.rotation.x=u.rx}}
    if(!reduce){placeDust(time);if(crowd)crowd.tick(time);else pose(time,false)}
    renderer.render(scene,cam);
  });
  setTimeout(()=>loadCrowd().then(c=>{crowd=c;if(reduce)c.tick(0);stage.classList.add('crowd')}).catch(e=>console.warn('people did not load',e)),150);
}
const started=start().catch(e=>{console.error(e);noGL()});
/* Test hook: the boot smoke test (tests/smoke) reads the game state through this. Never set in a real build. */
if(import.meta.env.MODE==='test')window.__stacks={started,game:()=>GM_REF};
}
