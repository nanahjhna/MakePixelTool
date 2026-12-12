'use strict';
// 남성 기본형의 원본. [기준점에서 x, y, ...도트 행]이며 .은 투명이다.
// 몸통은 상체, 반바지·다리는 골반, 신발은 발바닥, 손은 장비를 잡는 점에 맞춘다.
const malePixels={
 top:[-10,-3,
  '...XXXXXXX',
  '..XcbbbaaXXXXXXXX',
  '.XccbbbaaaaaaXXX',
  '.XcccbbaaaaaaabbbX',
  '.XccbbaaaaaaaabccX',
  '.XcbabbbcccccccccbX',
  '.XcbabcccccccccccbX',
  '.XcbabcccccccbcccbX',
  '.XbbabcccccccbbccbX',
  '..XbaabbccccbabbbaX',
  '..XbaabbbbbbaaaabX',
  '...XabbbaaaabbbbbX',
  '...XabbbbbbbbbcbbX',
  '...XabbccbbbbbbbaX',
  '...XabbcbbbbbbbaX',
  '...XabbbbbbbbbbaX',
  '...XabbbbbbbbbbaX',
  '...XaaaabbbbbbaaX',
  '..XabbbbaaaaaaabbX',
  '.XbccccbbbbbbaabbcX',
  'XbcccccccbbbaabccbbX',
  'XbbbbbbccbababbccbbX'],
 neck:[-6,-7,
  '..XXXXX',
  '.XXpppXX',
  '..XmmppX',
  '..XsssmqX',
  '..XmppmqzX',
  '.XhppppmzqXX',
  '.XpppppmsqqqX',
  '..XpppppmqXX',
  '...XXppppmX',
  '.....XXXXX'],
 head:[-10,0,
  '......XXXXXXX',
  '....XXpppppppXX',
  '...XphhppppppppX',
  '..XphhlllhppppppX',
  '.XmpphlllhpppppppX',
  '.XmppplllppppppppX',
  'XsmpppppppppppppppX',
  'XsmmmppppppppppppmX',
  'XsssmmmppppppppppmX',
  'XsszzzmmpppppppppmX',
  'XqzpppzmpppppppppX',
  'XqzpqsmzppppppppmX',
  '.XzpqqmppppppppppX',
  '..XmpqmmpmpppppppX',
  '...XpppppppppppppX',
  '....XXXmppppppppmX',
  '.......XsmppppppmX',
  '........XqsmmppmX',
  '.........XXqssmX',
  '...........XXXX'],
 brow:[0,7,
  '..zzz',
  '.z...z'],
 eye:[0,10,
  '.XXXX',
  'zwwXXX',
  '.wwXX',
  '..wXX'],
 nose:[6,12,
  'mX',
  'pX',
  'hpX',
  'qX'],
 mouth:[2,15,
  's',
  '.zzz'],
 backTop:[-10,-3,
  '...XXXXXXXXXXXXXX',
  '..XXbbbbbaabbbbbXX',
  '.XcbbbbaaaaaabbbccX',
  '.XcbccbbbbaabbbccbX',
  '.XbbcccbbaabbcccbbX',
  '.XbbcccbbaabccccbbX',
  '.XabbbccbbbbccbbbaX',
  '.XabbbbbbaabbbbbbaX',
  '..XabbbaaaabaaabbX',
  '..XaaaaabbbaaaaaaX',
  '..XabbbaaaabbbbbaX',
  '...XabbbbaabbbbaX',
  '...XabbbbbbbbbbaX',
  '...XabbbbbbbbccaX',
  '...XabbbbbbbbbbaX',
  '...XaabbbbbbbbaaX',
  '...XaaabbbbbbaaaX',
  '...XaaaaaaaaaaaaX',
  '..XabbbbbbbbbbbbbX',
  '.XbbbbbbbbbbbbbbbbX',
  'XbbbbbbbbbbbbbbbbbbX'],
 heel:[-5,-10,
  '.XXXXXXXX',
  '.XbbcccbX',
  '.XbaaaabX',
  '.XabbcbaX',
  '.XabbcbaX',
  'XbbbbccbbX',
  'XabbaabbaX',
  'XaaaaaaaaX',
  '.XbbbbbbX',
  '.XXXXXXXX'],
 sideBoot:[-5,-10,
  '.XXXXXXXX',
  '.XbbcccbX',
  '.XbaaaabX',
  '.XabbbcbaX',
  '.XabbcccbbX',
  'XabbbaaaabbX',
  'XabaaabhpppXX',
  'XaabbabhppppmX',
  'XaaaassmpmppsX',
  '.XXXXXXXXXXXXX'],
 trailing:[-15,-3,
  '........XXXXXXX',
  '.......XmppppppX',
  '......XmpppppppX',
  '.....XmpppppppmX',
  '....XmpppppppmsX',
  '....XpppppppmsX',
  '....XmppppppmsX',
  '....XsmpphhpsX',
  '....XsmppppmX',
  '....XmmpppmsX',
  '...XmpppmmsX',
  '..XmppppmsX',
  '.XmpppppmsX',
  '.XmppppmsX',
  '.XsppmmsX',
  '.XsppmsX',
  'XsmpmsX',
  'XsmmmX',
  '.XXXX'],
 leading:[1,-3,
  '..XXXXXXX',
  '.XmpppppmX',
  '.XmppphppmX',
  '.XppphhpppmX',
  '.XsmpppppppmX',
  '..XsmpppppppX',
  '...XsmmpppppmX',
  '....XssmmpphhpX',
  '.....XXsmmppppX',
  '.......XXsmmpsX',
  '........XmpppmX',
  '.......XmpppmX',
  '......XmppppmX',
  '......XspppmsX',
  '......XsmppmsX',
  '......XmpppmX',
  '......XsmppmX',
  '.......XsmmX',
  '........XXX'],
 sideShorts:[-10,-5,
  '..XabbbbaaaaaaabbX',
  '.XbccccbbbbbbaabbcX',
  'XbcccccccbbbaabbbbaX',
  'XbbbbbbccbababbccbaX',
  'XbbbbbbbbbaabbbaaXX',
  'XbbccbbbbaaabbaaXX',
  '.XabbccbbaaaaaXX',
  '..XXaaabbbXXXX',
  '....XXXXXX'],
 backHead:[-11,0,
  '.......XXXXXXXX',
  '.....XXppppppppXX',
  '...XXppppppphhhhpXX',
  '..XmppppppphhlllhppX',
  '..XmppppppphllllhppX',
  '.XmmpppppppphllhppppX',
  '.XmmppppppppppppppppX',
  '.XmmppppppppppppppppX',
  '.XsmmpppppppppppppppX',
  '.XsmmppppppppppppppmX',
  'XXsmmmpppppppppppppmXX',
  'XpmmsmmppppppppppppmhX',
  'XpsmsmmmpppppppppppmhX',
  'XmsmsmmmmppppppppmmpmX',
  '.XmsXssmmmmmmmmmsXmpX',
  '..XXXssmmmmmmmmmssXX',
  '.....XssmmmmmmmssX',
  '......XXssssssXX',
  '........XXXXXX'],
 backNeck:[-5,-4,
  'XXXXXXXXXX',
  'XssssssssX',
  'XmmssssmmX',
  '.XmmmmmmX',
  '..XXXXXX'],
 boot:[-5,-10,
  '.XXXXXXXX',
  '.XbccccbX',
  '.XbaaaabX',
  '.XabbcbbXX',
  '.XbbcccbbXX',
  '.XbcbbbaaabX',
  '.XbaaabhppXX',
  '.XbaaahppppmX',
  '.XaaasmpmppmX',
  '.XXXXXXXXXXXX'],
 fist:[-4,-4,
  '..XXXX',
  '.XhpppXX',
  '.XhppsmhX',
  '.XppsmppX',
  '.XmspppmX',
  '.XpmsssmX',
  '.XspppmX',
  '..XsmsX',
  '...XXX'],
 loose:[-4,-3,
  '..XpppmXX',
  '.XpppppX',
  '.XhppppmX',
  '.XppppppmX',
  '.XppppmsmX',
  '.XmmppmXX',
  '.XsmmsmX',
  '..XXXXX'],
 leg:[2,-3,
  '..XXXXX',
  '..XmmmmmX',
  '..XmmpppmX',
  '..XmpppppmX',
  '.XmpphppppmX',
  '.XsmpppppppX',
  '..XsmmpppppmX',
  '...XssmmppppmX',
  '....XssmmphhpX',
  '.....XXsmppppX',
  '.......XmpmmsX',
  '.......XmpppmX',
  '.......XmpppppX',
  '.......XsmpppmX',
  '........XsmppmX',
  '........XmpppmX',
  '.........XmpppX',
  '.........XsmmmX',
  '..........XXXX'],
 near:[-21,-2,
  '.........XXXXX',
  '.......XXpppppX',
  '......XphhhpppmX',
  '......XphpppppmX',
  '.....XpppppppmX',
  '....XpmpppppmsX',
  '....XpsmmmmpmX',
  '...XpppppppmsX',
  '...XphppppmsX',
  '..XmpppppmsX',
  '..XmmppmsXX',
  '.XpppmmsX',
  '.XphpppmX',
  'XpppppmX',
  'XppppmsX',
  'XpppmX',
  'XpppmX',
  'XpppmX',
  '.XXXX'],
 far:[6,0,
  '.XXXX',
  'XppppXX',
  'XphppppX',
  'XpppppmX',
  'XmpppmsX',
  'XsmmpmX',
  '.XpppmX',
  '.XpppmX',
  '.XmpppmX',
  '.XsmppmXXX',
  '..XmphhhppX',
  '..XpppppppX',
  '..XmmpppppX',
  '...XsmmmmsX',
  '....XssssX',
  '.....XXXXX'],
 shorts:[-10,-5,
  '..XabbbbaaaaaaabbX',
  '.XbccccbbbbbbaabbcX',
  'XbcccccccbbbaabccbbX',
  'XbbbbbbccbababbccbbX',
  'XaaaabbbbbaabbbbbbaX',
  '.XXaabbbbbbaabbbbaX',
  '...XXaaabbaaabbaaX',
  '.....XXaaaXXaaaXX',
  '.......XXX..XXX'],
 relaxed:[-4,-4,
  '...XXXX',
  '..XhphpX',
  '.XhpppppX',
  '.XpppppmmX',
  '.XppppmsmX',
  '.XpmppmXX',
  '..XsmmsmX',
  '...XXXXX']
}

