// Axonometric drawing in metres. The camera looks north-west.
function atlas(hour,chosen) {
 const light=Shade.sun(hour)
 let seed=2337
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const ink='#445655'
 const point=(x,y,z=0)=>[500+10.5*(x-y),85+5.35*(x+y)-10.5*z]
 const xy=p=>point(...p).map(n=>+n.toFixed(2)).join(',')
 const poly=(ps,c,stroke=ink,w=.95)=>'<polygon points="'+ps.map(xy).join(' ')+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const seg=(a,b,c=ink,w=1)=>'<path d="M'+xy(a)+'L'+xy(b)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
 const tile=(x,y,w,d,c,z=0,stroke='none')=>poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c,stroke)
 function box(x,y,w,d,z,h,top,front,side,s=ink){
  let a=x+w,b=y+d,t=z+h
  return poly([[x,b,z],[a,b,z],[a,b,t],[x,b,t]],front,s)+
   poly([[a,y,z],[a,b,z],[a,b,t],[a,y,t]],side,s)+tile(x,y,w,d,top,t,s)
 }
 function local(x,y,z,content){return '<g transform="translate('+xy([x,y,z])+')">'+content+'</g>'}
 function oval(x,y,rx,ry,c,s='none'){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'"/>'}
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1064 646" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0V5" stroke="#544959" stroke-width=".85" opacity=".3"/></pattern><clipPath id="edge">'+tile(0,0,52,46,'white')+'</clipPath></defs>'
 svg+=box(0,0,52,46,-1.4,1.4,'#f4dfb8','#dcb790','#c2997c')
 for(let i=0;i<52;i+=2)svg+=seg([i,46,-.3],[i,46,-1.3],'#ad896a',.8)
 for(let i=0;i<46;i+=2)svg+=seg([52,i,-.3],[52,i,-1.3],'#99735a',.8)
 svg+='<g clip-path="url(#edge)">'
 for(let i=0;i<=52;i+=2)svg+=seg([i,0],[i,46],'#debf99',.65)+seg([0,i],[52,i],'#debf99',.65)
 const asphalt='#9da2a2'
 svg+=tile(21,0,10,46,'#fef2cd')+tile(0,19,52,8,'#fef2cd')+tile(21.4,0,9.2,46,asphalt)+tile(0,19.4,52,7.2,asphalt)
 for(let i=0;i<52;i+=3) {
  if(i<16||i>29)svg+=tile(25.93,i,.14,1.6,'#faf0ca')
  if(i<18||i>32)svg+=tile(i,22.92,1.6,.16,'#faf0ca')
 }
 for(let i=0;i<8;i++)for(const y of [17.5,27])svg+=tile(22.1+i,y,.55,1.45,'#fff4d7')
 for(let i=0;i<6;i++)for(const x of [19.6,31])svg+=tile(x,20.2+i,1.45,.54,'#fff4d7')
 for(let i=0;i<4;i++){
  let x=i%2?30:21.6,y=i<2?6:30
  svg+=tile(x,y,.26,8,'#ffdc73')
 }
 svg+=tile(1,28,16,16,'#c1cf81',0,ink)+tile(12,28,2,16,'#f1d59d')+tile(1,37,16,1.4,'#f1d59d')
 for(let i=0;i<760;i++){
  const x=rand()*52,y=rand()*46
  svg+=seg([x,y],[x+.12,y+.03],i%2?'#ffffff58':'#53391b26',.8)
 }
 const polygons=Shade.buildings.map(b=>Shade.shadow(b,light))
 svg+='<g opacity=".46">'+polygons.map(p=>poly(p,'#545776','none')).join('')+'</g>'
 svg+=polygons.map(p=>poly(p,'url(#hatch)','none')).join('')+'</g>'
 const stuff=[]
 const put=(depth,s)=>stuff.push([depth,s])
 const colors=[
 ['#ffd09e','#d9906d','#bf5743'],['#f19978','#cd725c','#00816f'],
 ['#fde3a5','#e2ab70','#b54e31'],['#9dcac0','#68a59e','#1e685d'],
 ['#ebaa9a','#ca7f6e','#c64232'],['#ffe0ad','#d19a74','#357967'],
 ['#ed9b76','#cb6e55','#8a403b'],['#f7c888','#eba168','#217770']]
 function building([x,y,w,d,h],i){
  const [front,side,trim]=colors[i]
  let s=box(x,y,w,d,0,h,'#ffedca',front,side)
  // Local facade coordinates keep windows, awnings and shop lettering on the wall.
  for(let face=0;face<2;face++){
   const len=face?d:w
   const origin=face?[x+w,y+d]:[x,y+d]
   const at=(a,z,out=0)=>face?[x+w+out,y+d-a,z]:[x+a,y+d+out,z]
   const panel=(a,b,z,t,col,stroke=ink)=>poly([at(a,z),at(b,z),at(b,t),at(a,t)],col,stroke,.85)
   const n=Math.floor(len/2.45)
   for(let j=0;j<n;j++){
    let a=j*len/n+.38,b=(j+1)*len/n-.38
    s+=panel(a,b,.23,2.6,face?'#395961':'#436973')
    s+=panel(a+.09,b-.09,.38,2.42,face?'#658488':'#8cb6ae')
    s+=seg(at(a+.09,.6),at(b-.12,2.32),'#c2e0cd',1.35)
    s+=seg(at((a+b)/2,.25),at((a+b)/2,2.6),'#f8e3b9',1.65)
    s+=seg(at(a,.75),at(b,.75),ink,1.2)
    for(let f=3.95;f<h-1.75;f+=2.76){
     const l=a+.17,r=b-.17,m=(a+b)/2
     s+=panel(l-.09,r+.09,f-.1,f+1.69,'#ffedc7')
     s+=panel(l,r,f,f+1.57,rand()>.5?'#546e79':'#75939a')
     s+=seg(at(m,f),at(m,f+1.59),'#ffedcb',1.3)+seg(at(l,f+1.05),at(r,f+1.05),'#ffe6bc',1.2)
     s+=seg(at(l-.17,f-.15),at(r+.17,f-.15),'#814e41',2.4)
     if(rand()>.65)s+=seg(at(l,f+.04),at(r,f+.04),'#58804e',3.4)
    }
   }
   if(face===0||i%2===1){
    const stripes=Math.round(len/.61)
    for(let k=0;k<stripes;k++){
     const a=.05+k*(len-.1)/stripes,b=.05+(k+1)*(len-.1)/stripes,col=k%2?'#fff0c8':trim
     s+=poly([at(a,2.99),at(b,2.99),at(b,2.56,.84),at(a,2.56,.84)],col,'none')
     s+=poly([at(a,2.56,.84),at(b,2.56,.84),at(b,2.27,.84),at(a,2.27,.84)],col,ink,.45)
    }
   }
   s+=seg(at(0,3.22),at(len,3.22),'#ffedc7',3)
   if(!face&&w>=7){
    const title=['BAKERY','CAFE','BOOKS','LIBRARY','BLOOMS','GARDENS','STUDIO','ARCADE'][i]
    s+=panel(.6,len-.6,2.99,3.97,trim)
    s+=local(...at(len/2,3.27),'<text font-family="Arial" font-size="8" font-weight="bold" letter-spacing="1.3" transform="skewY(27)" text-anchor="middle" fill="#fff7da">'+title+'</text>')
   }
  }
  s+=box(x-.15,y-.15,w+.3,d+.3,h,.32,'#ffefcd','#f8d4ac','#dfae89')
  s+=tile(x+.45,y+.45,w-.9,d-.9,'#e0b993',h+.34,ink)
  s+=tile(x+.83,y+.83,w-1.3,d-1.3,'#f7dcb5',h+.35)
  s+=box(x+1.3,y+1.3,2.9,2.2,h+.36,1.15,'#fff0ce',front,side)
  for(let k=0;k<4;k++)s+=seg([x+1.8+k*.39,y+3.51,h+.55],[x+1.8+k*.39,y+3.51,h+1.25],ink,.95)
  if(i%3!==1){
   for(let k=0;k<2;k++)s+=box(x+w-2.55,y+d-2.2-k*1.4,1.6,1.05,h+.36,.39,'#8cb0b1','#497379','#486473')
  }else{
   for(let k=0;k<4;k++)s+=box(x+1.2+k*.9,y+d-2,.8,.8,h+.36,.63,'#a3bc67','#69894f','#58744a')
  }
  put(x+y+w+d-2,s)
 }
 Shade.buildings.forEach(building)
 function tree(x,y,r){
  const palettes=[['#477759','#74a463','#a7c666','#d6dc79'],['#347561','#58946b','#82b16a','#bdd778'],['#9a733d','#dc9848','#f6ba57','#ffda71']]
  const c=palettes[rand()<.14?2:rand()<.55?1:0]
  let s=oval(-4,1,r*.82,r*.26,'#635e5744')
  s+='<path d="M0 1L-1 -35M0 -14L12 -30M0 -20L-12 -31" stroke="#634e3d" stroke-width="4" fill="none"/>'
  s+=oval(0,-1.5*r,r,r*1.12,c[0],ink)
  for(let j=0;j<20;j++){
   const a=rand()*6.28,l=Math.sqrt(rand())*.87*r
   const u=Math.cos(a)*l,v=Math.sin(a)*l
   s+=oval(u,-1.52*r+v,r*.4,r*.41,c[v+u*.3>r*.4?0:v+u*.3>0?1:2])
  }
  for(let j=0;j<55;j++){
   let u=(rand()-.5)*r*1.78,v=(rand()-.5)*r*1.9
   if(u*u+v*v>r*r)continue
   s+=oval(u,v-r*1.5,1.2+rand()*2,1.6,c[v<0&&u<r*.45?3:1])
  }
  put(x+y,local(x,y,0,s))
 }
 for(const [x,y,r] of [[1,5,20],[3,1,22],[8,1,18],[16.9,3,22],[17,15,21],[3,18,15],[35,3,21],[42,1,18],[50,6,28],[50,14,21],[38,18,16],[47,18,19],[1,32,18],[2,44,22],[7,44,18],[14,41,31],[16,44,23],[15,30,23],[16,37,17],[35,41,23],[39,45,20],[46,45,18],[51,40,26],[51,31,19],[46,28,17],[34,28,16]])tree(x,y,r)
 function person(x,y,i){
  const clothes=['#d94b31','#f7b52b','#146266','#fef2db','#485d9f'][i%5]
  const skin=['#985839','#dd9058','#f1c088'][i%3]
  const p=oval(-2,0,6,2,'#393f4c55')+
   '<path d="M-2 -9L-3 0M1 -9L3 -1" stroke="#283e49" stroke-width="2.7"/>'+
   '<path d="M-4 -7L-3 -13Q0 -16 3 -13L4 -7Z" fill="'+clothes+'" stroke="'+ink+'"/>'+
   oval(0,-16,3.2,3.6,skin,ink)+oval(-.45,-18.4,3.5,2.2,'#493935')
  put(x+y+.1,local(x,y,0,p))
 }
 ;[[4,18.4],[5.5,18.4],[17.7,8],[20.5,12.7],[32,13],[33.4,13.6],[35,8],[14,33],[20,36.6],[18.5,36.3],[32,36.3],[33,37],[35,32],[24,27.7],[30,18.4],[42,27.8],[48,28.1],[8,27.8],[11,44],[34,15.6]].forEach(([x,y],i)=>person(x,y,i))
 function bus(x,y,len,paint){
  let s=tile(x-.35,y+.25,len+.6,2.6,'#3038324d')
  s+=box(x,y,len,2.35,.42,2.35,'#fff5d8',paint,'#e9ac48')
  for(const k of [1.2,len-1.2])s+=local(x+k,y+2.36,.56,oval(0,0,6,7,'#283744')+oval(0,0,2.5,3,'#c7c6ae'))
  for(let a=.26;a<len-1;a+=1.12)s+=poly([[x+a,y+2.37,1.43],[x+a+.96,y+2.37,1.43],[x+a+.96,y+2.37,2.43],[x+a,y+2.37,2.43]],'#375765')
  s+=poly([[x+len,y+.17,1.24],[x+len,y+2.18,1.24],[x+len,y+2.18,2.48],[x+len,y+.17,2.48]],'#456270')
  s+=box(x+len/2-1,y+.42,2,1.4,2.77,.19,'#e6ddd0','#c8cabb','#789a96')
  put(x+y+len+2.4,s)
 }
 bus(6,23.6,9,'#dc5336')
 bus(38,20,7.6,'#1c9582')
 for(const [x,y] of [[22.5,3],[27.5,39],[27.5,13]]){
  put(x+y+5,box(x,y,1.9,3.9,.18,1,'#fee8bf','#de8168','#b35c4c')+box(x+.1,y+.8,1.7,2.2,1.18,.7,'#ffcf99','#395963','#55727a'))
 }
 for(const [x,y] of [[20.6,4],[31.3,17],[20.6,30],[31.3,42],[17,27.7],[36,18.4]]){
  put(x+y,seg([x,y],[x,y,4.3],ink,2.3)+seg([x,y,4.3],[x+1,y,4.3],ink,2.3)+local(x+1,y,4.3,oval(0,0,6,3,'#ffefb4',ink)))
 }
 Shade.stops.forEach(([,x,y],i)=>{
  const roof=chosen.includes(i)
  let s=tile(x-1.25,y-2,2.5,4,roof?'#ffc442':'#eee9db',0,ink)
  s+=box(x-.77,y-1.5,.54,3,.4,.26,'#b27451','#956446','#6b4733')
  for(const a of [-1.65,1.65])s+=seg([x-.83,y+a],[x-.83,y+a,roof?2.8:1.2],ink,2.7)
  s+=seg([x+.9,y-1.6],[x+.9,y-1.6,3],ink,2.5)
  s+=local(x+.9,y-1.6,3,'<rect x="-6" y="-7" width="12" height="14" rx="2" fill="#164d47"/><path d="M-3 -3H3V1H-3Z M-2 3h.1 M2 3h.1" stroke="white" stroke-width="1.7"/>')
  if(roof){
   s+=box(x-1.34,y-2.2,2.68,4.4,2.71,.28,'#ffcb31','#e49024','#c38123')
   for(let k=0;k<4;k++)s+=tile(x-1.24,y-2+k*1.09,2.48,.39,'#fff0a7',3.02)
  }
  put(x+y+1,s)
 })
 svg+=stuff.sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('')
 return svg+'</svg>'
}
