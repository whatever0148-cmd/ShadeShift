'use strict'
const Shade = (() => {
  // Metres, east and south from the north-west corner. Heights above flat ground.
  const buildings = [
    [2,3,7,14,8], [9,3,6,14,10],
    [37,3,12,8,4], [37,11,12,6,4],
    [2,29,9,7,7], [2,36,9,7,9],
    [37,29,6,8,5], [43,29,7,14,6]
  ]
  const stops = [
    ['Market',19,10], ['Library',33,10],
    ['Gardens',19,34], ['Arcade',33,34]
  ]
  const defaults = [54,48,36,30]
  const hours = [9,15]
  // Illustrative sun path. Clockwise azimuth from north, elevation above horizon.
  function sun(hour) {
    const azimuth = 180 + 22*(hour-12.5)
    const elevation = 62 - 3*(hour-12.5)**2
    const rad = Math.PI/180
    const length = 1/Math.tan(elevation*rad)
    return {azimuth,elevation,dx:-Math.sin(azimuth*rad)*length,dy:Math.cos(azimuth*rad)*length}
  }
  function shadow([x,y,w,d,h], light) {
    const dx = light.dx*h, dy = light.dy*h
    const corners = [[x,y],[x+w,y],[x+w,y+d],[x,y+d]]
    const points = corners.concat(corners.map(([a,b])=>[a+dx,b+dy]))
    points.sort(([a,b],[c,d])=>a-c||b-d)
    function chain(list) {
      const out = []
      for (const p of list) {
        while (out.length>1) {
          const a=out[out.length-2], b=out[out.length-1]
          if ((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0])) break
          out.pop()
        }
        out.push(p)
      }
      return out.slice(0,-1)
    }
    return chain(points).concat(chain(points.reverse()))
  }
  function inside(poly,x,y) {
    return poly.every(([a,b],i)=>{
      const [c,d]=poly[(i+1)%poly.length]
      return (c-a)*(y-b)-(d-b)*(x-a)>=-1e-8
    })
  }
  function exposure(hour) {
    const result=stops.map(()=>0)
    for(let n=0;n<12;n++) {
      const light=sun(hour+(n+.5)/12)
      const polygons=buildings.map(b=>shadow(b,light))
      stops.forEach(([,x,y],i)=>{
        if(!polygons.some(p=>inside(p,x,y))) result[i]++
      })
    }
    return result
  }
  function plan(counts,period) {
    const times=period==='both'?hours:[period]
    const open=times.map(exposure)
    // Twelve equal arrival cohorts per hour and a six-minute wait.
    const minutes=counts.map((r,i)=>r*open.reduce((sum,a)=>sum+a[i],0)/2)
    const total=minutes.reduce((a,b)=>a+b,0)
    const pairs=[]
    for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)
      pairs.push({ids:[a,b],left:total-minutes[a]-minutes[b],riders:counts[a]+counts[b]})
    const best=pairs.reduce((a,b)=>b.left<a.left||b.left===a.left&&b.riders>a.riders?b:a)
    const busy=pairs.reduce((a,b)=>b.riders>a.riders?b:a)
    return {minutes,total,best,busy,pairs,open}
  }
  function stress(counts,period) {
    const pair=plan(counts,period).best.ids
    let wins=0, worst=0
    for(let mask=0;mask<16;mask++){
      const varied=counts.map((n,i)=>Math.round(n*(mask&(1<<i)?1.2:.8)))
      const p=plan(varied,period)
      const loss=p.total-p.minutes[pair[0]]-p.minutes[pair[1]]-p.best.left
      if(!loss) wins++
      worst=Math.max(loss,worst)
    }
    return {wins,worst}
  }
  return {stress,buildings,stops,defaults,hours,sun,shadow,inside,exposure,plan}
})()
if(typeof module!=='undefined')module.exports=Shade