function pixelPart(p,name,x,y,flip=false,override={}){
 const {ink,skin,shade,light,shadow,glint}=p
 const colors={X:ink,z:'#542638',q:shadow,s:shadow,m:shade,p:skin,h:light,l:glint,w:'#fff9eb',a:'#302031',b:'#483947',c:'#584a59',...override}
 const [dx,dy,...rows]=malePixels[name]
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
   const color=colors[row[i]]
   if(color)p.dot(x+(flip?-1-dx-i:dx+i),y+dy+j,color)
  }
 })
}

// 한 쌍의 팔다리는 길이 방향을 따라 같은 반지름 변화를 사용한다.
// 각 부위 안쪽은 먼저 합치고 바깥 경계에만 한 픽셀 선을 두른다.
function maleLimb(p,segments,colors){
 const fill=new Map()
 for(const [[x,y],[u,v],radii] of segments){
  const dx=u-x,dy=v-y
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)*2))
  for(let i=0;i<=steps;i++){
   const t=i/steps,f=t*(radii.length-1),n=Math.min(radii.length-2,Math.floor(f))
   const r=radii[n]+(radii[n+1]-radii[n])*(f-n)
   const cx=x+dx*t,cy=y+dy*t
   for(let j=Math.ceil(cy-r);j<=cy+r;j++)for(let k=Math.ceil(cx-r);k<=cx+r;k++){
    const a=(k-cx)/r,b=(j-cy)/r
    if(a*a+b*b>1)continue
    const light=a*.4+b*.85
    const color=light<-.68?0:light<.1?1:light<.62?2:3
    fill.set(key(k,j),colors[color])
   }
  }
 }
 for(const id of fill.keys()){
  for(const offset of [-1,1,-1024,1024]){
   if(!fill.has(id+offset))p.dot(...xy(id+offset),p.ink)
  }
 }
 for(const [id,color] of fill)p.dot(...xy(id),color)
}

