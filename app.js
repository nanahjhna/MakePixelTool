'use strict';
const $=id=>document.getElementById(id);
const options=(id,items)=>$(id).replaceChildren(...items.map((v,i)=>new Option(v,i)));
function button(parent,text,action,active=false){
 const b=document.createElement('button');b.textContent=text;b.onclick=action;b.classList.toggle('active',active);$(parent).append(b);return b;
}
const dirs=['아래','왼쪽','오른쪽','위'];
const counts=[8,12,16,24];
options('group',groups);options('count',counts);options('event',eventTypes);options('fx',effects);options('target',layerNames);
let project={format:'pixelstep.project',version:1,name:'새벽의 모험가',look:Object.fromEntries(Object.keys(choices).map(k=>[k,0])),layers:layerNames.map((_,id)=>({id,show:true,lock:false,alpha:100})),clips:presets(),edits:{},bg:null};
let ci=0,d=2,f=0,l=17,tool=0,zoom=4,grid=false,onion=false,solo=false,timer=null,clipboard=null,stroke=null;
const historyBack=[],historyNext=[],cache=new Map();
const clip=()=>project.clips[ci];
const idFor=(dir,frame)=>dir+'-'+frame;
const prefix=(dir,frame)=>ci+'/'+idFor(dir,frame)+'/';
const editKey=()=>prefix(d,f)+l;
const currentLayer=()=>project.layers.find(item=>item.id===l);
const context=canvas=>canvas.getContext('2d',{willReadFrequently:true});
const art=context($('art'));
const clean=()=>cache.clear();
function save(){
 try{localStorage.setItem('pixelstep-v1',JSON.stringify(project));$('save').textContent='자동 저장됨'}
 catch{$('save').textContent='JSON 저장 필요'}
}
function snapshot(){return JSON.stringify([project,ci,d,f,l])}
function remember(){
 stop();historyBack.push(snapshot());if(historyBack.length>20)historyBack.shift();historyNext.length=0;
}
function change(fn){remember();fn();refresh();save()}
function undo(from,to){
 if(!from.length)return;
 stop();to.push(snapshot());[project,ci,d,f,l]=JSON.parse(from.pop());refresh();save();
}
function safeColor(v){return typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)}
function validate(p){
 const check=ok=>{if(!ok)throw Error('지원하지 않는 데이터 또는 손상된 항목입니다.')};
 const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 check(p.format==='pixelstep.project'&&p.version===1&&typeof p.name==='string'&&(p.bg===null||safeColor(p.bg)));
 for(const k of Object.keys(choices))check(int(p.look[k],choices[k].length));
 check(Array.isArray(p.layers)&&p.layers.length===layerNames.length&&new Set(p.layers.map(v=>v.id)).size===layerNames.length);
 for(const row of p.layers)check(int(row.id,layerNames.length)&&int(row.alpha,101)&&typeof row.show==='boolean'&&typeof row.lock==='boolean');
 check(Array.isArray(p.clips)&&p.clips.length>0);
 for(const c of p.clips){
  check(typeof c.name==='string'&&library.some(v=>v[1]===c.motion)&&int(c.group,3)&&int(c.gear,choices.gear.length)&&int(c.fx,effects.length)&&counts.includes(c.count)&&int(c.fps-1,60)&&typeof c.loop==='boolean');
  for(const [frame,ev] of Object.entries(c.events))check(int(+frame,c.count)&&Array.isArray(ev)&&ev.every(v=>eventTypes.includes(v)));
  for(const pose of Object.values(c.poses))check(int(pose,c.count));
  for(const flip of Object.values(c.flips))check(typeof flip==='boolean');
 }
 for(const [name,ed] of Object.entries(p.edits)){
  check(/^\d+\/[0-3]-\d+\/\d+$/.test(name)&&p.clips[name.split('/')[0]]&&int(+name.split('/')[2],layerNames.length));
  for(const [k,v] of Object.entries(ed.pixels))check(Number.isInteger(+k)&&xy(+k).every(i=>int(i,256))&&(v===null||safeColor(v)));
 }
}
function frameData(dir,frame){
 const tag=idFor(dir,frame);
 if(cache.has(tag))return cache.get(tag);
 const c=clip(),maps=sprites(project.look,c,dir,c.poses[tag]??frame);
 const final=document.createElement('canvas');final.width=final.height=256;
 const ctx=context(final);
 if(project.bg){ctx.fillStyle=project.bg;ctx.fillRect(0,0,256,256)}
 const bitmap=document.createElement('canvas');bitmap.width=bitmap.height=256;
 const buf=context(bitmap),pixels=buf.createImageData(256,256);
 let margin=256,offender='';
 for(const row of project.layers){
  const i=row.id,ed=project.edits[prefix(dir,frame)+i],map=maps[i];
  if(ed?.blank)map.clear();
  if(ed)for(const [k,v] of Object.entries(ed.pixels))v?map.set(+k,v):map.delete(+k);
  if(c.flips[tag])maps[i]=new Map(Array.from(map,([k,v])=>{const [x,y]=xy(k);return [key(255-x,y),v]}));
  if(!row.show||!row.alpha||solo&&l!==i||!maps[i].size)continue;
  pixels.data.fill(0);
  for(const [k,v] of maps[i]){
   const [x,y]=xy(k),dist=Math.min(x,y,255-x,255-y);
   if(dist<margin){margin=dist;offender=layerNames[i]}
   if(dist<0)continue;
   const at=(y*256+x)*4,n=parseInt(v.slice(1),16);
   pixels.data[at]=n>>16;pixels.data[at+1]=(n>>8)&255;pixels.data[at+2]=n&255;pixels.data[at+3]=255;
  }
  buf.putImageData(pixels,0,0);ctx.globalAlpha=row.alpha/100;ctx.drawImage(bitmap,0,0);
 }
 const data={final,maps,margin,offender};
 cache.set(tag,data);return data;
}
function drawGuide(){
 const el=$('guide'),width=$('paper').clientWidth;
 if(!width)return;
 el.width=el.height=width;
 const ctx=context(el),scale=width/256;
 ctx.strokeStyle='#fff2';ctx.beginPath();
 if(grid&&scale>=4)for(let n=0;n<=256;n++){const p=n*scale+.5;ctx.moveTo(p,0);ctx.lineTo(p,width);ctx.moveTo(0,p);ctx.lineTo(width,p)}
 ctx.stroke();ctx.strokeStyle='#ccfb8388';ctx.setLineDash([4,4]);ctx.strokeRect(8*scale,8*scale,240*scale,240*scale);
 ctx.beginPath();ctx.moveTo(0,176*scale);ctx.lineTo(width,176*scale);ctx.stroke();ctx.fillStyle='#bef96c';ctx.fillRect(width/2-2,176*scale-2,5,5);
}
function resize(center=true){
 const stage=$('stage'),width=zoom?zoom*256:Math.min(stage.clientWidth-18,stage.clientHeight-18);
 $('paper').style.width=width+'px';$('paper').style.height=width+'px';
 if(center){stage.scrollLeft=(width-stage.clientWidth)/2;stage.scrollTop=width*.56-stage.clientHeight/2}
 $('fit').textContent=zoom?zoom+'×':'맞춤';drawGuide();
}
function display(){
 const c=clip(),data=frameData(d,f);
 art.clearRect(0,0,256,256);
 if(onion&&f>0){art.globalAlpha=.3;art.drawImage(frameData(d,f-1).final,0,0);art.globalAlpha=1}
 art.drawImage(data.final,0,0);
 const p=context($('preview'));p.clearRect(0,0,256,256);p.drawImage(data.final,0,0);
 $('safe').textContent=data.margin<8?data.offender+' · 여백 위반':data.margin===256?'빈 프레임':'여백 '+data.margin+'px';
 $('safe').classList.toggle('bad',data.margin<8);
 $('position').textContent=String(f+1).padStart(2,'0')+' / '+c.count;
 $('phase').textContent=c.group===1?(f<c.count*.3?'준비':f<c.count*.7?'실행':'회복'):loopInset(c.motion)?(f<loopInset(c.motion)?'진입':f>=c.count-loopInset(c.motion)?'종료':'반복 구간'):groups[c.group];
 Array.from($('frames').children).forEach((b,i)=>b.classList.toggle('active',i===f));
}
function timeline(){
 $('frames').replaceChildren();
 for(let i=0;i<clip().count;i++){
  const b=button('frames',String(i+1).padStart(2,'0')+(clip().events[i]?.length?' ◆':''),()=>seek(i));
  const thumb=document.createElement('canvas');thumb.width=thumb.height=128;
  context(thumb).drawImage(frameData(d,i).final,64,64,128,128,0,0,128,128);b.append(thumb);
 }
 display();
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ 재생'}
function seek(i){stop();f=i;display()}
function play(){
 if(timer){stop();return}
 const c=clip();
 if(f===c.count-1)f=0;
 $('play').textContent='Ⅱ 정지';display();
 timer=setInterval(()=>{
  const inset=loopInset(c.motion);
  if(c.loop&&inset&&f===c.count-inset-1)f=inset;
  else if(f<c.count-1)f++;
  else if(c.loop)f=0;
  else return stop();
  display();
 },1000/c.fps);
}
function refresh(){
 clean();
 const c=clip();
 refreshAppearance(project.look);
 $('name').value=project.name;
 for(const k of Object.keys(choices))$('look-'+k).value=project.look[k];
 $('group').value=c.group;
 $('clip').replaceChildren(...project.clips.flatMap((v,i)=>v.group===c.group?[new Option(v.name,i)]:[]));$('clip').value=ci;
 $('title').value=c.name;$('fps').value=c.fps;$('count').value=counts.indexOf(c.count);$('fx').value=c.fx;
 $('loop').classList.toggle('active',c.loop);$('target').value=l;$('alpha').value=currentLayer().alpha;
 $('undo').disabled=!historyBack.length;$('redo').disabled=!historyNext.length;
 $('paste').disabled=!clipboard;
 $('solo').classList.toggle('active',solo);
 $('dirs').replaceChildren();dirs.forEach((name,i)=>button('dirs',['↓','←','→','↑'][i],()=>{stop();d=i;refresh()},i===d).title=name);
 $('layers').replaceChildren();
 for(const row of [...project.layers].reverse()){
  const div=document.createElement('div');div.className='row';div.id='layer'+row.id;$('layers').append(div);
  button(div.id,layerNames[row.id],()=>{l=row.id;refresh()},l===row.id);
  button(div.id,row.show?'표시':'숨김',()=>change(()=>row.show=!row.show));
  button(div.id,row.lock?'잠김':'잠금',()=>change(()=>row.lock=!row.lock),row.lock);
 }
 $('events').replaceChildren();
 for(const [at,ev] of Object.entries(c.events))for(const label of ev){
  button('events',(+at+1)+' · '+label,()=>seek(+at));
  button('events','×',()=>change(()=>{c.events[at]=ev.filter(v=>v!==label)})).title='이벤트 삭제';
 }
 timeline();
}
function selectClip(i){stop();ci=i;f=0;refresh()}
function setup(){
 Object.entries(choices).forEach(([k,list],i)=>{
  const label=document.createElement('label');label.textContent=labels[i];
  const select=document.createElement('select');select.id='look-'+k;label.append(select);$('looks').append(label);options(select.id,list);
  select.onchange=()=>change(()=>project.look[k]=+select.value);
 });
 ['외형','레이어'].forEach((text,i)=>button('tabs',text,()=>{
  $('parts').hidden=!!i;$('stack').hidden=!i;
  Array.from($('tabs').children).forEach((b,j)=>b.classList.toggle('active',i===j));
 },i===0));
 palette.forEach(v=>{const b=button('colors','',()=>setColor('#'+v));b.style.background='#'+v;b.title='#'+v;b.setAttribute('aria-label','#'+v)});
 $('color').oninput=()=>$('hex').value=$('color').value;
 $('hex').onchange=()=>setColor(safeColor($('hex').value)?$('hex').value:$('color').value);
 $('bg').onclick=()=>change(()=>project.bg=$('color').value);
 $('clearBg').onclick=()=>change(()=>project.bg=null);
 $('group').onchange=()=>selectClip(project.clips.findIndex(v=>v.group===+$('group').value));
 $('clip').onchange=()=>selectClip(+$('clip').value);
 $('name').onchange=()=>change(()=>project.name=$('name').value.trim()||'새 캐릭터');
 $('title').onchange=()=>change(()=>clip().name=$('title').value.trim()||clip().name);
 $('fps').onchange=()=>change(()=>clip().fps=Math.min(60,Math.max(1,Math.round(+$('fps').value))));
 $('count').onchange=()=>change(()=>{
  const c=clip(),count=counts[+$('count').value];c.count=count;f=Math.min(f,count-1);
  for(const n of Object.keys(c.events))if(+n>=count)delete c.events[n];
  for(const k of Object.keys(c.poses))if(c.poses[k]>=count)delete c.poses[k];
 });
 $('fx').onchange=()=>change(()=>clip().fx=+$('fx').value);
 $('loop').onclick=()=>{const running=timer;change(()=>clip().loop=!clip().loop);if(running)play()};
 $('mark').onclick=()=>change(()=>{const list=clip().events[f]??=[];const value=eventTypes[$('event').value];if(!list.includes(value))list.push(value)});
 $('target').onchange=()=>{l=+$('target').value;refresh()};
 $('solo').onclick=()=>{solo=!solo;refresh()};
 $('alpha').onchange=()=>change(()=>currentLayer().alpha=+$('alpha').value);
 for(const [id,step] of [['up',1],['down',-1]])$(id).onclick=()=>change(()=>{
  const list=project.layers,i=list.indexOf(currentLayer());if(list[i+step])[list[i],list[i+step]]=[list[i+step],list[i]];
 });
 $('clone').onclick=()=>change(()=>{
  const copy=structuredClone(clip());copy.name+=' 복사';
  const next=project.clips.length;
  for(const [k,v] of Object.entries(project.edits))if(k.startsWith(ci+'/'))project.edits[next+k.slice(String(ci).length)]=structuredClone(v);
  project.clips.push(copy);ci=next;
 });
 $('prev').onclick=()=>seek((f+clip().count-1)%clip().count);
 $('next').onclick=()=>seek((f+1)%clip().count);$('play').onclick=play;
 $('undo').onclick=()=>undo(historyBack,historyNext);$('redo').onclick=()=>undo(historyNext,historyBack);
 $('grid').onclick=()=>{grid=!grid;$('grid').classList.toggle('active',grid);if(grid&&zoom<4)zoom=4;resize()};
 $('onion').onclick=()=>{onion=!onion;$('onion').classList.toggle('active',onion);display()};
 $('plus').onclick=()=>{zoom=Math.min(16,zoom?zoom*2:2);resize()};
 $('minus').onclick=()=>{zoom=zoom>1?zoom/2:0;resize()};
 $('fit').onclick=()=>{zoom=0;resize()};
 new ResizeObserver(()=>resize()).observe($('stage'));
}
function setColor(v){$('hex').value=$('color').value=v}

function editable(){
 if(currentLayer().lock||!currentLayer().show){alert('선택한 레이어의 잠금을 풀고 표시를 켜세요.');return false}
 return true;
}
function brushStroke(end){
 const {start,original,map,flipped,color,width}=stroke;
 const update=tool<2?project.edits[editKey()]:structuredClone(original);
 const put=(x,y,v)=>{
  if(x>=0&&x<256&&y>=0&&y<256)update.pixels[key(flipped?255-x:x,y)]=v;
 };
 function stamp(x,y){
  for(let j=0;j<width;j++)for(let i=0;i<width;i++)put(x+i-Math.floor(width/2),y+j-Math.floor(width/2),tool===1?null:color);
 }
 function segment(x,y,b,e){
  const n=Math.max(Math.abs(b-x),Math.abs(e-y),1);
  for(let i=0;i<=n;i++)stamp(Math.round(x+(b-x)*i/n),Math.round(y+(e-y)*i/n));
 }
 const [x,y]=start,[b,e]=end;
 if(tool===2){
  const base=map.get(key(x,y)),queue=[[x,y]],seen=new Uint8Array(65536);
  while(queue.length){
   const [u,v]=queue.pop(),idx=v*256+u;
   if(u<0||v<0||u>255||v>255||seen[idx]||map.get(key(u,v))!==base)continue;
   seen[idx]=1;put(u,v,color);queue.push([u+1,v],[u-1,v],[u,v+1],[u,v-1]);
  }
 }else if(tool===5){
  segment(x,y,x,e);segment(x,e,b,e);segment(b,e,b,y);segment(b,y,x,y);
 }else if(tool===6){
  for(let i=0;i<1024;i++)stamp(Math.round((x+b+(b-x)*Math.cos(i*Math.PI/512))/2),Math.round((y+e+(e-y)*Math.sin(i*Math.PI/512))/2));
 }else if(tool===7){
  update.blank=true;update.pixels={};
  for(const [k,v] of map){
   const [u,w]=xy(k),nx=u+b-x,ny=w+e-y;
   if(Math.min(nx,ny)<0||Math.max(nx,ny)>255)return;
   put(nx,ny,v);
  }
 }else{segment(x,y,b,e);if(tool<2)stroke.start=end}
 project.edits[editKey()]=update;cache.delete(idFor(d,f));display();
}
function tools(){
 const shortcuts='befiurcv';
 ['연필','지우개','채우기','스포이트','직선','사각형','타원','이동'].forEach((name,i)=>{
  button('tools',name,()=>{
   tool=i;Array.from($('tools').children).forEach((b,j)=>b.classList.toggle('active',i===j));
  },i===0).title=name+' ('+shortcuts[i].toUpperCase()+')';
 });
 $('size').oninput=()=>$('brush').textContent=$('size').value+' px';
 const paper=$('paper');
 function coords(ev){
  const r=paper.getBoundingClientRect();
  return [ev.clientX-r.left,ev.clientY-r.top].map(v=>Math.max(0,Math.min(255,Math.floor(v*256/r.width))));
 }
 paper.onpointerdown=ev=>{
  if(ev.button!==0||stroke)return;
  stop();const start=coords(ev);
  if(tool===3){const p=art.getImageData(...start,1,1).data;if(p[3])setColor('#'+Array.from(p.slice(0,3),v=>v.toString(16).padStart(2,'0')).join(''));return}
  if(!editable())return;
  remember();paper.setPointerCapture(ev.pointerId);
  const map=frameData(d,f).maps[l];
  const entry=project.edits[editKey()]??={blank:false,pixels:{}};
  stroke={start,map,original:structuredClone(entry),flipped:clip().flips[idFor(d,f)],color:$('color').value,width:+$('size').value};
  brushStroke(start);
 };
 paper.onpointermove=ev=>{
  const point=coords(ev);$('xy').textContent=point.join(', ');
  if(stroke&&tool!==2)brushStroke(point);
 };
 paper.onlostpointercapture=()=>{if(stroke){stroke=null;refresh();save()}};
 $('reset').onclick=()=>{if(editable())change(()=>delete project.edits[editKey()])};
 $('erase').onclick=()=>{if(editable())change(()=>project.edits[editKey()]={blank:true,pixels:{}})};
 $('flip').onclick=()=>change(()=>{const tag=idFor(d,f);clip().flips[tag]=!clip().flips[tag]});
 $('copy').onclick=()=>{
  const tag=idFor(d,f);
  clipboard=structuredClone({motion:clip().motion,count:clip().count,dir:d,pose:clip().poses[tag]??f,flip:!!clip().flips[tag],edits:layerNames.map((_,i)=>project.edits[prefix(d,f)+i]),events:clip().events[f]||[]});
  $('paste').disabled=false;
 };
 $('paste').onclick=()=>{
  if(!clipboard)return;
  if(clipboard.motion!==clip().motion||clipboard.count!==clip().count||clipboard.dir!==d)return alert('같은 동작·방향·프레임 수에서 붙여넣을 수 있습니다.');
  if(project.layers.some(v=>v.lock))return alert('전체 프레임 붙여넣기 전에 레이어 잠금을 해제하세요.');
  change(()=>{
   const data=structuredClone(clipboard),tag=idFor(d,f);
   clip().poses[tag]=data.pose;clip().flips[tag]=data.flip;clip().events[f]=data.events;
   data.edits.forEach((v,i)=>{const k=prefix(d,f)+i;if(v)project.edits[k]=v;else delete project.edits[k]});
  });
 };
 document.addEventListener('keydown',ev=>{
  if(stroke||$('gallery').open||$('output').open||ev.target.matches('input,select,textarea'))return;
  const k=ev.key.toLowerCase();
  const action=ev.ctrlKey||ev.metaKey?{z:ev.shiftKey?'redo':'undo',y:'redo',c:'copy',v:'paste'}[k]:{' ':'play',arrowleft:'prev',arrowright:'next',g:'grid',o:'onion',h:'flip','+':'plus','-':'minus','0':'fit'}[k];
  if(action){ev.preventDefault();$(action).click()}
  else if(!ev.ctrlKey&&!ev.metaKey&&shortcuts.includes(k))$('tools').children[shortcuts.indexOf(k)].click();
 });
}
function download(blob,name){
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function exportJson(data,name){download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),name+'.json')}
function exportSheet(write){
 const scope=$('scope').selectedIndex,rows=scope===2?[0,1,2,3]:[d],cols=scope?clip().count:1;
 const sheet=document.createElement('canvas');sheet.width=256*cols;sheet.height=256*rows.length;
 const ctx=context(sheet),errors=[];
 rows.forEach((dir,row)=>{
  for(let i=0;i<cols;i++){
   const index=scope?i:f,frame=frameData(dir,index);
   if(frame.margin<8)errors.push(dirs[dir]+' '+(index+1)+'프레임 · '+frame.offender+' · 여백 '+frame.margin+'px');
   else if(write)ctx.drawImage(frame.final,i*256,row*256);
  }
 });
 $('download').disabled=!!errors.length;
 $('info').textContent=errors.length?'안전 여백 8px 필요 ('+errors.length+'건)\n'+errors.slice(0,6).join('\n'):sheet.width+' × '+sheet.height+' px · '+rows.map(i=>dirs[i]).join(' / ')+'\n'+(project.bg?'배경색 포함':'투명 배경')+(solo?' · 선택 레이어만':'');
 if(write&&!errors.length){
  const name=[project.name,clip().name,scope===2?'4방향':dirs[d],scope?'시트':f+1].join('_');
  sheet.toBlob(blob=>blob?download(blob,name+'.png'):alert('PNG 생성 실패'));$('output').close();
 }
}
function files(){
 $('json').onclick=()=>exportJson(project,project.name);
 $('preset').onclick=()=>exportJson({format:'pixelstep.preset',version:1,clip:clip()},clip().name);
 $('open').onclick=()=>$('file').click();
 $('file').onchange=async()=>{
  const file=$('file').files[0];if(!file)return;
  try{
   const data=JSON.parse(await file.text());
   if(data.format==='pixelstep.preset'&&data.version===1){
    validate({...project,clips:[data.clip],edits:{}});
    change(()=>{ci=project.clips.push(data.clip)-1;f=0});
   }else{
    validate(data);change(()=>{project=data;ci=0;d=2;f=0;l=17;solo=false});
   }
  }catch(e){alert('가져오기 실패 · '+e.message)}
  $('file').value='';
 };
 $('export').onclick=()=>{stop();exportSheet(false);$('output').showModal()};
 $('cancel').onclick=()=>$('output').close();
 $('scope').onchange=()=>exportSheet(false);
 $('download').onclick=()=>exportSheet(true);
}
try{
 const data=JSON.parse(localStorage.getItem('pixelstep-v1'));
 if(data){validate(data);project=data;$('save').textContent='복원됨'}
}catch{$('save').textContent='자동 복원 불가'}
setup();setupAppearance();tools();files();refresh();resize();

