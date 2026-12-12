'use strict';
const effects=['없음','검풍','불꽃','얼음','번개','치유','별빛'];

function drawEffect({rect,oval,setLayer,bright,white},{wave,m,X,y,angle,hx,hy},c){
 if(c.fx&&wave>.15){
  const color=['',bright,'#ff7539','#62dfff','#d3a0ff','#7af6ae','#ffe976'][c.fx];
  const arc=['spin','slash','dash','combo','slam'].includes(m);
  setLayer(arc?16:0);
  const radius=arc?Math.min(96,64+wave*30):34+wave*38;
  for(let i=0;i<210;i++){
   const v=arc?angle-i/90:i/210*Math.PI*2;
   const px=Math.round(X+Math.cos(v)*radius),py=Math.round(y+7+Math.sin(v)*radius*(arc?.64:.79));
   rect(px,py,arc?Math.ceil((210-i)/40):2,2,color);
   if(i%21===0){rect(px-3,py,7,1,white);rect(px,py-3,1,7,white)}
  }
  if(!arc){setLayer(16);oval(hx+4,hy-11,15,15,color);oval(hx+7,hy-9,8,8,white)}
 }

}
