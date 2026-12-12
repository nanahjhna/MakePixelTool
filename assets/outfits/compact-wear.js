'use strict'
// 시험용 파츠는 몸과 같은 좌표에서 그린다. 각 호스트 바로 다음에 의상을,
// 손 바로 앞에는 손잡이를 삽입해 먼 팔의 소품이 몸통 뒤로 지나가게 한다.
const CompactWear=(()=>{
 const labels={hair:'머리카락',shirt:'상의',pants:'하의',gloves:'장갑',boots:'신발',lamp:'손등불'}
 const themes=[
  ['숲길','#183837','#205953','#368376','#67b39a','#b8e2a7'],
  ['바다','#222744','#314779','#4068ab','#699ddd','#b2dcfa'],
  ['석양','#491f30','#782f43','#b8494b','#e47750','#ffbd73']]
 const leather=['#2c1922','#583037','#804532','#b36b3c','#e6a955']
 const trousers=['#221c2a','#30283b','#433751','#62516b','#81738a']
 const ramp={X:0,B:0,b:1,s:1,m:2,p:3,h:4}
 const extra={O:'#251623',D:'#44202b',R:'#72322d',C:'#a94e2e',H:'#e07e42',L:'#f5af64',
  u:'#6f3528',g:'#e99837',G:'#ffd666',i:'#fff7b0',f:'#ffae36',s:'#a55325'}
 const front=[
  '......OO...OO.....',
  '....OORROOORO.OO..',
  '..OORCCHCCCCRORO..',
  '.ORCHHHLHCCRRRROO.',
  '.OCHHCCCCCCCHCCRO.',
  'ORHCCRCCRRCCCRRROO',
  'OCCRRCCRDORCRRDRRO',
  'ORRDRCRO..ORDODRRO',
  'ORD.ORD....O..ODRO',
  '.OD..O.........DO.',
  '.OD............DO.']
 const back=[
  '......OO...OO.....',
  '....OORROOORO.OO..',
  '..OORCCHCCCCRORO..',
  '.ORCHHHLHCCRRRROO.',
  '.OCHHCCCCCCCHCCRO.',
  'ORHCCRCCRRCCCRRROO',
  'OCCRRCCRRCRCRRDRRO',
  'ORRDRCRRCRRDDRDRRO',
  'ORDDRRRDDRRRRDRDRO',
  '.ODRRDDRRRDDRDRDO.',
  '..ODDRRRDDRRDDDO..',
  '..ODDDDDDRDDDDDO..',
  '..ODDDDDDDDDDDDO..',
  '...ODDDDDDDDDDO...',
  '....ODDODDDODO....',
  '.....OOOOOOOO.....']
 const profile=[
  '......OO...OO.....',
  '....OORROOORO.OO..',
  '..OORCCHCCCCRORO..',
  '.ORCHHHLHCCRRRROO.',
  '.OCHHCCCCCCCHCCRO.',
  'ORHCCRCCRRCCCRRRRO',
  'OCCRRCCCRRRRCCCDDO',
  'ORRRRRRDDORRDOORRO',
  'ORDDRDOD..ODO..OO.',
  'ODDDOO....OD......',
  '.ODDO.....O.......',
  '.ODDO.............',
  '..ODO.............',
  '...O..............']
 const frontAngle=[
  ...front.slice(0,6),
  'OCCRRCCRDORCRRRDRO',
  'ORRDRCRO..ORD.OORO',
  'ORDRROO....O....OO',
  'ODDRO............O',
  '.ODO..............',
  '..OO..............']
 const backAngle=[
  ...back.slice(0,7),
  'ORRDRCRRCRRDDRRODO',
  'ORDDRRRDDRRROO..OO',
  'ODDRDDRRRRRO.....O',
  'ODDDDRDDDDDO......',
  '.ODDDDDDDDO.......',
  '.ODDDDDDDDO.......',
  '..ODDDDDDO........',
  '....OOOOO.........']
 const lamp=['..OOO..','.Og.gO.','.O...O.','.OgggO.','OsGGGsO','OgifiuO','OsGfGsO','.OgggO.','..OOO..']
 function stamp(pattern,x,y,flip=false){
  const dots=[]
  pattern.forEach((line,j)=>[...line].forEach((symbol,i)=>{
   if(symbol!=='.')dots.push([x+(flip?line.length-1-i:i),y+j,extra[symbol]])
  }))
  return dots
 }
 function coating(layer,pose,item,cloth){
  const [wx,wy]=pose.anchors.waist
  const [nx,ny]=pose.anchors.neck
  const facing=CompactRig.isLeft(pose.dir)?-1:1
  const dots=[]
  const startY=layer.dots[0][1],endY=layer.dots.at(-1)[1]
  for(const [x,y,c] of layer.dots){
   const level=ramp[c]
   let color
   if(item==='shirt'){
    if(layer.id==='chest'&&y===ny)continue
    color=cloth[level]
    if(layer.id==='chest'&&y===ny+1&&level>0)color=cloth[1]
    if(layer.id==='chest'&&!CompactRig.isBack(pose.dir)&&y===ny+2&&x===nx+(pose.dir>=2?2*facing:0))color=extra.G
    if(layer.id.endsWith('Upper')&&y===endY&&level>0)color=cloth[1]
   }else if(item==='pants'){
    color=trousers[level]
    if(y===wy&&layer.id.endsWith('Thigh'))color=leather[Math.min(level,2)]
    if(layer.id==='pelvis'&&level>0)color=y===wy?leather[2]:leather[1]
    if(y===wy&&!CompactRig.isBack(pose.dir)&&x===wx+(pose.dir>=2?facing*2:0))color=extra.G
   }else if(item==='boots'||item==='gloves'){
    color=leather[level]
    if(layer.id.endsWith('Forearm')||layer.id.endsWith('Calf')){
     if(y===startY&&level>0)color=leather[4]
    }
   }
   if(color)dots.push([x,y,color])
  }
  return dots
 }
 function slot(id){
  if(id==='chest'||id.endsWith('Upper'))return 'shirt'
  if(id==='pelvis'||id.endsWith('Thigh'))return 'pants'
  if(id.endsWith('Forearm')||id.endsWith('Hand'))return 'gloves'
  if(id.endsWith('Foot')||id.endsWith('Calf'))return 'boots'
 }
 function dress(pose,options={}){
  const cloth=themes[options.theme||0].slice(1)
  const layers=[]
  function attach(item,host,dots){
   layers.push({id:item+'.'+host,host,item,dots})
  }
  for(const layer of pose.layers){
   const host=layer.id
   if(options.lamp&&host===options.lamp+'Hand'){
    const [x,y]=pose.anchors[options.lamp+'Grip']
    attach('lamp',host,stamp(lamp,x-3,y-1))
   }
   layers.push(layer)
   const item=slot(host)
   if(item&&options[item])attach(item,host,coating(layer,pose,item,cloth))
  }
  if(options.hair){
   const [x,y]=pose.anchors.crown
   const pattern=pose.dir===0?front:pose.dir===1?back:pose.dir<4?profile:pose.dir<6?frontAngle:backAngle
   const mirror=CompactRig.isLeft(pose.dir)
   attach('hair','head',stamp(pattern,x-(mirror?8:9),y-3,mirror))
  }
  return layers
 }
 return {labels,themes,dress}
})()
