'use strict'
// 키 번호는 0부터 시작한다. 몸과 팔은 2px 격자, 시간은 프레임 단위다.
const CompactActions=(()=>{
 // [무릎 굽힘, 중심 이동, 상체 기울기, 주손 전방·높이·바깥쪽,
 //  반대 손 전방·높이·바깥쪽, 옷 지연, 몸 말기, 회전각]
 // 높이는 어깨에서 아래가 양수. 키 사이의 관절 목표는 정수로 보간한다.
 const ready=[1,0,1, 4,2,-2, 5,0,-1, 0,0,0]
 const templates={
  combat:{name:'전투 대기',frames:12,fps:9,loop:true,
   phases:[[0,'자세 유지','focus'],[3,'들이쉬기','focus'],[8,'내쉬기','focus']],
   keys:{0:ready,3:[0,0,1,4,1,-2,5,-1,-1,1,0,0],6:[0,0,0,3,1,-2,5,0,-1,0,0,0],
    9:[1,0,1,3,3,-1,4,1,0,-1,0,0],11:ready}},
  strike:{name:'기본 공격',frames:10,fps:14,loop:false,
   phases:[[0,'준비','focus'],[2,'모으기','focus'],[4,'발동','anger'],[6,'복귀','focus']],
   events:[[4,'impact','주손']],
   keys:{0:ready,2:[2,-1,-1,-3,3,2,5,0,-2,-2,0,0],
    3:[2,0,1,2,1,1,4,1,-2,1,0,0],4:[1,1,3,9,0,-4,-3,4,1,3,0,0],
    5:[1,1,3,9,1,-4,-3,4,1,2,0,0],7:[2,0,2,4,3,-2,1,3,0,-2,0,0],9:ready}},
  hurt:{name:'피격',frames:8,fps:12,loop:false,
   phases:[[0,'충격','hurt'],[2,'반동','hurt'],[4,'균형 잡기','closed'],[6,'복귀','focus']],
   events:[[0,'hit','neck']],
   keys:{0:[2,0,-1,2,3,-2,3,2,-1,2,0,0],1:[0,-1,-3,4,-2,5,3,-3,5,-3,0,0],
    2:[0,-1,-3,5,0,5,4,-1,4,-2,0,0],4:[3,-1,1,1,5,0,1,4,0,3,1,0],
    6:[2,0,1,3,4,-1,3,2,-1,1,0,0],7:ready}},
  roll:{name:'구르기',frames:12,fps:15,loop:false,
   phases:[[0,'준비','focus'],[2,'도약','closed'],[3,'회전','closed'],[9,'착지','focus'],[11,'복귀','focus']],
   events:[[3,'roll','waist'],[9,'land','waist']],
   keys:{0:ready,1:[3,-1,2,4,5,0,5,4,0,1,1,0],2:[3,0,2,4,4,-1,5,3,-1,2,2,20],
    3:[2,0,1,4,3,-2,4,3,-2,3,3,62],5:[1,0,0,3,3,-2,3,3,-2,2,4,151],
    6:[1,0,0,3,3,-2,3,3,-2,0,4,199],8:[2,0,0,4,3,-1,4,3,-1,-2,3,292],
    9:[3,0,1,4,5,0,4,4,-1,-2,2,342],10:[3,0,2,4,5,0,4,4,0,1,1,360],
    11:[...ready.slice(0,-1),360]}},
  cast:{name:'마법 시전',frames:16,fps:12,loop:false,
   phases:[[0,'준비','focus'],[3,'집중','closed'],[8,'전개','focus'],[10,'발동','anger'],[12,'복귀','focus']],
   events:[[10,'cast','주손']],
   keys:{0:ready,2:[2,-1,0,3,3,-3,3,3,-3,1,0,0],
    5:[1,0,0,4,1,-3,4,1,-3,-1,0,0],7:[0,0,-1,3,-3,3,3,-3,3,1,0,0],
    8:[0,0,-1,2,-5,4,2,-5,4,2,0,0],9:[1,0,1,5,-3,3,4,-3,3,2,0,0],
    10:[1,1,2,8,-1,1,7,-1,1,3,0,0],11:[1,1,2,8,-1,1,7,-1,1,3,0,0],
    13:[2,0,1,6,2,0,5,2,0,-2,0,0],15:ready}}
 }
 function compile(spec){
  const keys=Object.keys(spec.keys).map(Number)
  if(keys[0]!==0||keys.at(-1)!==spec.frames-1||spec.phases[0][0]!==0||
   keys.some(f=>spec.keys[f].length!==ready.length))throw Error('동작 키 확인 · '+spec.name)
  const timeline=Array.from({length:spec.frames},(_,f)=>{
   const b=keys.find(k=>k>=f),a=keys.findLast(k=>k<=f)
   const t=a===b?0:(f-a)/(b-a)
   const values=spec.keys[a].map((v,i)=>Math.round(v+(spec.keys[b][i]-v)*t))
   const [,phase,mood]=spec.phases.findLast(([start])=>start<=f)
   const events=(spec.events||[]).filter(([at])=>at===f)
   return {values,phase,mood,events,key:a===b}
  })
  return {...spec,timeline,sample:(dir,f)=>project(dir,timeline[f])}
 }
 function project(dir,step){
  const [bend,move,tilt,reach,y,out,other,v,spread,drag,tuck,angle]=step.values
  const side=dir===2||dir===3,diagonal=dir>=4,back=CompactRig.isBack(dir)
  const mirror=CompactRig.isLeft(dir),front=dir<2
  const scale=side?1:diagonal? .76:0
  const shift=front?move:Math.round(move*scale),lean=front?Math.round(tilt*.6):Math.round(tilt*scale)
  const primary=(dir===1||mirror)?'left':'right'
  const arms=[],legs=[]
  for(const far of [false,true]){
   const sign=far!==back?1:-1
   const [depth,drop,width]=far?[other,v,spread]:[reach,y,out]
   const sx=8+lean+(side?(far?1:-2):sign*(diagonal?4:5))
   const sy=15+bend-Number(far&&!front)
   const dx=Math.round(depth*scale+sign*width*(side?0:diagonal? .6:1))
   const dy=drop+(side?0:Math.round(depth*(diagonal? .22:.38))*(back?-1:1))
   const fold=Math.max(0,Math.round(3.5-Math.hypot(dx,dy)*.4))
   const elbow=[sx+Math.round(dx*.5)+(side?-1:sign)*Math.min(2,fold),sy+Math.round(dy*.5)+fold]
   arms.push({far,close:!back&&!side&&depth>=7&&width<0,shoulder:[sx,sy],elbow,wrist:[sx+dx,sy+dy],open:drop<0&&width>=0})
   const x=8+(side?(far?1:-2):sign*3)
   const raised=Math.max(0,tuck-1)
   const footX=8+(side?(far?3:-4):sign*(4-Number(tuck>1)))-shift+Math.round(raised*scale)
   const footY=31-Number(far&&!front)*(side?2:1)-raised*2
   const knee=[x+Math.round(scale*(bend+raised+1))+sign*Number(front),
    25+Math.floor(bend/2)-raised*2-Number(far&&!front)]
   legs.push({far,hip:[x,22+bend],knee,foot:[footX,footY]})
  }
  return {bend,shift,lean,arms,legs,tuck,drag,angle:angle*(mirror||dir===1?-1:1),
   primary,phase:step.phase,mood:step.mood,key:step.key,
   events:step.events.map(([,type,id])=>({type,anchor:id==='주손'?primary+'Grip':id}))}
 }
 const motions=Object.fromEntries(Object.entries(templates).map(([k,s])=>[k,compile(s)]))
 Object.assign(CompactRig.motions,motions)
 // 몸을 먼저 웅크린 다음 세 번의 정수 전단으로 회전한다.
 // 원본 픽셀마다 새 좌표 하나를 배정하므로 보간 색과 빈 점이 생기지 않는다.
 function finish(pose){
  const {angle,primary}=pose.track
  if(!CompactRig.isBack(pose.dir)){
   const near=l=>[primary+'Forearm',primary+'Hand'].includes(l.host||l.id)
   pose.dressed=[...pose.dressed.filter(l=>!near(l)),...pose.dressed.filter(near)]
  }
  if(angle%360===0)return
  const turns=Math.round(angle/90),rad=(angle-turns*90)*Math.PI/180
  const a=Math.tan(rad/2),b=Math.sin(rad)
  const cx=2*pose.anchors.waist[0]+Number(CompactRig.isLeft(pose.dir))*2
  const cy=pose.anchors.neck[1]+pose.anchors.waist[1]
  function rotate(x,y){
   x-=cx;y-=cy
   for(let n=(turns+4)%4;n>0;n--)[x,y]=[-1-y,x]
   x-=Math.round((y+.5)*a)
   y+=Math.round((x+.5)*b)
   x-=Math.round((y+.5)*a)
   return [x,y]
  }
  const layers=new Set([...pose.layers,...pose.dressed])
  let low=-Infinity
  for(const l of layers){
   const dots=[]
   for(const [x,y,color] of l.dots){
    for(let j=0;j<(l.unit||2);j++)for(let i=0;i<(l.unit||2);i++){
     const [u,v]=rotate(2*x+i,2*y+j)
     dots.push([u/2,v/2,color])
     low=Math.max(low,v)
    }
   }
   l.dots=dots;l.unit=1
  }
  const floor=low+1
  for(const l of layers)for(const p of l.dots)p[1]-=floor/2
  for(const [id,[x,y]] of Object.entries(pose.anchors)){
   const [u,v]=rotate(2*x,2*y)
   pose.anchors[id]=[u/2,(v-floor)/2]
  }
 }
 const channels=[
  ['무릎 굽힘',0,3],['중심 이동',-2,2],['상체 기울기',-3,3],
  ['주손 전방',-5,9],['주손 위아래',-6,7],['주손 벌림',-4,6],
  ['반대 손 전방',-5,9],['반대 손 위아래',-6,7],['반대 손 벌림',-4,6],
  ['머리·망토 지연',-3,3],['몸 말기',0,4],['회전각',0,360]]
 function editable(id){
  const {keys,frames,phases,events=[],fps,loop}=CompactRig.motions[id]
  return structuredClone({keys,frames,phases,events,fps,loop})
 }
 function replace(id,data){
  const check=ok=>{if(!ok)throw Error('동작 파일의 키와 구간을 확인하세요.')}
  check(Object.hasOwn(templates,id))
  const base=templates[id],{keys,frames,phases,events,fps,loop}=data
  const valid=f=>Number.isInteger(f)&&f>=0&&f<frames
  check(Number.isInteger(frames)&&frames>=2&&frames<=24&&Number.isInteger(fps)&&fps>=2&&fps<=24&&typeof loop==='boolean')
  check(keys&&Object.hasOwn(keys,0)&&Object.hasOwn(keys,frames-1))
  for(const [key,values] of Object.entries(keys)){
   check(valid(+key)&&String(+key)===key&&Array.isArray(values)&&values.length===channels.length)
   check(values.every((v,i)=>Number.isInteger(v)&&v>=channels[i][1]&&v<=channels[i][2]))
  }
  for(const [list,original] of [[phases,base.phases],[events,base.events||[]]]){
   check(Array.isArray(list)&&list.length===original.length)
   list.forEach((row,i)=>check(Array.isArray(row)&&row.length===3&&valid(row[0])&&
    (!i||row[0]>list[i-1][0])&&row[1]===original[i][1]&&row[2]===original[i][2]))
  }
  check(phases[0][0]===0)
  CompactRig.motions[id]=compile({name:base.name,keys,frames,phases,events,fps,loop})
 }
 return {motions,compile,finish,channels,editable,replace}
})()
