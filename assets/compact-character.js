'use strict'
// 편집 화면, 선택 목록, 내보내기가 같은 합성 순서를 사용한다.
const CompactCharacter=(()=>{
 const catalog=CompactCatalog
 function render(s,d,f,motion){
  const pose=CompactRig.pose(d,f,s.expression,motion)
  pose.dressed=CompactWear.dress(pose,s.face?{...s.outfit,hair:false}:s.outfit)
  if(s.face){
   const mood=s.automatic?'emotion.'+(pose.track?.mood||CompactEmotions.auto(motion,f)):s.emotion
   pose.emotion=mood
   CompactFaceRig.apply(pose,s.face,catalog.find('emotion',mood).data)
   if(s.outfit.hair)CompactHair.apply(pose,catalog.find('hair',s.hair).data,s.hairColor,s.sway)
  }
  CompactGear.apply(pose,s.outfit)
  if(pose.track)CompactActions.finish(pose)
  return pose
 }
 return {render}
})()
