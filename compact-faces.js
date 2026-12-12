'use strict'
const art=FaceStudies,$=id=>document.getElementById(id)
const kit=new URLSearchParams(location.search).get('kit')
const titles=['머리와 얼굴형','이목구비']
let page=location.hash==='#5-2'?1:0
let ref={...art.base},pick={...art.looks[8].choices}
const num=i=>String(i+1).padStart(2,'0')
const nameOf=(key,i)=>art.labels[key][i+1]
const same=(a,b)=>art.keys.every(k=>a[k]===b[k])
const variant=(key,i)=>{
 const next={...pick,[key]:i}
 if(!art.compatible(next.eyes,next.iris))next.iris=0
 return next
}
function paint(c,choices,x,y,k,full=false,detail=''){
 const palette=CompactRig.tones[+$('tone').value].palette
 const parts=detail==='iris'||detail==='eyes'?['eyes','iris']:[detail]
 const dots=detail?art.layers(choices).filter(l=>parts.includes(l.id)).flatMap(l=>l.dots):art.pixels(choices,full)
 for(const [u,v,color] of dots){
  c.fillStyle=palette[color]||color
  c.fillRect(x+u*k,y+(v+64)*k,k,k)
 }
}
function closeUp(c,choices,key){
 // 부위별로 배율을 고정해야 같은 목록에서 폭과 기울기를 비교할 수 있다.
 const [center,scale]={head:[8,2],jaw:[22,2],ears:[16,2],brows:[13,4],eyes:[18,4],
  iris:[18,4],nose:[20,8],mouth:[24,8]}[key]
 c.fillStyle=['head','jaw','ears'].includes(key)?'#f5f1e7':CompactRig.tones[+$('tone').value].palette.p
 c.fillRect(0,0,96,64)
 if(key==='nose'&&choices.nose===1||key==='brows'&&choices.brows===9||
   key==='mouth'&&choices.mouth===0){
  c.fillStyle='#f7f3e9';c.fillRect(0,0,96,64)
  label(c,choices[key]===0?'기본형':'없음',48,37,12)
 }else paint(c,choices,48,32-center*scale,scale,false,key)
}
function label(c,text,x,y,size=14,color='#625747',bold=false){
 c.fillStyle=color
 c.textAlign='center'
 c.font=(bold?'bold ':'')+size+'px "Malgun Gothic",sans-serif'
 c.fillText(text,x,y)
}
function portrait(id,choices){
 const canvas=$(id),w=Math.min(192,canvas.parentElement.clientWidth)
 if(!w)return
 canvas.width=w
 const c=canvas.getContext('2d')
 const center=Math.floor(w/2),scale=Math.min(4,Math.floor(w/44))
 paint(c,choices,center,72-scale*14,scale)
 c.fillStyle='#cfcbb9'
 c.fillRect(12,145,w-24,1)
 c.fillRect(12,291,w-24,1)
 const left=Math.round(w*.32),right=Math.round(w*.77)
 paint(c,choices,left,163,2,true)
 paint(c,choices,right,227,1,true)
 label(c,'2배',left,312,12)
 label(c,'64px',right,312,12)
}
function card(choice,i,name,selected,onpick,disabled=false,key=''){
 const b=document.createElement('button'),canvas=document.createElement('canvas')
 b.className='tile'
 b.setAttribute('aria-pressed',String(selected))
 b.disabled=disabled
 canvas.width=96;canvas.height=64
 const ctx=canvas.getContext('2d')
 if(disabled)label(ctx,'조합 불가',48,36,12)
 else if(key&&$('detail').checked)closeUp(ctx,choice,key)
 else paint(ctx,choice,48,4,2)
 const number=document.createElement('span')
 number.textContent=num(i);number.className='id'
 b.append(canvas,number,name)
 b.onclick=onpick
 return b
}
function build(){
 const wrapper=$('catalog')
 wrapper.replaceChildren()
 for(const key of art.pages[page]){
  const section=document.createElement('section'),title=document.createElement('h3'),count=document.createElement('span')
  section.className='group'
  title.textContent=art.labels[key][0]
  count.textContent=num(art.labels[key].length-2)
  title.append(count)
  const grid=document.createElement('div')
  grid.className='grid';grid.id=key
  for(const [i,name] of art.labels[key].slice(1).entries()){
   const disabled=key==='iris'&&!art.compatible(pick.eyes,i)
   grid.append(card(variant(key,i),i,name,pick[key]===i,()=>{
    pick=variant(key,i);update(key,i)
   },disabled,key))
  }
  section.append(title,grid);wrapper.append(section)
 }
}
function update(focusKey,i){
 $('applyFace').href=art.link('compact-parts.html',pick,$('tone').value)+(kit?'&kit='+encodeURIComponent(kit):'')
 $('shape').setAttribute('aria-pressed',String(page===0))
 $('feature').setAttribute('aria-pressed',String(page===1))
 $('hint').textContent=page?'눈매에 맞지 않는 눈동자는 회색으로 표시합니다. 눈매 변경 시 호환되지 않는 눈동자는 기본색으로 바뀝니다.':'머리 형태는 정수리부터 이마까지, 얼굴형은 볼부터 턱까지 바뀝니다.'
 portrait('ref',ref);portrait('pick',pick)
 $('summary').replaceChildren()
 for(const k of art.keys){
  const p=document.createElement('p'),b=document.createElement('b')
  b.textContent=nameOf(k,pick[k])
  if(pick[k]!==ref[k])b.className='diff'
  p.append(art.labels[k][0],b);$('summary').append(p)
 }
 $('looks').replaceChildren(...art.looks.map(({name,choices},i)=>card(choices,i,name,same(choices,pick),()=>{
  pick={...choices};update('looks',i)
 })))
 build()
 if(focusKey)$(focusKey).children[i].focus({preventScroll:true})
}
function changePage(index){
 page=index
 location.hash='#5-'+(page+1)
 update()
}
window.onhashchange=()=>{page=location.hash==='#5-2'?1:0;update()}
$('shape').onclick=()=>changePage(0)
$('feature').onclick=()=>changePage(1)
$('pin').onclick=()=>{ref={...pick};update()}
$('restore').onclick=()=>{pick={...ref};update()}
$('reset').onclick=()=>{
 ref={...art.base};pick={...art.looks[8].choices};$('tone').value='0';$('detail').checked=false
 changePage(0)
}
CompactRig.tones.forEach(({name},i)=>$('tone').add(new Option(name,i)))
const incoming=art.fromURL(location.search)
if(incoming){pick=incoming.face;$('tone').value=incoming.tone}
$('tone').onchange=()=>update()
$('detail').onchange=build
new ResizeObserver(()=>{portrait('ref',ref);portrait('pick',pick)}).observe($('ref').parentElement)

