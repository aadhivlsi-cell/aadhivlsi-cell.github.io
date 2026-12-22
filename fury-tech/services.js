const services=[
['Custom Projects','Tell us what you want to build. We can customise a catalog project or start with your own idea.','Project requirements','Example — A major project for ECE with a solar-powered ESP32 sensor and a mobile dashboard.','Department and project level','Embedded Systems, Mini'],
['3D Printing','Describe the part and the finish you need. You can share an STL file or a reference photo in WhatsApp.','Part description','Example — Two blue enclosures for an ESP32 board, with USB openings and a snap-fit lid.','Dimensions and material','100 × 70 × 30 mm, PLA'],
['PCB Design','Describe the circuit, connectors and layout constraints. You can send a schematic in WhatsApp.','Circuit requirements','Example — An ESP32 sensor board with four mounting holes and screw terminals.','Board size and layers','80 × 50 mm, 2 layers'],
['Soldering Work','Tell us which components need assembly or rework. Send close-up photos in WhatsApp for a more accurate quote.','Work required','Example — Replace a damaged USB connector and solder pin headers on three boards.','Component type and quantity','SMD, 3 boards']
]
document.getElementById('serviceCards').innerHTML=services.map(([name],i)=>`<button class="service" onclick="quote(${i})"><img src="service${i}.webp" alt=""><span>${name}<small>Get a quote</small></span></button>`).join('')
function goServices(){
query.value='';render()
document.getElementById('services').scrollIntoView({behavior:'smooth'})
}
function quote(i,id){
const [name,intro,label,hint,spec,example]=services[i]
show(`<form class="pad quote" onsubmit="sendQuote(event,${i})"><h2>${name}</h2><p>${intro}</p>
<label>${label}<textarea rows="4" name="brief" maxlength="650" required placeholder="${hint}">${id==null?'':'I want to customise '+projects[id][1]+'. '}</textarea></label>
<label>${spec} (optional)<input name="spec" maxlength="100" placeholder="${example}"></label>
<label>Budget and deadline (optional)<input name="timing" maxlength="90" placeholder="Enter your budget in ₹ and preferred date"></label>
<button class="wide green" type="submit">${icon('wa')}Request Quote on WhatsApp</button>
<div class="note">Review your message and press Send in WhatsApp. FURY TECH will confirm feasibility, price and timing.</div></form>`)
}
function sendQuote(event,i){
event.preventDefault()
const f=event.target.elements
const brief=f.brief.value.trim()
if(!brief){f.brief.value='';f.brief.reportValidity();return}
const msg=['Hi FURY TECH! Please quote for '+services[i][0]+'.',brief,f.spec.value.trim()&&services[i][4]+': '+f.spec.value.trim(),f.timing.value.trim()&&'Budget and deadline: '+f.timing.value.trim()].filter(Boolean).join('\n')
window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank','noopener')
}
