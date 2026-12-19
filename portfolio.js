'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');
const lightMode = matchMedia('(max-width: 1060px), (pointer: coarse)');
const clamp = n => Math.max(0, Math.min(1, n));
const read = (key, store) => { try { return store.getItem(key); } catch { return null; } };
const save = (key, value, store) => { try { store.setItem(key, value); } catch {} };
// The portrait and lettering move together until the seams split.
const root = document.documentElement;
const intro = $('#intro'), flare = $('#flare'), tourButton = $('#tour'), stopButton = $('#stop');
const hero = $('.hero'), copy = $('.hero-copy'), navLinks = $$('#links a');
const runway = $('.runway'), stage = $('.project-stage'), work=$('#work'), extra=$('#extras');
const timeline = $('.timeline');
const compact = matchMedia('(max-width: 1060px), (max-height: 645px), (pointer: coarse)');
let paused = reduce.matches, tour = null, openingTimer, frame, queued = false;
try { paused ||= read('portfolio-pause',localStorage)==='yes'; } catch {}
function endOpening(){
  clearTimeout(openingTimer);
  intro.hidden = flare.hidden = true;
  root.classList.remove('opening','short');
}
function opening(full=false){
  endOpening();
  if(paused || (!full && (location.hash || scrollY>2))) return;
  const short=lightMode.matches&&!full;
  root.classList.toggle('short',short);
  intro.hidden = flare.hidden = false;
  root.classList.add('opening');
  openingTimer=setTimeout(endOpening,short?1100:2600);
}

const glass = $('.glass');
const source = $('.pane', glass).cloneNode(true);
const cuts = [
  'M20 1 H530 Q546 1 548 17 L602 368 Q604 381 594 391 L433 552 Q426 559 413 559 H20 Q1 559 1 540 V20 Q1 1 20 1Z',
  'M566 1 H863 Q877 1 887 9 L990 89 Q999 96 999 111 V288 Q999 303 985 306 L620 380 Q606 383 604 367 L550 18 Q548 1 566 1Z',
  'M621 383 L983 309 Q999 306 999 321 V540 Q999 559 980 559 H882 Q871 559 861 552 L620 398 Q605 387 621 383Z',
  'M598 391 Q606 383 616 398 L851 549 Q866 559 850 559 H449 Q430 559 443 546Z',
  'M894 11 Q881 1 899 1 H980 Q999 1 999 20 V74 Q999 91 985 81Z'
];
const mobileCuts = [
  'M40 1 H960 Q999 1 999 20 V235 Q999 245 978 245 L221 262 Q205 263 187 261 L20 248 Q1 246 1 237 V20 Q1 1 40 1Z',
  'M220 264 L972 247 Q999 246 999 257 V427 Q999 434 974 436 L103 491 Q76 493 81 480 L195 276 Q199 265 220 264Z',
  'M105 493 L979 438 Q999 437 999 448 V540 Q999 559 962 559 H512 Q499 559 477 556 L110 502 Q74 495 105 493Z',
  'M1 494 Q1 485 25 489 L459 555 Q479 559 455 559 H40 Q1 559 1 540Z',
  'M1 260 Q1 249 17 250 L176 263 Q199 266 185 281 L75 480 Q69 494 44 489 L22 486 Q1 483 1 474Z'
];
const offset = [[-55,-18,-7],[49,-42,10],[72,17,11],[-8,56,-9],[49,-50,25]];
const phoneOffset = [[-57,-12,-11],[67,-20,12],[-40,45,-11]];
let panes = [], dimensions, activeSection = -2, previousAmount=-1, previousProgress=-1;
let cards=[], visibleCards=[], sectionY=[], currentFilter='all', stageMode=false;
function makePanes(){
  // On narrow screens, three clipped layers share the one decoded portrait.
  const shapes = narrow.matches ? [mobileCuts[0],mobileCuts[1]+mobileCuts[4],mobileCuts[2]+mobileCuts[3]] : cuts;
  const defs = shapes.map((d,i) => `<clipPath id="cut${i}" clipPathUnits="objectBoundingBox"><path transform="scale(.001 .001785714286)" d="${d}"/></clipPath>`).join('');
  glass.innerHTML = `<svg class="defs"><defs>${defs}
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2=".3">
      <stop stop-color="#51c5ff"/><stop offset=".21" stop-color="#e2eaff" stop-opacity=".27"/>
      <stop offset=".52" stop-color="#ff6586" stop-opacity=".65"/>
      <stop offset=".74" stop-color="#74ccff"/><stop offset="1" stop-color="#ff90b4" stop-opacity=".68"/>
    </linearGradient>
    <linearGradient id="shine"><stop stop-color="#10ccff"/><stop offset=".23" stop-color="#e8faff"/>
      <stop offset=".5" stop-color="#5be0ff"/><stop offset=".8" stop-color="#279af9"/><stop offset="1" stop-color="#ffacc7"/>
    </linearGradient>
  </defs></svg>`;
  panes = shapes.map((d,i) => {
    const pane = source.cloneNode(true);
    pane.style.clipPath = 'url(#cut'+i+')';
    const beam = narrow.matches ? 'M103 492 L987 436' : 'M609 382 L995 305';
    pane.insertAdjacentHTML('beforeend', `<svg class="rim" viewBox="0 0 1000 560" preserveAspectRatio="none">
      <path d="${d}" stroke="url(#edge)" vector-effect="non-scaling-stroke"/>
      ${(i===1||i===2)?`<path d="${beam}" stroke="url(#shine)" style="stroke-width:4"/>`:''}
    </svg>`);
    glass.append(pane);
    return pane;
  });
  previousAmount=-1;
}
function breakGlass(t){
  if(t===previousAmount) return;
  previousAmount=t;
  const a=t*t*(1.8-.8*t), moves=narrow.matches?phoneOffset:offset;
  panes.forEach((pane,i)=>{
    const [x,y,r]=moves[i];
    const transform=t?`translate3d(${x*a}%,${y*a}%,0) rotate(${r*a}deg)`:'';
    pane.style.transform=transform;
    if(!i){
      // Copy is in a separate accessible layer. Match its transform origin to the pane.
      copy.style.transform=t?`translate3d(${x*a*dimensions.heroW/100}px,${y*a*dimensions.heroH/100}px,0) rotate(${r*a}deg)`:'';
    }
  });
  copy.style.opacity=1-clamp((t-.59)*3.3);
  copy.style.visibility=t>.9?'hidden':'';
  glass.style.opacity=1-clamp((t-.7)*3.34);
  const meta=$('.hero-meta');
  meta.style.opacity=1-clamp(t*6);
  meta.style.visibility=t>=1/6?'hidden':'';
}

