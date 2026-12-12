'use strict'
// node tests/compact-parts.js
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
const {rig,wear}=vm.runInNewContext(read('assets/bodies/compact-rig.js')+'\n'+read('assets/outfits/compact-wear.js')+'\n;({rig:CompactRig,wear:CompactWear})')
const previous=vm.runInNewContext(read('compact-compare.html').split('<script>')[1].split('</script>')[0]+'\n;revised')
const compare=dots=>Array.from(dots,d=>d.join(',')).sort()
assert.equal(Object.keys(rig.names).length,19)
assert.equal(Object.keys(rig.joints).length,15)
let count=0,margin=256
for(let dir=0;dir<4;dir++)for(let f=-1;f<12;f++){
 const pose=rig.pose(dir,f)
 const locate=id=>pose.layers.findIndex(l=>l.id===id)
 assert.equal(new Set(pose.layers.map(l=>l.id)).size,dir===1?15:19)
 assert.deepEqual(Object.keys(pose.anchors).sort(),Object.keys(rig.joints).sort())
 for(const layer of pose.layers)assert.ok(layer.dots.length&&rig.names[layer.id])
 for(let e=0;e<4;e++){
  const expression=rig.pose(dir,f,e)
  assert.deepEqual(compare(rig.flatten(expression.layers)),compare(previous(dir,f,e).dots))
  assert.deepEqual(expression.anchors,pose.anchors)
  count++
 }
 for(const [name,items] of Object.entries(rig.features)){
  for(const id of Object.keys(items)){
   const changed=rig.pose(dir,f,{[name]:Number(id)})
   for(const layer of changed.layers)if(layer.id!==name){
    assert.deepEqual(layer.dots,pose.layers[locate(layer.id)].dots)
   }
  }
 }
 for(const hand of ['left','right']){
  const [gx,gy]=pose.anchors[hand+'Grip']
  assert.ok(pose.layers[locate(hand+'Hand')].dots.some(([x,y])=>x===gx&&y===gy))
  const outfit={theme:(f+1)%3,hair:true,shirt:true,pants:true,boots:true,gloves:true,lamp:hand}
  const layers=wear.dress(pose,outfit)
  const lamp=layers.find(l=>l.item==='lamp')
  assert.equal(lamp.host,hand+'Hand')
  assert.equal(layers[layers.indexOf(lamp)+1].id,lamp.host)
  assert.ok(lamp.dots.some(([x,y])=>x===gx&&y===gy-1))
  if(dir>=2)assert.equal(locate(lamp.host)<locate('chest'),(dir===2)!==(hand==='left'))
  for(const layer of layers){
   if(layer.item)assert.ok(locate(layer.host)>=0)
   for(const [x,y,value] of layer.dots){
    const a=128+x*2,b=176+y*2
    margin=Math.min(margin,a,b,254-a,254-b)
    assert.ok(/^#[a-f0-9]{6}$/i.test(rig.tones[0].palette[value]||value))
   }
  }
  assert.deepEqual(compare(rig.flatten(layers.filter(l=>!l.item))),compare(rig.flatten(pose.layers)))
 }
}
assert.ok(margin>=8)
console.log('PASS',count,'exact base frames, 19 parts, 15 anchors, minimum dressed margin',margin)
