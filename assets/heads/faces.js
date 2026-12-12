'use strict';
// 정수리부터 턱 끝까지 각 행의 폭. 마지막 6행에서 볼과 턱의 형태가 갈린다.
const faceShapes=[
 ['둥근형',  [8,12,16,18,18,20,20,20,20,20,20,20,20,19,19,17,16,14,11,7]],
 ['각진형',  [9,13,17,19,19,21,21,21,21,21,21,21,21,20,20,19,18,17,15,12]],
 ['갸름한형',[6,10,14,16,18,18,18,18,18,18,18,18,18,17,16,15,13,11,8,5]],
 ['볼록한형',[8,12,16,18,19,20,20,20,20,20,20,21,22,22,22,21,20,18,14,9]],
 ['달걀형',  [7,11,15,17,19,19,20,20,20,20,20,19,19,18,18,17,15,13,10,6]],
 ['넓은 턱', [7,12,15,17,19,19,20,20,20,20,20,21,21,21,21,21,21,20,18,14]]
];

function drawFace(p,pose,a){
 const {headX:x,headY:y,side,back,m}=pose;
 const {ink,skin,light,shade,shadow,glint,rect,dot,setLayer}=p;
 const widths=faceShapes[a.face][1];
 setLayer(6);
 const profile=side&&a.body===0&&a.face===0;
 if(back&&a.body===0&&a.face===0){
  pixelPart(p,'backHead',x,y);
  return;
 }
 if(profile){
  if(pose.left)pixelPart(p,'head',x,y);
  else{
   pixelPart(p,'head',x,y,false,{l:skin,h:skin});
   rect(x+1,y+3,4,3,light);
   rect(x+2,y+3,2,3,glint);rect(x+1,y+4,3,1,glint);
  }
 }
 else{
  const bounds=widths.map((width,i)=>{
   const left=x-Math.floor(width/2)+(side?Math.max(0,Math.floor((i-9)/3)):0);
   return [left,left+width-1];
  });
  bounds.forEach(([left,right],i)=>{
   rect(left,y+i,right-left+1,1,ink);
   if(i===0||i===19)return;
   const start=Math.max(left+1,bounds[i-1][0],bounds[i+1][0]);
   const end=Math.min(right-1,bounds[i-1][1],bounds[i+1][1]);
   for(let u=start;u<=end;u++){
    const edge=Math.min(u-start,end-u);
    const dark=u-start<(side?Math.floor(i*.55):2);
    let color=i===18||dark?shade:skin;
    if(i>13&&u<start+3)color=shadow;
    if((i<7&&edge>1&&u<x+4)||(i<15&&i>=7&&edge>=1&&!dark))color=light;
    if(back&&i>11)color=i>15?shadow:shade;
    dot(u,y+i,color);
   }
  });
  const shine=a.body===0&&!pose.left?x+2:x-4;
  rect(shine,y+3,3,2,glint);rect(shine-1,y+4,2,2,glint);
  for(const offset of side?[-6]:[-11,8]){
   const ear=x+offset;
   rect(ear,y+10,4,5,ink);rect(ear+1,y+15,3,1,ink);
   rect(ear+1,y+11,3,4,skin);rect(ear+1,y+11,2,1,light);
   rect(ear+1,y+12,2,2,shade);dot(ear+2,y+13,skin);
  }
 }
 if(back)return;
 const palette={'#':ink,w:'#fff4dd',p:'#ffffff',i:'#53304a',b:shadow,t:'#70caeb',s:shade,l:light,r:'#ed7476'};
 function stamp(id,rows,cx,top,mirror=false){
  setLayer(id);
  rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++){
    const color=palette[row[i]];
    if(color)dot(cx+(mirror?2-i:i-2),y+top+j,color);
   }
  });
 }
 if(profile){
  const eye=m==='pray'||m==='hit'?2:a.eyes;
  function feature(layer,name,styles,choice,cx,top){
   if(choice===0){
    setLayer(layer);
    pixelPart(p,name,x,y);
   }else stamp(layer,styles[choice][1],x+cx,top);
  }
  feature(7,'brow',browStyles,a.brow,3,6);
  feature(8,'eye',eyeStyles,eye,3,9);
  if(eye===5||eye===7)rect(x+1,y+13,3,1,'#e07b72');
  feature(9,'nose',noseStyles,a.nose,7,12);
  feature(10,'mouth',mouthStyles,a.mouth,4,15);
  return;
 }
 const chin=side?3:0;
 for(const sign of side?[-1]:[-1,1]){
  const cx=x+(side?3:sign*4);
  stamp(7,browStyles[a.brow][1],cx,6,sign===1);
  stamp(8,eyeStyles[m==='pray'||m==='hit'?2:a.eyes][1],cx,9,sign===1);
  if(a.eyes===5||a.eyes===7)rect(cx+(sign===1?1:-3),y+13,3,1,'#e07b72');
 }
 stamp(9,noseStyles[a.nose][1],x+(side?8:1),a.nose===0?13:11);
 stamp(10,mouthStyles[a.mouth][1],x+chin,15);
}
