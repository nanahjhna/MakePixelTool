'use strict';
function drawProp({rect,line,ink,gold,white},{tool,hx,hy,s},along,bar){
 if(tool===6){
  rect(hx-10,hy-7,23,14,ink);rect(hx-9,hy-6,21,12,'#ad4941');rect(hx-8,hy-8,9,10,white);rect(hx+2,hy-8,9,10,white);
  line(hx,hy,hx+Math.round(s*7),hy-9,2,gold);
 
 }else{
  const len=tool===7?85:23;
  bar([-12],[len],3,ink);bar([-11],[len],1,gold);
  const [endX,endY]=along(len);
  if(tool===7){line(endX,endY,endX+7,181,1,'#83cbef');rect(endX+5,178,5,6,'#ff6751')}
  if(tool===8)bar([len,-9],[len,9],9,'#728599');
 }
}