// 비교표도 화면과 같은 파츠 도트로 직접 그린다.
function board(index){
 const examples=index===2
 const sheets=examples?[]:art.pages[index]
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=examples?art.looks.length*156+32:1160
 canvas.height=examples?470:100+sheets.reduce((h,k)=>h+Math.ceil((art.labels[k].length-1)/6)*150+46,0)
 const width=canvas.width
 const fill=(color,x,y,w,h,r=0)=>{
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 fill('#f4f1e7',0,0,width,canvas.height)
 label(c,'P I X E L S T E P    /    '+(examples?'05':'05.'+(index+1)),width/2,29,13,'#145c53',true)
 label(c,examples?'작은 모험가  ·  얼굴 조합 '+art.looks.length+'종':titles[index]+'  ·  정면 비교',width/2,62,24,'#342f25',true)
 if(examples){
  art.looks.forEach(({name,choices},i)=>{
   const x=94+i*156
   fill('#fffdf8',x-74,88,148,360,12)
   label(c,num(i)+'   '+name,x,119,15,'#145c53',true)
   paint(c,choices,x,146,3)
   fill('#e5ddcc',x-55,248,110,1)
   fill('#e5ddcc',x-51,421,102,2)
   paint(c,choices,x,293,2,true)
  })
 }else{
  let y=80
  for(const key of sheets){
   const list=art.labels[key].slice(1)
   label(c,art.labels[key][0]+'   /   '+list.length+'종',width/2,y+27,17,'#145c53',true)
   y+=46
   list.forEach((name,i)=>{
    const cols=Math.min(6,list.length),x=width/2+((i%cols)-(cols-1)/2)*186,top=y+Math.floor(i/cols)*150
    const off=key==='iris'&&!art.compatible(pick.eyes,i)
    fill('#fffdf8',x-89,top,178,142,10)
    if(!off)paint(c,variant(key,i),x,top+17,3)
    else label(c,'조합 불가',x,top+67)
    label(c,num(i)+'   '+name,x,top+130,14)
   })
   y+=150*Math.ceil(list.length/6)
  }
 }
 return canvas
}
$('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=board(page).toDataURL('image/png')
 a.download='compact-face-5-'+(page+1)+'.png'
 a.click()
}
update()
