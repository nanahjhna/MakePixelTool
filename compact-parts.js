'use strict'
const rig=CompactRig,wear=CompactWear,$=id=>document.getElementById(id)
const names={...rig.names,jaw:'얼굴형',ears:'귀',iris:'눈동자'}
const groups=[
 ['머리와 얼굴',['head','jaw','ears','brows','eyes','iris','nose','mouth']],
 ['몸통',['chest','pelvis']],
 ['팔과 손',['leftUpper','leftForearm','leftHand','rightUpper','rightForearm','rightHand']],
 ['다리와 발',['leftThigh','leftCalf','leftFoot','rightThigh','rightCalf','rightFoot']]
]
const layerIds=groups.flatMap(g=>g[1])
const attachments={...wear.labels,...CompactGear.labels}
const hasHat=()=>state.outfit.gear?.hat==='mage'
const fineDots=()=>state.face||state.outfit.gear||spec().timeline
const clothes=Object.keys(wear.labels).filter(id=>id!=='lamp')
const accents=['#df9756','#704632','#271f30','#b5724a','#a04843','#418878','#2e625e',
 '#b3656e','#c77e94','#f4afab','#40588b','#6786ba','#99badd',
 '#ad663c','#d38e3e','#edbc67','#654a82','#8764aa','#b793d4','#e57c32','#9b8861','#33728f']
const canvas=$('board'),c=canvas.getContext('2d')
const arrows=['↓','↑','←','→','↙','↘','↖','↗']
rig.directions.forEach((name,d)=>{
 const button=document.createElement('button')
 button.textContent=arrows[d]+' '+name
 $('dirs').append(button)
})
const modes=Object.keys(rig.motions)
for(const spec of Object.values(rig.motions)){
 const button=document.createElement('button')
 button.textContent=spec.name
 $('motion').append(button)
}
const motion=()=>modes[state.motion]
const spec=()=>rig.motions[motion()]
const count=()=>spec().frames||(state.motion?rig.frames:1)
const original=()=>({face:{...FaceStudies.looks[8].choices},emotion:'emotion.neutral',automatic:false,
 hair:'hair.part',hairColor:'#984528',sway:true,dir:5,view:1,motion:modes.indexOf('walk'),index:0,playing:true,fps:rig.motions.walk.fps,tone:0,expression:{brows:0,eyes:0,nose:0,mouth:0},
 outfit:{gear:CompactGear.kit('scout'),theme:0,hair:true,shirt:true,pants:true,gloves:true,boots:true,lamp:'right'},hidden:new Set(),solo:''})
