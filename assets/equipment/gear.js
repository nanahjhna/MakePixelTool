'use strict';
const gearNames=['동작에 맞춤','없음','철검','대검','활','지팡이','책','낚싯대','망치'];
function drawGear(p,pose,a){
 const {rect,line,oval,ink,white,gold,dark,setLayer}=p;
 const {tool,hx,hy,ox,oy,m,angle}=pose;
 setLayer(13);
 const along=(len,cross=0)=>[Math.round(hx+Math.cos(angle)*len-Math.sin(angle)*cross),Math.round(hy+Math.sin(angle)*len+Math.cos(angle)*cross)];
 function bar(start,end,width,color){line(...along(...start),...along(...end),width,color)}
 if(tool===2||tool===3){
  const length=tool===3?67:37;
  bar([-6],[length],tool===3?9:5,ink);bar([6],[length-1],tool===3?7:3,'#91adc4');bar([7,-1],[length-1,-1],2,'#f4fcff');
  bar([5,-7],[5,7],3,gold);
 }else if(tool===4){
  for(let i=-20;i<=20;i++)rect(hx+Math.round(7-i*i/40),hy+i,3,1,gold);
  line(hx-3,hy-20,hx-3,hy+20,1,white);
 }else if(tool===5){
  const len=43;
  bar([-12],[len],3,ink);bar([-11],[len],1,gold);
  const [endX,endY]=along(len);


  oval(endX-6,endY-6,13,13,gold);oval(endX-4,endY-4,9,9,'#9362ee');rect(endX-2,endY-3,3,3,white);

 }else if(tool>=6)drawProp(p,pose,along,bar);
 if(a.shield||m==='guard'){setLayer(15);oval(ox-10,oy-12,21,25,ink);oval(ox-9,oy-11,19,23,gold);oval(ox-7,oy-9,15,19,dark);oval(ox-3,oy-3,7,7,gold)}

}
