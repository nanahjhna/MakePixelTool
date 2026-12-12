'use strict'
// node tests/compact-motion.js
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
const {rig,wear}=vm.runInNewContext(read('assets/bodies/compact-rig.js')+'\n'+read('assets/outfits/compact-wear.js')+'\n;({rig:CompactRig,wear:CompactWear})')
let count=0,margin=256
const pixels=(pose,mirror=false)=>Array.from(rig.flatten(pose.layers),([x,y,c])=>[mirror?-1-x:x,y,c].join(',')).sort()
const get=(pose,id)=>pose.layers.find(l=>l.id===id).dots
for(const motion of ['idle','run','jump'])for(let dir=0;dir<4;dir++){
 const rest=rig.pose(dir)
 const poses=Array.from({length:rig.frames},(_,i)=>rig.pose(dir,i,0,motion))
 assert.ok(rig.motions[motion].fps>0)
 for(const pose of poses){
  const {frame,anchors,layers}=pose
  assert.equal(new Set(layers.map(l=>l.id)).size,dir===1?15:19)
  assert.deepEqual(Object.keys(anchors).sort(),Object.keys(rig.joints).sort())
  for(const layer of layers)assert.ok(layer.dots.length&&rig.names[layer.id])
  assert.equal(pose.motion,motion)
  assert.ok(pose.phase)
  if(dir===2)assert.deepEqual(pixels(pose,true),pixels(rig.pose(3,frame,0,motion)))
  const occupied=new Set(rig.flatten(layers).map(([x,y])=>128*y+x))
  for(const p of occupied){
   assert.ok(occupied.has(p+1)||!occupied.has(p+2)||!occupied.has(p-127)||!occupied.has(p+129),
    'single-pixel hole '+[motion,dir,frame,p])
  }
  for(const hand of ['left','right']){
   const [gx,gy]=anchors[hand+'Grip']
   assert.ok(get(pose,hand+'Hand').some(([x,y])=>x===gx&&y===gy))
   const dressed=wear.dress(pose,{theme:frame%3,hair:true,shirt:true,pants:true,boots:true,gloves:true,lamp:hand})
   assert.ok(dressed.find(l=>l.item==='lamp').dots.some(([x,y])=>x===gx&&y===gy-1))
   for(const layer of dressed){
    assert.ok(layer.dots.length)
    for(const [x,y,c] of layer.dots){
     assert.ok(Number.isInteger(x)&&Number.isInteger(y))
     const u=128+2*x,v=176+2*y
     margin=Math.min(margin,u,v,254-u,254-v)
     assert.match(rig.tones[0].palette[c]||c,/^#[a-f0-9]{6}$/i)
    }
   }
   if(motion==='idle')assert.deepEqual(get(pose,hand+'Foot'),get(rest,hand+'Foot'))
  }
  const sole=Math.max(...['left','right'].flatMap(s=>get(pose,s+'Foot').map(dot=>dot[1])))
  if(dir>=2||motion!=='run')assert.equal(sole< -1,pose.airborne)
  if(motion==='run'&&dir>=2&&frame%6<4){
   const hand=(dir===2)!==(frame>=6)?'left':'right'
   const x=anchors[hand+'Ankle'][0]
   assert.equal((dir===2?-1-x:x)+3*(frame%6),5)
  }
  count++
 }
 if(motion==='jump'){
  assert.deepEqual(pixels(poses[0]),pixels(rest))
  assert.deepEqual(pixels(poses.at(-1)),pixels(rest))
  assert.equal(Math.max(...poses.map(p=>p.lift)),14)
  assert.equal(poses.filter(p=>p.airborne).length,6)
 }else if(motion==='run'){
  assert.equal(poses.filter(p=>p.airborne).length,4)
 }else{
  assert.equal(new Set(poses.map(p=>p.anchors.crown[1])).size,2)
  if(dir!==1)assert.deepEqual(get(poses[9],'eyes'),get(rig.pose(dir,-1,3),'eyes'))
 }
}
assert.ok(margin>=8)
console.log('PASS',count,'motion frames, both lamp hands, minimum dressed margin',margin)
