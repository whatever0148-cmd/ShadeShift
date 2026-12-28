'use strict'
const el=id=>document.getElementById(id)
const letters='ABCD'
const name=i=>Shade.stops[i][0]
const pairName=p=>p.ids.map(name).join(' + ')
const code=p=>p.ids.map(i=>letters[i]).join(' + ')
const fmt=n=>n.toLocaleString('en-US')
const windows={morning:9,afternoon:15,both:'both'}
let period=9,selected=null,preview=9
const counts=Shade.defaults.slice()
let lastMap=''
function selectStop(i){
 selected=i
 draw()
}
Shade.stops.forEach(([label,x,y],i)=>{
 const id=letters[i]
 const pin=document.createElement('button')
 pin.className='pin'
 pin.id='pin'+i
 pin.innerHTML='<b>'+id+'</b>'
 pin.style.left=(500+10.5*(x-y))/10.64+'%'
 pin.style.top=(85+5.35*(x+y)-79)/6.46+'%'
 pin.onclick=()=>selectStop(i)
 el('pins').append(pin)
 const row=document.createElement('div')
 row.className='rider'
 row.innerHTML='<button id="stop'+i+'"><span class="letter">'+id+'</span><span>'+label+'<small></small></span></button><input type="number" min="0" max="999" step="1" required id="r'+i+'" aria-label="'+label+' riders per hour">'
 el('rows').append(row)
 el('stop'+i).onclick=()=>{
  selectStop(i)
  el('insight').scrollIntoView({block:'nearest'})
 }
 const input=el('r'+i)
 input.value=counts[i]
 input.oninput=()=>{
  if(!input.validity.valid){input.reportValidity();return}
  counts[i]=Number(input.value)
  selected=i
  draw()
 }
 input.onblur=()=>{input.value=counts[i]}
})
function draw(){
 const p=Shade.plan(counts,period)
 const {best,busy,total,minutes}=p
 const light=Shade.sun(preview)
 const key=preview+':'+best.ids
 if(lastMap!==key){
  el('drawing').innerHTML=atlas(preview,best.ids)
  lastMap=key
 }
 Object.entries(windows).forEach(([id,t])=>el(id).setAttribute('aria-pressed',t===period))
 const time=String(preview).padStart(2,'0')+':00'
 el('angles').innerHTML='<b>'+time+' sun </b>'+light.azimuth+'° azimuth · '+light.elevation+'° elevation'
 el('snapshot').textContent='Schematic · '+time
 el('basis').textContent=period==='both'?'One pair for both hours':'Fixed budget'
 el('title').textContent=pairName(best)
 const gap=busy.left-best.left
 el('gain').textContent=!total?'No exposed waits. All six pairs tie.':gap?fmt(gap)+' fewer passenger-minutes in direct sun than busiest first.':'Busiest first is also optimal for these inputs.'
 el('bars').innerHTML=[['No canopies',total],['Busiest first · '+code(busy),busy.left],['Shade plan · '+code(best),best.left]].map(([text,n])=>
  '<div class="metric"><b>'+fmt(n)+'</b>'+text+'<div class="track"><i style="width:'+(total?n/total*100:0)+'%"></i></div></div>').join('')
 Shade.stops.forEach(([label],i)=>{
  const pick=best.ids.includes(i)
  const pin=el('pin'+i),button=el('stop'+i)
  pin.classList.toggle('picked',pick)
  pin.setAttribute('aria-label',label+(pick?', new canopy':', no canopy')+'. Show why')
  pin.setAttribute('aria-pressed',selected===i)
  button.setAttribute('aria-pressed',selected===i)
  button.firstChild.classList.toggle('picked',pick)
  button.querySelector('small').textContent=fmt(minutes[i])+' exposed min · '+(pick?'Add roof':'No roof')
 })
 const i=selected??busy.ids.find(j=>!best.ids.includes(j))??best.ids[0]
 const samples=p.open.reduce((a,b)=>a+b[i],0),n=p.open.length*12
 const lower=best.ids.slice().sort((a,b)=>minutes[a]-minutes[b]||counts[a]-counts[b]||b-a)[0]
 const other=best.ids.includes(i)?[0,1,2,3].filter(j=>!best.ids.includes(j)).sort((a,b)=>minutes[b]-minutes[a])[0]:lower
 const reason=!minutes[i]?(counts[i]?'A roof adds no shade for these waits.':'No riders are waiting here.'):
  minutes[i]===minutes[other]?'Tied with '+name(other)+'. More riders win ties, then stop letter.':
  'A roof here covers '+fmt(minutes[i])+' passenger-minutes versus '+fmt(minutes[other])+' at '+name(other)+'.'
 const busiest=counts[i]>0&&counts[i]===Math.max(...counts)
 el('insight').innerHTML='<strong>'+letters[i]+' · '+name(i)+'.</strong> '+counts[i]+' riders per hour'+(busiest?' (busiest)':'')+'. Buildings shade this stop in '+(n-samples)+' of '+n+' samples. '+reason
 if(!el('check').hidden){
  const {wins,worst}=Shade.stress(counts,period)
  el('check').textContent='This pair stays optimal in '+wins+' of 16 combinations, including ties. The worst case leaves '+fmt(worst)+' extra uncovered passenger-minutes. Each count varies independently by ±20%, rounded to whole riders.'
 }
}
for(const [id,t] of Object.entries(windows))el(id).onclick=()=>{
 period=t
 if(t!=='both')preview=t
 selected=null
 draw()
}
el('robust').onclick=()=>{
 el('check').hidden=!el('check').hidden
 el('robust').setAttribute('aria-expanded',!el('check').hidden)
 draw()
}
el('method').onclick=()=>el('info').showModal()
el('reset').onclick=()=>{
 Shade.defaults.forEach((n,i)=>{counts[i]=n;el('r'+i).value=n})
 el('check').hidden=true
 el('robust').setAttribute('aria-expanded',false)
 el('morning').click()
}
draw()
