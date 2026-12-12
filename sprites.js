'use strict';
const key=(x,y)=>y*1024+x;
function xy(k){const y=Math.floor((k+512)/1024);return [k-y*1024,y]}
function sprites(a,c,d,frame){
 const maps=layerNames.map(()=>new Map());
 const pose=motionPose(a,c,d,frame);
 const ink=a.body===0?'#291323':'#261829',white='#fff1cf',gold='#f4b957';
 const [,shadow,shade,skin,light,glint]=a.body===0&&a.tone===0
  ?['살구','#ae5740','#dc8356','#f6ac73','#ffc589','#ffe5ba']
  :skinTones[a.tone];
 const [,dark,mid,bright]=clothPalettes[a.tint];
 let layer=0;
 function dot(x,y,color){maps[layer].set(key(Math.round(x),Math.round(y)),color)}
 function rect(x,y,w,h,color){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,color)}
 function oval(x,y,w,h,color){
  for(let j=0;j<h;j++){
   const inset=Math.round(w/2*(1-Math.sqrt(1-((j+.5)*2/h-1)**2)));
   rect(x+inset,y+j,w-2*inset,1,color);
  }
 }
 function line(x,y,b,e,width,color){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(b-x),Math.abs(e-y))));
  for(let i=0;i<=n;i++)rect(x+(b-x)*i/n-Math.floor(width/2),y+(e-y)*i/n-Math.floor(width/2),width,width,color);
 }
 function limb(x,y,b,e,w,col,hi){
  line(x,y,b,e,w,ink);line(x,y,b,e,w-2,col);line(x-1,y-1,b-1,e-1,Math.max(1,w-5),hi);
 }

 const painter={
  setLayer(id){layer=id},dot,rect,oval,line,limb,
  ink,white,gold,shadow,shade,skin,light,glint,dark,mid,bright
 };
 drawBody(painter,pose,a);
 drawOutfit(painter,pose,a);
 drawFace(painter,pose,a);
 drawHair(painter,pose,a);
 drawGear(painter,pose,a);
 drawEffect(painter,pose,c);
 if(d===1) return maps.map(map=>new Map(Array.from(map,([k,value])=>{const [u,v]=xy(k);return [key(255-u,v),value]})));
 return maps;
}
