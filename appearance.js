'use strict';
// 움직이는 캔버스와 별개로 얼굴은 정면, 전신은 오른쪽 대기 자세에서 비교한다.
function paintPortrait(canvas,look,full=false){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const maps=sprites({...look,gear:1,shield:0,cape:0},{motion:'idle',count:8},full?2:0,0);
 for(const map of maps)for(const [k,color] of map){
  const [x,y]=xy(k);
  ctx.fillStyle=color;
  ctx.fillRect(x-128+canvas.width/2,y-(full?98:99),1,1);
 }
}

function expressionAt(look){
 return expressions.findIndex(({parts})=>Object.keys(parts).every(k=>parts[k]===look[k]));
}
function refreshAppearance(look){
 $('expression').value=expressionAt(look);
 paintPortrait($('portrait'),look);
}
const appearanceCategories={
 expression:'표정',face:'얼굴형',eyes:'눈',brow:'눈썹',nose:'코',mouth:'입',
 hair:'머리',hairColor:'머리색',tone:'피부',body:'체형'
};
function chooseAppearance(key,index){
 change(()=>{
  if(key==='expression')Object.assign(project.look,expressions[index].parts);
  else project.look[key]=index;
 });
}
function galleryPage(key){
 const look=project.look;
 const isExpression=key==='expression';
 const selected=isExpression?expressionAt(look):look[key];
 for(const tab of $('categories').children){
  const active=key===tab.dataset.category;
  tab.classList.toggle('active',active);
  tab.setAttribute('aria-pressed',String(active));
 }
 $('swatches').replaceChildren();
 const list=isExpression?expressions.map(e=>e.name):choices[key];
 list.forEach((label,i)=>{
  const sample={...look,...(isExpression?expressions[i].parts:{[key]:i})};
  const full=key==='body';
  if(full)Object.assign(sample,{hair:0,outfit:0});
  const pick=button('swatches',label,()=>{
   chooseAppearance(key,i);
   $('gallery').close();
  },selected===i);
  pick.setAttribute('aria-pressed',String(selected===i));
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=full?84:48;
  paintPortrait(canvas,sample,full);pick.prepend(canvas);
 });
}
function setupAppearance(){
 const select=$('expression');
 select.add(new Option('직접 조합',-1));select.options[0].disabled=true;
 expressions.forEach((item,i)=>select.add(new Option(item.name,i)));
 select.onchange=()=>chooseAppearance('expression',+select.value);
 for(const [key,label] of Object.entries(appearanceCategories)){
  const tab=button('categories',label,()=>galleryPage(key));
  tab.dataset.category=key;
 }
 $('browse').onclick=()=>{
  stop();galleryPage('expression');$('gallery').showModal();
 };
 $('closeGallery').onclick=()=>$('gallery').close();
}
