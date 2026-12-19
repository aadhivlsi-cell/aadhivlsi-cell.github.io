'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');
const lightMode = matchMedia('(max-width: 1060px), (pointer: coarse)');
const clamp = n => Math.max(0, Math.min(1, n));
const read = (key, store) => { try { return store.getItem(key); } catch { return null; } };
const save = (key, value, store) => { try { store.setItem(key, value); } catch {} };
let paused = reduce.matches;
try {
  paused ||= read('portfolio-pause', localStorage) === 'yes';
  if(!lightMode.matches && !paused && !location.hash && !read('portfolio-seen', sessionStorage)){
    $('#intro').hidden = false;
    save('portfolio-seen', 'yes', sessionStorage);
    setTimeout(() => $('#intro').hidden = true, 1550);
  }
} catch { /* Browsing with storage disabled still shows the page. */ }

// Use an SVG outline on a single layer for phones. Only larger screens split the picture on scroll.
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
const offset = [[-38,-14,-9],[31,-19,9],[42,19,14],[-8,30,-13],[50,-32,20]];
let panes, heroHeight;
function makePanes(){
  const shapes = narrow.matches ? mobileCuts : cuts;
  const defs = lightMode.matches ? '' : shapes.map((d,i) => `<clipPath id="cut${i}" clipPathUnits="objectBoundingBox"><path transform="scale(.001 .001785714286)" d="${d}"/></clipPath>`).join('');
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
  if(lightMode.matches){
    const pane = source.cloneNode(true);
    const seams = narrow.matches
      ? 'M0 247 L201 264 L1000 245 M201 264 L71 495 M0 484 L495 560'
      : 'M550 0 L605 385 L435 560 M605 385 L870 560 M876 0 L1000 95';
    const beam = narrow.matches ? 'M71 495 L1000 435' : 'M605 385 L1000 304';
    pane.insertAdjacentHTML('beforeend', `<svg class="rim" viewBox="0 0 1000 560" preserveAspectRatio="none">
      <rect x="1" y="1" width="998" height="558" rx="24" ry="13" stroke="url(#edge)" vector-effect="non-scaling-stroke"/>
      <path d="${seams} ${beam}" stroke="#0b0a1e" style="stroke-width:3.6" vector-effect="non-scaling-stroke"/>
      <path d="${seams}" stroke="url(#edge)" vector-effect="non-scaling-stroke"/>
      <path d="${beam}" stroke="url(#shine)" style="stroke-width:1.7" vector-effect="non-scaling-stroke"/>
    </svg>`);
    glass.append(pane);
    panes = [];
    return;
  }
  panes = shapes.map((d,i) => {
    const pane = source.cloneNode(true);
    pane.style.clipPath = 'url(#cut'+i+')';
    const beam = narrow.matches ? 'M103 492 L987 436' : 'M609 382 L995 305';
    pane.insertAdjacentHTML('beforeend', `<svg class="rim" viewBox="0 0 1000 560" preserveAspectRatio="none">
      <path d="${d}" stroke="url(#edge)" vector-effect="non-scaling-stroke"/>
      ${(i===1||i===2)?`<path d="${beam}" stroke="url(#shine)" style="stroke-width:4;filter:drop-shadow(0 0 4px #0797ff)"/>`:''}
    </svg>`);
    glass.append(pane);
    return pane;
  });
}
makePanes();
const copy = $('.hero-copy');
const navLinks = $$('#links a');
let sections = [], queued = false;
let previousAmount = -1, activeSection = -2;
function onScroll(){
  queued = false;
  const amount = paused || lightMode.matches ? 0 : clamp(scrollY / (heroHeight * .88));
  if(amount !== previousAmount){
    previousAmount = amount;
    const flight = amount * amount;
    panes.forEach((pane,i) => {
      const [x,y,r] = offset[i];
      pane.style.transform = amount ? `translate(${x*flight}%,${y*flight}%) rotate(${r*flight}deg)` : '';
    });
    copy.style.transform = amount ? `translate(${-38*flight}%,${-23*flight}%) rotate(${-9*flight}deg)` : '';
    copy.style.opacity = 1 - clamp((amount-.19)*2.2);
    copy.style.visibility = amount>.71 ? 'hidden' : '';
    glass.style.opacity = 1 - clamp((amount-.62)*2.7);
  }
  const threshold = scrollY + innerHeight * .37;
  let active = sections.length - 1;
  while(active >= 0 && sections[active] > threshold) active--;
  if(active === activeSection) return;
  activeSection = active;
  navLinks.forEach((link,i) => {
    if(i===active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function requestScroll(){
  if(!queued) requestAnimationFrame(onScroll);
  queued = true;
}
function measure(){
  heroHeight = $('.hero').offsetHeight;
  sections = [...navLinks.map(link=>link.hash),'#contact'].map(id=>$(id).offsetTop);
  requestScroll();
}
window.addEventListener('scroll',requestScroll,{passive:true});
function layoutChanged(){
  previousAmount = -1;
  makePanes();
  measure();
  sizeSky();
  setMotion();
}
narrow.addEventListener('change',layoutChanged);
lightMode.addEventListener('change',layoutChanged);
new ResizeObserver(measure).observe(document.body);
window.addEventListener('resize',measure);
measure();

// A depth field of embers, with soft lights cached as small sprites.
const canvas = $('#embers'), ctx = canvas.getContext('2d');
const sprite = document.createElement('canvas');
sprite.width = sprite.height = 96;
const brush = sprite.getContext('2d');
const light = brush.createRadialGradient(48,48,0,48,48,48);
[[0,'#ffebcf'],[.06,'#ff9d9c'],[.15,'#ff2647d9'],[.32,'#fc134447'],[.66,'#f3153820'],[1,'#e4094600']].forEach(([n,color])=>light.addColorStop(n,color));
brush.fillStyle=light;brush.fillRect(0,0,96,96);
let dots = [], frame, before = 0, previousY = 0;
function sizeSky(){
  if(lightMode.matches){
    if(canvas.width) canvas.width = canvas.height = 0;
    dots=[];return;
  }
  const ratio = Math.min(1.6,devicePixelRatio);
  canvas.width = innerWidth * ratio;canvas.height = innerHeight * ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  dots = Array.from({length:Math.min(610,Math.max(150,innerWidth*innerHeight/2450))},(_,i)=>({
    x:Math.random()-.5,y:Math.random()-.5,z:Math.random()*1.45+.23,
    r:i%13===0 ? Math.random()*6+4 : Math.random()*1.45+.42,angle:Math.random()*Math.PI*2
  }));
  drawSky(performance.now(),true);
}
function drawSky(now,once=false){
  if(lightMode.matches || (!once && (paused || document.hidden))) return;
  if(!once) frame=requestAnimationFrame(t=>drawSky(t));
  const dt= Math.min(50, now-before);
  if(dt<32 && !once) return;
  before=now;
  const velocity=Math.max(-.1,Math.min(.1,(scrollY-previousY)*.0003));
  previousY=scrollY;
  const w=innerWidth,h=innerHeight;
  ctx.clearRect(0,0,w,h);
  for(const p of dots){
    if(!paused) p.z-=dt*.00004+velocity;
    if(p.z<.2) {p.z+=1.45;p.x=Math.random()-.5;p.y=Math.random()-.5}
    if(p.z>1.65) p.z-=1.45;
    const x=w*(.5+p.x/p.z), y=h*(.5+p.y/p.z);
    if(x < -60 || x > w+60 || y < -60 || y > h+60) continue;
    const size=Math.min(p.r*6/p.z,80);
    ctx.globalAlpha=(.67+.3*Math.sin(now*.0013+p.angle))*Math.min(1,(1.67-p.z)*4);
    ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
    if(p.r<2){
      ctx.fillStyle='#ff5768';ctx.beginPath();ctx.arc(x,y,Math.min(2,p.r*.7/p.z),0,Math.PI*2);ctx.fill();
    }
  }
}
function setMotion(){
  cancelAnimationFrame(frame);
  document.documentElement.classList.toggle('still',paused);
  const label=paused?'Play animations':'Pause animations';
  $('#motion').setAttribute('aria-label',label);
  $('#motion').title=label;
  $('#motion path').setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14m8-14v14');
  requestScroll();
  if(!lightMode.matches && !paused && !document.hidden) frame=requestAnimationFrame(t=>drawSky(t));
}
sizeSky();setMotion();
window.addEventListener('resize',()=>{if(!lightMode.matches) sizeSky()});
document.addEventListener('visibilitychange',setMotion);
reduce.addEventListener('change',e=>{paused=e.matches;setMotion()});
$('#motion').onclick=()=>{
  paused=!paused;
  try{save('portfolio-pause',paused?'yes':'no',localStorage)}catch{}
  setMotion();
};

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
function displayProjects(filter='all'){
  visible=projects.filter(p=>filter==='all'||p.type===filter);
  $('#work').innerHTML=visible.map((p,i)=>`<button class="surface project" data-idx="${i}" aria-haspopup="dialog" style="--delay:${i%3*90}ms">
    ${artwork(p)}<span class="kicker">${p.type} project</span><strong>${p.name}</strong>
    <span class="caption">${p.caption}</span><span class="bottom">${p.focus}<i aria-hidden="true">+</i></span>
  </button>`).join('');
  if(observer) $$('.project').forEach(el=>observer.observe(el));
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
    if(!paused && !lightMode.matches) target.classList.add('enter');
    else if(!paused && target.classList.contains('project')) target.classList.add('enter');
    observer.unobserve(target);
  }
},{threshold:.06}) : null;
$$('.reveal').forEach(el=>observer?.observe(el));
displayProjects();
$$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===button));
  displayProjects(button.dataset.filter);
}));
$('#work').addEventListener('click',e=>{
  const card=e.target.closest('button');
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
  chat.setAttribute('aria-label',open?'Close quick contact':'Open quick contact');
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

