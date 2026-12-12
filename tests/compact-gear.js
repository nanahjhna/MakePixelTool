'use strict'
// node tests/compact-gear.js
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../assets',name+'.js'),'utf8')
const scripts=['bodies/compact-rig','outfits/compact-wear','bodies/compact-faces','bodies/compact-face-rig',
 'bodies/compact-emotions','hairs/compact-hair','outfits/compact-gear','compact-catalog','compact-character']
const [rig,art,cat,studio,gear]=vm.runInNewContext(scripts.map(read).join('\n')+
 '\n;[CompactRig,FaceStudies,CompactCatalog,CompactCharacter,CompactGear]',{URLSearchParams})
const look={face:art.looks[8].choices,tone:1,hair:'hair.wave',hairColor:'#ad4568',sway:true,
 emotion:'emotion.neutral',automatic:false,outfit:{hair:true,shirt:true,pants:true,gloves:true,boots:true,lamp:'right',theme:1}}
function roundtrip(s){
 const packed=cat.pack(s)
 const loaded=cat.unpack(JSON.parse(JSON.stringify(packed)))
 assert.deepEqual(cat.pack(loaded),packed)
}
const dressed=key=>({...look,outfit:{...look.outfit,gear:gear.kit(key)}})
const old=cat.unpack(cat.pack(look))
assert.equal(old.outfit.gear,undefined)
for(let d=0;d<8;d++){
 assert.deepEqual(studio.render(old,d,-1,'base').dressed,studio.render(dressed('classic'),d,-1,'base').dressed)
}
const mixed=dressed('guard')
mixed.outfit.gear.hat='mage'
mixed.outfit.gear.boots='scout'
roundtrip(mixed)
roundtrip({...mixed,face:null,expression:rig.presets[0]})
const bad=cat.pack(mixed)
bad.outfit.gear.hat='cape.mage'
assert.throws(()=>cat.unpack(bad))
delete bad.outfit.gear.hat
assert.throws(()=>cat.unpack(bad))
function checkHat(p){
 const mask=new Set(p.dressed.find(l=>l.item==='hat').dots.map(([x,y])=>x+y*256))
 for(const l of p.dressed)if(['eyes','brows','iris'].includes(l.id)){
  for(const [x,y] of l.dots)assert.ok(!mask.has(x+y*256),'hat vs '+l.id+' dir '+p.dir+' at '+[x,y])
 }
}
let frames=0,margin=256
const bounds={}
for(const [i,key] of Object.keys(gear.sets).entries()){
 const s=dressed(key)
 s.outfit.theme=i
 roundtrip(s)
 for(const m of Object.keys(rig.motions))for(let d=0;d<8;d++){
  for(let f=m==='base'?-1:0;f<(m==='base'?0:12);f++){
   const p=studio.render(s,d,f,m)
   const index=id=>p.dressed.findIndex(l=>l.item===id||l.id===id)
   if(key==='mage')checkHat(p)
   if(key==='guard')assert.equal(p.dressed.filter(l=>l.item==='shoulders').length,2)
   if(key!=='scout'){
    assert.ok(index('cape')>=0&&index('cape')<index('head'))
    assert.equal(index('cape')>index('chest'),rig.isBack(d))
   }
   assert.equal(new Set(p.dressed.map(l=>l.id)).size,p.dressed.length)
   for(const layer of p.dressed){
    if(layer.item)assert.ok(rig.names[layer.host])
    for(const [u,v,color] of layer.dots){
     const x=128+u*2,y=176+v*2,k=layer.unit||2
     assert.ok(Number.isInteger(x)&&Number.isInteger(y))
     bounds[m]=Math.max(bounds[m]||0,176-y)
     margin=Math.min(margin,x,y,256-x-k,256-y-k)
     assert.match(rig.tones[0].palette[color]||color,/^#[a-f0-9]{6}$/i)
    }
   }
   frames++
  }
 }
}
for(const {id:hair} of cat.list('hair'))for(const {choices:face} of art.looks){
 for(let d=0;d<8;d++)checkHat(studio.render({...mixed,hair,face},d,-1,'base'))
}
assert.equal(frames,1176)
assert.ok(margin>=8)
console.log('PASS gear, compatibility, 3 sets x 392 frames, 720 head combinations, margin',margin,bounds)
