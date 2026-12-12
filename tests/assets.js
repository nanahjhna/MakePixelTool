'use strict';
// node tests/assets.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
const env=vm.createContext({structuredClone,Math,Map,Array});
for(const file of scripts){
 if(file==='app.js')break;
 vm.runInContext(read(file),env,{filename:file});
}
const {choices,expressions,presets,sprites,xy}=vm.runInContext('({choices,expressions,presets,sprites,xy})',env);
const base=Object.fromEntries(Object.keys(choices).map(k=>[k,0]));
const clips=presets();
assert.equal(clips.length,36);
assert.equal(expressions.length,12);
function draw(look,d=0){return sprites(look,clips[0],d,0)}
for(const [part,count] of Object.entries({body:2,face:6,eyes:12,brow:8,nose:5,mouth:8,hair:17,tone:8})){
 assert.equal(choices[part].length,count);
 const styles=new Set(choices[part].map((_,i)=>JSON.stringify(draw({...base,[part]:i}).map(layer=>Array.from(layer)))));
 assert.equal(styles.size,count,part);
}
for(const body of [0,1])for(let face=0;face<6;face++)for(let d=0;d<4;d++){
 const maps=draw({...base,body,face},d);
 const rows=maps.flatMap(layer=>Array.from(layer.keys(),k=>xy(k)[1]));
 assert.equal(Math.min(...rows),112);
 assert.equal(Math.max(...rows),175);
 if(d===3)assert.ok(maps.slice(7,11).every(layer=>!layer.size));
 for(const {parts} of expressions){
  const sample=draw({...base,body,face,...parts},d);
  for(const id of [3,4,5,6,12,14])assert.deepEqual(sample[id],maps[id]);
 }
}

// 남성 공용 원본을 쓰는 모든 대기 프레임을 최종 합성 상태에서 검사한다.
const ink='#291323';
for(let d=0;d<4;d++)for(let frame=0;frame<clips[0].count;frame++){
 const layers=sprites(base,clips[0],d,frame);
 const visible=new Map(layers.flatMap(layer=>Array.from(layer)));
 const legs=layers[3];
 // 정면과 뒷면은 한 자세 안에서 대칭, 양 측면은 서로 반대 방향이다.
 const opposite=d===1||d===2?sprites(base,clips[0],3-d,frame)[3]:legs;
 for(const [k,color] of legs){
  const [x,y]=xy(k);
  assert.equal(opposite.get(y*1024+255-x),color,'다리 방향 오류 '+x+','+y);
  if(d===3&&y>=166)assert.ok([ink,'#302031','#483947','#584a59'].includes(color),'뒤꿈치 피부 노출');
 }
 if(d===1||d===2){
  const row=y=>[...legs.keys()].map(xy).filter(pt=>pt[1]===y).map(pt=>pt[0]).sort((a,b)=>a-b);
  const ankle=row(166),sole=row(175);
  assert.equal(ankle.length,16);
  assert.equal(ankle[8]-ankle[0],21);
  for(let i=0;i<2;i++){
   const offset=sole[i*13]+sole[i*13+12]-ankle[i*8]-ankle[i*8+7];
   assert.equal(Math.sign(offset),d===1?-1:1,'발끝 방향');
  }
 }
 const dirs=[1,-1,1024,-1024];
 for(let y=112;y<176;y++)for(let x=106;x<150;x++){
  const k=y*1024+x;
  const where=' d='+d+' frame='+frame+' x='+x+' y='+y;
  if(!visible.has(k)){
   assert.ok(!dirs.every(offset=>visible.has(k+offset)),'투명 구멍'+where);
  }else if(y>=134){
   if(visible.get(k)===ink){
    assert.ok([...dirs,1023,-1023,1025,-1025].some(offset=>visible.get(k+offset)===ink),'고립된 외곽선'+where);
   }else{
    assert.ok(dirs.every(offset=>visible.has(k+offset)),'끊긴 외곽선'+where);
   }
  }
 }
 if(frame===0){
  const xs=[...visible.keys()].map(k=>xy(k)[0]);
  assert.deepEqual([Math.min(...xs),Math.max(...xs)],[106,149]);
 }
}

let total=0,margin=256;
for(const c of clips)for(let d=0;d<4;d++)for(let i=0;i<c.count;i++){
 for(const look of [base,{...base,body:1,tone:7,hair:14,cape:1,shield:1,outfit:1}]){
  for(const layer of sprites(look,c,d,i))for(const [k,v] of layer){
   const [x,y]=xy(k);
   if(!/^#[a-f0-9]{6}$/i.test(v))throw Error('Invalid colour '+v);
   margin=Math.min(margin,x,y,255-x,255-y);
  }
  total++;
 }
}
assert.ok(margin>=8);
console.log('PASS',total,'frames, minimum margin',margin);
