'use strict'
// 1px 헤어. 앞머리 끝선, 옆머리, 뒤쪽 길이와 잔머리를 별도로 지정한다.
const CompactHair=(()=>{
 const styles=[
  ['bald','대머리',null],
  ['crop','짧은 크롭',{cut:[11,9,7,6,6,4,5,6,6,5,6,5,5,6,7,11],side:15,top:-3}],
  ['part','가르마 숏',{cut:[16,13,10,9,7,8,7,5,3,1,3,5,7,8,10,15],side:18,top:-5,tuft:true}],
  ['silk','긴 생머리',{cut:[19,13,9,8,8,8,9,8,8,7,8,9,8,9,12,19],side:26,top:-4,length:38}],
  ['wave','웨이브 장발',{cut:[22,13,11,9,7,8,6,4,2,1,4,7,9,10,14,20],side:28,top:-5,length:42,wave:true}],
  ['bob','단정한 단발',{cut:[20,14,10,9,9,9,9,9,9,9,9,9,9,9,13,20],side:23,top:-4,length:24}],
  ['asym','사선 단발',{cut:[22,17,12,9,8,6,4,2,2,4,6,6,7,8,11,16],side:21,top:-5,length:23,asym:true}],
  ['pony','높은 포니테일',{cut:[17,12,9,7,8,5,4,6,8,7,5,5,4,6,9,15],side:16,top:-4,pony:true}],
  ['spike','뾰족 머리',{cut:[16,12,8,5,6,8,5,3,6,9,6,4,6,8,10,15],side:18,top:-5,spike:true}],
  ['curl','곱슬머리',{cut:[17,14,10,8,9,7,6,9,8,6,8,9,8,7,10,16],side:19,top:-5,curl:true}]
 ]
 const swatches=[['밤색','#984528'],['흑갈색','#493537'],['금발','#d79535'],['은빛','#9caabd'],['자두','#923b6c'],['바다','#2e7088']]
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 function ramp(hex){
  const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16))
  const mix=(target,t)=>'#'+rgb.map((v,i)=>Math.round(v*(1-t)+target[i]*t).toString(16).padStart(2,'0')).join('')
  const ink=[18,10,26],sun=[255,229,173]
  return [mix(ink,.88),mix(ink,.57),mix(ink,.26),hex,mix(sun,.33),mix(sun,.66)]
 }
 const mod=(x,n)=>((x%n)+n)%n
 function draw(pose,style,hex,sway){
  if(!style)return []
  const dir=pose.dir,back=CompactRig.isBack(dir),flip=CompactRig.isLeft(dir)
  const side=dir===2||dir===3,angle=dir>=4
  const [cx,cy]=pose.anchors.crown,ox=cx+Number(flip),colors=ramp(hex)
  const f=Math.max(0,pose.frame)
  const drag=sway?(pose.track?pose.track.drag:pose.motion==='jump'?[0,1,2,3,2,0,-1,-3,-2,1,2,0][f]:
   pose.motion==='run'?[-3,-2,0,2,3,1,-3,-2,0,2,3,1][f]:
   pose.motion==='walk'?[0,1,1,2,1,1,0,-1,-1,-2,-1,-1][f]:0):0
  const wind=sway&&(side||angle)?(pose.track?Math.max(0,pose.track.drag*2):pose.motion==='run'?6:pose.motion==='walk'?2:0):0
  const layers=[]
  // 먼저 채운 실루엣에서 가장자리 한 칸만 외곽선으로 바꾼다.
  function sheet(id,build){
   const pixels=new Map()
   const put=(x,y,n)=>pixels.set(y*128+x,[x,y,n])
   function line(a,b,y,n){for(let i=a;i<=b;i++)put(i,y,n)}
   function oval(x,y,rx,ry,n){
    for(let j=-ry;j<=ry;j++){
     const w=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)))
     line(x-w,x+w,y+j,n)
    }
   }
   build(put,line,oval)
   if(id==='hair.front'&&!back){
    // 1px의 피부 여백을 두고 앞머리 높이를 제한한다. 옆머리와 귀는 유지한다.
    const start=side?16:angle?9:5
    for(const [key,[x,y]] of pixels){
     if(x>=start&&x<28&&y>=10)pixels.delete(key)
    }
   }
   const dots=[]
   for(const [key,[x,y,n]] of pixels){
    const edge=!pixels.has(key-1)||!pixels.has(key+1)||!pixels.has(key-128)||!pixels.has(key+128)
    const color=typeof n==='string'?n:colors[edge?0:n]
    dots.push([ox+(flip?15-x:x-16)/2,cy+y/2,color])
   }
   layers.push({id,item:'hair',host:'head',unit:1,dots})
  }
  if(style.length){
   sheet('hair.back',(put,line)=>{
    const end=style.length
    for(let y=3;y<=end;y++){
     const t=Math.max(0,(y-12)/(end-12))
     const dx=Math.round((drag-wind)*t*t+(style.wave?Math.sin(y*.4)*1.4:0))
     const inset=y<11?Math.round((11-y)*.6):0
     const width=style.wave?3:1
     const off=side?-5:angle?-2:0
     for(let x=-width+inset;x<=31+width-inset;x++){
      const q=mod(x+2,7)
      const limit=end-(style.asym?Math.floor((x+3)*.18):0)-(style.wave?Math.abs(q-3):q===0?2:q===1?1:0)
      if(y>limit||y===limit&&style.wave&&Math.abs(q-3)===0)continue
      const shade=q===0?1:q<3?3:2
      put(x+dx+off,y,y>limit-3?1:shade)
     }
    }
   })
  }
  if(style.pony){
   sheet('hair.tail',(put,line,oval)=>{
    const baseX=side?3:angle?(back?21:7):15
    const lean=side?-1:angle?(back?1:-1):1
    for(let j=0;j<=37;j++){
     const t=j/37,x=baseX+Math.round(lean*((side?9:8)*Math.sin(t*2.6)+4*t)+(drag-wind)*t*t)
     const w=Math.round(2+4*Math.sin(t*3.5))
     for(let u=-w;u<=w;u++)put(x+u,j-5,u< -w+2?2:u===0||u===-1?4:u>w-2?1:3)
    }
    oval(baseX,-3,5,5,3)
    oval(baseX-2,-5,2,1,5)
    line(baseX-3,baseX+3,-2,'#e4a44a')
    line(baseX-3,baseX+3,-1,'#975030')
   })
  }
  sheet('hair.front',(put,line,oval)=>{
   const top=style.top
   const edge=style.curl||style.length===24?2:1
   for(let x=-edge;x<=31+edge;x++){
    const dist=Math.abs(x-15.5)
    const upper=top+Math.round(10*(1-Math.sqrt(1-Math.min(1,dist/(16+edge))**2)))
    const col=clamp(Math.floor((x-(angle?3:0))/2),0,15)
    let end=style.cut[col]
    if(x<=1||x>=30)end=style.side
    if(x<0||x>31)end-=2
    if(side){
     end=x<11?20-Math.floor(x/3):x<16?15:x<18?17:style.cut[clamp(x-15,3,12)]
     if(x>=29)end=style.spike?6:Math.max(1,8-(x-29)*2)
     if(x<8&&style.length)end+=2
    }else if(back){
     end=22-Math.round(dist*.38)+(x%5===0?1:0)
     if(angle&&x>20)end-=Math.round((x-20)*.55)
    }
    if(!back&&!side&&x>4&&x<27)end=Math.min(9,end)
    if(style.asym&&!back&&!side&&x<=1)end+=5
    for(let y=upper;y<=end;y++){
     const q=mod(x+Math.round((y-top)*.35),7)
     const gleam=top+5+Math.round((x-12)**2/44)
     let shade=y>end-3?1:y>gleam+5||x>25?2:3
     if(q===0&&y>gleam)shade=Math.max(1,shade-1)
     if(y>upper&&y<end-2&&x<25&&Math.abs(y-gleam)<=1&&q!==1)shade=(x<14&&y===gleam&&q<5)?5:4
     if(style.pony&&Math.abs(x-16)>5&&mod(x+y,5)===0)shade=2
     put(x,y,shade)
    }
   }
   if(side&&!style.spike)oval(28,4,3,3,2)
   if(style.tuft){
    line(10,17,-6,2);line(9,14,-7,3);line(8,11,-8,2)
   }
   if(style.spike){
    for(const [x,y,tilt] of [[1,0,-1],[6,-7,-1],[14,-10,-1],[20,-8,1],[27,-6,1],[32,0,1]]){
     for(let j=0;j<9;j++){
      const a=x-tilt*Math.floor(j*.37),r=Math.floor(j*.63)
      for(let i=-r;i<=r;i++)put(a+i,y+j,i===-1&&j<6?4:i>1?2:3)
     }
    }
   }
   if(style.curl){
    for(const [x,y] of [[1,7],[4,2],[9,-2],[15,-3],[21,-2],[27,1],[31,6],[3,10],[9,6],[16,5],[23,6],[29,10]]){
     oval(x,y,4,4,2);oval(x,y-1,3,3,3);oval(x-1,y-2,2,1,4)
     line(x,x+2,y+1,1)
    }
   }
  })
  return layers
 }
 function apply(pose,style,color,sway){
  const hair=draw(pose,style,color,sway)
  const rear=CompactRig.isBack(pose.dir)
  const under=[],over=[]
  for(const l of hair){
   if(l.id==='hair.front'||rear)over.push(l)
   else under.push(l)
  }
  const body=pose.dressed.filter(l=>!l.unit)
  const face=pose.dressed.filter(l=>l.unit)
  const skin=face.filter(l=>['head','jaw','farEar'].includes(l.id))
  const features=face.filter(l=>!skin.includes(l))
  if(rear)over.sort((a,b)=>Number(a.id==='hair.tail')-Number(b.id==='hair.tail'))
  // 머리카락과 두피가 맞닿을 때 생기는 한 칸짜리 틈은 안쪽 음영으로 메운다.
  if(hair.length){
   const filled=new Set()
   const key=(x,y)=>y*256+x*2
   for(const l of [...face,...hair])for(const [x,y] of l.dots)filled.add(key(x,y))
   const shade=ramp(color)[1]
   for(const l of hair)for(const [x,y] of [...l.dots]){
    for(const step of [-1,1]){
     const p=key(x,y)+step
     if(!filled.has(p)&&filled.has(p+step)&&filled.has(p-128)&&filled.has(p+128)){
      l.dots.push([x+step/2,y,shade]);filled.add(p)
     }
    }
   }
  }
  pose.dressed=[...under,...body,...skin,...over,...features]
 }
 return {styles,swatches,apply,draw}
})()