let state=original(),last=0,time=0
const cache=new Map()
const frame=()=>state.motion?state.index:-1
const resolveColor=value=>rig.tones[state.tone].palette[value]||value
const absolute=([x,y])=>[128+2*x,176+2*y]
function sample(d,f){
 const k=motion()+'/'+d+'/'+f
 if(!cache.has(k)){
  const pose=CompactCharacter.render(state,d,f,motion())
  cache.set(k,pose)
 }
 return cache.get(k)
}
function visible(layer){
 const host=layer.id==='cheek'?'eyes':layer.host||layer.id
 return state.solo?state.solo===host:!state.hidden.has(host)
}
function layersFor(pose,target){
 if(target==='visible')return pose.dressed.filter(visible)
 if(target==='body')return pose.layers
 return pose.dressed.filter(l=>l.id===target||l.item===target||target==='hair.rear'&&['hair.back','hair.tail'].includes(l.id)||l.id==='farEar'&&target==='ears')
}
function paint(ctx,layers,x,y,k,debug=false){
 for(const layer of layers){
  const tint=debug&&$('colorize').checked?accents[layerIds.indexOf(layer.host||layer.id)]||'#d86143':null
  for(const [u,v,color] of layer.dots){
   ctx.fillStyle=tint||resolveColor(color)
   if(layer.unit===1){
    const a=Math.round(u*k),b=Math.round(v*k)
    ctx.fillRect(x+a,y+b,Math.round((u+.5)*k)-a,Math.round((v+.5)*k)-b)
   }else ctx.fillRect(x+u*k,y+v*k,k,k)
  }
 }
}
function title(str,x,y,size=15,color='#756244'){
 c.textAlign='center'
 c.font='bold '+size+'px "Malgun Gothic",sans-serif'
 c.fillStyle=color;c.fillText(str,x,y)
}
function figure(pose,x,k,body=false,y=382){
 if($('guide').checked){
  const size=Math.round((pose.airborne?5:7)*k)
  c.fillStyle=pose.airborne?'#dddcc5':'#d4d5b8'
  c.fillRect(x-size,y-2,size*2,5)
  c.fillRect(x-size+k,y-4,(size-k)*2,9)
  c.fillStyle='#beba98'
  const w=state.view===0?174:90
  for(let i=-w;i<w;i+=8)c.fillRect(x+i,y,4,1)
 }
 paint(c,layersFor(pose,body?'body':'visible'),x,y,k,!body)
 if(!body&&$('pins').checked)for(const [name,[a,b]] of Object.entries(pose.anchors)){
  const r=Math.max(3,Math.floor(k*.38)),u=x+a*k,v=y+b*k
  c.fillStyle='#362738';c.fillRect(u-r,v-r,2*r,2*r)
  c.fillStyle=name.endsWith('Grip')?'#ffdb50':'#75fff3';c.fillRect(u-r+1,v-r+1,2*r-2,2*r-2)
 }
}
const tileIds=[...layerIds,...Object.keys(attachments)]
function exploded(pose){
 for(let i=0;i<tileIds.length;i++){
  const id=tileIds[i],name=names[id]||attachments[id]
  const x=i%5*152+6,y=Math.floor(i/5)*111+6
  const layers=layersFor(pose,id)
  c.fillStyle=state.solo===id?'#efe2c5':'#fbfaee'
  c.fillRect(x,y,148,107)
  const dots=layers.flatMap(l=>l.dots)
  if(dots.length){
   const xs=dots.map(d=>d[0]),ys=dots.map(d=>d[1])
   const a=Math.min(...xs),b=Math.max(...xs),m=Math.min(...ys),n=Math.max(...ys)
   const k=Math.max(2,2*Math.floor(Math.min(8,124/(1+b-a),76/(1+n-m))/2))
   paint(c,layers,x+74-Math.floor((a+b+1)*k/2),y+43-Math.floor((m+n+1)*k/2),k,true)
  }else title(names[id]?(rig.isBack(pose.dir)&&['eyes','iris','mouth','brows','nose'].includes(id)?'뒷면':'없음'):'미착용',x+74,y+47,14,'#a99f8b')
  title(name,x+74,y+99,15,state.hidden.has(id)?'#bc8b72':'#584532')
 }
}
function render(){
 const {dir,index,view}=state,pose=sample(dir,frame())
 c.fillStyle='#f3f4e1';c.fillRect(0,0,canvas.width,canvas.height)
 if(view===0){
  c.fillStyle='#dddfc7';c.fillRect(383,0,2,432)
  title('기본형',192,30,17)
  title(state.solo?names[state.solo]+' 단독':'선택한 조합',576,30,17,'#185a51')
  const k=motion()==='jump'||spec().timeline?6:state.face?8:9
  figure(pose,192,k,true);figure(pose,576,k)
 }else if(view===1||view===3){
  const all=view===1
  const rowHeight=canvas.height/2
  const k=spec().timeline?4:all?(motion()==='jump'?4:state.face||hasHat()?6:5):(motion()==='jump'?4:motion()==='run'||hasHat()?6:8)
  if(all){c.fillStyle='#dddfc7';c.fillRect(0,rowHeight-1,canvas.width,2)}
  rig.directions.slice(0,all?8:4).forEach((name,d)=>{
   const x=canvas.width/8*(1+2*(d%4)),top=d<4?0:rowHeight
   title(arrows[d]+' '+name,x,top+(all||spec().timeline?22:49),16,d===dir?'#185a51':'#756244')
   figure(sample(d,frame()),x,k,false,all?top+rowHeight-18:spec().timeline?canvas.height-18:382)
  })
 }else if(view===4){
  rig.directions.forEach((name,d)=>{
   const face=sample(d,frame()),x=96+192*(d%4),y=d<4?0:208
   const layers=layersFor(face,'visible').filter(l=>art.keys.includes(l.host||l.id)||l.id==='cheek')
   const [a,b]=face.anchors.crown
   title(arrows[d]+' '+name,x,y+26,16,d===dir?'#185a51':'#756244')
   const long=layers.some(l=>l.id==='hair.back'||l.id==='hair.tail')
   if(face.track?.angle%360){
    const dots=layers.flatMap(l=>l.dots)
    if(dots.length){
     const xs=dots.map(p=>p[0]),ys=dots.map(p=>p[1])
     paint(c,layers,x-Math.round((Math.min(...xs)+Math.max(...xs))*2),y+122-Math.round((Math.min(...ys)+Math.max(...ys))*2),4,true)
    }
    return
   }
   const zoom=hasHat()?4:long?6:8
   paint(c,layers,x-zoom*(a+Number(rig.isLeft(d))),y+(hasHat()?79:long?61:74)-zoom*b,zoom,true)
  })
 }else exploded(pose)
 $('activeEmotion').textContent=state.automatic&&pose.emotion?'현재 표정 · '+catalog.find('emotion',pose.emotion).label:''
 $('phase').textContent=spec().name+(pose.phase===spec().name?'':' · '+pose.phase)+
  (pose.lift?' · 높이 '+pose.lift*2+'px':'')+'  /  '+(count()/state.fps).toFixed(2)+'초'
 showKey()
 $('number').textContent=String(index+1).padStart(2,'0')+' / '+count()
 film.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)))
 for(const [name,el] of coords)el.textContent=absolute(pose.anchors[name]).join(', ')
}
function play(value){
 state.playing=value
 $('play').textContent=value?'일시정지':'재생'
 time=0;last=performance.now()
}
function seek(i){
 play(false)
 state.index=(i+count())%count()
 render()
}
function tick(now){
 if(state.playing&&state.motion){
  time+=Math.min(150,Math.max(now-last,0))*state.fps/1000
  if(time>=1){
   const n=Math.floor(time);time-=n
   if(!$('repeat').checked&&state.index+n>=count()){
    state.index=count()-1
    play(false)
   }else state.index=(state.index+n)%count()
   render()
  }
 }
 last=now
 requestAnimationFrame(tick)
}
function addOptions(select,items){
 items.forEach((name,i)=>select.add(new Option(name,i)))
}
function change(){
 cache.clear()
 update()
}
function update(){
 syncFace()
 syncStyle()
 syncGear()
 resizeFilm()
 showTrack()
 for(const [id,key] of [['dirs','dir'],['views','view'],['motion','motion']]){
  Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(state[key]===i)))
 }
 const directions=state.view===1||state.view===3
 const turning=spec().timeline?.some(t=>t.values[11]%360)
 canvas.width=directions&&turning?960:768
 canvas.height=directions&&spec().timeline?(state.view===1?460:230):state.view===2?Math.ceil(tileIds.length/5)*111+8:state.view===1?(hasHat()?608:state.face?548:480):432
 $('transport').hidden=!state.motion
 $('pins').disabled=$('guide').disabled=state.view===2||state.view===4
 $('status').textContent=state.view===4?'정수리를 기준으로 확대합니다. 머리카락을 끄면 얼굴 윤곽을 확인할 수 있습니다.':
  state.view===2?'가려진 도트도 부위별로 보입니다. 각 칸은 크기에 맞춰 확대됩니다.':
  state.solo?'한 번 더 단독을 누르면 원래 조합으로 돌아갑니다.':
  $('pins').checked?'노란 점은 손잡이, 민트색 점은 나머지 부착점입니다.':
  state.view===1||state.view===3?'방향 버튼을 누르면 해당 방향의 기본형과 착용 모습을 크게 비교합니다.':
  rig.isBack(state.dir)?'뒷면에서는 얼굴 파츠가 가려집니다.':'신체 파츠를 숨기거나 의상과 장비를 바꿔 보세요.'
 for(const [id,{box,button}] of rows){
  box.checked=!state.hidden.has(id)
  button.setAttribute('aria-pressed',String(state.solo===id))
 }
 for(const id of clothes)$('wear-'+id).checked=state.outfit[id]
 $('lamp').value=state.outfit.lamp
 $('theme').value=state.outfit.theme
 if(state.motion)film.forEach((b,i)=>{
  const ctx=b.firstChild.getContext('2d')
  const thumb=ctx.canvas
  thumb.width=spec().timeline?(turning?128:96):80;thumb.height=spec().timeline?100:motion()==='jump'?124:hasHat()?96:82
  const pose=sample(state.dir,i)
  b.title=(i+1)+' · '+pose.phase
  delete b.dataset.mark
  if(pose.track?.key)b.dataset.mark='●'
  if(pose.track?.events.length){
   b.dataset.mark='◆';b.title+=' · '+pose.track.events.map(e=>eventNames[e.type]).join(', ')
  }
  paint(ctx,layersFor(pose,'visible'),thumb.width/2,thumb.height-4,2,true)
 })
 render()
}
const rows=new Map(),coords=new Map()
for(const [name,ids] of groups){
 const h=document.createElement('div')
 h.className='group';h.textContent=name;$('parts').append(h)
 for(const id of ids){
  const row=document.createElement('div'),label=document.createElement('label')
  const box=document.createElement('input'),button=document.createElement('button')
  row.className='item';box.type='checkbox';box.id='part-'+id
  label.append(box,names[id]);button.textContent='단독'
  button.setAttribute('aria-label',names[id]+' 단독')
  box.onchange=()=>{
   state.solo=''
   if(box.checked)state.hidden.delete(id);else state.hidden.add(id)
   if(state.view===2||state.view===4&&!art.keys.includes(id))state.view=0
   update()
  }
  button.onclick=()=>{
   state.solo=state.solo===id?'':id
   if(state.view===2||state.view===4&&!art.keys.includes(id))state.view=0
   update()
  }
  rows.set(id,{box,button});row.append(label,button);$('parts').append(row)
 }
}
function dressedSet(key){
 const {theme,hair,lamp}=state.outfit
 return {theme,hair,lamp,shirt:true,pants:true,boots:true,gloves:true,gear:CompactGear.kit(key)}
}
for(const [key,title] of Object.entries(CompactGear.sets)){
 const b=document.createElement('button'),thumb=document.createElement('canvas')
 b.id='set-'+key;b.value=key
 thumb.width=64;thumb.height=88
 b.append(thumb,title)
 b.onclick=()=>{state.outfit=dressedSet(key);change()}
 $('sets').append(b)
}
for(const id of ['hair',...Object.keys(CompactGear.slots)]){
 const row=document.createElement('div'),label=document.createElement('label')
 row.className='row sub'
 if(clothes.includes(id)){
  const box=document.createElement('input')
  box.type='checkbox';box.id='wear-'+id
  box.onchange=()=>{state.outfit[id]=box.checked;change()}
  label.append(box)
 }
 label.className='item';label.append(attachments[id]);row.append(label)
 if(id!=='hair'){
  const select=document.createElement('select')
  select.id='gear-'+id;select.setAttribute('aria-label',attachments[id])
  if(!clothes.includes(id))label.htmlFor=select.id
  for(const {key,label} of CompactCatalog.list(id))select.add(new Option(label,key))
  select.onchange=()=>{
   state.outfit.gear??=CompactGear.kit('classic')
   state.outfit.gear[id]=select.value
   if(clothes.includes(id))state.outfit[id]=true
   change()
  }
  row.append(select)
 }
 $('wear').append(row)
}
function syncGear(){
 const selected=state.outfit.gear||CompactGear.kit('classic')
 for(const [id,key] of Object.entries(selected))$('gear-'+id).value=key
 for(const b of $('sets').children){
  const outfit=dressedSet(b.value)
  const match=Object.entries(outfit.gear).every(([k,v])=>v===selected[k]&&state.outfit[k]!==false)
  b.setAttribute('aria-pressed',String(match))
  const ctx=b.firstChild.getContext('2d')
  ctx.clearRect(0,0,64,88)
  const pose=CompactCharacter.render({...state,outfit:{...outfit,lamp:''}},0,-1,'base')
  paint(ctx,pose.dressed,32,84,2)
 }
}
for(const id of ['crown','neck','waist','leftGrip','rightGrip','leftAnkle','rightAnkle']){
 const label=document.createElement('div'),value=document.createElement('output')
 label.className='row sub';label.append(rig.joints[id],value)
 coords.set(id,value);$('coords').append(label)
}
let film=[]
function resizeFilm(){
 const length=state.motion?count():0
 if(film.length===length)return
 $('film').replaceChildren()
 $('film').style.setProperty('--cols',length>12?Math.ceil(length/2):length||1)
 $('film').style.setProperty('--small',Math.ceil(length/Math.ceil(length/6))||1)
 film=Array.from({length},(_,i)=>{
 const button=document.createElement('button'),thumb=document.createElement('canvas')
 button.append(thumb,String(i+1).padStart(2,'0'))
 button.onclick=()=>seek(i);$('film').append(button)
 return button
 })
}
addOptions($('tone'),rig.tones.map(t=>t.name))
addOptions($('theme'),wear.themes.map(t=>t[0]))
const art=FaceStudies
const extraParts=['jaw','ears','iris']
const incoming=art.fromURL(location.search)
const faceFields={}
art.looks.forEach(({name},i)=>$('facePreset').add(new Option(String(i+1).padStart(2,'0')+' '+name,i)))
$('facePreset').add(new Option('직접 조합','custom'))
$('facePreset').lastChild.disabled=true
for(const id of art.keys){
 const row=document.createElement('label'),select=document.createElement('select')
 row.className='row sub'
 select.id='face-'+id
 addOptions(select,art.labels[id].slice(1))
 select.onchange=()=>{
  const face={...(state.face||art.base),[id]:+select.value}
  if(!art.compatible(face.eyes,face.iris))face.iris=0
  state.face=face
  change()
 }
 faceFields[id]=select
 row.append(art.labels[id][0],select)
 $('faceControls').append(row)
}
$('facePreset').onchange=()=>{
 const key=$('facePreset').value
 state.face=key==='legacy'?null:{...art.looks[+key].choices}
 change()
}
function syncFace(){
 const face=state.face||art.base
 const idx=art.looks.findIndex(p=>art.keys.every(k=>p.choices[k]===face[k]))
 $('facePreset').value=!state.face?'legacy':idx<0?'custom':String(idx)
 $('legacyFace').hidden=!!state.face
 $('faceLink').href=art.link('compact-faces.html',face,state.tone)+'&kit='+encodeURIComponent(JSON.stringify(catalog.pack(state)))
 for(const id of art.keys)faceFields[id].value=face[id]
 for(const option of faceFields.iris.options)option.disabled=!art.compatible(face.eyes,+option.value)
 if(!state.face&&extraParts.includes(state.solo))state.solo=''
 for(const id of extraParts)rows.get(id).box.closest('.item').hidden=!state.face
}
if(incoming){
 const kit=new URLSearchParams(location.search).get('kit')
 state.outfit.hair=false
 if(kit){
  try{Object.assign(state,CompactCatalog.unpack(JSON.parse(kit)))}
  catch{$('notice').textContent='착용 정보를 읽을 수 없어 얼굴과 피부색만 적용했습니다.'}
 }
 state.face=incoming.face
 state.tone=incoming.tone
 $('tone').value=state.tone
}
addOptions($('mood'),rig.moods)
$('mood').add(new Option('직접 조합','custom'));$('mood').lastChild.disabled=true
for(const id of Object.keys(state.expression)){
 const label=document.createElement('label'),select=document.createElement('select')
 label.className='row sub';select.id='feature-'+id
 for(const [n,title] of Object.entries(rig.features[id]))select.add(new Option(title,n))
 select.onchange=()=>{
  state.expression[id]=+select.value
  const match=rig.presets.findIndex(set=>Object.keys(set).every(k=>state.expression[k]===set[k]))
  $('mood').value=match<0?'custom':String(match)
  change()
 }
 label.append(names[id],select);$('features').append(label)
}
$('mood').onchange=()=>{
 for(const id in state.expression){
  const select=$('feature-'+id)
  select.value=rig.presets[+$('mood').value][id];state.expression[id]=+select.value
 }
 change()
}
$('theme').onchange=()=>{state.outfit.theme=+$('theme').value;change()}
$('tone').onchange=()=>{state.tone=+$('tone').value;update()}
$('lamp').onchange=()=>{state.outfit.lamp=$('lamp').value;change()}
$('outfit').onclick=()=>{state.outfit={...dressedSet('classic'),lamp:'right',hair:!state.face||state.hair!=='hair.bald'};change()}
$('bare').onclick=()=>{for(const id of clothes)state.outfit[id]=false;state.outfit.lamp=''
 if(state.outfit.gear)for(const id of Object.keys(CompactGear.labels))state.outfit.gear[id]='none'
 change()}
