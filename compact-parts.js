'use strict'
const rig=CompactRig,wear=CompactWear,$=id=>document.getElementById(id)
const groups=[
 ['머리와 얼굴',['head','brows','eyes','nose','mouth']],
 ['몸통',['chest','pelvis']],
 ['팔과 손',['leftUpper','leftForearm','leftHand','rightUpper','rightForearm','rightHand']],
 ['다리와 발',['leftThigh','leftCalf','leftFoot','rightThigh','rightCalf','rightFoot']]
]
const layerIds=groups.flatMap(g=>g[1])
const clothes=Object.keys(wear.labels).filter(id=>id!=='lamp')
const accents=['#df9756','#704632','#271f30','#b5724a','#a04843','#418878','#2e625e',
 '#b3656e','#c77e94','#f4afab','#40588b','#6786ba','#99badd',
 '#ad663c','#d38e3e','#edbc67','#654a82','#8764aa','#b793d4']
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
const original=()=>({dir:5,view:1,motion:modes.indexOf('walk'),index:0,playing:true,fps:rig.motions.walk.fps,tone:0,expression:{brows:0,eyes:0,nose:0,mouth:0},
 outfit:{theme:0,hair:true,shirt:true,pants:true,gloves:true,boots:true,lamp:'right'},hidden:new Set(),solo:''})
