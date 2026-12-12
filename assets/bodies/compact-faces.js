'use strict'
// 5-1 / 5-2 정면 시안. 파츠 좌표는 64px 전신의 왼쪽 위 기준이며 반환 좌표는 발 사이 기준이다.
const FaceStudies=(()=>{
 const labels={
  head:['머리 형태','기본형','둥근형','타원형','넓은형','각진형'],
  jaw:['얼굴형','기본형','귀여운형','계란형','날렵한형','사각형','통통한형'],
  ears:['귀','기본 귀','작은 귀','둥근 귀','엘프 귀','뾰족 귀'],
  eyes:['눈매','기존형','참고 이미지형','동그란 눈','순한 눈','처진 눈','고양이 눈','날카로운 눈','가는 눈','큰 눈','졸린 눈','점눈','웃는 눈'],
  iris:['눈동자','기본색','밤색','청록색','작은 동공','큰 동공','빛 반사'],
  brows:['눈썹','기본형','연한 눈썹','일자','굵은 일자','아치형','순한 눈썹','걱정 눈썹','집중형','굵은 사선','없음'],
  nose:['코','기본형','없음','점코','낮은 코','높은 코','둥근 코'],
  mouth:['입','기본형','작은 입','일자','미소','활짝 웃음','굳은 입','오므린 입','작은 송곳니']
 }
 const pages=[['head','jaw','ears'],['eyes','iris','brows','nose','mouth']]
 const keys=pages.flat()
 const base=Object.fromEntries(keys.map(k=>[k,0]))
 const looks=[
  ['기존 기본형',{}],
  ['참고 이미지형',{head:2,eyes:1,brows:9,nose:1}],
  ['동글동글',{head:1,jaw:1,ears:2,eyes:8,iris:5,brows:4,nose:1,mouth:1}],
  ['차분한 인상',{head:2,jaw:2,ears:1,eyes:3,iris:0,brows:1,nose:1,mouth:1}],
  ['집중한 인상',{head:4,jaw:4,eyes:6,brows:8,nose:1,mouth:2}],
  ['숲의 요정',{jaw:2,ears:3,eyes:8,iris:2,brows:1,nose:1,mouth:3}],
  ['졸린 인상',{head:3,jaw:5,ears:1,eyes:9,brows:6,nose:1,mouth:1}],
  ['활짝 웃음',{head:1,jaw:5,eyes:11,brows:4,nose:1,mouth:4}],
  ['엘프 · 날카로운 눈',{head:2,ears:3,eyes:6,brows:3,nose:1}]
 ].map(([name,choices])=>({name,choices:{...base,...choices}}))
 const heads=[
  ['.....bbbbbb.....','...bbhhhhhpbb...','..bhhhhhhppppB..','..bhhppppppppB..',
   '.bhhpppppppppmB.','.bhppppppppppmB.','.bmppppppppppmB.','.bmpppppppppmsB.'],
  ['......bbbb......','....bbhhhhbb....','..bbhhhhppppbb..','.bhhhhpppppppmB.',
   '.bhhpppppppppmB.','bhhpppppppppppmB','bmpppppppppppmsB','bmpppppppppppmsB'],
  ['.....bbbbbb.....','....bhhhhhpb....','...bhhhhppppB...','..bhhhppppppmB..',
   '..bhppppppppmB..','..bhppppppppmB..','.bmpppppppppmsB.','.bmpppppppppmsB.'],
  ['....bbbbbbbb....','..bbhhhhhhppbb..','.bhhhhhppppppmB.','bhhhppppppppppmB',
   'bhppppppppppppmB','bmpppppppppppmsB','bmpppppppppppmsB','bmpppppppppppmsB'],
  ['...bbbbbbbbbb...','..bhhhhhhhhppB..','.bhhhppppppppmB.','.bhppppppppppmB.',
   '.bhppppppppppmB.','.bmppppppppppmB.','.bmpppppppppmsB.','.bmpppppppppmsB.']
 ]
 // 뺨부터 턱까지. 귀가 닿는 좌우 두 칸은 귀 파츠가 덮는다.
 const originalJaw=['.bmppppppppppmB.','.BmppppppppppmB.','.BmppppppppppmB.','.BbmppppppppmbB.','...BbmmppmmBB...','.....BbbbbB.....']
 // y=16~27의 왼쪽 볼과 턱 경계. 표정과 무관하게 입 아래 한 줄을 확보한다.
 const cheeks=[
  [2,2,2,2,2,2,2,2,6,6,10,10],
  [2,2,1,1,1,1,2,3,4,6,9,12],
  [3,3,3,3,3,4,4,5,6,7,9,11],
  [3,3,3,4,4,5,6,7,8,9,11,14],
  [2,2,2,2,2,2,2,2,2,2,3,5],
  [1,1,0,0,0,0,0,0,1,1,3,6]
 ]
 function jawRows(index){
  return cheeks[index].map((left,j)=>Array.from({length:32},(_,x)=>{
   const d=Math.min(x,31-x)-left
   if(d<0)return '.'
   if(d===0||j===11)return 'B'
   if(d===1||j===10&&Math.min(x,31-x)<12)return 'b'
   if(d===2||j>=9)return 'm'
   if((index===1||index===5)&&j>=5&&j<=6&&d<6)return 'h'
   return 'p'
  }).join(''))
 }
 // 양쪽 귀, 눈과 눈썹은 왼쪽 원본을 가운데 축에 대칭 배치한다.
 // 몸과 머리 윤곽은 기존 도트 한 칸을 2×2px로 유지한다.
 // 눈썹과 눈 사이 간격, 흰자, 귀 안쪽은 실제 출력 단위인 1px로 그린다.
 const ears=[
  null,
  [1,17,'.bb..','bhpm.','bpmmp','Bmsmp','.Bmm.','..B..'],
  [-2,15,'..bbb..','.bhhhb.','bhpppmb','bpmssmp','Bmpbmmp','Bmmssmp','.Bmmpm.','..Bbb..'],
  [-6,9,'BB.........','Bhb........','Bhhbb......','.Bhhpbb....',
   '.Bphhppbb..','..Bpphhppb.','..Bmpmssmpb','...Bpmmbsmp',
   '...Bmmpssmp','....Bsmmmmp','.....Bsmmp.','......Bssb.','.......BB..'],
  [-2,10,'.BB....','.Bhb...','.Bhhb..','.Bphpb.','.Bmphpb',
   '.Bmsmpb','.Bmbsmp','..Bmssp','..Bmmp.','...Bmb.','....B..']
 ]
 // 왼쪽 눈의 안쪽 끝은 x=13, 코는 x=15~16이다. i는 눈동자, w는 흰자.
 const eyes=[
  [8,18,'wwii..','wwii..','wwiimm','wwiimm'],
  [6,16,'XXXXXX.','BXXXXXe','.wwiiiB','.wwiiiB','..wiii.'],
  [7,16,'.eXXe.','ewiiiw','wwiiiw','wwiiiw','.wiiw.'],
  [7,16,'..bbb.','.Biiib','wwiiiw','wwiiiw','.wwwm.'],
  [7,16,'...bBB','..Biii','.Bwiii','wwiiiw','wwwwm.'],
  [7,16,'X......','XXXXXX.','.BiiiXB','.wwiiB.','..wwm..'],
  [7,15,'XX.....','BXXX...','.wwXXX.','.wwiiiX','.wwiii.','..wwii.'],
  [7,18,'BBBBBBB','.wwiii.'],
  [6,15,'..eXXe..','.XXXXXX.','BwwiiiiB','wwwiiiiw','wwwiiiiw','.wwiiii.','..wwww..'],
  [7,17,'BXXXXXe','mwwiiim','.wwiiim','..mmm..'],
  [9,18,'ii','ii','ii'],
  [7,17,'..BB..','.BBBB.','BB..BB','B....B']
 ]
 const brows=[
  [8,13,'mmbb'],[8,13,'ssssm'],[7,13,'BBBBBB'],
  [7,11,'bbbbbb','BBBBBB','BBBBBB'],
  [7,11,'..BBB..','.B...B.','b.....b'],
  [7,12,'...bbb','bbb...'],
  [7,11,'....BB','..BBb.','bb....'],
  [7,11,'Bb.....','..BBb..','.....BB'],
  [7,10,'BBB....','BBBBB..','..BBBBB','.....BB'],
  [6,13,'.......']
 ]
 const noses=[
  [14,20,'mmmm','mmmm'],[15,20,'..'],[15,20,'bb','s.'],
  [14,20,'mhhm','.bb.'],[15,17,'h.','hm','hm','hp','sb'],[14,19,'.hh.','hppm','sbbm']
 ]
 const mouths=[
  [15,23,'..'],[14,23,'bBBb'],[12,23,'bBBBBBBb'],[12,23,'b......b','.B....B.','..BBBB..'],
  [12,23,'BXXXXXXB','.XwwwwX.','..BssB..'],[12,23,'..BBBB..','.B....B.','b......b'],
  [14,23,'.BB.','BXXB','.Bb.'],[12,23,'BXXXXXXB','.BwssXB.','..wbbb..']
 ]
 const compatible=(eye,iris)=>iris===0||eye!==11&&!(eye===10&&iris===4)&&!(eye===7&&iris===5)
 // 로컬 HTML끼리 선택을 전달한다. 배열 순서는 keys와 같다.
 function fromURL(search){
  const params=new URLSearchParams(search)
  const values=params.get('face')?.split(',')
  if(values?.length!==keys.length)return null
  const face={}
  for(const [i,key] of keys.entries()){
   const n=Number(values[i])
   if(!/^\d+$/.test(values[i])||n>=labels[key].length-1)return null
   face[key]=n
  }
  const tone=Number(params.get('tone'))
  if(!compatible(face.eyes,face.iris))face.iris=0
  return {face,tone:Number.isInteger(tone)&&CompactRig.tones[tone]?tone:0}
 }
 function link(file,face,tone){
  return file+'?face='+keys.map(k=>face[k]).join(',')+'&tone='+tone
 }
 const body=CompactRig.pose(0).layers.filter(l=>l.id!=='head'&&!Object.hasOwn(CompactRig.features,l.id))
 const fullBody=body.map(({id,dots})=>({id,dots:dots.flatMap(([x,y,c])=>
  [[2*x,2*y,c],[2*x+1,2*y,c],[2*x,2*y+1,c],[2*x+1,2*y+1,c]])}))
 function layers(choices=base){
  const look={...base,...choices}
  const parts=[]
  function part(id){
   const dots=[]
   parts.push({id,dots})
   return (x,y,c)=>{if(c!=='.')dots.push([x-16,y-64,c])}
  }
  function stamp(id,[x,y,...lines],pair=false,scale=1){
   const put=part(id)
   lines.forEach((row,j)=>[...row].forEach((c,i)=>{
    for(let a=0;a<scale;a++)for(let b=0;b<scale;b++){
     const u=x+i*scale+a,v=y+j*scale+b
     put(u,v,c)
     if(pair)put(31-u,v,c)
    }
   }))
  }
  stamp('head',[0,0,...heads[look.head]],false,2)
  if(look.jaw===0)stamp('jaw',[0,16,...originalJaw],false,2)
  else stamp('jaw',[0,16,...jawRows(look.jaw)])
  if(look.ears===0){
   stamp('ears',[0,16,'bhm..........mpB','Bmm..........mmB','Bsm..........msB'],false,2)
  }else stamp('ears',ears[look.ears],true)

  // 01 기본형은 기존 작업실의 원본과 같은 위치를 쓴다.
  const original=look.eyes===0&&look.brows===0
  stamp('brows',original?[8,16,'mmbb','mmbb']:brows[look.brows],true)
  const [x,y,...pattern]=eyes[look.eyes]
  const iris=compatible(look.eyes,look.iris)?look.iris:0
  const ink=part('eyes'),pupil=part('iris')
  const color=['X','#804226','#14756b'][iris]||'X'
  const top=pattern.findIndex(row=>row.includes('i'))
  const last=pattern.findLastIndex(row=>row.includes('i'))
  pattern.forEach((line,j)=>[...line].forEach((c,i)=>{
   let shade=c==='i'?color:null
   if(c==='i'){
    const left=line.indexOf('i')
    if(look.eyes===6&&iris===0)shade=j===top?'e':'B'
    if((iris===1||iris===2)&&j===top&&top!==last)shade='e'
    if(iris===3&&((j===last&&top!==last)||i===left))shade=null
    if(iris===5&&j===top&&i===left)shade='w'
   }
   if(iris===4&&c==='w'&&line[i+1]==='i'&&(j!==last||top===last||look.eyes===5))shade='X'
   for(const u of [x+i,31-x-i]){
    if(look.eyes===0&&look.nose!==0&&c==='m')continue
    ink(u,y+j,c==='i'?'w':c)
    if(shade)pupil(u,y+j,shade)
   }
  }))
  stamp('nose',noses[look.nose])
  stamp('mouth',mouths[look.mouth])
  return parts
 }
 function pixels(choices,full=false){
  const face=layers(choices)
  return CompactRig.flatten(full?[...fullBody,...face]:face)
 }
 return {labels,pages,keys,cheeks,fromURL,link,base,looks,compatible,layers,pixels}
})()
