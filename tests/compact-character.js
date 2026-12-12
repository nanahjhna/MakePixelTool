'use strict'
// node tests/compact-character.js
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../assets',name+'.js'),'utf8')
const scripts=['bodies/compact-rig','outfits/compact-wear','bodies/compact-faces','bodies/compact-face-rig',
 'bodies/compact-emotions','hairs/compact-hair','outfits/compact-gear','compact-catalog','compact-character']
const [rig,art,cat,studio]=vm.runInNewContext(scripts.map(read).join('\n')+
 '\n;[CompactRig,FaceStudies,CompactCatalog,CompactCharacter]',{URLSearchParams})
const look={face:art.looks[8].choices,tone:1,hair:'hair.wave',hairColor:'#ad4568',sway:true,
 emotion:'emotion.neutral',automatic:false,outfit:{hair:true,shirt:true,pants:true,gloves:true,boots:true,lamp:'right',theme:1}}
function roundtrip(s){
 const packed=cat.pack(s)
 const loaded=cat.unpack(JSON.parse(JSON.stringify(packed)))
 assert.deepEqual(cat.pack(loaded),packed)
}
roundtrip({...look,face:null,expression:rig.presets[2]})
for(const {choices} of art.looks)roundtrip({...look,face:choices})
for(const {id} of cat.list('emotion'))roundtrip({...look,emotion:id})
const bad=cat.pack(look)
bad.face.eyes='eyes.happy'
bad.face.iris='iris.jade'
assert.throws(()=>cat.unpack(bad))
assert.throws(()=>cat.unpack({...cat.pack(look),emotion:'emotion.fake'}))
assert.throws(()=>cat.unpack({...cat.pack(look),version:999}))
assert.equal(cat.list('emotion').length,12)
assert.equal(cat.list('hair').length,10)
const signatures=new Set()
for(const {id:emotion} of cat.list('emotion')){
 const s={...look,emotion}
 const front=studio.render(s,0,-1,'base')
 signatures.add(JSON.stringify(front.layers.filter(l=>l.unit)))
 for(const d of [1,6,7]){
  const p=studio.render(s,d,-1,'base')
  assert.ok(!p.layers.some(l=>['eyes','brows','iris','cheek','mouth','nose'].includes(l.id)))
 }
}
assert.equal(signatures.size,12)
const tail=(f,sway)=>studio.render({...look,sway},3,f,'run').dressed.find(l=>l.id==='hair.back').dots
assert.deepEqual(tail(0,false),tail(2,false))
assert.notDeepEqual(tail(0,true),tail(2,true))
let frames=0,margin=256
for(const style of cat.list('hair')){
 const s={...look,hair:style.id,automatic:true}
 roundtrip(s)
 for(const m of Object.keys(rig.motions))for(let d=0;d<8;d++){
  for(let f=m==='base'?-1:0;f<(m==='base'?0:12);f++){
   const p=studio.render(s,d,f,m)
   assert.equal(p.emotion,'emotion.'+(m==='run'?'focus':m==='walk'?'smile':m==='jump'&&f>=1&&f<=10?(f>=3&&f<=8?'joy':'focus'):'neutral'))
   const front=p.dressed.find(l=>l.id==='hair.front')
   assert.equal(!!front,style.key!=='bald')
   const mask=new Set(front?.dots.map(([x,y])=>x+128*y))
   for(const layer of p.dressed){
    for(const [u,v,color] of layer.dots){
     const x=128+u*2,y=176+v*2,k=layer.unit||2
     assert.ok(Number.isInteger(x)&&Number.isInteger(y))
     margin=Math.min(margin,x,y,256-x-k,256-y-k)
     if(layer.id==='eyes'||layer.id==='brows')assert.ok(!mask.has(u+128*v),[style.key,m,d,f,u,v].join(','))
     assert.match(rig.tones[0].palette[color]||color,/^#[a-f0-9]{6}$/i)
    }
   }
   frames++
  }
 }
}
assert.equal(frames,3920)
assert.ok(margin>=8)
console.log('PASS 10 hair styles x 392 frames, 12 expressions, layered occlusion, sway, character JSON, margin',margin)
