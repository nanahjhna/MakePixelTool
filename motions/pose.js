'use strict';
function motionPose(a,c,d,frame){
 const m=c.motion, t=frame/c.count,cycle=t*Math.PI*2,s=Math.sin(cycle),wave=Math.sin(Math.PI*frame/(c.count-1));
 const front=d===0,back=d===3,side=!front&&!back;
 const moving=['walk','run','dance'].includes(m),run=m==='run';
 const stride=moving?Math.round(s*(run?15:9)):0;
 const seated=m==='sit'?Math.min(1,t*2):m==='rise'?Math.max(0,1-t*1.5):loopInset(m)?Math.min(1,frame/loopInset(m),(c.count-1-frame)/loopInset(m)):0;
 const jump=m==='jump'?Math.round(37*wave):0;
 const X=128+Math.round(m==='dash'?wave*13:m==='hit'?-wave*8:m==='dance'?s*6:0);
 const Y=176-jump;
 const hip=Y-24+Math.round(seated*17+(moving?Math.abs(s)*-3:m==='slam'?wave*5:0));
 const x=X+(run?5:m==='thrust'?Math.round(wave*6):0), y=hip-20+Math.round(m==='idle'?s:m==='pray'||m==='guard'?wave*3:0);
 const headX=x+(side?2:0),headY=y-20, female=a.body===1;
 const tool=a.gear||c.gear;
 let hx=x+16,hy=y+14,ox=x-16,oy=y+17,angle=-1.15;
 if(!female){
  const [rx,ry]=maleGrip(side,1),[lx,ly]=maleGrip(side,-1);
  hx=x+rx;hy=y+ry;ox=x+lx;oy=y+ly;
 }
 if(moving){hx-=stride;ox+=stride;hy-=Math.abs(stride)/2;oy-=Math.abs(stride)/2}
 if(m==='dance'){hy-=18+14*s;oy-=18-14*s}
 if(m==='jump'){hy-=24*wave;oy-=23*wave}
 if(m==='hit'){hy-=20*wave;oy-=12*wave}
 if(['slash','dash','combo','spin'].includes(m)){
  angle=m==='spin'?cycle-3.14:-2.4+3.4*(m==='combo'?Math.abs(Math.sin(cycle)):wave);
  hx=x+Math.cos(angle)*17;hy=y+7+Math.sin(angle)*16;
 }
 if(['smith','slam'].includes(m)){angle=-1.9+wave*2.3;hx=x+10+wave*7;hy=y-7+wave*20}
 if(m==='thrust'){angle=0;hx=x+10+wave*17;hy=y+8}
 if(m==='shoot'){hx=x+21;hy=y+7;ox=x+12-20*wave;oy=y+7}
 if(['cast','heal','guard'].includes(m)){hy=y+10-18*wave;oy=hy;angle=-1.4+.4*s}
 if(m==='wave'||m==='cheer'){hx=x+15+5*s;hy=y-10+3*s;if(m==='cheer')oy=y-10}
 if(m==='pray'||m==='read'){hx=x+12;hy=y+10+2*s;ox=x+4;oy=hy}
 if(m==='pray'){hx=x+4;ox=x-3;hy=oy=y+5}
 if(m==='fish'){angle=-.65-.35*s;hy=y+10}
 hx=Math.round(hx);hy=Math.round(hy);ox=Math.round(ox);oy=Math.round(oy);

 return {m,s,step:Math.cos(cycle),wave,back,side,left:d===1,moving,stride,seated,X,Y,hip,x,y,headX,headY,female,tool,hx,hy,ox,oy,angle};
}
