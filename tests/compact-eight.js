'use strict'
// node tests/compact-eight.js
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
const {rig,wear}=vm.runInNewContext(read('assets/bodies/compact-rig.js')+'\n'+read('assets/outfits/compact-wear.js')+'\n;({rig:CompactRig,wear:CompactWear})')
const outfit={shirt:true,pants:true,hair:true,gloves:true,boots:true}
const swap=id=>id.startsWith('left')?'right'+id.slice(4):id.startsWith('right')?'left'+id.slice(5):id
const coords=([x,y,c])=>[x,y,c].join(',')
const mirror=([x,y,c])=>[-1-x,y,c].join(',')
const dots=(layers,fn=coords)=>Array.from(rig.flatten(layers),fn).sort()
const layer=(pose,id)=>pose.layers.find(l=>l.id===id).dots
let frames=0,margin=256
assert.equal(rig.directions.length,8)
assert.throws(()=>rig.pose(8),/방향/)
for(const mode of Object.keys(rig.motions)){
 for(let i=mode==='base'?-1:0;i<(mode==='base'?0:12);i++){
  for(const dir of [4,5,6,7]){
   const pose=rig.pose(dir,i,0,mode)
   const flip=rig.pose(dir^1,i,0,mode)
   const rest=rig.pose(dir)
   const near=rig.isLeft(dir)?'left':'right',far=swap(near)
   const order=id=>pose.layers.findIndex(l=>l.id===id)
   assert.equal(pose.layers.length,dir>=6?15:19)
   assert.equal(order('eyes')===-1,dir>=6)
   assert.ok(order(far+'Upper')<order('chest')&&order('chest')<order(near+'Upper'))
   assert.deepEqual(dots(pose.layers),dots(flip.layers,mirror))
   assert.deepEqual(Object.keys(pose.anchors).sort(),Object.keys(rig.joints).sort())
   for(const [name,[x,y]] of Object.entries(pose.anchors)){
    const [mx,my]=flip.anchors[swap(name)]
    assert.equal(x,-1-mx);assert.equal(y,my)
   }
   const used=new Set(rig.flatten(pose.layers).map(([x,y])=>128*y+x))
   for(const p of used)assert.ok(used.has(p+1)||!used.has(p+2)||!used.has(p-127)||!used.has(p+129))
   for(const hand of ['left','right']){
    const worn=wear.dress(pose,{...outfit,lamp:hand})
    const reflected=wear.dress(flip,{...outfit,lamp:swap(hand)})
    // 등불 내부의 광택은 방향에 관계없이 고정되므로 그 부분은 실루엣만 비교한다.
    const clothes=layers=>layers.filter(l=>l.item!=='lamp')
    const lantern=layers=>Array.from(layers.find(l=>l.item==='lamp').dots,([x,y])=>[x,y])
    assert.deepEqual(dots(clothes(worn)),dots(clothes(reflected),mirror))
    assert.deepEqual(lantern(worn).map(coords).sort(),lantern(reflected).map(mirror).sort())
    const [x,y]=pose.anchors[hand+'Grip']
    const lamp=worn.findIndex(l=>l.item==='lamp')
    assert.equal(worn[lamp+1].id,hand+'Hand')
    assert.ok(worn[lamp].dots.some(([a,b])=>a===x&&b===y-1))
    assert.ok(layer(pose,hand+'Hand').some(([a,b])=>a===x&&b===y))
    for(const part of worn){
     assert.ok(part.dots.length)
     for(const [u,v,c] of part.dots){
      assert.ok(Number.isInteger(u)&&Number.isInteger(v))
      assert.match(rig.tones[0].palette[c]||c,/^#[a-f0-9]{6}$/i)
      margin=Math.min(margin,128+u*2,126-u*2,176+v*2,78-v*2)
     }
    }
    if(mode==='idle')assert.deepEqual(layer(pose,hand+'Foot'),layer(rest,hand+'Foot'))
   }
   if(mode==='jump'&&(i===0||i===11))assert.deepEqual(dots(pose.layers),dots(rest.layers))
   if(mode==='run'||mode==='walk'){
    const t=i%6,foot=i<6?near:far
    const [x]=pose.anchors[foot+'Ankle']
    const dx=mode==='run'?[0,2,4,6]:[0,1,2,4,5,6]
    const dz=mode==='run'?[0,1,1,2]:[0,0,1,1,1,2]
    if(t<dx.length){
     const start=rig.pose(dir,i-t,0,mode)
     const [a]=start.anchors[foot+'Ankle']
     assert.equal(x+(rig.isLeft(dir)?-1:1)*dx[t],a)
     const sole=p=>Math.max(...layer(p,foot+'Foot').map(d=>d[1]))
     assert.equal(sole(pose)+(rig.isBack(dir)?-1:1)*dz[t],sole(start))
    }
   }
   frames++
  }
 }
}
for(const dir of [4,5,6,7])for(const [key,values] of Object.entries(rig.features)){
 for(const n of Object.keys(values)){
  const changed=rig.pose(dir,-1,{[key]:+n}),base=rig.pose(dir)
  for(const part of changed.layers)if(part.id!==key)assert.deepEqual(part.dots,layer(base,part.id))
 }
}
assert.equal(frames,196)
assert.ok(margin>=8)
console.log('PASS',frames,'diagonal frames, mirrored poses and props, minimum margin',margin)
