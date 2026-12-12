'use strict';
const skinTones=[
 ['살구','#893e39','#c26949','#f59e65','#ffcb92','#ffe3ae'],
 ['구릿빛','#672f32','#99473c','#ca704e','#ef9e6b','#ffcf92'],
 ['밤색','#432538','#6f3840','#934d41','#c37755','#e29066'],
 ['상아','#b76d61','#df9177','#ffbf9a','#ffe1bc','#fff0cd'],
 ['복숭아','#a35451','#d97766','#ffa68b','#ffccb0','#ffead1'],
 ['꿀빛','#88462e','#b66632','#e59147','#ffbc6e','#ffe09a'],
 ['올리브','#764338','#a35b43','#c4875b','#e0ac78','#ffcf91'],
 ['흑단','#351e29','#4c2a34','#663942','#945451','#bf7a63']
];
// 행마다 한 픽셀씩 폭을 바꿔 가슴, 허리, 바짓단의 윤곽을 만든다.
const bodies=[
 {name:'남성',shoulder:9,arm:8,leg:10,stance:14,
  torso:[6,9,10,11,11,11,11,11,10,10,10,9,9,9,8,8,8,9,9,10,10,10,10,10]},
 {name:'여성',shoulder:7,arm:6,leg:8,stance:12,
  torso:[5,7,8,8,9,9,9,9,9,8,8,7,7,6,6,6,7,7,8,9,9,9,9,9]}
];

function drawBody(p,pose,a){
 if(a.body===0)return drawMale(p,pose,a);
 const {ink,skin,shade,shadow,light,setLayer,rect,line,oval,limb,mid,dark,bright,gold}=p;
 const {X,Y,hip,x,y,moving,stride,seated,s,back,female,ox,oy,hx,hy}=pose;
 const build=bodies[a.body];
 const cloth=female?'#63344f':'#393042';
 const fold=female?'#884562':'#594459';
 const trim=female?'#b46672':'#78566a';
 setLayer(3);
 for(const sign of [-1,1]){
  const foot=X+sign*build.stance+stride*sign+Math.round(seated*12);
  const bottom=Y-(moving?Math.round(Math.max(0,sign*pose.step)*(pose.m==='run'?12:6)):0);
  const knee=X+sign*(build.stance-3)+Math.round(stride*sign*.6+seated*12);
  const bend=Math.min(hip+10,bottom-6);
  const leggings=female||a.outfit===3;
  limb(knee,bend,foot,bottom-5,build.leg-1,leggings?cloth:shade,leggings?fold:skin);
  limb(X+sign*4,hip,knee,bend,build.leg,leggings?cloth:shade,leggings?fold:light);
  oval(knee-4,bend-3,8,7,leggings?fold:skin);
  rect(knee-2,bend-2,4,2,leggings?trim:light);
  const thighX=Math.round((X+sign*4+knee)/2);
  limb(X+sign*4,hip-2,thighX,Math.round((hip+bend)/2),build.leg+1,cloth,fold);
  line(thighX-3,Math.round((hip+bend)/2)+2,thighX+3,Math.round((hip+bend)/2)+2,1,trim);
  const toe=foot+(sign<0?-9:-4);
  rect(foot-5,bottom-9,10,8,ink);
  rect(toe+2,bottom-6,11,6,ink);rect(toe,bottom-4,14,4,ink);
  rect(toe+1,bottom-4,12,2,a.outfit?'#884a3c':cloth);
  rect(foot-4,bottom-8,8,5,a.outfit?'#714039':cloth);
  rect(foot-5,bottom-9,10,1,ink);
  rect(foot-4,bottom-8,8,2,a.outfit?'#b97448':fold);
  rect(foot-3,bottom-8,3,1,a.outfit?gold:trim);
  if(!a.outfit&&!back){
   const end=sign<0?toe+1:toe+7;
   rect(end,bottom-3,6,2,skin);rect(end+2,bottom-2,1,1,shadow);rect(end+4,bottom-3,1,2,shade);
  }else rect(toe+2,bottom-3,8,1,'#e1a36c');
 }
 setLayer(4);
 const h=hip-y+4;
 for(let i=0;i<h;i++){
  const half=build.torso[Math.min(i,23)];
  rect(x-half,y+i,half*2,1,ink);
  rect(x-half+1,y+i,half*2-2,1,cloth);
  if(i<11)rect(x-half+3,y+i,half*2-6,1,fold);
  if(i>=11&&i<16)rect(x-half+2,y+i,3,1,fold);
 }
 rect(x-5,y-5,10,8,ink);rect(x-4,y-4,8,6,shade);rect(x,y-4,4,6,skin);
 if(!back){
  rect(x-2,y+2,6,1,skin);
  line(x-6,y,x-3,y+3,1,trim);line(x+6,y,x+4,y+3,1,trim);
  rect(x-4,y+4,9,1,cloth);rect(x-5,y+7,5,1,trim);
  rect(x+3,y+7,3,1,trim);rect(x-1,y+9,3,2,cloth);
  rect(x-4,y+12,8,1,fold);rect(x-3,y+14,6,1,fold);
 }
 rect(x-8,hip-4,16,3,ink);rect(x-7,hip-3,14,1,trim);
 rect(x-1,hip-4,4,3,fold);rect(x,hip-3,2,1,ink);
 setLayer(12);
 for(const [sign,b,e] of [[-1,ox,oy],[1,hx,hy]]){
  const sx=x+sign*build.shoulder,sy=y+4;
  const elbow=Math.round((sx+b)/2)+sign*3;
  const armY=Math.round((sy+e)/2)+3;
  limb(sx,sy,elbow,armY,build.arm+1,shade,skin);
  limb(elbow,armY,b,e,build.arm,shade,skin);
  oval(elbow-3,armY-3,6,6,skin);
  rect(elbow-2,armY-2,3,2,light);
  const r=female?4:5;
  oval(sx-r,sy-r,2*r+1,2*r+1,ink);
  oval(sx-r+1,sy-r+1,2*r-1,2*r-1,shade);
  oval(sx-r+1,sy-r+1,2*r-2,2*r-4,skin);
  rect(sx-2,sy-r+2,4,2,light);
  if(a.outfit){
   oval(sx-6,sy-5,13,11,ink);oval(sx-5,sy-4,11,9,dark);
   oval(sx-4,sy-4,9,7,mid);rect(sx-3,sy-3,6,2,bright);
   rect(sx-5,sy+2,10,1,ink);rect(sx-4,sy+3,8,1,bright);
  }
 }
 setLayer(14);
 for(const [b,e] of [[hx,hy],[ox,oy]]){
  oval(b-5,e-5,10,10,ink);oval(b-4,e-4,8,8,shade);
  rect(b-4,e-2,8,4,skin);rect(b-2,e-4,5,2,skin);
  rect(b-2,e-3,4,2,light);rect(b-1,e+1,1,3,shadow);
  rect(b+2,e+1,1,2,shadow);rect(b+1,e-1,3,1,shade);
 }
}
