'use strict';
const hairPalettes=[
 ['밤색','#47243a','#804033','#b76339','#ef9a5c'],
 ['흑발','#211c32','#383046','#59475e','#88728c'],
 ['금발','#7c422c','#c17a37','#f4b94f','#fff093'],
 ['보라','#422652','#6e4080','#ad68be','#e0a3f8']
];
// 앞머리 끝 높이(왼쪽부터 두 픽셀씩), 뒷머리 길이, 실루엣
const hairstyles=[
 ['대머리',[],0,'none'],
 ['짧은 머리',[9,7,6,4,5,4,3,4,2,3,4],0,'crop'],
 ['단발',[14,10,7,5,4,6,5,4,5,6,7],22,'bob'],
 ['긴 머리',[16,12,8,5,4,2,3,4,6,7,8],38,'long'],
 ['솟은 머리',[9,7,6,4,5,3,4,2,3,3,2],0,'spike'],
 ['시스루 뱅',[12,9,7,4,5,3,6,4,6,4,5],25,'wispy'],
 ['높은 포니테일',[9,7,5,4,3,3,4,5,3,2,3],0,'pony'],
 ['양갈래',[11,8,6,4,5,3,4,3,5,5,7],0,'twin'],
 ['올림머리',[10,8,5,4,3,2,2,3,3,4,5],0,'bun'],
 ['일자 앞머리',[14,9,6,6,6,6,6,6,6,6,7],29,'straight'],
 ['웨이브',[15,11,7,6,4,5,4,2,4,6,7],35,'wave'],
 ['한쪽 가르마',[10,8,7,6,6,5,4,3,2,4,5],0,'part'],
 ['짧은 곱슬',[11,9,6,5,6,4,5,5,4,5,6],0,'curl'],
 ['두 갈래 땋기',[12,8,6,5,4,3,4,5,5,6,8],0,'braid'],
 ['반묶음',[13,9,7,6,5,3,2,3,5,6,6],32,'half'],
 ['상투',[8,6,5,4,4,3,3,3,4,4,5],0,'knot'],
 ['바람머리',[12,9,7,6,4,3,5,4,3,5,3],0,'wind']
];
function drawHair(p,pose,a){
 if(!a.hair)return;
 const {headX:x,headY:y,back,side,s}=pose;
 const {ink,gold,setLayer,rect,oval,line}=p;
 const [,shadow,base,shine,glint]=hairPalettes[a.hairColor];
 const [,bangs,length,style]=hairstyles[a.hair];
 function tuft(cx,cy,w,h){
  oval(cx,cy,w,h,ink);
  oval(cx+1,cy+1,w-2,h-2,shadow);
  oval(cx+1,cy+1,w-3,h-4,base);
  rect(cx+2,cy+2,Math.max(1,Math.floor(w/3)),1,shine);
 }
 setLayer(2);
 for(let i=5;i<length;i++){
  const sway=Math.round((i-5)*s/14);
  const curl=style==='wave'?Math.round(2*Math.sin(i*.6)):0;
  const width=24+(style==='bob'&&i>17?2:0);
  const start=x-width/2+sway+curl-(side?Math.floor((i-5)/3):0);
  rect(start,y+i,width,1,ink);
  if(i<length-1){
   rect(start+1,y+i,width-2,1,shadow);
   rect(start+2,y+i,3,1,base);
   if(i%10<4)rect(start+3,y+i,1,1,shine);
  }
 }
 if(style==='pony'||style==='half'){
  const k=style==='pony'?0:6;
  tuft(x-18,y-4+k,14,12);tuft(x-20,y+2+k,11,14);
  tuft(x-23+Math.round(s*2),y+10+k,12,11);
  rect(x-12,y-1+k,3,5,gold);
 }
 if(style==='braid'||style==='twin')for(const sign of [-1,1]){
  for(let i=0;i<5;i++){
   const cx=x+sign*(13+Math.round(Math.sin(i*.8)*3))+Math.round(s*i/2);
   tuft(cx-4,y+5+i*5,style==='braid'?7:11-i,9);
   if(i===4)rect(cx-3,y+28,6,2,gold);
  }
 }
 setLayer(11);
 if(style==='bun'||style==='half'||style==='knot'){
  const bx=x-(style==='bun'?10:5);
  tuft(bx,y-11,style==='knot'?9:13,12);
  rect(bx+2,y-4,8,2,gold);
 }
 // 정수리 높이를 열마다 정해 솟은 모발도 넓은 뿌리에서 이어지게 한다.
 const crowns={
  crop: [1,0,-1,-2,-2,-3,-4,-5,-5,-4,-4,-5,-6,-5,-5,-4,-3,-3,-2,-1,0,2],
  spike:[0,-1,-5,-4,-3,-3,-4,-8,-7,-6,-5,-6,-9,-8,-6,-4,-5,-6,-4,-2,0,2],
  wind: [0,-3,-4,-3,-3,-4,-6,-5,-5,-5,-5,-5,-4,-4,-4,-3,-3,-2,-2,-1,0,1]
 };
 const crown=crowns[style]||[2,0,-1,-1,-2,-2,-3,-3,-4,-4,-4,-4,-4,-4,-3,-3,-3,-2,-2,-1,0,2];
 if(style==='wind'){
  for(let i=0;i<8;i++){
   rect(x-17+i,y-4+Math.floor(i/2),2,2+i,ink);
   rect(x-16+i,y-3+Math.floor(i/2),2,1+i,base);
  }
 }
 for(let i=0;i<22;i++){
  const j=Math.floor(i/2),u=x-11+i;
  const top=y+crown[i];
  let bottom=y+bangs[j];
  if(back)bottom=y+Math.min(18,13+Math.min(i,21-i));
  else if(!side&&i>=18)bottom=y+bangs[Math.floor((21-i)/2)];
  else if(side&&i>=18)bottom=Math.min(bottom,y+5);
  rect(u,top,1,bottom-top+1,ink);
  rect(u,top+1,1,bottom-top-1,shadow);
  if(bottom-top>=4)rect(u,top+1,1,bottom-top-3,base);
  if(j>0&&j<10&&j!==6&&bottom-top>=5){
   rect(u,top+2,1,j%3===1?2:1,shine);
   if(j===3||j===4)rect(u,top+2,1,1,glint);
  }
 }
 if(style==='curl')for(let i=0;i<5;i++)tuft(x-12+i*4,y-5+Math.abs(i-2),8,8);
 if(style==='part'||style==='wind'){
  line(x+4,y-2,x-9,y+5,2,shine);
  line(x+5,y-2,x+9,y+1,1,shadow);
 }
 if(back&&length>18){
  rect(x-8,y+9,17,length-10,shadow);
  for(let j=0;j<4;j++)rect(x-7+j*4,y+9,2,length-13,base);
 }
}