// Project cards advance out of the vanishing point, orbit the viewer, then dock by row.
const smooth = n => (n=clamp(n),n*n*(3-2*n));
const mix = (a,b,k) => a+(b-a)*k;
function flyCards(progress){
  if(previousProgress===progress) return;
  previousProgress=progress;
  const landed=progress>=1;
  runway.classList.toggle('flying', !landed);
  for(const [i,card] of cards.entries()){
    if(landed){
      card.style.transform=card.style.opacity=card.style.zIndex=card.style.pointerEvents='';
      continue;
    }
    const seat=dimensions.seats[i];
    const offset=i/Math.max(1,cards.length-1);
    const time=progress*1.79-offset*.79;
    const approach=clamp(time/.69);
    const landing=smooth((time-.69)/.31);
    const angle=mix(-Math.PI,0,smooth(approach));
    const radius=dimensions.gridW*.49;
    const x=radius*Math.cos(angle)*Math.sin(approach*Math.PI*.76)*1.38;
    const y=dimensions.gridH*(.12*Math.sin(2*angle)+.07);
    const scale=.125+Math.pow(approach,2.1)*1.08;
    const turn=Math.sin(angle*2)*41-16*approach;
    const opacity=clamp((time+.12)*6);
    card.style.opacity=opacity;
    card.style.zIndex=String(Math.round(scale*100));
    card.style.pointerEvents=landing>.93?'auto':'none';
    card.style.transform=`translate3d(${(seat.x+x)*(1-landing)}px,${(seat.y+y)*(1-landing)}px,0) perspective(870px) rotateY(${turn*(1-landing)}deg) rotateZ(${-4*Math.sin(angle)*(1-landing)}deg) scale(${mix(scale,1,landing)})`;
  }
}
function renderScroll(){
  queued=false;
  const y=scrollY, d=dimensions;
  if(!d) return;
  if(y>3 && !intro.hidden) endOpening();
  breakGlass(paused?0:clamp(y/d.split));
  const progress=stageMode?clamp((y-d.start)/(d.travel-3)):1;
  flyCards(progress);
  const lineProgress=paused?1:clamp((y+innerHeight*.6-d.line)/d.lineLength);
  if(timeline.style.getPropertyValue('--progress')!==String(lineProgress))
    timeline.style.setProperty('--progress',lineProgress);
  for(const item of visibleCards){
    const t=paused?1:smooth((y+innerHeight-item.top)/Math.min(innerHeight*.29,255));
    if(t===item.t) continue;
    item.t=t;
    const delta=1-t;
    item.element.style.transform=t===1?'':`perspective(760px) translate3d(${delta*item.side*62}%,${delta*34}%,${-330*delta}px) rotateY(${delta*item.side*-46}deg)`;
    item.element.style.opacity=.14+.86*t;
  }
  const threshold=y+innerHeight*.37;
  let active=sectionY.length-1;
  while(active>=0 && sectionY[active]>threshold) active--;
  if(active!==activeSection){
    activeSection=active;
    navLinks.forEach((link,i)=>{
      if(i===active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  if(lightMode.matches&&!paused) requestSky();
}
function requestScroll(){
  if(!queued) requestAnimationFrame(renderScroll);
  queued=true;
}
const topOf = el=>el.getBoundingClientRect().top+scrollY;
function measure(){
  const pin=parseFloat(getComputedStyle(stage).top)||0;
  const travel=stageMode?Math.max(10,runway.offsetHeight-stage.offsetHeight):0;
  const gridW=work.offsetWidth,gridH=work.offsetHeight;
  dimensions={
    heroW:hero.offsetWidth,heroH:hero.offsetHeight,split:hero.offsetHeight*1.05,
    start:topOf(runway)-pin,travel,gridW,gridH,
    seats:cards.map(el=>({x:(gridW-el.offsetWidth)/2-el.offsetLeft,y:(gridH-el.offsetHeight)/2-el.offsetTop})),
    line:topOf(timeline),lineLength:timeline.offsetHeight
  };
  copy.style.transformOrigin=`${hero.offsetWidth/2-copy.offsetLeft}px ${hero.offsetHeight/2-copy.offsetTop}px`;
  sectionY=['#education','#showcase','#about','#certifications','#skills','#contact'].map(id=>topOf($(id)));
  visibleCards=$$('.project',stageMode?extra:$('#showcase')).map((element,i)=>({
    element,top:topOf(element.offsetParent)+element.offsetTop,side:i%2?1:-1,t:-1
  }));
  previousAmount=previousProgress=-1;
  requestScroll();
}

// Render cached light sprites. Touch devices repaint only during movement.
const canvas=$('#embers'), ctx=canvas.getContext('2d');
const sprite=document.createElement('canvas');
sprite.width=sprite.height=96;
const brush=sprite.getContext('2d'), light=brush.createRadialGradient(48,48,0,48,48,48);
[[0,'#ffffff'],[.07,'#fff1ee'],[.13,'#ff777c'],[.24,'#ff143bd9'],[.45,'#fd174e61'],[.69,'#ed114321'],[1,'#e4094600']].forEach(([n,color])=>light.addColorStop(n,color));
brush.fillStyle=light;brush.fillRect(0,0,96,96);
let dots=[], before=0, previousY=0, speed=0, skyW=0, skyH=0;
function sizeSky(){
  const mobile=lightMode.matches;
  if(!ctx) return;
  const ratio=mobile?1:Math.min(1.3,devicePixelRatio);
  skyW=innerWidth;skyH=innerHeight;
  canvas.width=skyW*ratio;canvas.height=skyH*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const n=mobile?110:Math.min(820,Math.max(360,skyW*skyH/1610));
  dots=Array.from({length:n},(_,i)=>({
    x:Math.random()-.5,y:Math.random()-.5,z:Math.random()*1.49+.2,
    r:i%12===0?Math.random()*4+3:Math.random()*1.3+.45,angle:Math.random()*Math.PI*2
  }));
  previousY=scrollY;
  drawSky(performance.now(),true);
}
function requestSky(){
  if(!frame&&!document.hidden&&!paused&&ctx) frame=requestAnimationFrame(t=>{frame=0;drawSky(t)});
}
function drawSky(now,once=false){
  if(!once&&(paused||document.hidden)) return;
  const mobile=lightMode.matches, dt=Math.min(65,now-before);
  if(!once&&dt<(mobile?40:30)){requestSky();return}
  before=now;
  const dy=scrollY-previousY;
  speed=Math.min(1,speed*.68+Math.abs(dy)*.018);
  previousY=scrollY;
  const w=skyW,h=skyH;
  ctx.clearRect(0,0,w,h);
  for(const p of dots){
    if(!paused) p.z-=dt*.000055+Math.max(-.15,Math.min(.15,dy*.00078));
    if(p.z<.2) {p.z+=1.49;p.x=Math.random()-.5;p.y=Math.random()-.5}
    if(p.z>1.69) p.z-=1.49;
    const x=w*(.5+p.x/p.z),y=h*(.5+p.y/p.z);
    if(x< -60||x>w+60||y< -60||y>h+60) continue;
    const size=Math.min(p.r*(mobile?5.5:8)/p.z,mobile?46:115);
    ctx.globalAlpha=(.74+.26*Math.sin(now*.0013+p.angle))*Math.min(1,(1.7-p.z)*3.4);
    if(!mobile&&speed>.12&&size<20){
      ctx.beginPath();ctx.lineWidth=Math.max(.7,size*.16);
      ctx.strokeStyle='#ff41699e';ctx.moveTo(x,y);
      ctx.lineTo(x+(w/2-x)*.047*speed,y+(h/2-y)*.047*speed);ctx.stroke();
    }
    ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
  }
  if(!mobile||speed>.08) requestSky();
}
function setMotion(){
  cancelAnimationFrame(frame);frame=0;
  root.classList.toggle('still',paused);
  if(paused){endOpening();stopTour()}
  const label=paused?'Play animations':'Pause animations';
  $('#motion').setAttribute('aria-label',label);
  $('#motion').title=label;
  $('#motion path').setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14m8-14v14');
  tourButton.hidden=paused;
  displayProjects(currentFilter);
  requestSky();
}

// Each project uses an original, schematic illustration.
const projects = [
  {name:'FURY V6',type:'Major',caption:'AI humanoid robot',focus:'Robotics · Embedded AI',
   detail:'FURY V6 is my AI humanoid robot project. I’m exploring how a robot processes information and how a controller translates each decision into coordinated movement.',
   art:'<rect x="25" y="29" width="50" height="36" rx="12"/><path d="M50 29V19M20 42v12m60-12v12M37 71h26M35 45h30"/><circle cx="50" cy="16" r="3"/><rect x="36" y="42" width="5" height="7" rx="2"/><rect x="59" y="42" width="5" height="7" rx="2"/><path d="M46 56h8"/>'},
  {name:'Battery management',type:'Major',caption:'BMS and protection system',focus:'Power · Electronics',
   detail:'The goal of this battery management system is to monitor a battery and protect it when operating conditions move outside its intended range. The design connects electrical measurements with protection logic.',
   art:'<rect x="31" y="23" width="38" height="48" rx="5"/><path d="M42 23v-7h16v7M53 31 40 50h10l-3 14 14-21H50Z"/>'},
  {name:'Worker monitoring',type:'Major',caption:'Industrial monitoring system',focus:'Industrial IoT · Sensors',
   detail:'This project explores how sensors and embedded electronics can support worker monitoring in industrial environments. The main design question is how to turn incoming sensor readings into useful information for the people supervising a work area.',
   art:'<path d="M24 51c0-29 14-30 20-30m12 0c6 0 20 1 20 30M44 39l-2-21h16l-2 21M22 51h56v8H22zM34 60q16 23 32 0M33 39l4-8m30 8-4-8"/>'},
  {name:'Energy monitoring',type:'Major',caption:'IoT electricity usage monitor',focus:'IoT · Measurement',
   detail:'This system uses IoT to make electricity use easier to follow. It connects an energy measurement circuit with a monitoring interface so a user can check consumption without standing next to the meter.',
   art:'<path d="M25 60a29 29 0 1150 0M50 20v6m-19 2 5 6m33-6-5 6M22 46h7m42 0h7M50 50l12-12M36 66h28"/><circle cx="50" cy="50" r="4"/>'},
  {name:'ESP32 robotics',type:'Major',caption:'Servo control systems',focus:'ESP32 · Motion control',
   detail:'I use an ESP32 to control servo motors for robotic movement. The focus is on translating a target position into a control signal and coordinating the movement of individual joints.',
   art:'<path d="M23 70h38L49 58H34zM34 55 22 33l12-10 13 27M38 25l23-6 6 12-25 9M65 34l5 12m-9 9 2-8 15-6 6 8M53 70h22"/><circle cx="41" cy="54" r="6"/><circle cx="28" cy="28" r="7"/><circle cx="66" cy="26" r="7"/>'},
  {name:'AI mini assistant',type:'Mini',caption:'Offline voice assistant',focus:'Voice control · AI',
   detail:'I wanted a voice interface that could work without an internet connection. This mini assistant processes voice input locally and responds to supported spoken commands.',
   art:'<rect x="40" y="15" width="20" height="36" rx="10"/><path d="M32 38a18 18 0 0036 0M50 56v13M39 69h22M22 28v15m56-15v15M14 32v7m72-7v7"/>'},
  {name:'Rain detection',type:'Mini',caption:'Automatic clothes protection',focus:'IoT · Automation',
   detail:'When clothes are drying outside, even a short rain shower can undo hours of drying. This IoT project couples a rain detector with an automatic protection mechanism so the clothes can be covered when rain starts.',
   art:'<path d="M32 48a12 12 0 010-24q5-11 18-10t16 14a10 10 0 110 20ZM37 55l-5 10m20-10L45 70m22-15-5 10"/>'},
  {name:'Plant irrigation',type:'Mini',caption:'Automatic watering system',focus:'Sensors · Control',
   detail:'The aim of this system is to water plants automatically as the soil dries. The controller uses a moisture reading to decide when watering is needed, reducing the need to check the soil by hand.',
   art:'<path d="M48 70V50Q17 50 20 24q27 0 28 26M48 58q0-37 32-38 2 33-31 31M30 70h40M30 34l18 16m1 0 19-19"/>'}
];
function artwork(p){
  return `<svg viewBox="0 0 100 100" class="art" aria-hidden="true">
   <path d="M8 69 49 54 92 69 92 77 50 94 8 77Z" fill="#172344" stroke="#88d8ff" stroke-width="1"/>
   <path d="M8 69 50 86 92 69 50 54Z" fill="#2d2b52" stroke="#c3edff" stroke-width="1"/>
   <path d="M8 72 50 89 92 72" stroke="#fc4d82" fill="none" stroke-width="1"/>
   <g stroke="#6c9acb" stroke-width="3.5" fill="#15223b" transform="translate(0,2)">${p.art}</g>
   <g stroke="#f4fbff" stroke-width="2.8" fill="#292345">${p.art}</g>
  </svg>`;
}
const modal=$('#detail');
let visible=projects, current;
const steps=[
  ['Input','AI','Motion'],['Measure','Monitor','Protect'],['Sense','Process','Report'],
  ['Measure','Connect','Display'],['ESP32','Signal','Servo'],['Voice','Offline AI','Reply'],
  ['Rain','Detect','Cover'],['Moisture','Control','Water']
];
function displayProjects(filter='all'){
  currentFilter=filter;
  visible=projects.filter(p=>filter==='all'||p.type===filter);
  stageMode=!compact.matches&&!paused&&filter==='all';
  runway.classList.toggle('pinned',stageMode);
  const markup=visible.map((p,i)=>{
    const flow=steps[projects.indexOf(p)];
    return `<button class="surface project" data-idx="${i}" aria-haspopup="dialog">
      <span class="kicker">${p.type} project</span><strong>${p.name}</strong>
      <span class="caption">${p.caption}</span>
      <span class="diagram" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#chip"/></svg>${artwork(p)}<svg viewBox="0 0 24 24"><path d="M2 12h4l2-6 4 12 4-12 2 6h4"/></svg></span>
      <span class="bottom">${flow.map(x=>`<span>${x}</span>`).join('')}<i aria-hidden="true">+</i></span>
    </button>`
  });
  work.innerHTML=markup.slice(0,6).join('');
  extra.innerHTML=markup.slice(6).join('');
  extra.hidden=!extra.children.length;
  cards=stageMode?$$('.project',work):[];
  $('#result').textContent=visible.length+' projects shown';
  measure();
}
function showProject(i){
  current=visible[i];
  $('.detail-body').innerHTML=artwork(current)+`<p class="kicker">${current.type} project</p>
    <h3 id="detail-title">${current.name}</h3><small>${current.caption}</small><p>${current.detail}</p>
    <p>${current.focus}</p>`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries){
    if(!isIntersecting) continue;
    if(!paused) target.classList.add('enter');
    observer.unobserve(target);
  }
},{threshold:.06}) : null;
$$('.reveal').forEach(el=>observer?.observe(el));
const filterButtons=$$('[data-filter]');
filterButtons.forEach(button=>button.addEventListener('click',()=>{
  filterButtons.forEach(b=>b.setAttribute('aria-pressed',b===button));
  displayProjects(button.dataset.filter);
  const settled=stageMode?dimensions.start+dimensions.travel:topOf(runway)-$('.bar').getBoundingClientRect().bottom-18;
  window.scrollTo({top:settled,behavior:'instant'});
  renderScroll();
}));
$('#showcase').addEventListener('focusin',e=>{
  if(stageMode&&e.target.closest('.project')&&previousProgress<1){
    window.scrollTo({top:dimensions.start+dimensions.travel,behavior:'instant'});
  }
});
$('#showcase').addEventListener('click',e=>{
  const card=e.target.closest('button.project');
  if(card) showProject(Number(card.dataset.idx));
});
$('.next').onclick=()=>showProject((visible.indexOf(current)+1)%visible.length);
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{const r=modal.getBoundingClientRect(); if(e.target===modal && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) modal.close()});
let suggestion='';
$('.detail-actions a').onclick=()=>{
  modal.close();
  const field=$('textarea');
  if(!field.value.trim() || field.value===suggestion){
    suggestion='Hi Kaviyarasu, I’d like to learn more about your '+current.name+' project. ';
    field.value=suggestion;
  }
};


const menu=$('.menu'),chat=$('#chat'),quick=$('#quick');
function menuState(open){
  $('.bar').classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
function chatState(open){
  quick.hidden=!open;
  chat.setAttribute('aria-expanded',open);
  chat.setAttribute('aria-label',open?'Close portfolio guide':'Open portfolio guide');
  $('use',chat).setAttribute('href',open?'#close':'#bubble');
}
menu.onclick=()=>menuState(!$('.bar').classList.contains('expanded'));
chat.onclick=()=>chatState(quick.hidden);
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)) menuState(false);
  if(!chat.contains(e.target) && (!quick.contains(e.target) || e.target.closest('a'))) chatState(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!quick.hidden){chatState(false);chat.focus()}
    if($('.bar').classList.contains('expanded')){menuState(false);menu.focus()}
  }
});
const email=$('.address a').textContent;
$$('.copy').forEach(btn=>btn.onclick=async()=>{
  const notice=$('.notice',btn.closest('aside,.contact-box'));
  try{await navigator.clipboard.writeText(email);notice.textContent='Email address copied.'}
  catch{notice.textContent=email}
});
const form=$('#contact-form');
form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form);
  if(!data.get('message').trim()){
    $('textarea').setCustomValidity('Please write a message.');
    form.reportValidity();return;
  }
  const subject='Portfolio enquiry from '+data.get('name').trim();
  const body=[data.get('message').trim(),' ',data.get('name'),data.get('email'),data.get('phone')].filter(Boolean).join('\r\n');
  $('.contact-box .notice').textContent='If your email app didn’t open, send your message to '+email+'.';
  location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});
