'use strict'
// node tests/compact-actions.js
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../assets',name+'.js'),'utf8')
const scripts=['bodies/compact-rig','outfits/compact-wear','bodies/compact-faces','bodies/compact-face-rig',
 'bodies/compact-emotions','hairs/compact-hair','outfits/compact-gear','../motions/compact-actions','compact-catalog','compact-character']
const [rig,art,cat,studio,gear,actions]=vm.runInNewContext(scripts.map(read).join('\n')+
 '\n;[CompactRig,FaceStudies,CompactCatalog,CompactCharacter,CompactGear,CompactActions]',{URLSearchParams,structuredClone})
const look={face:art.looks[8].choices,tone:1,hair:'hair.wave',hairColor:'#ad4568',sway:true,
 emotion:'emotion.neutral',automatic:false,outfit:{hair:true,shirt:true,pants:true,gloves:true,boots:true,lamp:'right',theme:1}}

let frames=0,margin=256
const extents={}
for(const [id,spec] of Object.entries(actions.motions)){
 const data=actions.editable(id)
 actions.replace(id,data)
 assert.throws(()=>actions.replace(id,{...data,frames:999}))
 assert.throws(()=>studio.render(look,0,spec.frames,id))
 const size=extents[id]=[0,0,0]
 for(const [i,key] of Object.keys(gear.sets).entries()){
  const outfit={...look.outfit,gear:gear.kit(key),lamp:['right','left',''][i]}
  const s={...look,outfit,automatic:true,hair:['hair.wave','hair.pony','hair.part'][i]}
  for(let d=0;d<8;d++){
   const events=[]
   for(let f=0;f<spec.frames;f++){
    const pose=studio.render(s,d,f,id)
    assert.equal(pose.phase,spec.timeline[f].phase)
    assert.equal(pose.emotion,'emotion.'+spec.timeline[f].mood)
    assert.equal(Object.keys(pose.anchors).length,15)
    for(const e of pose.track.events){
     assert.ok(pose.anchors[e.anchor])
     events.push([f,e.type])
    }
    for(const layer of pose.dressed){
     if(layer.item||rig.names[layer.id]&&!art.keys.includes(layer.id))assert.ok(layer.dots.length>0,layer.id)
     const k=layer.unit||2
     for(const [u,v,c] of layer.dots){
      const x=u*2,y=v*2
      assert.ok(Number.isInteger(x)&&Number.isInteger(y))
      assert.match(rig.tones[0].palette[c]||c,/^#[a-f0-9]{6}$/i)
      size[0]=Math.max(size[0],-x,x+k)
      size[1]=Math.max(size[1],-y)
      size[2]=Math.max(size[2],y+k)
      margin=Math.min(margin,128+x,128-x-k,176+y,80-y-k)
     }
    }
    frames++
   }
   assert.equal(JSON.stringify(events),JSON.stringify((spec.events||[]).map(([f,type])=>[f,type])))
  }
 }
}
assert.equal(frames,1392)
assert.ok(margin>=8)
const manual=studio.render(look,0,4,'strike')
assert.equal(manual.emotion,look.emotion)
console.log('PASS actions x 3 outfits x 8 directions',frames,'frames, margin',margin,extents)
