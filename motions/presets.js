'use strict';
const groups=['공통 동작','전투 스킬','생활 동작'];
const eventTypes=['타격','효과','소리','이동 시작','이동 종료','투사체','소환','화면 흔들림','종료','페이지 넘김','접지'];
const motionGroups=[commonMotions,[...combatMotions,...magicMotions],lifeMotions];
const library=motionGroups.flat();
const variants=[
  ['slash',2,'불꽃 베기'], ['slash',3,'서리 베기'], ['slam',4,'뇌전 강타'],
  ['spin',2,'화염 회전'], ['spin',3,'얼음 회전'], ['dash',4,'뇌광 돌진'],
  ['combo',2,'불꽃 연격'], ['shoot',3,'빙결 화살'], ['cast',3,'얼음 구체'],
  ['cast',4,'번개 시전'], ['guard',6,'별빛 장막'], ['heal',6,'별빛 축복']
];
function presets(){
  const clips=motionGroups.flatMap((list,group)=>list.map(([name,motion,gear=1,fx=0])=>{
    const count=['combo','spin'].includes(motion)?16:['fish','read','cast'].includes(motion)?12:8;
    const events={};
    if(group===1){
      const event=['shoot','cast'].includes(motion)?'투사체':['guard','heal'].includes(motion)?'효과':'타격';
      events[count/2]=[event];
    }
    if(motion==='read')events[6]=['페이지 넘김'];
    if(motion==='walk'){events[0]=['접지'];events[4]=['접지']}
    return {name,motion,gear,fx,count,group,events,fps:group===1?14:8,
      loop:group!==1&&!['rise','sit','hit','jump'].includes(motion),poses:{},flips:{}};
  }));
  for(const [motion,fx,name] of variants){
    const base=clips.find(clip=>clip.motion===motion);
    clips.push({...structuredClone(base),name,fx});
  }
  return clips;
}
