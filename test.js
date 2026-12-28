'use strict'
const assert=require('node:assert/strict')
const S=require('./model')

// Shoot a ray from the ground towards the sun. Parameter is height in metres.
// Independent of polygon projection, containment, and the model's dx/dy.
function rayHits([x,y,w,d,h],px,py,azimuth,elevation){
  const radians=Math.PI/180
  const rise=Math.tan(elevation*radians)
  let enter=0,exit=h
  for(const [p,min,max,speed] of [
    [px,x,x+w,Math.sin(azimuth*radians)/rise],
    [py,y,y+d,-Math.cos(azimuth*radians)/rise]
  ]){
    if(Math.abs(speed)<1e-12){
      if(p<min||p>max)return false
      continue
    }
    const near=(min-p)/speed,far=(max-p)/speed
    enter=Math.max(enter,Math.min(near,far))
    exit=Math.min(exit,Math.max(near,far))
  }
  return enter<=exit+1e-9
}
let hits=0,checks=0
for(const hour of [9,15]){
  const exposure=[0,0,0,0]
  for(let i=0;i<12;i++){
    const sun=S.sun(hour+(2*i+1)/24)
    S.stops.forEach(([name,x,y],index)=>{
      let covered=false
      for(const b of S.buildings){
        const ray=rayHits(b,x,y,sun.azimuth,sun.elevation)
        assert.equal(S.inside(S.shadow(b,sun),x,y),ray,JSON.stringify({hour,i,name,b}))
        checks++
        if(ray){hits++;covered=true}
      }
      if(!covered)exposure[index]++
    })
  }
  assert.deepEqual(S.exposure(hour),exposure)
}
assert.equal(checks,768)
console.log('PASS',checks,'ray vs polygon checks,',hits,'hits,',checks-hits,'misses')

const square=[0,0,2,2,4]
const cast=S.shadow(square,{dx:-1,dy:0})
assert.ok(S.inside(cast,-4,1))
assert.ok(!S.inside(cast,-4.01,1))
assert.ok(!S.inside(cast,2.01,1))
assert.ok(S.inside(S.shadow(square,{dx:0,dy:0}),1,1))
for(const [period,ids,total,left,base] of [
  [9,[0,2],588,48,216],[15,[1,3],420,0,180],['both',[0,1],1008,396,396]
]){
  const p=S.plan(S.defaults,period)
  assert.deepEqual(p.best.ids,ids)
  assert.deepEqual(p.busy.ids,[0,1])
  assert.deepEqual([p.total,p.best.left,p.busy.left],[total,left,base])
}
assert.deepEqual(S.plan([0,0,0,0],9).best.ids,[0,1])
assert.deepEqual(S.plan([54,300,36,30],9).best.ids,[0,1])
assert.deepEqual(S.stress(S.defaults,'both'),{wins:12,worst:30})
for(const t of [9,15])assert.deepEqual(S.stress(S.defaults,t),{wins:16,worst:0})
console.log('PASS default plans, edges, ties, edited counts and 16-corner stress results')
let runs=0
for(const period of [9,15,'both'])for(let n=0;n<256;n++){
  const values=[0,1,17,999],counts=S.stops.map((_,i)=>values[n>>(2*i)&3])
  const p=S.plan(counts,period)
  assert.equal(p.pairs.length,6)
  assert.equal(new Set(p.pairs.map(pair=>pair.ids.join())).size,6)
  for(const pair of p.pairs){
    assert.equal(pair.left,p.minutes.reduce((m,v,i)=>m+(pair.ids.includes(i)?0:v),0))
    assert.ok(p.best.left<=pair.left)
    assert.ok(p.busy.riders>=pair.riders)
  }
  runs++
}
console.log('PASS',runs,'rider scenarios, all six pairs each')
