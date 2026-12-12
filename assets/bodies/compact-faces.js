'use strict'
// 5-1 / 5-2 정면 시안. 기본 몸과 같은 도트 단위로 정수리 왼쪽을 (0,0)으로 사용한다.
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
  ['활짝 웃음',{head:1,jaw:5,eyes:11,brows:4,nose:1,mouth:4}]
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
 const jaws=[
  ['.bmppppppppppmB.','.BmppppppppppmB.','.BmppppppppppmB.','.BbmppppppppmbB.','...BbmmppmmBB...','.....BbbbbB.....'],
  ['.bhppppppppppmB.','.BmppppppppppmB.','.BmppppppppppmB.','..BsmppppppmsB..','....BBmmmmBB....','......bssb......'],
  ['.bmppppppppppmB.','.BmppppppppppmB.','..BmppppppppmB..','...BmppppppmB...','....BmppppmB....','......BbbB......'],
  ['.bmppppppppppmB.','..BppppppppppB..','..BmppppppppmB..','...BbppppppbB...','.....BmppmB.....','.......BB.......'],
  ['.bmppppppppppmB.','.BmppppppppppmB.','.BmppppppppppmB.','.BmpppppppppmsB.','.BsmppppppppmsB.','..BBBBbbbbBBBB..'],
  ['.bmppppppppppmB.','.BmppppppppppmB.','BmppppppppppppmB','BmhmppppppppmmsB','.BbmmppppppmmBB.','...BBbbbbbbBB...']
 ]
 // 양쪽 귀, 눈과 눈썹은 왼쪽 원본을 가운데 축에 대칭 배치한다.
 const ears=[
  null,[1,9,'bh','Bs'],[-1,8,'bhhm','BhmB','Bmmp','.Bs.'],
  [-3,6,'b.....','Bhbb..','.Bhpbb','..BhpB','...Bsm'],
  [-1,6,'b...','Bhb.','BhpB','.Bmp','.Bs.']
 ]
 const eyes=[
  [4,9,'wi.','wim'],[3,9,'eXXB','mwiB'],[3,9,'.ii.','.ii.'],
  [3,9,'.mi.','.wi.'],[3,9,'..Bi','.wi.'],[3,9,'Biib','.wi.'],
  [3,9,'XB..','.wiB'],[3,9,'....','BiiB'],[3,9,'wii.','wii.'],
  [3,9,'bBBb','.wi.'],[4,9,'..','.i'],[3,9,'.BB.','b..b']
 ]
 const brows=[
  [4,8,'mb'],[4,7,'ms'],[3,7,'bBBb'],[3,6,'BBBb','BBBB'],[3,6,'.bb.','b..b'],
  [3,6,'..b.','.b..'],[3,6,'..BB','bb..'],[3,6,'Bb..','..Bb'],[3,6,'BBB.','.BBB'],[3,8,'....']
 ]
 const noses=[[7,10,'mm'],[7,10,'..'],[8,10,'s'],[7,10,'ms'],[7,9,'h.','hb'],[7,9,'hh','sb']]
 const mouths=[[7,11,'..'],[7,11,'bb'],[6,11,'bbbb'],[6,11,'b..b','.bb.'],
  [6,11,'BXXB','.bb.'],[6,11,'.BB.','b..b'],[7,11,'BB','bb'],[6,11,'BwBB','.bb.']]
 // 한 도트짜리 눈과 눈을 감은 모양에는 표현할 수 있는 동공만 표시한다.
 function compatible(eye,iris){
  if(!iris)return true
  if(eye===11)return false
  if(iris<=2)return true
  if(iris===3)return [0,2,3,5,7,8].includes(eye)
  if(iris===4)return [0,1,3,4,5,6,8,9].includes(eye)
  return [0,2,3,5,8].includes(eye)
 }
 function layers(choices=base){
  const look={...base,...choices}
  const parts=[]
  const part=id=>{
   const dots=[]
   parts.push({id,dots})
   return (x,y,c)=>{if(c!=='.')dots.push([x-8,y-32,c])}
  }
  function stamp(id,[x,y,...lines],pair=false){
   const put=part(id)
   lines.forEach((row,j)=>[...row].forEach((c,i)=>{
    put(x+i,y+j,c)
    if(pair)put(15-x-i,y+j,c)
   }))
  }
  stamp('head',[0,0,...heads[look.head]])
  stamp('jaw',[0,8,...jaws[look.jaw]])
  if(look.ears===0){
   const put=part('ears')
   for(const [j,line] of ['bhm..........mpB','Bmm..........mmB','Bsm..........msB'].entries()){
    for(let x=0;x<16;x++)put(x,8+j,line[x])
   }
  }else stamp('ears',ears[look.ears],true)
  const brow=brows[look.brows].slice()
  if(look.eyes!==0&&look.brows===0)brow[1]--
  stamp('brows',brow,true)
  const [x,y,...pattern]=eyes[look.eyes]
  const iris=compatible(look.eyes,look.iris)?look.iris:0
  const ink=part('eyes'),pupil=part('iris')
  const color=['X','#793d23','#197567'][iris]||'X'
  let first=true
  pattern.forEach((line,j)=>[...line].forEach((c,i)=>{
   const a=x+i,b=y+j
   let shade=c==='i'?color:null
   if(iris===4&&c==='w')shade='X'
   if((iris===1||iris===2)&&c==='i'&&j===0&&pattern[1]?.[i]==='i'&&line.includes('ii'))shade='e'
   if(c==='i'&&iris===5&&first)shade='w'
   if(c==='w'&&iris===5&&look.eyes===0)shade='e'
   if(c==='i'&&iris===3&&!first)shade='w'
   if(c==='i')first=false
   for(const u of [a,15-a]){
    ink(u,b,c==='i'?'w':c)
    if(shade)pupil(u,b,shade)
   }
  }))
  stamp('nose',noses[look.nose])
  stamp('mouth',mouths[look.mouth])
  return parts
 }
 const body=CompactRig.pose(0).layers.filter(l=>l.id!=='head'&&!Object.hasOwn(CompactRig.features,l.id))
 function pixels(choices,full=false){
  const face=layers(choices)
  return CompactRig.flatten(full?[...body,...face]:face)
 }
 return {labels,pages,keys,base,looks,compatible,layers,pixels}
})()
