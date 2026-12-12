'use strict'
// 작은 모험가 공용 도트. 좌표 원점은 발 사이이며 한 칸은 2×2px이다.
const CompactRig=(()=>{
 const directions=['정면','뒷면','왼쪽','오른쪽','왼앞','오른앞','왼뒤','오른뒤']
 const isLeft=d=>d===2||d===4||d===6
 const isBack=d=>d===1||d===6||d===7
 const moods=['기본','미소','웃음','눈 감기']
 // 0~3은 이전 표정 원본과 호환하고 4 이상은 단일 파츠용 도트다.
 const features={
  brows:{0:'기본',2:'연한 눈썹',4:'일자',5:'집중'},
  eyes:{0:'기본',2:'웃는 눈',3:'감은 눈',4:'둥근 눈',5:'가는 눈'},
  nose:{0:'기본',4:'낮은 코',5:'높은 코'},
  mouth:{0:'기본',1:'미소',2:'웃음',4:'오므림',5:'일자'}
 }
 const presets=[
  {brows:0,eyes:0,nose:0,mouth:0},
  {brows:0,eyes:0,nose:0,mouth:1},
  {brows:2,eyes:2,nose:0,mouth:2},
  {brows:0,eyes:3,nose:0,mouth:0}
 ]
 const details={
  brows:[[[3,8,'bBB....BBb'],[9,8,'bBB']],[[3,7,'bB......Bb','..B....B..'],[9,7,'bB.','..B']]],
  eyes:[[[3,9,'wXp......pXw','wXX......XXw'],[9,9,'wXp','wXX']],[[3,9,'BBB......BBB','.wm......mw.'],[9,9,'BBB','.wm']]],
  nose:[[[7,10,'ms'],[12,10,'ms']],[[7,10,'hb'],[12,10,'hb']]],
  mouth:[[[7,11,'BB'],[11,11,'BB']],[[6,11,'bbbb'],[9,11,'bbbb']]]
 }
 const names={head:'머리',brows:'눈썹',eyes:'눈',nose:'코',mouth:'입',chest:'몸통',pelvis:'골반'}
 const joints={crown:'정수리',neck:'목',waist:'허리'}
 for(const [prefix,label] of [['left','왼'],['right','오른']]){
  for(const [key,name] of Object.entries({Upper:'위팔',Forearm:'아래팔',Hand:'손',Thigh:'허벅지',Calf:'종아리',Foot:'발'}))names[prefix+key]=label+name
  for(const [key,name] of Object.entries({Shoulder:'어깨',Elbow:'팔꿈치',Grip:'손',Hip:'고관절',Knee:'무릎',Ankle:'발목'}))joints[prefix+key]=label+name
 }
 const tones=[
  ['살구','532921 8b4831 b96744 da8d61 f1b987 ffda9d'],
  ['장밋빛','562122 984139 c96854 e29179 f7b69b ffd5b3'],
  ['복숭아','602719 974528 ca6941 e88e52 ffb779 ffdb93'],
  ['꿀빛','512817 86451c b96524 d98c34 edac57 ffce80'],
  ['구릿빛','482015 78371b a34e27 c16b36 e08d50 f6b673'],
  ['황토','48201c 733429 9c4933 b66144 d3815e eda57b'],
  ['적갈색','381615 5e2118 82301e 9a4027 b95533 d6764b'],
  ['모래','442d25 725140 956e54 af896c c6a488 e2c6a2'],
  ['황갈색','3d2316 694025 90542b a9743d c69257 e0b77c'],
  ['밤색','311d17 4b3021 64432d 826040 9d7650 c09768']
 ].map(([name,codes])=>{
  const palette={X:'#21171b',e:'#362021',w:'#fff2d4'}
  codes.split(' ').forEach((value,i)=>palette['Bbsmph'[i]]='#'+value)
  return {name,palette}
 })
 
 // 한 주기는 두 걸음이다. 각 발의 접지 구간은 0~6, 공중 구간은 7~11이다.
 // 같은 거리 표를 발목과 배경에 사용해 발이 바닥에서 미끄러지지 않게 한다.
 const N=12
 const horizontal=[0,2,3,5,7,8,10]
 const vertical=[0,0,1,1,2,2,3]
 function distance(frame,side){
  const steps=side?horizontal:vertical
  return Math.floor(frame/6)*steps[6]+steps[frame%6]
 }

 const crown=[
  '.....bbbbbb.....',
  '...bbhhhhhpbb...',
  '..bhhhhhhppppB..',
  '..bhhppppppppB..',
  '.bhhpppppppppmB.',
  '.bhppppppppppmB.',
  '.bmppppppppppmB.'
 ]
 const faces=[
  ['.bmpppppppppmsB.','bhmpmbppppbmpmpB','BmmpwXppppXwpmmB','BsmpwXmmmmXwpmsB','.BbmppppppppmbB.','...BbmmppmmBB...','.....BbbbbB.....'],
  ['.bmpppppppppmsB.','bhmpmbppppbmpmpB','BmmpwXppppXwpmmB','BsmpwXmmmmXwpmsB','.BbmmpmbbmpmmbB.','...BbmmppmmBB...','.....BbbbbB.....'],
  ['.bmpppppppppmsB.','bhmpmmppppmmpmpB','BmpmBBmppmBBmpmB','BsmbppbppbppbmsB','.BbmppbBBbppmbB.','...BbmmppmmbB...','.....BbbbbB.....'],
  ['.bmpmppppppmmsB.','bhmpmbppppbmpmpB','BmppppppppppppmB','BsmmBBmppmBBmmsB','.BbmppppppppmbB.','...BbmmppmmBB...','.....BbbbbB.....']
 ]
 const profiles=[
  ['.bmpppppppmmmsB.','.bmmmbbpppbmmpB.','.BsbhpmppwXppmB.','.BsbpmbppwXppmB.','..BbsmmppppppB..','....BBsmppmmB...','......BbbbbB....'],
  ['.bmpppppppmmmsB.','.bmmmbbpppbmmpB.','.BsbhpmppwXppmB.','.BsbpmbppwXppmB.','..BbsmmpppbbsB..','....BBsmppmmB...','......BbbbbB....'],
  ['.bmpppppppppmsB.','.bmmmbbpppmmmpB.','.BsbhpmpppBBmpB.','.BsbpmbppbppbpB.','..BbsmmpppbBbB..','....BBsmppmmB...','......BbbbbB....'],
  ['.bmpppppppmmmsB.','.bmmmbbpppbmmpB.','.BsbhpmpppppppB.','.BsbpmbppmBBmpB.','..BbsmmppppppB..','....BBsmppmmB...','......BbbbbB....']
 ]
 const nape=['.bmpppppppppmmB.','bhmpppppppppmmmb','BmmsmppppppmmsmB','BssmsmmmmmmmssmB','.Bbbssmmmmmssbb.','...BBssssssBB...','.....BBBBBB.....']
 const torso=[
 '....bhmssmmb....',
 '...bhppmmpppb...',
 '...bppppppppmB..',
 '...BmppppppmB...',
 '...BmppppppmB...',
 '...BsmppppmsB...',
 '....BmppppmB....',
 '....BmssssmB....',
 '...BmppmmppmB...',
 '...BpppmmpmmB...']
 const dorsal=[
 '....bmmmmssb....',
 '...bhppppppmb...',
 '...bppppmppmB...',
 '...BppmppmmpB...',
 '...BmmsppssmB...',
 '...BsmppmppsB...',
 '....BmppppmB....',
 '....BmppppmB....',
 '...BmppppppmB...',
 '...BmppmmppmB...']
 const flank=[
 '.....bmmmsB.....',
 '....bhppppmB....',
 '....bhpppppmB...',
 '....bpppppppB...',
 '....BmppmppmB...',
 '....BmpppmsB....',
 '....BmpppmmB....',
 '....BmmppmmB....',
 '....BmppppmmB...',
 '....BpppppmsB...']
 const idleLegs=[
 ['...BpppmBppmB...','...BhppmBppmB...','...BmppmBsmmB...','...BhppmBppmB...','..BpppmmBpppmB..','..BppmsBBsmppB..','.BhhppmBBmpppmB.','BpppmsB..BmmpppX','XXXXXXX..XXXXXXX'],
 ['...BppmssppmB...','...BppmBBppmB...','...BmmsBBsmmB...','...BpppBBpppB...','..BpppmBBmpppB..','..BmppmBBmppmB..','..BsmmmBBmmmsB..','..BmppB..BppmB..','..XXXXX..XXXXX..'],
 ['....BpppmBsmB...','....BpppmBsmB...','....BmppmBsmB...','....BphpmXBmmB..','...BmppmBXsmmsB.','...BmppmBBBmpppB','...BhpppmBXXXXXX','...BpppppmX.....','...XXXXXXXX.....']]
 const hand=['BhpB','Bpmb','BpmB','.BB.']
 const grip=['BhpmB','BppbB','BmsmB','.BBB.']
 // 관절 위치는 진행 방향이 오른쪽일 때의 도트 좌표다. 반대쪽은 반 주기 뒤에 온다.
 const other=i=>(i+6)%12
 const shoulder=[-1,-1,-1,0,0,1,1,1,1,0,0,-1]
 const handSwing=[-4,-4,-3,-1,1,3,5,5,3,1,-1,-3]
 const elbowSwing=[-3,-3,-3,-2,-1,1,2,2,1,-1,-2,-3]
 const hipTurn=[1,1,0,0,-1,-1,-1,-1,0,0,1,1]
 // 지지하는 발의 월드 좌표 = 캐릭터 이동 거리 + 발의 상대 좌표.
 const footX=[...horizontal.map(d=>13-d),2,3,6,9,12]
 const kneeX=[11,11,10,9,8,7,6,7,8,10,12,12]
 const kneeY=[25,25,25,25,25,25,25,25,24,24,24,25]
 const footY=[31,31,31,31,31,31,31,30,29,28,29,30]
 const feet=[
  ['.BmppB..','BphpppBX','BmmppsXX','XXXXX...'],
  ['.BmpmB..','BpppppB.','BmppppmX','XXXXXXXX'],
  ['.BppmB..','BmpmppB.','BsmppppB','.XBmmmsX','...XXXXX'],
  ['.BppmB.','BmppmpB','BsmppmB','.XXBmpX','...XXX.'],
  ['.BppmB..','BmpppmB.','BmmpppmB','.XXXXXXX']]
 const footShape=[0,1,1,1,1,2,2,3,3,3,4,0]
 const blend=(x1,x2,t)=>Math.round(x1+(x2-x1)*t)
 const strideZ=[...vertical,3,2,1,0,0]
 const toeLift=[0,0,0,0,0,0,0,1,2,2,2,1]

 const motions={
  base:{name:'기본 자세',fps:0},
  walk:{name:'걷기',fps:12},
  idle:{name:'대기',fps:6},
  run:{name:'달리기',fps:18},
  jump:{name:'점프',fps:14}
 }
 const phases={
  idle:['숨 들이쉬기','숨 들이쉬기','숨 들이쉬기','어깨 올리기','어깨 올리기','어깨 올리기','숨 내쉬기','숨 내쉬기','숨 내쉬기','이완','이완','이완'],
  run:['착지','체중 싣기','지지','밀어내기','공중','공중'],
  jump:['준비','웅크리기','발 구르기','도약','상승','정점','정점','하강','착지 준비','착지','충격 흡수','회복']
 }
 // 측면 달리기. 착지부터 지면을 밀어낼 때까지 발을 매 프레임 3칸씩 뒤로 보낸다.
 // 무릎 x/y, 발목 x, 발바닥 y, 발 모양
 const sprintLeg=[
  [12,25,13,31,0],[12,25,10,31,1],[10,25,7,31,1],[8,24,4,31,2],
  [6,23,1,29,3],[5,23,0,27,3],[5,24,0,26,3],[7,25,2,26,3],
  [10,24,5,27,3],[12,22,8,27,3],[14,21,12,27,4],[14,22,14,29,0]
 ]
 // 팔꿈치와 손 중심의 어깨 기준 오프셋
 const sprintArm=[
  [-5,2,-4,5],[-5,3,-4,6],[-4,4,-2,7],[-2,4,1,6],
  [1,4,5,3],[3,3,6,1],[4,3,7,0],[4,3,7,1],
  [3,4,6,3],[1,4,4,5],[-2,4,0,6],[-4,3,-3,6]
 ]
 // 점프의 높이는 발 기준점의 이동량이다. 상체 압축과 무릎 굽힘은 별개다.
 const rise=[0,0,0,6,11,14,14,11,6,0,0,0]
 const squat=[0,3,0,0,0,0,0,0,0,1,3,0]
 const tuck=[0,0,0,0,2,3,3,2,1,0,0,0]
 const jumpArm=[
  [0,3,0,7],[-3,3,-5,6],[0,4,3,6],[3,3,6,1],
  [4,1,6,-2],[4,0,6,-3],[4,0,7,-2],[4,1,8,0],
  [4,2,7,3],[3,3,5,6],[-2,3,-4,6],[0,3,0,7]
 ]

 // 오른쪽을 향하는 45도 원본. 얼굴 중심과 가까운 귀를 따로 배치한다.
 const quarterFace=[
  '.bmpppppppppmmB.','bhmbmppppppppmB.','BmpbmppppppppmB.',
  'BsmbmppppppppmB.','.BbsmpppppppmB..','...BbmpppppmmB..','......BbbbbbB...']
 const quarterNape=[
  '.bmpppppppppmmB.','.bmpppppppmmbmB.','.BmpppppppbhpmB.',
  '.BmsmmmmmmBpmBB.','..BssmmmmmbmsBB.','...BBsssssbbB...','.....BBBBBB.....']
 const quarterFeatures={
  brows:{0:[6,8,'mb...bm'],2:[6,8,'mm...mm'],4:[5,8,'bBB..BBb'],5:[5,7,'bB....Bb','..B..B..']},
  eyes:{0:[6,9,'wX...wX','wX...wX'],2:[5,9,'.BB...BB','b..b..b.'],3:[6,10,'BB...BB'],
   4:[5,9,'wXp...wX','wXX...wX'],5:[5,9,'BBB..BBB','.wm...mw']},
  nose:{0:[9,10,'mm'],4:[9,10,'ms'],5:[9,10,'hb']},
  mouth:{0:[9,11,'pp'],1:[8,11,'mbbm'],2:[8,11,'bBBb'],4:[9,11,'BB'],5:[8,11,'bbbb']}
 }
 const quarterFront=[
  '.....bmsmmb.....','....bhpmmpmpB...','...bhhpppppmmB..','...BmppppmppmB..',
  '...BmmppppppmB..','...BsmppppmmsB..','....BmpppppmB...','....BmmsssmB....',
  '...BmpppmmppB...','...BmpppmppmB...']
 const quarterBack=[
  '....bmssmmb.....','...bhpppppmb....','..bhpppppppmb...','..BpppmpppmpB...',
  '..BmmmsppssmB...','..BsmpppppmmB...','...BmpppppmB....','....BmppppmB....',
  '...BmppppppmB...','...BmmppmpmmB...']
 const quarterShoes=[
  ['.BmppB.','BphppmB','BpppmmB','.XXXXXX'],
  ['.BmppB.','BpppmB.','BmmpmpB','.BmmppB','..XXXXX'],
  ['..BppmB','.BpppmB','BmmmmsB','XXXXXX.'],
  ['..BppmB','.BpppmB','BmmmsB.','BsssmB.','XXXXX..']
 ]
 // X, 깊이, 발 들기. 접지 구간에서는 양 발이 같은 속도로 지면을 지난다.
 const quarterWalk=[
  [4,0,0],[3,0,0],[2,1,0],[0,1,0],[-1,1,0],[-2,2,0],
  [-3,2,0],[-3,2,1],[-2,2,2],[0,1,3],[2,1,2],[3,0,1]]
 const quarterRun=[
  [4,0,0],[2,1,0],[0,1,0],[-2,2,0],[-4,2,2],[-5,2,4],
  [-5,2,5],[-4,2,5],[-2,2,4],[0,1,4],[3,1,4],[5,0,2]]
 const darken={h:'p',p:'m',m:'s',s:'b',b:'B'}
 // 각 레이어는 앞뒤 순서대로 한 번만 등록한다. 겹쳐진 도트도 보관한다.
 function pose(dir,frame=-1,expression=0,motion=frame<0?'base':'walk'){
  if(!Number.isInteger(dir)||dir<0||dir>=directions.length||!Number.isInteger(frame)||frame< -1||frame>=(motions[motion]?.frames||N))throw RangeError('방향 또는 프레임 오류')
  if(!Object.hasOwn(motions,motion)||(frame<0)!==(motion==='base'))throw RangeError('동작과 프레임을 확인하세요')
  const track=motions[motion].sample?.(dir,frame)
  const diagonal=dir>=4,rear=isBack(dir),mirror=isLeft(dir)
  const side=dir>=2,back=dir===1,walking=motion==='walk',running=motion==='run'
  const idle=motion==='idle',jump=motion==='jump',f=Math.max(0,frame)
  const action=!!track||running||(jump&&f>0&&f<11)
  const lift=jump?rise[f]:0
  const dy=track?track.bend:walking?[0,0,0,-1,-1,0][f%6]:running?[0,1,0,-1,-2,-1][f%6]:
   jump?squat[f]:idle&&f>=3&&f<=6?-1:0
  const lean=track?track.lean:diagonal?(running||jump&&dy?1:0):side?(running?2:jump&&dy?1:0):0
  if(idle&&f===9){
   const face=typeof expression==='number'?presets[expression]:expression
   if(![2,3].includes(face.eyes))expression={...face,eyes:3}
  }
  const layers=[],anchors={},maps=new Map()
  let shiftX=0,shiftY=0
  const point=(x,y)=>[mirror?7-x-shiftX:x+shiftX-8,y+shiftY-32-lift]
  const pin=(id,x,y)=>{anchors[id]=point(x,y)}
  // 측면에서는 가까운 팔다리가 오른쪽을 볼 때 오른팔·오른다리다.
  const limb=second=>(second!==(back||mirror))?'left':'right'
  let active
  function select(id){
   if(!maps.has(id))maps.set(id,new Map())
   active=maps.get(id)
  }
  function dot(x,y,c,far=false){
   if(c==='.')return
   const [u,v]=point(x,y)
   active.set(v*128+u,[u,v,far?(darken[c]||c):c])
  }
  function row(x,y,str,far=false,flip=false){
   for(let j=0;j<str.length;j++)dot(x+j,y,str[flip?str.length-1-j:j],far)
  }
  function part(x,y,rows,far=false,flip=false){rows.forEach((s,i)=>row(x,y+i,s,far,flip))}
  function palm(prefix,x,y,pattern,far=false,flip=false){
   select(prefix+'Hand')
   part(x,y,pattern,far,flip)
   pin(prefix+'Grip',x+2,y+1)
  }
  function idleArm(x,flip){
   const id=limb(flip)
   pin(id+'Shoulder',x+2,15)
   pin(id+'Elbow',x+2,18)
   select(id+'Upper')
   part(x,14,['..bh','.bhh','bhpp','bppB'],false,flip)
   select(id+'Forearm')
   part(x,18,['Bmps','BppB','BmpB'],false,flip)
   palm(id,x,21,hand,false,flip)
  }
  function restingProfileArm(far){
   const id=limb(far),x=far?6:3
   pin(id+'Shoulder',x+2,15)
   pin(id+'Elbow',x+2,18)
   select(id+'Upper')
   part(x,14,['.bhp.','bhhpp','bpppB','BmppB'],far)
   select(id+'Forearm')
   part(x,18,['BppmB','BppmB','BmpmB'],far)
   palm(id,x,21,grip,far)
  }
  function restingLeg(second){
   const id=limb(second), far=side&&second
   const x=side?(far?10:6):(second?10:5)
   pin(id+'Hip',x,23)
   pin(id+'Knee',x,26)
   pin(id+'Ankle',x,far?26:28)
   const lines=idleLegs[side?2:dir]
   for(let j=0;j<lines.length;j++){
    const ankle=far?4:6
    select(id+(j>=ankle?'Foot':j>=3?'Calf':'Thigh'))
    const split=side?(j<3?9:10):8
    // 뒤쪽 다리의 가려진 안쪽 단면을 채운다.
    if(far&&j<=6)row(7,23+j,j<4?'Bms':'Bsm')
    const start=second?split:0,end=second?16:split
    row(start,23+j,lines[j].slice(start,end))
   }
  }
  function drawHead(){
   pin('crown',8,dy)
   pin('neck',8,13+dy)
   select('head')
   part(0,dy,crown)
   if(diagonal)return diagonalHead()
   if(back){part(0,7+dy,nape);return}
   const variants=side?profiles:faces
   const base=variants[0]
   // 표정은 눈썹과 눈, 입을 독립적으로 교체한다. 숨긴 곳에는 피부가 남는다.
   function featureAt(x,y){
    if(side){
     if((y===7||y===8)&&x>=9&&x<=12)return 'brows'
     if(y===10&&x>=12&&x<=13)return 'nose'
     if((y===9||y===10)&&x>=9&&x<=13)return 'eyes'
     if(y===11&&x>=9&&x<=12)return 'mouth'
    }else{
     if((y===7||y===8)&&x>=4&&x<=11)return 'brows'
     if(y===10&&x>=7&&x<=8)return 'nose'
     if((y===9||y===10)&&x>=2&&x<=13)return 'eyes'
     if((y===11&&x>=4&&x<=11)||(y===12&&x===11))return 'mouth'
    }
   }
   for(let j=0;j<base.length;j++)for(let x=0;x<16;x++){
    const y=7+j,feature=featureAt(x,y)
    select('head')
    if(!feature){dot(x,y+dy,base[j][x]);continue}
    dot(x,y+dy,y===12?'B':'p')
    select(feature)
    const n=typeof expression==='number'?expression:expression[feature]||0
    if(n<4)dot(x,y+dy,variants[n][j][x])
   }
   if(typeof expression==='object'){
    for(const [id,n] of Object.entries(expression)){
     if(n<4)continue
     const [x,y,...rows]=details[id][n-4][side?1:0]
     select(id);part(x,y+dy,rows)
    }
   }
  }

  function trunk(){
   pin('waist',8+(walking&&side&&!diagonal?hipTurn[f]:0),21+(idle?0:dy))
   const pattern=diagonal?(rear?quarterBack:quarterFront):side?flank:back?dorsal:torso
   const turn=walking?shoulder[f]:0
   for(let j=0;j<pattern.length;j++){
    const offset=side&&!diagonal&&walking&&j>=9?hipTurn[f]:0
    let line=pattern[j]
    // 어깨와 골반이 반대로 돌아갈 때 앞뒤 명암의 중심도 이동한다.
    if(!side&&turn&&j>=2&&j<9){
     const facing=back?-turn:turn
     const bright=j<6?(facing>0?6:9):(facing>0?9:6)
     line=line.slice(0,bright)+(j===3?'ph':j===4?'pp':'pm')+line.slice(bright+2)
    }
    select(j<7?'chest':'pelvis')
    const tilt=j<4?lean:j<7?Math.round(lean/2):0
    const y=j+13+(idle&&j>=7?0:dy)
    row(offset+tilt,y,line)
    if(idle&&dy&&j===6)row(0,y+1,line)
   }
  }
  function sideLeg(i,far){
   const cx=footX[i],base=footY[i],shoe=feet[footShape[i]]
   const top=21+dy,joint=kneeY[i]+dy,ankle=base-shoe.length+2
   const hip=(far?8:7)+hipTurn[i]
   const id=limb(far)
   pin(id+'Hip',hip,top)
   pin(id+'Knee',kneeX[i],joint)
   pin(id+'Ankle',cx,ankle-1)
   for(let y=top;y<=ankle;y++){
    select(id+(y<=joint?'Thigh':'Calf'))
    const x=y<=joint?blend(hip,kneeX[i],(y-top)/(joint-top)):blend(kneeX[i],cx,(y-joint)/(ankle-joint))
    let band='BppmB'
    if(y===top)band='bmpppmB'
    else if(y<joint)band=y===joint-1&&i<=2?'BmpppB':'BmpppmB'
    else if(y===joint)band='BmpppB'
    else if(y===joint+1)band='BsmpmB'
    else if(y===joint+2&&i!==4)band='BmppmB'
    row(x-Math.floor(band.length/2),y,band,far)
   }
   select(id+'Foot')
   part(cx-3,base-shoe.length+1,shoe,far)
   if(i===2)row(cx-3,base-3,'B',far) // 발이 겹치는 순간의 발목 안쪽 경계
  }
  function sideArm(i,far){
   const sx=(far?9:6)+shoulder[i],sy=14+dy
   const elbow=(far?9:6)+elbowSwing[i]+(far&&handSwing[i]<0?-1:0)
   const hx=(far?9:6)+handSwing[i]+(far&&handSwing[i]<0?-2:0),hy=21+dy-(Math.abs(handSwing[i])>=4?1:0)
   const bands=['.bhm.','bhhpm','bpppB','BmppB','BppmB','BhpmB','BmpmB']
   const id=limb(far)
   pin(id+'Shoulder',sx,sy+1)
   pin(id+'Elbow',elbow,sy+4)
   for(let y=sy;y<hy;y++){
    select(id+(y<sy+4?'Upper':'Forearm'))
    const d=y-sy,x=d<=4?blend(sx,elbow,d/4):blend(elbow,hx,(d-4)/(hy-sy-4))
    row(x-2,y,bands[d],far)
   }
   palm(id,hx-2,hy,grip,far)
  }
  function straightLeg(i,flip){
   const z=back?3-strideZ[i]:strideZ[i]
   const raised=toeLift[i],base=31-z-raised
   const x=flip?8:2
   const shoe=back?(raised?['BmmmpB','BsmmsB','BmbbmB','XXXXXX']:['BpppmB','BmmmsB','BpmmsB','XXXXXX']):
      (i>=6&&i<=8?['BmppmB','BmmsmB','BppmmB','XXXXXX']:['.BmppmB','.BphppB','BpppmmX','XXXXXXX'])
   const top=22+dy,foot=base-shoe.length+1
   const id=limb(flip)
   const joint=Math.min(top+3,foot-1)
   pin(id+'Hip',x+2,top)
   pin(id+'Knee',x+2,joint)
   pin(id+'Ankle',x+2,foot)
   for(let y=top;y<=foot;y++){
    select(id+(y<=joint?'Thigh':'Calf'))
    const knee=y===foot-1
    const line=y===top?'Bmpppm':knee?(back?'BmmsmB':'BphpmB'):y===foot-2?'BmppmB':'BpppmB'
    row(x,y,line,z===3,flip)
   }
   select(id+'Foot')
   part(x+(flip?0:6-shoe[0].length),foot,shoe,z===3,flip)
  }
  function straightArm(i,flip){
   const reach=handSwing[i]*(back?-1:1)
   const near=reach>=3,far=reach<=-3
   const x=flip?12:0,s=flip?-1:1
   const y=14+dy,wrist=y+7-(far?2:near?1:0)
   const bands=['..bh','.bhh','bhpm','bppB','Bmps','BppB','BmpB']
   const id=limb(flip)
   pin(id+'Shoulder',x+2,y+1)
   pin(id+'Elbow',x+2+(near?s:0),y+4)
   for(let j=y;j<wrist;j++){
    select(id+(j-y<4?'Upper':'Forearm'))
    row(x+(near&&j-y>=2?s:0),j,bands[j-y],far,flip)
   }
   palm(id,x+(near?s*(flip?2:1):0),wrist,near?grip:hand,far,flip)
  }

  // 두 개의 둥근 도트 띠로 관절을 만든다. 짧게 접힌 팔다리도
  // 위·아래 파츠를 따로 유지하며 관절 안쪽에는 외곽선을 긋지 않는다.
  function segment(id,a,b,far,thick=false){
   select(id)
   const [x,y]=a,[u,v]=b,dx=u-x,dy=v-y
   const span=dx*dx+dy*dy||1
   const radius=thick?2.7:2.15
   function inside(i,j){
    const t=Math.min(1,Math.max(0,((i-x)*dx+(j-y)*dy)/span))
    return (i-x-dx*t)**2+(j-y-dy*t)**2<=radius**2
   }
   for(let j=Math.min(y,v)-2;j<=Math.max(y,v)+2;j++){
    for(let i=Math.min(x,u)-2;i<=Math.max(x,u)+2;i++){
     if(!inside(i,j))continue
     const seam=(i-x)**2+(j-y)**2<=4
     let color='p'
     if(!seam&&(!inside(i+1,j)||!inside(i,j+1)))color='B'
     else if(!seam&&(!inside(i-1,j)||!inside(i,j-1)))color='b'
     else if(!inside(i+2,j)||!inside(i,j+2))color='m'
     else if(!inside(i,j-2))color='h'
     dot(i,j,color,far)
    }
   }
  }
  function movingLeg(i,second){
   const id=limb(second),far=side&&second,sign=second?1:-1
   const hip=[side?(second?9:7):second?10:5,22+dy]
   let knee,cx,base,shoe
   if(running&&side){
    const [kx,ky,ax,sole,index]=sprintLeg[i]
    knee=[kx,ky];cx=ax;base=sole;shoe=feet[index]
   }else if(running){
    const z=[0,1,2,3,3,3,3,3,3,2,1,0][i]
    const depth=back?3-z:z
    const raised=31-sprintLeg[i][3]
    base=31-depth-raised
    cx=hip[0]+(i>=6&&i<=8?0:sign)
    knee=[hip[0]+(i>=8?sign:0),Math.min(25+dy,base-4)]
    shoe=back?['BpppmB','BmmmsB','BpmmsB','XXXXXX']:
     ['BmppmB','BphppB','BppmmB','XXXXXX']
   }else{
    const bend=tuck[f],fold=dy>1?2:0
    if(side){
     cx=second?10:6
     const up=second?bend:Math.ceil(bend/2)
     base=31-(second?2:0)-up
     knee=[hip[0]+fold+(second?-1:1)*bend,25+Math.floor(dy/2)-up]
     shoe=lift?feet[3]:feet[1]
    }else{
     cx=second?11:4
     base=31-bend-(second&&bend?1:0)
     knee=[hip[0]+sign*(fold+Math.min(2,bend)),base-6+Math.floor(dy/2)]
     shoe=back?['BpppmB','BmmmsB','BpmmsB','XXXXXX']:
      ['.BmppmB','.BhpppB','BpppmmB','XXXXXXX']
    }
   }
   const ankle=[cx,base-shoe.length+1]
   pin(id+'Hip',...hip);pin(id+'Knee',...knee);pin(id+'Ankle',...ankle)
   const shade=far||(!side&&running&&(back?i<3||i>9:i>=4&&i<=7))
   segment(id+'Thigh',hip,knee,shade,true)
   segment(id+'Calf',knee,ankle,shade)
   select(id+'Foot')
   part(cx-(side?3:second?2:shoe[0].length-3),ankle[1],shoe,shade,!side&&second)
  }
  function movingArm(i,second){
   const id=limb(second),sign=second?1:-1
   const sx=side?(second?9:6)+(running&&second?1:lean):second?13:2,sy=15+dy
   const [ex,ey,hx,hy]=running?sprintArm[i]:jumpArm[f]
   let elbow,handPos,far
   if(side){
    const sweep=jump&&f>=2&&f<=9&&!second?-1:1
    elbow=[sx+sweep*ex,sy+ey]
    handPos=[sx+sweep*hx,sy+hy]
    far=second
   }else if(running){
    const reach=(hx-1)*(back?-1:1)
    far=reach<0
    elbow=[sx+sign,sy+3]
    handPos=[sx-sign*Math.round(reach/2),sy+Math.max(1,6-Math.abs(reach))]
   }else{
    elbow=[sx+sign*Math.abs(ex),sy+ey]
    handPos=[sx+sign*Math.abs(hx),sy+hy]
   }
   const shoulder=[sx,sy]
   pin(id+'Shoulder',...shoulder);pin(id+'Elbow',...elbow)
   segment(id+'Upper',shoulder,elbow,far)
   segment(id+'Forearm',elbow,handPos,far)
   palm(id,handPos[0]-2,handPos[1]-1,grip,far,!side&&second)
  }
  function diagonalHead(){
   part(0,7+dy,rear?quarterNape:quarterFace)
   if(rear)return
   const look=typeof expression==='number'?presets[expression]:expression
   for(const [id,options] of Object.entries(quarterFeatures)){
    const [x,y,...rows]=options[look[id]||0]
    select(id);part(x,y+dy,rows)
   }
  }
  // 대각선에서 가까운 팔과 다리는 뒤를 향하면 화면의 반대쪽에 놓인다.
  function diagonalLeg(i,far){
   const id=limb(far),sign=far!==rear?1:-1
   if(!walking&&!action){
    const x=sign>0?10:5
    const y=far?22:23
    pin(id+'Hip',x,22)
    pin(id+'Knee',x,26-Number(far))
    pin(id+'Ankle',x+sign,y+5)
    select(id+'Thigh')
    part(x-2,y,['BmppmB','BpppmB','BmppmB'],far,sign>0)
    select(id+'Calf')
    row(x-2,y+3,rear?'BppmmB':'BphpmB',far,sign>0)
    row(x-2+sign,y+4,sign>0?'BmppmB':'BmppmmB',far,sign>0)
    select(id+'Foot')
    part(x+sign-3,y+5,rear?['.BmppmB','BmpppmB','BmmsmsB','XXXXXX.']:quarterShoes[0],far)
    return
   }
   const cycle=running?quarterRun:walking?quarterWalk:null
   const [stride,depth,up]=cycle?cycle[i]:[0,0,0]
   const bend=jump?tuck[f]:0
   const x=sign>0?10:5
   const hip=[x,22+(idle?0:dy)]
   const ax=x+stride+(cycle?0:sign)
   const sole=31-Number(far)-(cycle&&rear?2-depth:depth)-up-bend-(far&&bend?1:0)
   const shoe=quarterShoes[(rear?2:0)+Number(bend>0||walking&&i>=6&&i<=9||running&&i>=3&&i<=9)]
   const ankle=[ax,sole-shoe.length+1]
   const swing=running?Math.round((sprintLeg[i][0]-7)*.68):walking?Math.round((kneeX[i]-9)*.75):0
   const fold=jump&&dy>1?2:0
   const knee=[x+swing+fold+Math.min(2,bend),25+(idle?0:dy)-Number(far)-
    (running&&i>=8?2:walking&&i>=8&&i<=10?1:bend)-fold]
   pin(id+'Hip',...hip);pin(id+'Knee',...knee);pin(id+'Ankle',...ankle)
   segment(id+'Thigh',hip,knee,far,true)
   segment(id+'Calf',knee,ankle,far)
   select(id+'Foot')
   part(ax-3,ankle[1],shoe,far)
  }
  function diagonalArm(i,far){
   const id=limb(far),sign=far!==rear?1:-1
   const breath=idle&&f>=2&&f<=7?-1:0
   const sx=(sign>0?12:3)+lean,sy=15+(idle?breath:dy)-Number(far)
   let ex=sign,ey=3,hx=sign,hy=7
   if(walking){
    ex+=Math.round(elbowSwing[i]*.75)
    hx+=Math.round(handSwing[i]*.78)
    hy-=Math.abs(handSwing[i])>=4?1:0
   }else if(running){
    const [a,b,u,v]=sprintArm[i]
    ex+=Math.round(a*.73);ey=b
    hx+=Math.round(u*.8);hy=Math.max(1,v)
   }else if(jump&&action){
    const [a,b,u,v]=jumpArm[f]
    ex=sign*Math.round(Math.abs(a)*.8);ey=b
    hx=sign*Math.round(Math.abs(u)*.84);hy=v
   }
   const elbow=[sx+ex,sy+ey],wrist=[sx+hx,sy+hy]
   pin(id+'Shoulder',sx,sy);pin(id+'Elbow',...elbow)
   segment(id+'Upper',[sx,sy],elbow,far)
   segment(id+'Forearm',elbow,wrist,far)
   palm(id,wrist[0]-2,wrist[1]-1,action?grip:hand,far,sign>0)
  }
  // 키프레임으로 계산한 관절에 원래 몸과 같은 도트 마스크를 씌운다.
  function posedArm({far,shoulder,elbow,wrist,open,close}){
   const id=limb(far),shade=far&&side
   pin(id+'Shoulder',...shoulder);pin(id+'Elbow',...elbow)
   segment(id+'Upper',shoulder,elbow,shade)
   segment(id+'Forearm',elbow,wrist,shade)
   if(close){
    const fist=['.BBBBB.','BhppppB','BppmpmB','BmmmmBB','BbppmsB','.BBBBB.']
    palm(id,wrist[0]-2,wrist[1]-1,fist,shade,far)
   }else palm(id,wrist[0]-2,wrist[1]-1,open?hand:grip,shade,far)
  }
  function posedLeg({far,hip,knee,foot}){
   const id=limb(far),shade=far&&side
   const shoe=diagonal?quarterShoes[rear?2:0]:side?feet[1]:back?
    ['BpppmB','BmmmsB','BpmmsB','XXXXXX']:['.BmppmB','.BhpppB','BpppmmB','XXXXXXX']
   const ankle=[foot[0],foot[1]-shoe.length+1]
   pin(id+'Hip',...hip);pin(id+'Knee',...knee);pin(id+'Ankle',...ankle)
   segment(id+'Thigh',hip,knee,shade,true)
   segment(id+'Calf',knee,ankle,shade)
   select(id+'Foot')
   part(ankle[0]-3,ankle[1],shoe,shade,far&&!side)
  }
  if(track){
   shiftX=track.shift
   if(side||back)posedArm(track.arms[1])
   if(back)posedArm(track.arms[0])
   posedLeg(track.legs[1]);trunk();posedLeg(track.legs[0])
   if(!side&&!back)posedArm(track.arms[1])
   if(!back)posedArm(track.arms[0])
  }else if(diagonal){
   diagonalArm(other(f),true)
   diagonalLeg(other(f),true)
   trunk()
   diagonalLeg(f,false)
   diagonalArm(f,false)
  }else if(action){
   if(side){
    movingArm(other(f),true)
    movingLeg(other(f),true)
    trunk()
    movingLeg(f,false)
    movingArm(f,false)
   }else{
    const front=running&&((f>=4&&f<10)!==back)
    movingArm(front?other(f):f,front)
    trunk()
    movingLeg(front?f:other(f),!front)
    movingLeg(front?other(f):f,front)
    movingArm(front?f:other(f),!front)
   }
  }else if(!walking){
   const breath=idle&&f>=2&&f<=7?-1:0
   shiftY=breath
   if(side)restingProfileArm(true)
   shiftY=0
   trunk()
   if(side){
    restingLeg(true)
    restingLeg(false)
    shiftY=breath
    restingProfileArm(false)
   }else{
    restingLeg(false);restingLeg(true)
    shiftY=breath
    idleArm(0,false);idleArm(12,true)
   }
  }else if(side){
   sideArm(other(f),true)
   sideLeg(other(f),true)
   trunk()
   sideLeg(f,false)
   sideArm(f,false)
  }else{
   trunk()
   straightLeg(f,false)
   straightLeg(other(f),true)
   straightArm(f,false)
   straightArm(other(f),true)
  }
  // 몸과 팔다리가 맞닿는 한 칸짜리 틈을 막고 노출된 관절의 외곽을 정리한다.
  // 파츠를 숨기거나 착용하기 전에 처리해야 원본과 의상의 실루엣이 일치한다.
  function finishJoints(){
   const body=new Map()
   for(const [id,map] of maps){
    if(Object.hasOwn(features,id))continue
    for(const key of map.keys())body.set(key,id)
   }
   for(const key of body.keys()){
    const p=key+1
    if(body.has(p)||!body.has(p+1)||!body.has(p-128)||!body.has(p+128))continue
    const host=body.get(p+128)
    const [x,y]=maps.get(host).get(p+128)
    maps.get(host).set(p,[x,y-1,'s'])
   }
   for(const [p,id] of body){
    if(!/Upper|Forearm|Thigh|Calf/.test(id))continue
    const dot=maps.get(id).get(p)
    if(!'hpm'.includes(dot[2]))continue
    if(!body.has(p+128))dot[2]='B'
    else if(!body.has(p-128)||!body.has(p+1)||!body.has(p-1))dot[2]='b'
   }
  }
  shiftY=track?.tuck||0;shiftX=lean+(track?.shift||0)
  drawHead()
  if(action||diagonal)finishJoints()
  for(const [id,map] of maps){
   const dots=[...map.values()]
   if(action||diagonal)dots.sort((a,b)=>a[1]-b[1])
   layers.push({id,dots})
  }
  const cycle=phases[motion]
  const phase=track?track.phase:cycle?cycle[f%cycle.length]:motions[motion].name
  const airborne=lift>0||(running&&f%6>=4)
  return {dir,frame,motion,phase,airborne,lift,anchors,layers,...(track?{track}:{})}
 }

 function flatten(layers){
  const pixels=new Map()
  for(const layer of layers)for(const dot of layer.dots)pixels.set(dot[1]*128+dot[0],dot)
  return [...pixels.values()]
 }
 return {motions,isLeft,isBack,directions,moods,features,presets,tones,names,joints,pose,flatten,distance,frames:N}
})()
