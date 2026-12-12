'use strict';
const outfitNames=['기본','기사','궁수','마법사'];
const clothPalettes=[
 ['비취','#1d484f','#398472','#91d6a6'],['파랑','#29376c','#426bd1','#86cbff'],
 ['자주','#752d4a','#c7445a','#ff9981'],['호박','#8b442b','#d57732','#ffce6b'],
 ['보라','#503677','#9360c0','#e0adff']
];
function drawOutfit(p,pose,a){
 const {ink,rect,line,setLayer,dark,mid,bright,gold,white}=p;
 const {x,y,hip,female,back,s}=pose;
 if(a.cape){
  setLayer(1);
  for(let i=0;i<32;i++){
   const left=x-10-Math.round(i*.55+s*i/6);
   rect(left,y+i,14+i/3,1,ink);rect(left+1,y+i,12+i/3,1,i>28?gold:dark);
   rect(left+3,y+i,3,1,mid);
  }
 }
 if(!a.outfit)return;
 setLayer(5);
 for(let i=1;i<hip-y+4;i++){
  const half=(female?7:9)+(i<=6?1:i<14?-1:0);
  rect(x-half,y+i,half*2,1,ink);
  rect(x-half+1,y+i,half*2-2,1,dark);
  rect(x-half+3,y+i,half*2-5,1,mid);
  if(i<8)rect(x-half+3,y+i,3,1,bright);
 }
 if(a.outfit===1){
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
   line(x+sign*7,y+5+4*i,x,y+8+4*i,2,dark);
   line(x+sign*7,y+4+4*i,x,y+7+4*i,1,bright);
  }
  if(!back){rect(x-1,y+5,3,4,gold);rect(x,y+6,1,2,white)}
 }
 if(a.outfit===2){
  line(x-6,y+3,x+6,hip-3,4,ink);line(x-6,y+3,x+6,hip-3,2,'#b36543');
 }
 if(a.outfit===3){
  for(let i=0;i<16;i++){
   const w=9+Math.floor(i/3);
   rect(x-w,hip-3+i,w*2,1,ink);
   rect(x-w+1,hip-3+i,w*2-2,1,i===14?gold:dark);
   rect(x-w+4,hip-3+i,5,1,mid);
  }
  line(x-5,y+2,x,y+10,2,gold);line(x+5,y+2,x,y+10,2,gold);
 }
 rect(x-9,hip-5,18,4,ink);rect(x-8,hip-4,16,2,'#9b5441');
 if(!back){rect(x-2,hip-5,5,4,gold);rect(x-1,hip-4,3,2,ink)}
}
