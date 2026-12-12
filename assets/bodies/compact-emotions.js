'use strict'
// 눈매와 홍채를 원본에서 가져오고 감정에 필요한 부분만 바꾼다.
const CompactEmotions=(()=>{
 const styles=[
  ['neutral','무표정',{}],
  ['smile','미소',{mouth:3,cheek:true}],
  ['joy','기쁨',{brow:4,eye:'happy',mouth:4,cheek:true}],
  ['sad','슬픔',{brow:6,mouth:5,tear:true}],
  ['focus','집중',{brow:7,mouth:2}],
  ['anger','분노',{brow:8,mouth:'teeth',flush:true}],
  ['hurt','피격',{brow:7,eye:'hurt',mouth:'cry'}],
  ['dazed','기절',{brow:1,eye:'cross',mouth:6}],
  ['surprise','놀람',{brow:4,lift:1,mouth:'open',wide:true}],
  ['shy','당황',{brow:6,mouth:'wavy',cheek:true,sweat:true}],
  ['sleep','졸림',{brow:1,eye:'sleep',mouth:1}],
  ['closed','눈 감기',{eye:'closed'}]
 ]
 const lids={
  happy:[7,17,'..BBB..','.BBBBB.','BB...BB'],
  hurt:[7,16,'BB....','.BBB..','...BBB','.BBB..','BB....'],
  cross:[8,16,'B...B','.B.B.','..B..','.B.B.','B...B'],
  closed:[7,18,'b.....b','.BBBBB.'],
  sleep:[7,18,'BBBBBBB','.wwXXw.']
 }
 const mouths={teeth:[12,23,'BwwwwwwB','.BbbbbB.'],cry:[13,23,'.BBBB.','BXXXXB','.bssb.'],
  open:[14,22,'.BB.','BXXB','BssB','.BB.'],wavy:[12,23,'.BB..BB.','B..BB..B']}
 function dots([x,y,...rows],both=false){
  const result=[]
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
   if(c==='.')return
   result.push([x+i,y+j,c])
   if(both)result.push([31-x-i,y+j,c])
  }))
  return result
 }
 function apply(src,look,spec,frame){
  if(!spec||!Object.keys(spec).length)return
  const replacement=FaceStudies.layers({...look,brows:spec.brow??look.brows,
   mouth:typeof spec.mouth==='number'?spec.mouth:look.mouth})
  const layer=id=>replacement.find(l=>l.id===id).dots.map(([x,y,c])=>[x+16,y+64,c])
  if(spec.brow!==undefined)src.brows=layer('brows').map(([x,y,c])=>[x,y-(spec.lift||0),c])
  else if(look.brows===0&&look.eyes===0)src.brows=src.brows.map(([x,y,c])=>[x,y-3,c])
  if(spec.mouth!==undefined)src.mouth=typeof spec.mouth==='number'?layer('mouth'):dots(mouths[spec.mouth])
  if(spec.eye){
   src.eyes=dots(lids[spec.eye],true)
   src.iris=[]
   if(spec.eye==='sleep'){
    const tone=layer('iris').at(-1)?.[2]||'X'
    src.eyes=src.eyes.map(([x,y,c])=>[x,y,c==='X'?tone:c])
   }
  }
  if(spec.wide&&look.eyes!==11){
   // 흰자를 한 줄 넓히고 선택한 홍채색을 유지한다.
   const top=Math.min(...src.eyes.map(d=>d[1]))
   const extra=src.eyes.filter(d=>d[1]===top).map(([x,y])=>[x,y-1,'w'])
   src.eyes.push(...extra)
  }
  src.cheek=[]
  const accent=(x,y,pattern,color,both)=>src.cheek.push(...dots([x,y,...pattern],both).map(([u,v])=>[u,v,color]))
  if(spec.cheek||spec.flush)accent(7,21,['xxxx','xxx.'],spec.flush?'#db5542':'#ed8571',true)
  if(spec.tear){
   accent(8,21,['xx','xx','.x'],'#62aacb',true)
   accent(8,21,['x'],'w',true)
  }
  if(spec.sweat){
   const y=14+Number(frame>=6)
   accent(6,y,['.x','xx','xx'],'#50a3c9',false)
   accent(6,y+1,['x'],'w',false)
  }
 }
 function auto(motion,f){
  if(motion==='run')return 'focus'
  if(motion==='jump')return f===1||f===2||f===9||f===10?'focus':f>=3&&f<=8?'joy':'neutral'
  if(motion==='walk')return 'smile'
  return 'neutral'
 }
 return {styles,apply,auto}
})()
