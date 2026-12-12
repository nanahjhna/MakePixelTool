'use strict'
// 몸통과 팔다리는 원래 마스크를 그대로 사용하고, 장식은 1px 단위로 붙인다.
const CompactGear=(()=>{
 const labels={shoulders:'어깨',hat:'모자',cape:'망토'}
 const sets={scout:'모험가',guard:'전사',mage:'마법사'}
 const slots={
  shirt:{classic:'탐험가 셔츠',scout:'여행 튜닉',guard:'판금 갑옷',mage:'별빛 로브'},
  pants:{classic:'기본 바지',scout:'가죽 바지',guard:'판금 각반',mage:'로브 자락'},
  gloves:{classic:'기본 장갑',scout:'여행 장갑',guard:'강철 장갑',mage:'금실 장갑'},
  boots:{classic:'기본 신발',scout:'여행 장화',guard:'강철 장화',mage:'별빛 장화'},
  shoulders:{none:'없음',guard:'금테 견갑'},
  hat:{none:'없음',mage:'별빛 고깔모자'},
  cape:{none:'없음',guard:'기사 망토',mage:'별빛 망토'}
 }
 function kit(key){
  return Object.fromEntries(Object.entries(slots).map(([slot,items])=>[slot,
   Object.hasOwn(items,key)?key:Object.keys(items)[0]]))
 }
 const steel=['#1c2032','#35405d','#607899','#a0bdd1','#ecfbf9']
 const hide=['#281b26','#573038','#854538','#bd6c39','#f3b957']
 const gold=['#381e2b','#88422b','#c9782d','#ffc352','#fff3af']
 const magic=[
  ['#251835','#40265e','#663f91','#9862c8','#d698e8'],
  ['#161a40','#222e69','#3659a1','#558ad4','#9fdffe'],
  ['#361531','#641e50','#942961','#d44b73','#ff9f90']]
 const velvet=[
  ['#321629','#621f39','#a52e41','#eb5350','#ff9971'],
  ['#141c39','#21346b','#315c9a','#479bd2','#abf7ff'],
  ['#322033','#702b36','#bf4934','#f57e38','#ffd270']]
 const shade={X:0,B:0,b:1,s:1,m:2,p:3,h:4}
 function apply(pose,outfit){
  const gear=outfit.gear
  if(!gear)return
  const d=pose.dir,a=pose.anchors,rear=CompactRig.isBack(d),side=d===2||d===3
  const flip=Number(CompactRig.isLeft(d)),sign=flip?-1:1
  const center=([x])=>2*(x+flip)
  const wx=center(a.waist),wy=2*a.waist[1],nx=center(a.neck),ny=2*a.neck[1]
  const theme=outfit.theme,robe=magic[theme],cloth=CompactWear.themes[theme].slice(1)
  const trim=velvet[theme],ink=steel[0],gem=['#56ffe1','#91ebff','#fff380'][theme]
  const sway=pose.track?pose.track.drag:pose.frame<0?0:Math.round(Math.sin(pose.frame*Math.PI/6)*(pose.motion==='run'?3:1))
  const trailing=pose.track?3+Math.max(0,pose.track.drag):pose.motion==='run'?9:pose.motion==='jump'?6:3
  const layers=[]
  // (x,y)가 원본 픽셀 좌표인 붓. 같은 픽셀을 덧칠하면 마지막 색만 기록한다.
  function piece(item,host,x,y,draw,mirror=false,detail='detail'){
   const pixels=new Map()
   function put(u,v,color){
    const i=x+(mirror?-1-u:u),j=y+v
    pixels.set(j*512+i,[i/2,j/2,color])
   }
   function span(l,r,v,c){for(let u=l;u<=r;u++)put(u,v,c)}
   draw(put,span)
   layers.push({id:item+'.'+host+'.'+detail,item,host,unit:1,dots:[...pixels.values()]})
  }
  function cape(){
   const mage=gear.cape==='mage',pal=mage?robe:trim
   piece('cape','chest',nx,ny,(dot,line)=>{
    const h=(mage?29:24)-(pose.motion==='run'?4:(pose.track?.tuck||0)*2)
    const rows=Array.from({length:h},(_,j)=>{
     const t=j/h,drift=Math.round(t*t*(sway-(side?trailing+10:d>=4?trailing:0)))
     const mid=drift-(side?6:d>=4?3:0)
     const w=Math.floor((side?4:6)+t*(side?5:7))-Math.max(0,j-h+3)*2
     return {mid,w}
    })
    for(const [j,{mid,w}] of rows.entries()){
     const next=rows[j+1]
     for(let i=-w;i<w;i++){
      const f=Math.abs(i+.5)/w,u=mid+i
      const bottom=!next||Math.abs(u+.5-next.mid)>next.w
      const edge=i===-w||i===w-1||j===0||bottom
      const c=edge?pal[0]:j===h-2||mage&&f>.8?gold[3]:pal[f>.64?1:f>.43?3:f>.24?2:1]
      dot(u,j,c)
     }
    }
    if(rear&&!side){
     for(let i=-4;i<=4;i++){
      const x=(d>=6?-4:0)+i
      dot(x,12-Math.abs(i),gold[3]);dot(x,12+Math.abs(i),gold[2])
     }
     line(d>=6?-5:-1,d>=6?-3:1,12,gem)
    }
   },!!flip)
  }
  function trimShirt(style){
   const shift=side?4:d>=4?2:0
   piece('shirt','chest',nx,ny,(dot,line)=>{
    if(style==='scout'){
     for(let j=0;j<10;j++){
      const x=5-j
      line(x-2,x+1,4+j,hide[0]);line(x-1,x,4+j,hide[2]);dot(x,4+j,hide[3])
     }
     line(-6,5,3,trim[1]);line(-5,4,4,trim[3]);line(-4,3,5,trim[2])
     if(!rear){line(-1,1,9,gold[3]);dot(0,9,hide[1])}
    }else{
     const pal=style==='guard'?steel:robe
     for(let i=-6;i<6;i++){
      const x=Math.abs(i-shift+.5),y=9-Math.floor(x*.55)
      dot(i,y,pal[0]);dot(i,y-1,gold[3]);dot(i,y-2,pal[4])
      if(style==='guard'){dot(i,y+2,steel[1]);dot(i,y+3,steel[3])}
     }
     if(!rear){
      for(let j=-2;j<=2;j++){
       const w=2-Math.abs(j)
       line(shift-w,shift+w,6+j,gold[1])
       if(w)line(shift-w+1,shift+w-1,6+j,gem)
      }
     }
    }
   },!!flip)
  }
  function skirt(){
   piece('pants','pelvis',wx,wy,(dot,line)=>{
    const mid=side?4:d>=4?3:0
    for(let j=0;j<=11;j++){
     const w=(side?6:8)+Math.floor(j/3),offset=Math.round(j*(sway-(side?trailing:0))/13)
     for(let i=-w;i<w;i++){
      const end=11-Math.floor(Math.abs(i+.5)/w*2)
      const slit=Math.abs(i-mid+.5)<j*.25&&!rear
      if(slit||j>end)continue
      dot(i+offset,j,i===-w||i===w-1||j===end?robe[0]:
       j===end-1||!rear&&Math.abs(i-mid+.5)<j*.25+1?gold[3]:robe[Math.abs(i)<5?3:2])
     }
    }
   },!!flip,'skirt')
  }
  function belt(style){
   const x=side?4:d>=4?3:0
   piece('pants','pelvis',wx,wy,(dot,line)=>{
    const w=side?6:8
    line(-w,w-1,0,ink);line(-w,w-1,1,style==='mage'?gold[2]:hide[2]);line(-w,w-1,2,ink)
    if(!rear){
     line(x-2,x+1,0,gold[4]);line(x-2,x+1,2,gold[2]);line(x-2,x+1,1,gold[3]);line(x-1,x,1,ink)
    }
   },!!flip,'belt')
  }
  function shoulder(host){
   const [x,y]=a[host.replace('Upper','Shoulder')]
   piece('shoulders',host,x*2+1,y*2,(dot,line)=>{
    const rows=['...ooooo...','..ohhhhao..','.ohhaaaaso.','ohhaaaassso','oaaaassssso','ogggggggggo','oobbbbbbbbo','.ooooooooo.']
    const colors={o:ink,h:steel[4],a:steel[3],s:steel[2],b:steel[1],g:gold[3]}
    rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')dot(i-5,j-4,colors[c])}))
   })
  }
  function hat(){
   piece('hat','head',center(a.crown),2*a.crown[1]-2,(dot,line)=>{
    const rows=[[-12,-5],[-14,-2],[-15,1],[-15,3],[-13,5],[-10,6],[-9,7],[-9,8],[-10,9],[-10,10],[-11,10],[-12,11],[-12,12],[-13,12],[-13,13],[-14,13],[-14,14],[-15,14],[-15,14],[-16,15],[-16,15],[-17,16]]
    rows.forEach(([l,r],j)=>{
     const y=j-17
     line(l,r,y,robe[0])
     if(!j)return
     line(l+1,r-1,y,robe[1])
     line(l+3,r-3,y,robe[2])
     if(j>4)line(l+4,l+6,y,robe[3])
     if(j>=16)line(l+1,r-1,y,j===16||j===20?gold[2]:j===17?gold[4]:gold[3])
    })
    for(let j=0;j<7;j++){
     const w=[19,22,24,24,23,20,15][j]
     line(-w,w-1,j+4,robe[0])
     if(j!==6)line(-w+2,w-3,j+4,[robe[2],robe[3],robe[3],gold[3],robe[1],robe[1]][j])
    }
    if(!rear){
     const x=side?13:d>=4?7:0
     for(let i=-4;i<=4;i++){
      const w=Math.floor((4-Math.abs(i))*.8)
      line(x-w,x+w,2+i,gold[1])
      if(w)line(x-w+1,x+w-1,2+i,gold[4])
      if(w>=2)line(x-w+2,x+w-2,2+i,gem)
     }
    }
    dot(-13,-12,gold[3]);dot(-13,-11,gold[3]);line(-14,-12,-10,gold[4]);dot(-13,-9,gold[3])
   },!!flip)
  }
  const hasCape=gear.cape!=='none'
  if(hasCape&&!rear)cape()
  const lastThigh=pose.dressed.findLastIndex(l=>(l.host||l.id).endsWith('Thigh')||l.id==='pelvis'||l.host==='pelvis')
  const body=new Map(pose.layers.map(l=>[l.id,l]))
  for(const [i,l] of pose.dressed.entries()){
   if(l.id==='head'&&hasCape&&rear)cape()
   const style=gear[l.item]
   if(style&&style!=='classic'){
    const source=body.get(l.host),levels=new Map(source.dots.map(([x,y,c])=>[y*256+x,shade[c]]))
    const colors=style==='guard'?steel:style==='mage'?robe:l.item==='shirt'?cloth:hide
    const top=Math.min(...l.dots.map(p=>p[1]))
    for(const p of l.dots){
     const level=levels.get(p[1]*256+p[0])
     const cuff=l.item==='boots'||l.item==='gloves'
     const band=cuff&&p[1]===top&&/Calf|Forearm/.test(l.host)
     const dark=l.item==='pants'||cuff&&/Hand|Foot/.test(l.host)
     p[2]=level&&band?gold[3]:colors[dark&&level>1?level-1:level]
    }
   }
   layers.push(l)
   if(l.id==='shirt.chest'&&style!=='classic')trimShirt(style)
   if(gear.shoulders==='guard'&&(outfit.shirt?l.item==='shirt':!l.item)){
    const host=l.host||l.id
    if(host.endsWith('Upper'))shoulder(host)
   }
   if(i===lastThigh&&outfit.pants&&gear.pants!=='classic'){
    if(gear.pants==='mage')skirt()
    belt(gear.pants)
   }
  }
  if(gear.hat==='mage')hat()
  pose.dressed=layers
 }
 return {sets,slots,labels,kit,apply}
})()
