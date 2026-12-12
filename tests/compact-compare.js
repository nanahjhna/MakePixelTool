'use strict'
// node tests/compact-compare.js
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
function readModel(file){
 return fs.readFileSync(path.join(__dirname,'..',file),'utf8').split('<script>')[1].split('</script>')[0]
}
const {revised,original,distance,tones}=vm.runInNewContext(
 readModel('compact-compare.html')+'\n;({revised,original,distance,tones})')
const old=vm.runInNewContext(readModel('compact-walk.html').split('const get=')[0]+'\n;pixels')
const palettes=tones.map(t=>t.palette)
assert.equal(palettes.length,10)
for(let d=0;d<4;d++){
 for(let f=-1;f<12;f++){
  if(f>=0)assert.equal(JSON.stringify(original(d,f).dots),JSON.stringify(old(d,f)))
  const expressions=new Set()
  for(let e=0;e<4;e++){
   const pose=revised(d,f,e)
   const visible=new Map()
   for(const [x,y,c] of pose.dots){
    assert.ok(Number.isInteger(x)&&Number.isInteger(y))
    assert.ok(palettes.every(p=>/^#[0-9a-f]{6}$/i.test(p[c])))
    assert.ok(x>=-12&&x<12&&y>=-33&&y<0)
    visible.set(100*y+x,c)
   }
   const upper=Math.min(...pose.dots.map(pt=>pt[1]))
   if(f===-1)assert.equal(upper,-32)
   for(const [x,y] of pose.grips)assert.ok(visible.has(100*y+x))
   for(let y=-33;y<=-1;y++)for(let x=-12;x<12;x++){
    const k=100*y+x
    const n=[-100,-1,1,100].filter(o=>visible.has(k+o)).length
    assert.ok(visible.has(k)?n>=2:n!==4,'도트 연결 d='+d+' f='+f+' x='+x+' y='+y)
   }
   expressions.add(JSON.stringify(pose.dots))
   if(d===2){
    const right=revised(3,f,e)
    for(const [x,y,c] of right.dots)assert.equal(visible.get(y*100-1-x),c)
   }
  }
  assert.equal(expressions.size,d===1?1:4)
 }
}
// 두 주기에 걸쳐 지면에 닿은 발의 뒤꿈치, 발바닥, 발끝을 실제 이동 좌표로 검사한다.
for(let start=0;start<24;start+=6){
 for(let t=0;t<=6;t++){
  const frame=(start+t)%12
  for(const d of [2,3]){
   const xs=revised(d,frame).dots.filter(p=>p[1]===-1).map(p=>
    (d===3?p[0]:-1-p[0])+distance(start+t,true)-distance(start,true))
   const a=t>=5?5:2,b=t===0?6:9
   for(let x=a;x<=b;x++)assert.ok(xs.includes(x),'발 미끄러짐 '+frame+' '+x)
  }
  for(const d of [0,1]){
   const foot=(start%12===0)?-3:2
   const sole=Math.max(...revised(d,frame).dots.filter(p=>p[0]===foot).map(p=>p[1]))
   const travel=distance(start+t,false)-distance(start,false)
   assert.equal(sole+(d===0?travel:-travel),d===0?-1:-4)
  }
 }
}
for(const d of [0,1,2,3]){
 for(let f=0;f<12;f++){
  const a=revised(d,f),b=revised(d,(f+1)%12)
  assert.ok(Math.abs(Math.min(...a.dots.map(p=>p[1]))-Math.min(...b.dots.map(p=>p[1])))<=1)
  a.grips.forEach(([x,y],i)=>{
   assert.ok(Math.abs(b.grips[i][0]-x)<=4&&Math.abs(b.grips[i][1]-y)<=2)
  })
 }
}
console.log('PASS 4 directions, 4 expressions, 10 palettes, 48 walking frames, contact and loop')
