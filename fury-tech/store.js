const paths={
tools:'M3 4h18v13H3zM8 21h8M12 17v4M7 9h2m2 0h6M7 12h8',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
heart:'M12 21C1 14 0 9 3 5a6 6 0 0 1 9 1 6 6 0 0 1 9-1c3 4 2 9-9 16Z',
cart:'M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
close:'M6 6l12 12M18 6 6 18',
all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
ece:'M12 9v12M9 21h6M8 6q-5 5 0 10M16 6q5 5 0 10M5 3q-8 8 0 16M19 3q8 8 0 16M13 10a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
board:'M2 5h20v14H2zM6 9h5v6H6zM15 9h3m-3 3h3m-3 3h1M6 2v3m4-3v3m4-3v3M6 19v3m4-3v3m4-3v3',
code:'M7 6 1 12l6 6M17 6l6 6-6 6M14 3l-4 18',
wa:'M3 21l1.3-4a9.5 9.5 0 1 1 3.2 3Z M8 7q-2 2 2 6t7 2l-3-2-1 1q-3-1-4-4l1-1-1-2Z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const [nav,query,filter,sort,grid,heading,count,modal,content,toolbar,hero]=['nav','query','filter','sort','grid','heading','count','modal','content','tools','hero'].map(id=>document.getElementById(id))
const tracks=['Hardware','Software']
const softwareCategories={
 'Education & Careers':[3,9,11,50,51,52,53,58,60,64,65,151,152,166,175,193,208,209],
 'Agriculture & Food':[42,43,44,45,59,63,139,144,145,197,203,205,206],
 'Transport & Logistics':[46,47,48,126,128,142,143,149,160,165,201,211,212],
 'Weather & Climate':[55,169,170,172,173,174,176,177,178,179,180,181,182,183,185],
 'Water & Environment':[49,54,62,125,161,162,167,168,171,184,217,224],
 'Maps & Land Records':[129,130,131,132,133,134,135,136,137,138,198,200,223],
 'AI & Computer Vision':[146,154,158,214,216,218,219,221,222],
 'Health & Accessibility':[127,150,155,156,207],
 'Business & Services':[61,186,187,188,190,191,192,196,210],
 'Government & Infrastructure':[57,153,189,194,195,202,204],
 'Engineering & Industry':[7,56,140,141,147,148,157,159,163,164,199,213,215,220]
}
const groups=[['ECE','VLSI','EEE','Embedded Systems'],Object.keys(softwareCategories)]
const topic=p=>p[2]==='Software'?groups[1].find(name=>softwareCategories[name].includes(p[0])):p[2]
let section=location.hash==='#software'?1:0
const catalogue=document.getElementById('catalogue')
const tabs=document.getElementById('tracks'),categories=document.getElementById('categories')
let page=1,previousView=''
const pageSize=24
const pages=document.getElementById('pages')
const track=p=>p[2]==='Software'?'Software':'Hardware'
const normalize=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const keywords=projects.map(p=>normalize([track(p),topic(p),...p.slice(1),...(aliases[p[0]]||[])].join(' ')))
function turnPage(n){page=n;render();toolbar.scrollIntoView({block:'start'})}
function pagination(total){
 const last=Math.ceil(total/pageSize)
 pages.innerHTML=''
 if(last<=1)return
 const btn=(n,caption)=>`<button type="button" onclick="turnPage(${n})" ${n<1||n>last?'disabled':''} ${n===page?'aria-current="page"':''}>${caption}</button>`
 const slots=[...new Set([1,page-1,page,page+1,last])].filter(n=>n>=1&&n<=last).sort((a,b)=>a-b)
 pages.innerHTML=btn(page-1,'Prev')+slots.map((n,j)=>(n-slots[j-1]>1?'<span>…</span>':'')+btn(n,n)).join('')+btn(page+1,'Next')
}
let cat=0,level='All',state={Cart:[],Saved:[]}
try{Object.assign(state,JSON.parse(localStorage.projectkart18||'{}'))}catch{}
const has=(key,id)=>state[key].includes(id)
function toggle(key,id){
state[key]=has(key,id)?state[key].filter(i=>i!==id):[...state[key],id]
try{localStorage.projectkart18=JSON.stringify(state)}catch{}
render()
}
function browse(){catalogue.scrollIntoView({behavior:'smooth'})}
function choose(i){cat=i;page=1;level='All';query.value='';render();browse()}
function chooseTrack(i){
 section=i
 history.replaceState(null,'','#'+tracks[i].toLowerCase())
 choose(0)
}
function switches(){
 return tracks.map((name,i)=>`<button class="${section===i?'active':''}" aria-pressed="${section===i}" onclick="chooseTrack(${i})">${icon(i?'code':'tools')}${name}<small>${projects.filter(p=>track(p)===name).length}</small></button>`).join('')
}
function labels(p){return `<div class="line"><span class="dept">${topic(p)}</span><span class="tag ${p[3]==='Major'?'major':''}">${p[3]}</span></div>`}
function render(){
count.textContent=state.Cart.length
const current=tracks[section]
const pool=projects.filter(p=>track(p)===current)
const cats=['All '+current,...groups[section]]
query.placeholder=cat?'Search in '+cats[cat]:'Search '+current.toLowerCase()+' projects'
nav.innerHTML=switches()+'<button class="serviceLink" onclick="goServices()">Custom Services</button>'
tabs.innerHTML=switches()
categories.innerHTML=cats.map((name,i)=>`<button aria-pressed="${cat===i}" onclick="choose(${i})">${name}<small>${pool.filter(p=>!i||topic(p)===name).length}</small></button>`).join('')
filter.innerHTML=['All','Mini','Major'].map(t=>`<button class="${level===t?'active':''}" onclick="level='${t}';render()">${t}</button>`).join('')
const q=query.value.trim().toLowerCase()
document.getElementById('services').hidden=!!q
hero.classList.toggle('hidden',!!q)
catalogue.style.marginTop=q?'24px':''
const view=JSON.stringify([q,section,cat,level,sort.selectedIndex])
if(previousView!==view){page=1;previousView=view}
const tokens=normalize(q).split(' ')
let list=pool.filter(p=>(!cat||topic(p)===cats[cat])&&(level==='All'||p[3]===level)&&tokens.every(w=>keywords[p[0]].includes(w)))
const grouped=!cat&&!q&&!sort.selectedIndex
if(grouped)list.sort((a,b)=>cats.indexOf(topic(a))-cats.indexOf(topic(b)))
if(sort.selectedIndex===1)list.reverse()
if(sort.selectedIndex>=2)list.sort((a,b)=>a[1].localeCompare(b[1])*(sort.selectedIndex===2?1:-1))
pagination(list.length)
heading.textContent=(q?current+' results':cats[cat])+' ('+list.length+')'
grid.innerHTML=list.slice((page-1)*pageSize,page*pageSize).map((p,index,batch)=>{
const groupTitle=grouped&&(!index||topic(p)!==topic(batch[index-1]))?'<h3 class="groupTitle">'+topic(p)+'</h3>':''
const [i,t]=p,saved=has('Saved',i)
return groupTitle+`<article><button class="pic" onclick="detail(${i})"><img loading="${i<4?'eager':'lazy'}" src="${i}.webp" alt="${t} illustration"></button><button class="heart ${saved?'liked':''}" aria-label="Save ${t}" aria-pressed="${saved}" onclick="toggle('Saved',${i})">${icon('heart')}</button><div class="info">${labels(p)}<button class="title" onclick="detail(${i})">${t}</button>${i>=18?'<span class="made">Made to order'+(p[6]?' · '+p[6]:'')+'</span>':''}<div class="actions"><button class="outline" onclick="detail(${i})">View Details</button><button class="green" onclick="buy([${i}])">${icon('wa')}Buy Now</button></div></div></article>`
}).join('')||'<div class="empty">No matching projects.<br><br><button onclick="level=\'All\';choose(0)">Clear filters</button></div>'
}
function show(html){content.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function detail(i){
const p=projects[i]
show(`<img class="big" src="${i}.webp" alt="${p[1]} illustration"><div class="pad">${labels(p)}<h2>${p[1]}</h2>${p[6]?'<div class="made">'+p[6]+' · Made to order</div>':aliases[i]?'<div class="made">'+aliases[i].join(' · ')+'</div>':''}<button style="color:#164bee" onclick="quote(0,${i})">Customise this project</button><p>${p[4]}</p><strong>${p[6]?'Suggested technology':'Technology & components'}</strong><p>${p[5]}</p><div class="note">Project illustration. Ask for actual photos, pricing and delivery details on WhatsApp.</div><div class="actions"><button class="outline" onclick="if(!has('Cart',${i}))toggle('Cart',${i});collection('Cart')">${icon('cart')}${has('Cart',i)?'View Cart':'Add to Cart'}</button><button class="green" onclick="buy([${i}])">${icon('wa')}Buy Now</button></div></div>`)
}
function separate(ids,renderItems,divider=''){
return tracks.map(name=>{
 const group=ids.filter(i=>track(projects[i])===name)
 return group.length?renderItems(name,group):''
}).filter(Boolean).join(divider)
}
function collection(k){
let ids=state[k]
show(`<div class="pad"><h2>${k==='Cart'?'My Cart':'Saved Projects'} (${ids.length})</h2>${separate(ids,(name,items)=>'<h3>'+name+' ('+items.length+')</h3>'+items.map(i=>`<div class="row"><img src="${i}.webp" alt=""><button onclick="detail(${i})">${projects[i][1]}</button><button aria-label="Remove ${projects[i][1]}" onclick="toggle('${k}',${i});collection('${k}')">${icon('close')}</button></div>`).join(''))||'<p>No projects here yet.</p>'}${ids.length&&k==='Cart'?`<p>Confirm prices and availability with the seller.</p><button class="wide green" onclick="buy(state.Cart)">${icon('wa')}Enquire on WhatsApp</button>`:'<br><button class="wide blue" onclick="modal.close();browse()">Browse Projects</button>'}</div>`)
}
function buy(ids){
const msg="Hi FURY TECH! I'm interested in buying:\n"+separate(ids,(name,items)=>name+'\n'+items.map(i=>'• '+(projects[i][6]?projects[i][6]+' — ':'')+projects[i][1]+' ('+projects[i][2]+', '+projects[i][3]+')').join('\n'),'\n\n')+"\nPlease share the price, actual photos or demo, what's included, and delivery time."
const url='https://wa.me/'+phone+'?text='+encodeURIComponent(msg)
window.open(url,'_blank','noopener')
}
query.oninput=()=>{render()}
sort.onchange=render
modal.onclick=e=>{if(e.target===modal)modal.close()}
render()