$('textarea').oninput=e=>e.target.setCustomValidity('');


// A local guide uses only the public page content. No messages leave the browser.
const log=$('.log'), question=$('#ask input');
function reply(q){
  const text=q.toLowerCase().trim();
  if(!text) return;
  const add=(body,from='guide')=>{
    const bubble=document.createElement('p');
    bubble.className=from;
    bubble.textContent=body;
    log.append(bubble);
    return bubble;
  };
  add(q.trim(),'visitor');
  const answers=[
    [/fury|humanoid/,0],[/battery|bms/,1],[/worker/,2],[/energy/,3],[/servo|esp32/,4],
    [/voice|assistant/,5],[/rain|clothes/,6],[/plant|irrigat/,7]
  ];
  const found=answers.find(([re])=>re.test(text));
  let body, id, label;
  if(/mail|contact|connect|linkedin|github|hire|talk|reach|phone/.test(text)){
    body='Email Kaviyarasu at '+email+'. You can also find his LinkedIn and GitHub profiles in the footer.';id='contact';label='Get in touch';
  }else if(found){
    body=projects[found[1]].detail.replace('my AI humanoid robot project', 'Kaviyarasu’s AI humanoid robot project').replace('I’m exploring','He is exploring').replace('I use','Kaviyarasu uses').replace('I wanted','Kaviyarasu wanted');id='projects';label='See projects';
  }else if(/intern|experience|inox|pcs/.test(text)){
    body='Kaviyarasu has internship experience in instrumentation engineering at INOX Air Products and in IoT and embedded systems at PCS Software Solutions.';id='education';label='View experience';
  }else if(/school|educat|study|degree|university|college|vlsi|academic/.test(text)){
    body='Kaviyarasu is studying for a B.E. in VLSI Design and Technology at Muthayammal Engineering College, Rasipuram, from 2024 to 2028.';id='education';label='View education';
  }else if(/certif|course|training|nptel/.test(text)){
    body='His training includes NPTEL’s Introduction to Internet of Things, PLC and control valves, and an AICTE / EduSkills robotics internship.';id='certifications';label='View training';
  }else if(/skill|stack|python|program|verilog|vhdl|fpga|language|tool|arduino|hardware/.test(text)){
    body='Kaviyarasu uses Python, Verilog and VHDL. He works with Arduino, ESP boards, Raspberry Pi and Xilinx FPGAs.';id='skills';label='View all skills';
  }else if(/project|robot|build|iot|work/.test(text)){
    body='His eight projects include FURY V6, a battery protection system, an offline voice assistant and automatic irrigation. Ask about one by name.';id='projects';label='Explore projects';
  }else if(/about|who|location|where|salem|kaviyarasu/.test(text)){
    body='Kaviyarasu is an electronics engineering student from Salem, Tamil Nadu. He builds robots and connected devices.';id='about';label='About Kaviyarasu';
  }else{
    body='I can answer questions about Kaviyarasu’s portfolio. Try “What is FURY V6?” or “Where did he intern?”';
  }
  const answer=add(body);
  if(id){
    const link=document.createElement('a');
    link.href='#'+id;link.textContent=label+' ↗';
    answer.append(link);
  }
  question.value='';
  log.scrollTop=log.scrollHeight;
}
$('#ask').onsubmit=e=>{e.preventDefault();reply(question.value)};
$$('.suggestions button').forEach(b=>b.onclick=()=>reply(b.textContent));
$('#dismiss').onclick=()=>{chatState(false);chat.focus()};

