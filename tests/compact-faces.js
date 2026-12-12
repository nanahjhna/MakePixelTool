'use strict'
// node tests/compact-faces.js
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'../assets/bodies',file),'utf8')
const {rig,art}=vm.runInNewContext(read('compact-rig.js')+'\n'+read('compact-faces.js')+'\n;({rig:CompactRig,art:FaceStudies})')
const signature=dots=>Array.from(dots,d=>d.join(',')).sort().join('|')
const original=rig.flatten(rig.pose(0).layers).flatMap(([x,y,c])=>
 [[2*x,2*y,c],[2*x+1,2*y,c],[2*x,2*y+1,c],[2*x+1,2*y+1,c]])
assert.equal(signature(art.pixels({},true)),signature(original))
const options=key=>Array.from(art.labels[key].slice(1).keys())
const sizes=art.pages.map(keys=>keys.reduce((n,k)=>n+options(k).length,0))
assert.equal(sizes.join(','),'16,42')
for(const k of art.keys){
 const renders=options(k).map(i=>signature(art.pixels({[k]:i})))
 assert.equal(new Set(renders).size,renders.length,k)
}
for(const eyes of options('eyes')){
 const irises=options('iris').filter(i=>art.compatible(eyes,i))
 const sprites=irises.map(iris=>signature(art.pixels({eyes,iris})))
 assert.equal(new Set(sprites).size,sprites.length,'iris '+eyes)
}
function check(pick){
 const pixels=art.pixels(pick,true)
 const occupied=new Set(pixels.map(([x,y])=>128*y+x))
 assert.equal(Math.min(...pixels.map(p=>p[1])),-64)
 assert.equal(Math.max(...pixels.map(p=>p[1])),-1)
 for(const [x,y,c] of pixels){
  assert.ok(x>=-22&&x<=21)
  assert.match(rig.tones[0].palette[c]||c,/^#[a-f0-9]{6}$/i)
  const p=128*y+x
  assert.ok(occupied.has(p+1)||!occupied.has(p+2)||!occupied.has(p-127)||!occupied.has(p+129))
 }
}
for(const head of options('head'))for(const jaw of options('jaw'))for(const ears of options('ears'))check({head,jaw,ears})
for(const {choices} of art.looks)check(choices)
const elf=art.looks.at(-1).choices
assert.deepEqual([elf.head,elf.ears,elf.eyes,elf.brows,elf.nose],[2,3,6,3,1])
const selected=art.layers(elf)
assert.equal(selected.find(l=>l.id==='nose').dots.length,0)
assert.ok(selected.find(l=>l.id==='eyes').dots.some(d=>d[2]==='w'))
for(const eyes of options('eyes'))for(const brows of options('brows')){
 const face=art.layers({eyes,brows})
 const row=id=>face.find(l=>l.id===id).dots.map(d=>d[1])
 if(eyes||brows)assert.ok(Math.min(...row('eyes'))-Math.max(...row('brows'))>=2)
}
for(const eyes of options('eyes'))for(const nose of options('nose'))for(const mouth of options('mouth')){
 const used=new Set()
 for(const part of art.layers({eyes,nose,mouth})){
  if(!['eyes','nose','mouth'].includes(part.id))continue
  for(const [x,y] of part.dots){
   const key=128*y+x
   assert.ok(!used.has(key),[eyes,nose,mouth,part.id].join(','))
   used.add(key)
  }
 }
}
console.log('PASS original front, 58 options, 150 silhouettes, eyebrow spacing, eye/nose/mouth boundaries, 9 presets')