$('showAll').onclick=()=>{state.solo='';state.hidden.clear();update()}
for(const [id,key] of [['dirs','dir'],['views','view'],['motion','motion']]){
 Array.from($(id).children).forEach((b,i)=>b.onclick=()=>{
  if(key==='motion'&&state.motion!==i){
   state.index=0
   state.motion=i
   $('keyEdit').open=false
   setSpeed(spec().fps)
   $('repeat').checked=spec().loop??true
   play(i!==0)
  }else state[key]=i
  if(key==='dir'&&state.view!==2)state.view=0
  if(key==='view'&&i===3&&state.dir>=4)state.dir=rig.isBack(state.dir)?1:0
  update()
 })
}
for(const id of ['pins','guide','colorize'])$(id).onchange=update
$('prev').onclick=()=>seek(state.index-1)
$('next').onclick=()=>seek(state.index+1)
function togglePlayback(){
 if(!state.playing&&!$('repeat').checked&&state.index===count()-1){
  state.index=0;render()
 }
 play(!state.playing)
}
function setSpeed(fps){
 state.fps=fps||rig.motions.walk.fps
 $('speed').value=state.fps
 $('fps').textContent=state.fps+' FPS'
}
$('play').onclick=togglePlayback
$('speed').oninput=()=>{setSpeed(+$('speed').value);render()}
$('defaultSpeed').onclick=()=>{setSpeed(CompactActions.motions[motion()]?.fps??spec().fps);render()}
$('reset').onclick=()=>{
 state=original()
 $('notice').textContent=''
 for(const select of document.querySelectorAll('select'))select.selectedIndex=0
 $('pins').checked=$('colorize').checked=false;$('guide').checked=true
 $('repeat').checked=true
 setSpeed(state.fps)
 play(true);change()
}
document.addEventListener('keydown',e=>{
 if(!state.motion||$('download').open||$('gallery').open||e.target.matches('select,input'))return
 if(e.code==='Space'){e.preventDefault();togglePlayback()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();seek(state.index+(e.code==='ArrowLeft'?-1:1))}
})
// 외형 선택과 조합 JSON
const catalog=CompactCatalog
const advanced=$('advanced')
for(const key of ['emotion','hair']){
 for(const {id,label} of catalog.list(key))$(key).add(new Option(label,id))
 $(key).onchange=()=>choose(key,$(key).value)
}
function choose(key,value){
 state[key]=value
 if(key==='emotion')state.automatic=false
 if(key==='hair')state.outfit.hair=value!=='hair.bald'
 change()
}
$('automatic').onchange=()=>{state.automatic=$('automatic').checked;change()}
$('sway').onchange=()=>{state.sway=$('sway').checked;change()}
$('hairColor').onchange=()=>{state.hairColor=$('hairColor').value;change()}
for(const [name,hex] of CompactHair.swatches){
 const b=document.createElement('button')
 b.title=name;b.setAttribute('aria-label',name);b.style.backgroundColor=hex;b.value=hex
 b.onclick=()=>{state.hairColor=hex;change()}
 $('swatches').append(b)
}
function syncStyle(){
 advanced.hidden=!state.face
 $('wear-hair').disabled=!!state.face&&state.hair==='hair.bald'
 $('emotion').value=state.emotion
 $('hair').value=state.hair
 $('hairColor').value=state.hairColor
 $('automatic').checked=state.automatic
 $('sway').checked=state.sway
 const style=catalog.find('hair',state.hair).data
 $('sway').disabled=!(state.outfit.hair&&(style?.length||style?.pony))
 for(const b of $('swatches').children)b.setAttribute('aria-pressed',String(state.hairColor===b.value))
 $('styleNote').textContent=state.hair==='hair.bald'?'대머리를 선택했습니다.':!state.outfit.hair?'머리카락이 숨겨져 있습니다. 부위별 교체에서 켤 수 있습니다.':''
 $('tone').value=state.tone
 if(!state.face){
  for(const id in state.expression)$('feature-'+id).value=state.expression[id]
  const m=rig.presets.findIndex(set=>Object.keys(set).every(k=>set[k]===state.expression[k]))
  $('mood').value=m<0?'custom':String(m)
 }
}
function gallery(key){
 const isHair=key==='hair'
 const grid=$('choices')
 $('galleryName').textContent=isHair?'헤어 모아보기':'표정 모아보기'
 $('galleryNote').textContent=isHair?'모자를 벗고 현재 색상으로 정면과 옆모습을 비교합니다.':'선택하면 자동 표정이 꺼지고 해당 표정이 유지됩니다.'
 grid.replaceChildren()
 grid.className=isHair?'hairGrid':'emotionGrid'
 for(const {id,label} of catalog.list(key)){
  const b=document.createElement('button'),thumb=document.createElement('canvas')
  b.setAttribute('aria-pressed',String(id===state[key]))
  thumb.width=isHair?208:144;thumb.height=isHair?118:120
  const ctx=thumb.getContext('2d')
  const look={...state,[key]:id,automatic:false,outfit:{...state.outfit,gear:undefined,hair:isHair||state.outfit.hair}}
  for(const d of isHair?[0,3]:[0]){
   const pose=CompactCharacter.render(look,d,-1,'base')
   const [a,y]=pose.anchors.crown
   const k=isHair?4:6
   paint(ctx,pose.dressed.filter(l=>art.keys.includes(l.host||l.id)||l.id==='cheek'),
    (isHair?d===0?52:156:72)-a*k,(isHair?24:32)-y*k,k)
  }
  b.append(thumb,label)
  b.onclick=()=>{choose(key,id);$('gallery').close()}
  grid.append(b)
 }
 $('gallery').showModal()
}
$('hairGallery').onclick=()=>gallery('hair')
$('emotionGallery').onclick=()=>gallery('emotion')
$('closeGallery').onclick=()=>$('gallery').close()
$('saveLook').onclick=()=>{
 const config=catalog.pack(state)
 saveBlob(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}),'compact-character.json')
 $('notice').textContent='외형과 착용 조합을 JSON으로 저장했습니다.'
}
$('loadLook').onclick=()=>$('lookFile').click()
$('lookFile').onchange=async()=>{
 const input=$('lookFile'),file=input.files[0]
 if(!file)return
 try{
  if(file.size>1048576)throw Error('1MB 이하의 캐릭터 조합 파일을 선택하세요.')
  const data=JSON.parse(await file.text())
  const next=catalog.unpack(data?.format==='pixelstep.compact.layers'?data.character:data)
  Object.assign(state,next,{solo:'',hidden:new Set()})
  change()
  $('notice').textContent='조합을 불러왔습니다 · '+file.name
 }catch(e){
  $('notice').textContent='불러오기 실패 · '+(e instanceof SyntaxError?'JSON 형식을 확인하세요.':e.message)
 }finally{input.value=''}
}
// 동작 및 구간 편집. 캐릭터 조합은 그대로 두고 동작 데이터만 교체한다.
const eventNames={impact:'공격 발동',hit:'피격',roll:'회전',land:'착지',cast:'시전 발동'}
const autoAction=$('autoAction').querySelector('input')
autoAction.onchange=()=>{state.automatic=autoAction.checked;change()}
function editPose(fn){
 play(false)
 const data=CompactActions.editable(motion())
 data.fps=state.fps;data.loop=$('repeat').checked
 fn(data)
 CompactActions.replace(motion(),data)
 $('trackNote').textContent='이 탭에 반영했습니다. 새로 열기 전에 동작 파일을 저장하세요.'
 change()
}
function numberField(parent,label,min,max,value,onChange){
 const row=document.createElement('label'),input=document.createElement('input')
 input.type='number';input.min=min;input.max=max;input.value=value
 input.onfocus=()=>play(false)
 input.onchange=()=>{
  if(!input.value||!input.validity.valid){input.value=input.dataset.last||value;return}
  onChange(+input.value)
 }
 row.append(label,input);parent.append(row)
 return input
}
const controls=CompactActions.channels.map(([label,min,max],i)=>
 numberField($('channels'),label,min,max,0,value=>editPose(data=>{
  const f=state.index
  data.keys[f]??=[...spec().timeline[f].values]
  data.keys[f][i]=value
 })))
