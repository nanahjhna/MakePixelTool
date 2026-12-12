'use strict'
// 정수리를 기준으로 한 32×28px 얼굴. 오른쪽 원본을 완성한 뒤 좌우를 반전한다.
const CompactFaceRig=(()=>{
 const art=FaceStudies,rig=CompactRig
 const ids=new Set(['head',...Object.keys(rig.features)])
 const profileNoses=[
  [27,20,'pmB','mB.'],[0,0,''],[27,20,'pbB'],[27,20,'phbB','msB.'],
  [27,17,'hB...','phB..','pphB.','pmmbB','mbBB.'],
  [27,19,'phhB.','phppB','msmbB','BBB..']
 ]
 const closed=[['BBB....B','..BBBBB.'],['bBBBBBb']]
 function direction(dir,choice,blink=false,emotion=null,frame=0){
  const look={...art.base,...choice}
  const src=Object.fromEntries(art.layers(look).map(l=>[l.id,l.dots.map(([x,y,c])=>[x+16,y+64,c])]))
  const side=dir===2||dir===3,rear=rig.isBack(dir),angle=dir>=4
  const mirror=rig.isLeft(dir),out=[]
  function add(id,dots){
   out.push({id,dots:dots.map(([x,y,c])=>[mirror?15-x:x-16,y-64,c])})
  }
  function stamp(x,y,rows){
   return rows.flatMap((line,j)=>Array.from(line,(c,i)=>[x+i,y+j,c]).filter(d=>d[2]!=='.'))
  }
  const ears=src.ears.filter(([x])=>x<16)
  const opposite=ear=>ear.map(([x,y,c])=>[31-x,y,c])
  const move=(dots,a,b=0)=>dots.map(([x,y,c])=>[x+a,y+b,c])
  // 먼 쪽 귀는 머리 뒤에 넣어 얼굴 안쪽에 비치지 않게 한다.
  const farEar=angle?move(rear?ears:opposite(ears),rear?3:-3,-1):[]
  if(angle&&farEar.length)add('farEar',farEar)
  add('head',src.head)
  if(dir===0)add('jaw',src.jaw)
  else{
   const jaw=[]
   for(let j=0;j<12;j++){
    const edge=look.jaw===0?[2,2,2,2,2,2,3,4,5,7,9,11][j]:art.cheeks[look.jaw][j]
    // 턱 끝에 가까워질수록 중심이 진행 방향으로 이동한다.
    const inset=Math.max(0,edge-2)
    const turn=Math.round(inset*(side ? .52 : angle ? .27 : 0))
    const offset=rear?-turn:turn
    const left=edge+offset
    const right=side?Math.min(28,31-edge+turn):Math.min(30,31-edge+offset)
    for(let x=left;x<=right;x++){
     const d=Math.min(x-left,right-x)
     let color='p'
     if(j===11||d===0)color='B'
     else if(rear)color=j>=9||d===1?'s':j>=5||d<=3?'m':'p'
     else if(d===1)color=j>5?'b':'m'
     else if(j>=9||d===2||x<left+4)color='m'
     jaw.push([x,16+j,color])
    }
   }
   add('jaw',jaw)
  }
  if(side||angle){
   const near=move(ears,side?(look.ears===3?5:10):4)
   add('ears',rear?opposite(near):near)
  }else{
   // 정면과 뒷면의 귀가 볼 가장자리를 덮는다.
   add('ears',src.ears)
  }
  if(!rear){
   if(emotion)CompactEmotions.apply(src,look,emotion,frame)
   function pair(dots,brow=false){
    if(!dir)return dots
    const near=move(dots.filter(d=>d[0]<16),side?(brow?10:11):4)
    if(side)return near
    const far=[]
    // 45도에서 먼 눈의 폭을 줄이되 중앙 동공과 바깥 윤곽은 남긴다.
    for(const [x,y,c] of dots){
     if(x<16||x===19||x===23)continue
     far.push([x+(brow?3:4)-Number(x>19)-Number(x>23),y,c])
    }
    return near.concat(far)
   }
   if(src.cheek?.length)add('cheek',pair(src.cheek))
   const shut=blink&&look.eyes!==11&&!emotion?.eye
   const line=stamp(7,19,closed[look.eyes===6?0:1])
   add('brows',pair(src.brows,true))
   add('eyes',pair(shut?line.concat(opposite(line)):src.eyes))
   add('iris',shut?[]:pair(src.iris))
   if(side){
    const [x,y,...rows]=profileNoses[look.nose]
    add('nose',stamp(x,y,rows))
    add('mouth',src.mouth.filter(([x])=>x<=16).map(([x,y,c])=>[x+10,y,c]))
   }else{
    add('nose',move(src.nose,angle?4:0))
    add('mouth',move(src.mouth,angle?4:0))
   }
  }
  return out
 }
 // 1px 얼굴은 작업실의 2px 좌표계에서 반 칸이다. 원래 몸과 부착점은 유지한다.
 function apply(pose,choice,emotion=null){
  const [x,y]=pose.anchors.crown
  const origin=x+Number(rig.isLeft(pose.dir))
  const parts=direction(pose.dir,choice,pose.motion==='idle'&&pose.frame===9,emotion,pose.frame)
  const face=parts.map(({id,dots})=>({
   id,host:id==='farEar'?'ears':undefined,unit:1,
   dots:dots.map(([a,b,c])=>[origin+a/2,y+(b+64)/2,c])
  }))
  const rest=list=>list.filter(l=>!ids.has(l.id)&&l.item!=='hair')
  const hair=pose.dressed.filter(l=>l.item==='hair')
  pose.layers=rest(pose.layers).concat(face)
  const top=face.filter(l=>l.id==='ears')
  // 앞머리가 눈과 눈썹의 외곽을 덮지 않도록 이목구비보다 먼저 놓는다.
  const base=face.filter(l=>['head','jaw','farEar'].includes(l.id))
  const features=face.filter(l=>!base.includes(l)&&!top.includes(l))
  pose.dressed=rest(pose.dressed).concat(base,hair,top,features)
  return pose
 }
 return {direction,apply}
})()