// Timed scroll positions are calculated from the rendered layout so the same tour
// works at different sizes, with a continuous card sequence on smaller screens.
function tourCues(){
  const d=dimensions,h=innerHeight;
  const max=document.documentElement.scrollHeight-h;
  const at=(sel,portion=.19)=>topOf($(sel))-h*portion;
  const cues=[
    [0,0],[3.2,0],[4,d.split*.25],[5.6,d.split*.69],[7,at('#education .heading',.54)],
    [8.7,at('#education .heading',.24)],[10,at('.moment',.29)],
    [12,at('.moment:nth-child(2)',.3)],[14.35,at('.moment:last-child',.21)],
    [16.6,at('#showcase .heading',.33)]
  ];
  if(stageMode){
    cues.push([17.85,d.start],[19,d.start+d.travel*.09],[25.65,d.start+d.travel],[26.1,d.start+d.travel]);
  }else{
    cues.push([17.55,at('#showcase .heading',.16)],[25.55,topOf(extra)-.68*h]);
  }
  cues.push([27.6,topOf(extra)+extra.offsetHeight-h*.67],
    [29,at('#about .heading')],[31,at('.biography')],[33.25,at('#certifications .heading',.7)],
    [35.65,at('#certifications .heading',.18)],[37.45,at('#skills .heading',.56)],
    [39.2,at('#skills .heading',.15)],[41.65,at('#stack .heading',.53)],
    [43.8,at('.tools')],[46.95,at('.focus-grid',.29)],
    [49.5,at('#contact .heading')],[51,at('#contact-form',.24)],[53.5,max],[60,max]);
  let last=0;
  return cues.map(([s,y])=>[s,last=Math.max(last,Math.min(max,y))]);
}
function stopTour(){
  if(!tour) return;
  cancelAnimationFrame(tour.frame);
  tour=null;
  stopButton.hidden=true;
  root.classList.remove('touring');
  endOpening();
}
function playTour(){
  if(tour||paused) return;
  menuState(false);chatState(false);
  if(currentFilter!=='all'){
    filterButtons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter==='all'));
    displayProjects('all');
  }
  window.scrollTo({top:0,behavior:'instant'});
  root.classList.add('touring');
  stopButton.hidden=false;
  if(document.activeElement===tourButton) stopButton.focus({preventScroll:true});
  opening(true);
  measure();
  const run=tour={cues:tourCues(),start:performance.now(),frame:0,opened:false};
  document.fonts.ready.then(()=>{if(tour===run){measure();run.cues=tourCues()}});
  function tick(now){
    if(tour!==run) return;
    const t=(now-run.start)/1000;
    if(t>=60){stopTour();return}
    const i=run.cues.findIndex(([s])=>s>t);
    if(i>0){
      const [s0,a]=run.cues[i-1], [s1,b]=run.cues[i];
      const k=clamp((t-s0)/(s1-s0));
      const y=mix(a,b,mix(k,smooth(k),s1-s0>3.5 ? .16 : .52));
      if(Math.abs(y-scrollY)>.5) window.scrollTo({top:y,behavior:'instant'});
    }
    if(t>=56.6&&!run.opened){chatState(true);run.opened=true}
    run.frame=requestAnimationFrame(tick);
  }
  run.frame=requestAnimationFrame(tick);
}
tourButton.onclick=playTour;
stopButton.onclick=stopTour;
for(const name of ['wheel','touchstart','pointerdown','keydown']){
  document.addEventListener(name,e=>{
    if(!intro.hidden) endOpening();
    if(tour && (name==='keydown'||!stopButton.contains(e.target))) stopTour();
  },{passive:true,capture:true});
}
function rebuild(){
  stopTour();makePanes();setMotion();sizeSky();
}
window.addEventListener('scroll',requestScroll,{passive:true});
window.addEventListener('resize',()=>{
  if(innerWidth!==skyW||Math.abs(innerHeight-skyH)>150){sizeSky();stopTour()}
  measure();
});
for(const query of [narrow,lightMode,compact]) query.addEventListener('change',rebuild);
if('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopTour();endOpening()}
  else requestSky();
});
reduce.addEventListener('change',e=>{paused=e.matches;setMotion()});
$('#motion').onclick=()=>{
  paused=!paused;
  try{save('portfolio-pause',paused?'yes':'no',localStorage)}catch{}
  setMotion();
};
makePanes();
setMotion();
sizeSky();
if(!paused && !location.hash && new URLSearchParams(location.search).get('tour')==='1'){
  playTour();
}else opening();
