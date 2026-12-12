'use strict'
// 목록의 위치 대신 고유 ID를 조합 파일에 저장한다.
const CompactCatalog=(()=>{
 const art=FaceStudies,rig=CompactRig,wear=CompactWear
 const index=new Map(),lists=new Map()
 function register(kind,items){
  if(lists.has(kind))throw Error('중복 분류 '+kind)
  const entries=items.map(([key,label,data],i)=>{
   const id=kind+'.'+key
   if(!/^[a-z][a-z0-9-]*$/.test(key)||!label||index.has(id))throw Error('에셋 등록 오류 '+id)
   const entry=Object.freeze({id,key,label,data,i,kind})
   index.set(id,entry)
   return entry
  })
  lists.set(kind,Object.freeze(entries))
 }
 const list=kind=>lists.get(kind)
 function find(kind,id){
  const item=index.get(id)
  if(item?.kind!==kind)throw Error('지원하지 않는 에셋 · '+kind)
  return item
 }
 const faceIds={
  head:'classic round oval wide angular',jaw:'classic cute oval sharp square soft',
  ears:'normal small round elf point',eyes:'classic strong round soft droop cat sharp slim large sleepy dot happy',
  iris:'ink brown jade small large shine',brows:'classic pale straight thick arch soft worry focus bold none',
  nose:'classic none dot low high round',mouth:'classic small flat smile laugh frown pout fang'
 }
 function numbered(kind,keys,names){
  const ids=keys.split(' ')
  if(ids.length!==names.length)throw Error('이름과 ID 수가 다릅니다 · '+kind)
  register(kind,ids.map((key,i)=>[key,names[i]]))
 }
 for(const k of art.keys)numbered(k,faceIds[k],art.labels[k].slice(1))
 numbered('tone','apricot rose peach honey copper ochre red sand tan chestnut',rig.tones.map(t=>t.name))
 numbered('theme','forest ocean sunset',wear.themes.map(t=>t[0]))
 register('wear',Object.entries(wear.labels).filter(([k])=>k!=='hair'))
 for(const [slot,styles] of Object.entries(CompactGear.slots))register(slot,Object.entries(styles))
 register('hair',CompactHair.styles)
 register('emotion',CompactEmotions.styles)
 const clothes=list('wear').map(e=>e.key).filter(k=>k!=='lamp')
 function pack(s){
  const face=s.face?Object.fromEntries(art.keys.map(k=>[k,list(k)[s.face[k]].id])):null
  return {format:'pixelstep.compact.character',version:1,face,
   legacy:face?null:{...s.expression},tone:list('tone')[s.tone].id,
   emotion:s.emotion,automatic:s.automatic,
   hair:{style:s.hair,color:s.hairColor,visible:s.outfit.hair,sway:s.sway},
   outfit:{...(s.outfit.gear?{gear:Object.fromEntries(Object.entries(s.outfit.gear).map(([k,v])=>[k,k+'.'+v]))}:{}),
    theme:list('theme')[s.outfit.theme].id,items:clothes.filter(k=>s.outfit[k]).map(k=>'wear.'+k),lamp:s.outfit.lamp}}
 }
 function unpack(data){
  const check=(ok,message='조합 파일의 항목을 확인하세요.')=>{if(!ok)throw Error(message)}
  check(data?.format==='pixelstep.compact.character'&&data.version===1,'캐릭터 조합 JSON을 선택하세요.')
  const {hair,outfit,automatic}=data
  check(hair&&outfit&&typeof hair.visible==='boolean'&&typeof hair.sway==='boolean'&&typeof automatic==='boolean')
  check(typeof hair.color==='string'&&/^#[0-9a-f]{6}$/i.test(hair.color))
  const face=data.face===null?null:{}
  const expression={...rig.presets[0]}
  if(face){
   for(const k of art.keys)face[k]=find(k,data.face?.[k]).i
   check(art.compatible(face.eyes,face.iris),'눈매와 눈동자 조합을 확인하세요.')
  }else{
   for(const [k,options] of Object.entries(rig.features)){
    const n=data.legacy?.[k]
    check(Number.isInteger(n)&&Object.hasOwn(options,n))
    expression[k]=n
   }
  }
  check(Array.isArray(outfit.items)&&outfit.items.length<=clothes.length&&['','left','right'].includes(outfit.lamp))
  const kit={theme:find('theme',outfit.theme).i,hair:hair.visible,lamp:outfit.lamp}
  if(Object.hasOwn(outfit,'gear')){
   const keys=Object.keys(CompactGear.slots)
   check(outfit.gear&&Object.keys(outfit.gear).length===keys.length,'장비 슬롯을 확인하세요.')
   kit.gear=Object.fromEntries(keys.map(k=>[k,find(k,outfit.gear[k]).key]))
  }
  for(const k of clothes)kit[k]=false
  for(const id of outfit.items){
   const k=find('wear',id).key
   check(clothes.includes(k)&&!kit[k])
   kit[k]=true
  }
  return {face,expression,outfit:kit,tone:find('tone',data.tone).i,
   emotion:find('emotion',data.emotion).id,automatic,hair:find('hair',hair.style).id,hairColor:hair.color,sway:hair.sway}
 }
 return {list,find,pack,unpack}
})()