function showTrack(){
 const s=spec()
 $('keyEdit').hidden=$('sequence').hidden=!s.timeline
 if(!s.timeline)return
 autoAction.checked=state.automatic;autoAction.disabled=!state.face
 $('segments').replaceChildren();$('timing').replaceChildren();$('eventList').replaceChildren()
 for(const type of ['phases','events']){
  const rows=s[type]||[],phase=type==='phases'
  rows.forEach(([f,name],i)=>{
   const end=rows[i+1]?.[0]??s.frames
   const b=document.createElement('button'),title=phase?name:eventNames[name]
   b.textContent=phase?title:'◆ '+(f+1)+'장 '+title
   b.title=title+' · '+(f+1)+'장으로 이동'
   if(phase)b.style.flex=String(end-f)
   b.onclick=()=>seek(f)
   $(phase?'segments':'eventList').append(b)
   if(phase&&!i)return
   const min=i?rows[i-1][0]+2:1
   numberField($('timing'),(phase?'':'◆ ')+title,min,end,f+1,v=>editPose(data=>{
    data[type][i][0]=v-1
   }))
  })
 }
}
function showKey(){
 const s=spec(),f=state.index
 if(!s.timeline)return
 const step=s.timeline[f]
 Array.from($('segments').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(s.phases[i][1]===step.phase)))
 $('keyTitle').textContent=(f+1)+'장 · '+(step.key?'키프레임':'자동 보간')
 controls.forEach((input,i)=>{input.dataset.last=step.values[i];if(input!==document.activeElement)input.value=step.values[i]})
 const end=f===0||f===s.frames-1
 $('removeKey').disabled=end||!step.key
 $('insert').disabled=s.frames>=24
 $('remove').disabled=end||!!step.events.length||s.phases.some(([at])=>at===f)
 $('remove').title='첫 장, 마지막 장, 구간 시작과 이벤트가 있는 장은 유지합니다.'
}
$('keyEdit').ontoggle=()=>{if($('keyEdit').open)play(false)}
$('removeKey').onclick=()=>editPose(data=>delete data.keys[state.index])
function resizeTrack(delta){
 const f=state.index
 editPose(data=>{
  const next={}
  for(const [k,v] of Object.entries(data.keys)){
   if(delta<0&&+k===f)continue
   next[+k>f?+k+delta:k]=v
  }
  if(delta>0&&f===data.frames-1)next[f+1]=[...data.keys[f]]
  for(const row of [...data.phases,...data.events])if(row[0]>f)row[0]+=delta
  data.frames+=delta;data.keys=next
  if(delta>0)state.index++
 })
}
$('insert').onclick=()=>resizeTrack(1)
$('remove').onclick=()=>resizeTrack(-1)
function trackFile(){
 return {format:'pixelstep.compact.motion',version:1,id:motion(),...CompactActions.editable(motion()),
  fps:state.fps,loop:$('repeat').checked}
}
$('saveTrack').onclick=()=>{
 saveBlob(new Blob([JSON.stringify(trackFile(),null,2)],{type:'application/json'}),'compact-'+motion()+'-motion.json')
 $('trackNote').textContent='동작 JSON을 저장했습니다.'
}
function activateTrack(id){
 play(false);state.motion=modes.indexOf(id);state.index=0
 setSpeed(spec().fps);$('repeat').checked=spec().loop;change()
}
$('loadTrack').onclick=()=>$('trackFile').click()
$('trackFile').onchange=async()=>{
 const input=$('trackFile'),file=input.files[0]
 if(!file)return
 try{
  if(file.size>65536)throw Error()
  const data=JSON.parse(await file.text())
  if(data.format!=='pixelstep.compact.motion'||data.version!==1||typeof data.id!=='string')throw Error()
  CompactActions.replace(data.id,data)
  activateTrack(data.id)
  $('trackNote').textContent='동작을 열었습니다 · '+file.name
 }catch{$('trackNote').textContent='불러오지 못했습니다. 동작 저장으로 만든 JSON을 선택하세요.'}
 finally{input.value=''}
}
$('restoreTrack').onclick=()=>{
 rig.motions[motion()]=CompactActions.motions[motion()]
 activateTrack(motion())
 $('trackNote').textContent='동작을 원본으로 되돌렸습니다.'
}
const dialog=$('download')
for(const [id,label] of Object.entries({visible:'선택한 조합',body:'기본형 전체',...names,...attachments,'hair.front':'앞머리','hair.rear':'뒷머리 · 묶은 머리',cheek:'표정 효과'})){
 $('target').add(new Option(label,id))
}
function plan(){
 const scope=$('scope').value,one=scope==='single',target=$('target').value
 const cols=one||!state.motion?1:count()
 const rows=scope==='sheet'?rig.directions.length:scope==='four'?4:1
 const cells=[]
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const d=rows===1?state.dir:y,f=one?frame():state.motion?x:-1
  const pose=sample(d,f)
  cells.push({x:x*256,y:y*256,dir:d,frame:f,pose,layers:layersFor(pose,target)})
 }
 return {target,cells,width:256*cols,height:256*rows,rowDirs:Array.from({length:rows},(_,i)=>rows===1?state.dir:i)}
}
function insideCell(cell){
 return cell.layers.every(layer=>layer.dots.every(([x,y])=>{
  const [u,v]=absolute([x,y])
  const max=248-(layer.unit||2)
  return u>=8&&u<=max&&v>=8&&v<=max
 }))
}
function describe(){
 const data=plan(),blank=data.cells.filter(cell=>!cell.layers.some(l=>l.dots.length)).length
 $('order').textContent=(data.rowDirs.length>1?'위에서부터 ':'')+data.rowDirs.map(d=>rig.directions[d]).join(' · ')+(data.rowDirs.length>1?' 순서입니다.':' 방향입니다.')
 const overflow=data.cells.find(cell=>!insideCell(cell))
 if(overflow){
  $('format').textContent=rig.directions[overflow.dir]+' '+(overflow.frame+1)+'번 프레임이 8px 안전 여백을 침범합니다. 착용 파츠를 확인하세요.'
  $('png').disabled=$('json').disabled=true
  return
 }
 $('format').textContent=spec().name+' · '+data.width+' × '+data.height+'px · '+data.cells.length+'칸'+
  (blank===data.cells.length?' · 선택한 그림이 없습니다. 착용 상태와 방향을 확인하세요.':blank?' · 빈 칸 '+blank+'개':'')
 $('png').disabled=$('json').disabled=blank===data.cells.length
}
function drawSheet(data){
 const image=document.createElement('canvas')
 image.width=data.width;image.height=data.height
 const out=image.getContext('2d')
 for(const cell of data.cells)paint(out,cell.layers,cell.x+128,cell.y+176,2)
 return image
}
function exportDots(layer){
 const points=[]
 for(const [u,v,color] of layer.dots){
  const [x,y]=absolute([u,v]),c=resolveColor(color)
  points.push([x,y,c])
  if(fineDots()&&layer.unit!==1)points.push([x+1,y,c],[x,y+1,c],[x+1,y+1,c])
 }
 return points
}
function metadata(data){
 return {
  format:'pixelstep.compact.layers',version:1,
  width:data.width,height:data.height,cellSize:[256,256],origin:[128,176],dotSize:fineDots()?1:2,
  order:'back-to-front',units:'cell-local-px',target:data.target,
  frameCount:count(),...(spec().timeline?{template:trackFile()}:{}),
  motion:motion(),fps:state.motion?state.fps:0,loop:!!state.motion&&$('repeat').checked,
  directions:data.rowDirs.length===4?rig.directions.slice(0,4):rig.directions,rowDirs:data.rowDirs,
  parts:state.face?{...names,farEar:'먼 쪽 귀',cheek:'표정 효과'}:rig.names,attachments,anchors:rig.joints,
  character:catalog.pack(state),
  features:state.face?art.labels:rig.features,
  look:{tone:state.tone,...(state.face?{face:state.face}:{expression:state.expression}),outfit:state.outfit},
  frames:data.cells.map(({x,y,dir,frame,pose,layers})=>({
   x,y,dir,frame,emotion:pose.emotion,phase:pose.phase,airborne:pose.airborne,liftPx:pose.lift*2,
   ...(pose.track?{keyframe:pose.track.key,events:pose.track.events.map(e=>({...e,position:absolute(pose.anchors[e.anchor])}))}:{}),
   anchors:Object.fromEntries(Object.entries(pose.anchors).map(([name,pt])=>[name,absolute(pt)])),
   layers:layers.map(l=>({id:l.id,host:l.host,item:l.item,dots:exportDots(l)}))
  }))
 }
}
function saveBlob(blob,filename){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=filename;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function filename(data){
 const suffix=data.rowDirs.length===8?'-8dir':data.rowDirs.length===4?'':'-d'+state.dir+(data.cells.length===1&&state.motion?'-f'+state.index:'')
 return 'compact-'+motion()+'-'+data.target+suffix
}
let resume=false
$('export').onclick=()=>{
 resume=state.playing;play(false)
 for(const opt of $('target').options)opt.disabled=!state.face&&extraParts.includes(opt.value)
 $('target').value='visible'
 describe();dialog.showModal()
}
$('close').onclick=()=>dialog.close()
dialog.onclose=()=>play(resume)
$('target').onchange=$('scope').onchange=describe
$('png').onclick=()=>{
 const data=plan(),name=filename(data)+'.png'
 drawSheet(data).toBlob(blob=>saveBlob(blob,name))
}
$('json').onclick=()=>{
 const data=plan()
 saveBlob(new Blob([JSON.stringify(metadata(data))],{type:'application/json'}),filename(data)+'.json')
}
setSpeed(state.fps)
update()
requestAnimationFrame(tick)