// 대기 자세에서 손과 손장비가 함께 쓰는 기준점
function maleGrip(side,sign){
 return side&&sign===1?[17,13]:[sign*19,16]
}

function drawMale(p,pose,a){
 const {x,y,X,Y,hx,hy,ox,oy,hip,stride,moving,step,m,seated,side,back}=pose
 const {light,skin,shade,shadow,ink,mid,dark,bright,setLayer,oval,rect}=p
 const flesh=[light,skin,shade,shadow]
 const covered={h:'#584a59',p:'#483947',m:'#3b2c3e',s:'#302031'}
 const planted=!moving&&!seated&&hip===Y-24&&x===X
 setLayer(3)
 for(const sign of [-1,1]){
  const offset=side?(sign<0?-12:9):sign*bodies[0].stance
  const foot=X+offset+stride*sign+Math.round(seated*12)
  const sole=Y-(moving?Math.round(Math.max(0,sign*step)*(m==='run'?12:6)):0)
  if(planted){
   const leg=side?(sign<0?'trailing':'leading'):'leg'
   pixelPart(p,leg,X,hip,!side&&sign<0,a.outfit===3?covered:{})
  }else{
   const knee=[X+(side?(sign<0?-7:12):sign*11)+Math.round(stride*sign*.6+seated*12),Math.min(hip+6,sole-8)]
   const thigh=[X+sign*4,hip-1]
   const ankle=[foot,sole-8]
   maleLimb(p,[[thigh,knee,[4,4.4,3.7,3.2]],[knee,ankle,[3.1,3.2,2.65,2.1]]],a.outfit===3?Object.values(covered):flesh)
  }
  pixelPart(p,back?'heel':side?'sideBoot':'boot',foot,sole,!side&&sign<0,a.outfit?covered:{})
 }
 setLayer(4)
 // 상체가 숙여질 때 허리와 골반 사이가 벌어지지 않게 한다.
 rect(X-6,hip-8,12,6,covered.p)
 pixelPart(p,back?'backTop':'top',x,y)
 pixelPart(p,side?'sideShorts':'shorts',X,hip)
 pixelPart(p,back?'backNeck':'neck',x,y)
 setLayer(12)
 for(const [sign,u,v] of [[1,hx,hy],[-1,ox,oy]]){
  const forward=side&&sign===1
  const shoulder=[x+sign*bodies[0].shoulder+(side?-1:0),y+3]
  const [gx,gy]=maleGrip(side,sign)
  const resting=u===x+gx&&v===y+gy
  if(resting){
   // 최종 좌우 반전 뒤에도 화면 오른쪽에서 빛이 들어온다.
   const lit=pose.left?sign<0:sign>0
   pixelPart(p,forward?'far':'near',x,y,!side&&sign===1,lit?{}:{h:skin})
  }else{
   const bend=Math.max(0,1-Math.hypot(u-shoulder[0],v-shoulder[1])/20)
   const elbow=[Math.round((shoulder[0]+u)/2+sign*4*bend),Math.round((shoulder[1]+v)/2+8*bend)]
   maleLimb(p,[[shoulder,elbow,[3.85,3.3,3,2.3]],[elbow,[u,v],[2.3,2.7,2.2,1.85]]],flesh)
  }
  setLayer(14)
  pixelPart(p,resting&&!forward?'loose':sign===1?'fist':'relaxed',u,v,resting&&!forward&&sign===1)
  setLayer(12)
  if(a.outfit){
   const [sx,sy]=shoulder
   oval(sx-5,sy-5,11,10,ink);oval(sx-4,sy-4,9,8,dark)
   oval(sx-4,sy-4,8,6,mid);rect(sx-2,sy-3,5,2,bright)
   rect(sx-4,sy+2,9,1,ink)
  }
 }
}