let state=original(),last=0,time=0
const cache=new Map()
const frame=()=>state.motion?state.index:-1
const resolveColor=value=>rig.tones[state.tone].palette[value]||value
const absolute=([x,y])=>[128+2*x,176+2*y]
function sample(d,f){
 const k=motion()+'/'+d+'/'+f
 if(!cache.has(k)){
  const pose=rig.pose(d,f,state.expression,motion())
  pose.dressed=wear.dress(pose,state.outfit)
  cache.set(k,pose)
 }
 return cache.get(k)
}
function visible(layer){
 const host=layer.host||layer.id
 return state.solo?state.solo===host:!state.hidden.has(host)
}
function layersFor(pose,target){
 if(target==='visible')return pose.dressed.filter(visible)
 if(target==='body')return pose.layers
 return pose.dressed.filter(l=>l.id===target||l.item===target)
}
function paint(ctx,layers,x,y,k,debug=false){
 for(const layer of layers){
  const tint=debug&&$('colorize').checked?accents[layerIds.indexOf(layer.host||layer.id)]:null
  for(const [u,v,color] of layer.dots){
   ctx.fillStyle=tint||resolveColor(color)
   ctx.fillRect(x+u*k,y+v*k,k,k)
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
const tileIds=[...layerIds,...Object.keys(wear.labels)]
function exploded(pose){
 for(let i=0;i<tileIds.length;i++){
  const id=tileIds[i],name=rig.names[id]||wear.labels[id]
  const x=i%5*152+6,y=Math.floor(i/5)*111+6
  const layers=layersFor(pose,id)
  c.fillStyle=state.solo===id?'#efe2c5':'#fbfaee'
  c.fillRect(x,y,148,107)
  const dots=layers.flatMap(l=>l.dots)
  if(dots.length){
   const xs=dots.map(d=>d[0]),ys=dots.map(d=>d[1])
   const a=Math.min(...xs),b=Math.max(...xs),m=Math.min(...ys),n=Math.max(...ys)
   const k=Math.min(8,Math.floor(124/(1+b-a)),Math.floor(76/(1+n-m)))
   paint(c,layers,x+74-Math.floor((a+b+1)*k/2),y+43-Math.floor((m+n+1)*k/2),k,true)
  }else title(rig.names[id]?'뒷면':'미착용',x+74,y+47,14,'#a99f8b')
  title(name,x+74,y+99,15,state.hidden.has(id)?'#bc8b72':'#584532')
 }
}
function render(){
 const {dir,index,view}=state,pose=sample(dir,frame())
 c.fillStyle='#f3f4e1';c.fillRect(0,0,canvas.width,canvas.height)
 if(view===0){
  c.fillStyle='#dddfc7';c.fillRect(383,0,2,432)
  title('기본형',192,30,17)
  title(state.solo?rig.names[state.solo]+' 단독':'선택한 조합',576,30,17,'#185a51')
  const k=motion()==='jump'?6:9
  figure(pose,192,k,true);figure(pose,576,k)
 }else if(view===1||view===3){
  const all=view===1
  const k=all?(motion()==='jump'?4:5):(motion()==='jump'?5:motion()==='run'?7:8)
  if(all){c.fillStyle='#dddfc7';c.fillRect(0,239,768,2)}
  rig.directions.slice(0,all?8:4).forEach((name,d)=>{
   const x=96+192*(d%4),top=d<4?0:240
   title(arrows[d]+' '+name,x,top+(all?22:49),16,d===dir?'#185a51':'#756244')
   figure(sample(d,frame()),x,k,false,all?top+226:382)
  })
 }else exploded(pose)
 $('phase').textContent=spec().name+(pose.phase===spec().name?'':' · '+pose.phase)+
  (pose.lift?' · 높이 '+pose.lift*2+'px':'')+'  /  '+(rig.frames/state.fps).toFixed(2)+'초'
 $('number').textContent=String(index+1).padStart(2,'0')+' / '+rig.frames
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
 state.index=(i+rig.frames)%rig.frames
 render()
}
function tick(now){
 if(state.playing&&state.motion){
  time+=Math.min(150,Math.max(now-last,0))*state.fps/1000
  if(time>=1){
   const n=Math.floor(time);time-=n
   if(!$('repeat').checked&&state.index+n>=rig.frames){
    state.index=rig.frames-1
    play(false)
   }else state.index=(state.index+n)%rig.frames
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
 for(const [id,key] of [['dirs','dir'],['views','view'],['motion','motion']]){
  Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(state[key]===i)))
 }
 canvas.height=state.view===2?563:state.view===1?480:432
 $('transport').hidden=!state.motion
 $('pins').disabled=$('guide').disabled=state.view===2
 $('status').textContent=state.view===2?'가려진 도트도 부위별로 보입니다. 각 칸은 크기에 맞춰 확대됩니다.':
  state.solo?'한 번 더 단독을 누르면 원래 조합으로 돌아갑니다.':
  $('pins').checked?'노란 점은 손잡이, 민트색 점은 나머지 부착점입니다.':
  state.view===1||state.view===3?'방향 버튼을 누르면 해당 방향의 기본형과 착용 모습을 크게 비교합니다.':
  rig.isBack(state.dir)?'뒷면에서는 얼굴 파츠가 가려집니다.':'신체 파츠를 숨기거나 시험 착용을 바꿔 보세요.'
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
  thumb.width=40;thumb.height=motion()==='jump'?54:41
  const pose=sample(state.dir,i)
  b.title=(i+1)+' · '+pose.phase
  paint(ctx,layersFor(pose,'visible'),20,thumb.height-2,1,true)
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
  label.append(box,rig.names[id]);button.textContent='단독'
  button.setAttribute('aria-label',rig.names[id]+' 단독')
  box.onchange=()=>{
   state.solo=''
   if(box.checked)state.hidden.delete(id);else state.hidden.add(id)
   if(state.view===2)state.view=0
   update()
  }
  button.onclick=()=>{
   state.solo=state.solo===id?'':id
   if(state.view===2)state.view=0
   update()
  }
  rows.set(id,{box,button});row.append(label,button);$('parts').append(row)
 }
}
for(const id of clothes){
 const label=document.createElement('label'),box=document.createElement('input')
 box.type='checkbox';box.id='wear-'+id
 box.onchange=()=>{state.outfit[id]=box.checked;change()}
 label.className='item';label.append(box,wear.labels[id]);$('wear').append(label)
}
for(const id of ['crown','neck','waist','leftGrip','rightGrip','leftAnkle','rightAnkle']){
 const label=document.createElement('div'),value=document.createElement('output')
 label.className='row sub';label.append(rig.joints[id],value)
 coords.set(id,value);$('coords').append(label)
}
const film=Array.from({length:rig.frames},(_,i)=>{
 const button=document.createElement('button'),thumb=document.createElement('canvas')
 button.append(thumb,String(i+1).padStart(2,'0'))
 button.onclick=()=>seek(i);$('film').append(button)
 return button
})
addOptions($('tone'),rig.tones.map(t=>t.name))
addOptions($('theme'),wear.themes.map(t=>t[0]))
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
 label.append(rig.names[id],select);$('features').append(label)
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
$('outfit').onclick=()=>{state.outfit={...original().outfit,theme:state.outfit.theme};change()}
$('bare').onclick=()=>{for(const id of clothes)state.outfit[id]=false;state.outfit.lamp='';change()}
$('showAll').onclick=()=>{state.solo='';state.hidden.clear();update()}
for(const [id,key] of [['dirs','dir'],['views','view'],['motion','motion']]){
 Array.from($(id).children).forEach((b,i)=>b.onclick=()=>{
  if(key==='motion'&&state.motion!==i){
   state.index=0
   state.motion=i
   setSpeed(spec().fps)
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
 if(!state.playing&&!$('repeat').checked&&state.index===rig.frames-1){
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
$('defaultSpeed').onclick=()=>{setSpeed(spec().fps);render()}
$('reset').onclick=()=>{
 state=original()
 for(const select of document.querySelectorAll('select'))select.selectedIndex=0
 $('pins').checked=$('colorize').checked=false;$('guide').checked=true
 $('repeat').checked=true
 setSpeed(state.fps)
 play(true);change()
}
document.addEventListener('keydown',e=>{
 if(!state.motion||$('download').open||e.target.matches('select,input'))return
 if(e.code==='Space'){e.preventDefault();togglePlayback()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();seek(state.index+(e.code==='ArrowLeft'?-1:1))}
})
const dialog=$('download')
for(const [id,label] of Object.entries({visible:'선택한 조합',body:'기본형 전체',...rig.names,...wear.labels})){
 $('target').add(new Option(label,id))
}
function plan(){
 const scope=$('scope').value,one=scope==='single',target=$('target').value
 const cols=one||!state.motion?1:rig.frames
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
  return u>=8&&u<=246&&v>=8&&v<=246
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
function metadata(data){
 return {
  format:'pixelstep.compact.layers',version:1,
  width:data.width,height:data.height,cellSize:[256,256],origin:[128,176],dotSize:2,
  order:'back-to-front',units:'cell-local-px',target:data.target,
  motion:motion(),fps:state.motion?state.fps:0,loop:!!state.motion&&$('repeat').checked,
  directions:data.rowDirs.length===4?rig.directions.slice(0,4):rig.directions,rowDirs:data.rowDirs,
  parts:rig.names,attachments:wear.labels,anchors:rig.joints,
  features:rig.features,look:{tone:state.tone,expression:state.expression,outfit:state.outfit},
  frames:data.cells.map(({x,y,dir,frame,pose,layers})=>({
   x,y,dir,frame,phase:pose.phase,airborne:pose.airborne,liftPx:pose.lift*2,
   anchors:Object.fromEntries(Object.entries(pose.anchors).map(([name,pt])=>[name,absolute(pt)])),
   layers:layers.map(({id,host,item,dots})=>({
    id,host,item,dots:dots.map(([u,v,color])=>[...absolute([u,v]),resolveColor(color)])
   }))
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
