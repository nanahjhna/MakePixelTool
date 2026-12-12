'use strict'
// node tests/compact-face-rig.js
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'../assets',file+'.js'),'utf8')
const src=['bodies/compact-rig','outfits/compact-wear','bodies/compact-faces','bodies/compact-face-rig'].map(read).join('\n')
const [rig,wear,art,faces]=vm.runInNewContext(src+'\n;[CompactRig,CompactWear,FaceStudies,CompactFaceRig]',{URLSearchParams})
const signature=(layers,flip=false)=>Array.from(rig.flatten(layers),([x,y,c])=>[flip?-1-x:x,y,c].join(',')).sort()
const eight=Array.from({length:8},(_,d)=>d)
for(const {choices} of art.looks){
 const url=art.link('',choices,7)
 const decoded=art.fromURL(url)
 assert.deepEqual(decoded.face,choices)
 assert.equal(decoded.tone,7)
 assert.deepEqual(signature(faces.direction(0,choices)),signature(art.layers(choices)))
 for(const d of [2,4,6]){
  assert.deepEqual(signature(faces.direction(d,choices),true),signature(faces.direction(d+1,choices)))
 }
}
assert.equal(art.fromURL('?face=-1,9,9'),null)
for(const d of eight){
 for(let head=0;head<5;head++)for(let jaw=0;jaw<6;jaw++)for(let ears=0;ears<5;ears++){
  const layers=faces.direction(d,{head,jaw,ears})
  const p=new Set(rig.flatten(layers).map(([x,y])=>y*128+x))
  for(const k of p){
   assert.ok(p.has(k+1)||!p.has(k+2)||!p.has(k+129)||!p.has(k-127),'hole '+[d,head,jaw,ears])
  }
 }
 for(let eyes=0;eyes<12;eyes++)for(let nose=0;nose<6;nose++){
  const layers=faces.direction(d,{eyes,nose,mouth:7,brows:8})
  const used=new Set()
  for(const l of layers.filter(l=>['eyes','nose','mouth','brows'].includes(l.id))){
   assert.ok(!rig.isBack(d))
   for(const [x,y] of l.dots){
    const k=y*128+x
    assert.ok(!used.has(k),'overlap '+[d,eyes,nose,l.id])
    used.add(k)
   }
  }
 }
}
let frames=0,margin=256
const outfit={hair:true,boots:true,shirt:true,pants:true,gloves:true,lamp:'right'}
for(const d of eight)for(const m of Object.keys(rig.motions)){
 for(let i=m==='base'?-1:0;i<(m==='base'?0:12);i++){
  const pose=rig.pose(d,i,0,m)
  pose.dressed=wear.dress(pose,outfit)
  const [cx,cy]=pose.anchors.crown
  const look=art.looks[8].choices
  faces.apply(pose,look)
  const facial=pose.layers.filter(l=>l.unit===1)
  assert.equal(facial.some(l=>l.id==='iris'&&l.dots.length>0),!(rig.isBack(d)||m==='idle'&&i===9))
  const local=facial.map(({id,dots})=>({id,dots:dots.map(([u,v,c])=>[
   (u-cx-Number(rig.isLeft(d)))*2,(v-cy)*2-64,c])}))
  assert.deepEqual(signature(local),signature(faces.direction(d,look,m==='idle'&&i===9)))
  for(const l of pose.dressed)for(const [u,v] of l.dots){
   const x=128+2*u,y=176+2*v,size=l.unit||2
   assert.ok(Number.isInteger(x)&&Number.isInteger(y))
   margin=Math.min(margin,x,y,256-size-x,256-size-y)
  }
  frames++
 }
}
assert.equal(frames,392)
assert.ok(margin>=8)
console.log('PASS 1200 direction/shape combinations, 9 presets, 392 anchored frames, minimum margin',margin)
